import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { runAdzunaDiscovery } from "@/agent/adzuna";
import { initializePostHogServer } from "@/lib/posthog-server";
import { MATCH_THRESHOLD } from "@/lib/utils";

export async function POST(req: Request) {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let jobTitle = "";
    let location = "";
    try {
      const body = (await req.json()) as { jobTitle?: string; location?: string };
      jobTitle = (body.jobTitle ?? "").trim();
      location = (body.location ?? "").trim();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    if (!jobTitle) {
      return NextResponse.json({ error: "Job title is required." }, { status: 400 });
    }

    // Fire PostHog event before the long operation
    try {
      const posthog = initializePostHogServer();
      posthog.capture({
        distinctId: user.id,
        event: "job_search_started",
        properties: { job_title: jobTitle, location },
      });
      await posthog.shutdown();
    } catch {
      // PostHog is non-critical — never let it block the search
    }

    const result = await runAdzunaDiscovery(user.id, jobTitle, location);

    // Fire job_found events — one per job saved
    try {
      const posthog = initializePostHogServer();
      for (let i = 0; i < result.savedCount; i++) {
        posthog.capture({
          distinctId: user.id,
          event: "job_found",
          properties: {
            run_id: result.runId,
            job_title: jobTitle,
            location,
          },
        });
      }
      await posthog.shutdown();
    } catch {
      // Non-critical
    }

    let strongMatches = 0;
    try {
      const { count } = await insforge.database
        .from("jobs")
        .select("id", { count: "exact", head: true })
        .eq("run_id", result.runId)
        .gte("match_score", MATCH_THRESHOLD);
      strongMatches = count ?? 0;
    } catch {
      // non-critical — banner still shows total saved count as fallback
    }

    return NextResponse.json({
      success: true,
      jobsFound: result.jobsFound,
      savedCount: result.savedCount,
      strongMatches,
      message: `Found ${result.jobsFound} jobs and saved ${strongMatches} strong matches.`,
    });
  } catch (err) {
    console.error("[agent/find] unhandled error:", err);
    return NextResponse.json(
      { error: "Job search failed. Please try again." },
      { status: 500 },
    );
  }
}
