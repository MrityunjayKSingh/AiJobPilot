import { NextResponse } from "next/server";
import { createInsforgeServer } from "@/lib/insforge-server";
import { runCompanyResearch } from "@/agent/research";
import { initializePostHogServer } from "@/lib/posthog-server";

type ResearchBody = { jobId?: string };

type JobRow = {
  id: string;
  title: string;
  company: string;
  source_url: string | null;
  about_role: string | null;
  matched_skills: string[] | null;
  missing_skills: string[] | null;
};

type ProfileRow = {
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[] | null;
  work_experience: unknown;
};

export async function POST(req: Request) {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let jobId = "";
    try {
      const body = (await req.json()) as ResearchBody;
      jobId = (body.jobId ?? "").trim();
    } catch {
      return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
    }

    if (!jobId) {
      return NextResponse.json({ error: "jobId is required." }, { status: 400 });
    }

    const { data: jobRaw, error: jobError } = await insforge.database
      .from("jobs")
      .select(
        "id, title, company, source_url, about_role, matched_skills, missing_skills",
      )
      .eq("id", jobId)
      .eq("user_id", user.id)
      .single();

    if (jobError || !jobRaw) {
      return NextResponse.json({ error: "Job not found." }, { status: 404 });
    }

    const { data: profileRaw } = await insforge.database
      .from("profiles")
      .select(
        "current_title, experience_level, years_experience, skills, work_experience",
      )
      .eq("id", user.id)
      .maybeSingle();

    // insforge returns untyped records; fields match the explicit select() above
    const job = jobRaw as JobRow;
    const profile = (profileRaw ?? {}) as Partial<ProfileRow>;

    const dossier = await runCompanyResearch(job, {
      current_title: profile.current_title ?? null,
      experience_level: profile.experience_level ?? null,
      years_experience: profile.years_experience ?? null,
      skills: profile.skills ?? null,
      work_experience: profile.work_experience ?? null,
    });

    const { error: updateError } = await insforge.database
      .from("jobs")
      .update({ company_research: dossier })
      .eq("id", jobId)
      .eq("user_id", user.id);

    if (updateError) {
      return NextResponse.json(
        { error: "Failed to save research results." },
        { status: 500 },
      );
    }

    try {
      const posthog = initializePostHogServer();
      posthog.capture({
        distinctId: user.id,
        event: "company_researched",
        properties: { userId: user.id, jobId, company: job.company },
      });
      await posthog.shutdown();
    } catch {
      // Non-critical
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[agent/research] unhandled error:", err);
    return NextResponse.json(
      { error: "Research failed. Please try again." },
      { status: 500 },
    );
  }
}
