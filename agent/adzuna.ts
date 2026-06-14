import { createInsforgeServer } from "@/lib/insforge-server";
import { searchAdzunaJobs, formatSalary } from "@/lib/adzuna";
import { scoreJob } from "@/agent/matcher";
import type { AgentProfile, AdzunaRawJob, DiscoveryResult } from "@/agent/types";

async function fetchUserProfile(
  insforge: Awaited<ReturnType<typeof createInsforgeServer>>,
  userId: string,
): Promise<AgentProfile | null> {
  const { data, error } = await insforge.database
    .from("profiles")
    .select(
      "current_title, experience_level, years_experience, skills, industries, job_titles_seeking",
    )
    .eq("id", userId)
    .single();

  if (error || !data) return null;
  return data as AgentProfile;
}

async function createAgentRun(
  insforge: Awaited<ReturnType<typeof createInsforgeServer>>,
  userId: string,
  jobTitle: string,
  location: string,
): Promise<string> {
  const { data, error } = await insforge.database
    .from("agent_runs")
    .insert([
      {
        user_id: userId,
        status: "running",
        job_title_searched: jobTitle,
        location_searched: location,
        jobs_found: 0,
        started_at: new Date().toISOString(),
      },
    ])
    .select("id")
    .single();

  if (error || !data) throw new Error("Failed to create agent_run record.");
  return (data as { id: string }).id;
}

async function logAgent(
  insforge: Awaited<ReturnType<typeof createInsforgeServer>>,
  runId: string,
  userId: string,
  message: string,
  level: "info" | "success" | "warning" | "error",
  jobId?: string,
) {
  await insforge.database.from("agent_logs").insert([
    {
      run_id: runId,
      user_id: userId,
      message,
      level,
      ...(jobId ? { job_id: jobId } : {}),
      created_at: new Date().toISOString(),
    },
  ]);
}

async function saveJob(
  insforge: Awaited<ReturnType<typeof createInsforgeServer>>,
  runId: string,
  userId: string,
  raw: AdzunaRawJob,
  score: { matchScore: number; matchReason: string; matchedSkills: string[]; missingSkills: string[] },
): Promise<string | null> {
  const salary = formatSalary(raw.salary_min, raw.salary_max);

  const { data, error } = await insforge.database
    .from("jobs")
    .insert([
      {
        run_id: runId,
        user_id: userId,
        source: "search",
        source_url: raw.redirect_url,
        title: raw.title,
        company: raw.company.display_name,
        location: raw.location.display_name,
        salary,
        about_role: raw.description.slice(0, 600),
        match_score: score.matchScore,
        match_reason: score.matchReason,
        matched_skills: score.matchedSkills,
        missing_skills: score.missingSkills,
        found_at: new Date().toISOString(),
      },
    ])
    .select("id")
    .single();

  if (error || !data) return null;
  return (data as { id: string }).id;
}

export async function runAdzunaDiscovery(
  userId: string,
  jobTitle: string,
  location: string,
): Promise<DiscoveryResult> {
  const insforge = await createInsforgeServer();

  const [profile, rawJobs] = await Promise.all([
    fetchUserProfile(insforge, userId),
    searchAdzunaJobs(jobTitle, location),
  ]);

  const runId = await createAgentRun(insforge, userId, jobTitle, location);

  await logAgent(
    insforge,
    runId,
    userId,
    `Searching Adzuna for "${jobTitle}"${location ? ` in ${location}` : ""} — found ${rawJobs.length} listings.`,
    "info",
  );

  let savedCount = 0;

  for (const raw of rawJobs) {
    let score = { matchScore: 0, matchReason: "", matchedSkills: [] as string[], missingSkills: [] as string[] };

    if (profile && process.env.OPENAI_API_KEY) {
      try {
        score = await scoreJob(raw.title, raw.description, profile);
      } catch (err) {
        await logAgent(
          insforge,
          runId,
          userId,
          `Scoring failed for "${raw.title}" at ${raw.company.display_name}: ${String(err).slice(0, 100)}`,
          "warning",
        );
      }
    }

    const jobId = await saveJob(insforge, runId, userId, raw, score);

    if (jobId) {
      savedCount++;
      await logAgent(
        insforge,
        runId,
        userId,
        `Saved "${raw.title}" at ${raw.company.display_name} — match score ${score.matchScore}%.`,
        "success",
        jobId,
      );
    } else {
      await logAgent(
        insforge,
        runId,
        userId,
        `Failed to save "${raw.title}" at ${raw.company.display_name}.`,
        "error",
      );
    }
  }

  await insforge.database
    .from("agent_runs")
    .update({
      status: "completed",
      jobs_found: savedCount,
      completed_at: new Date().toISOString(),
    })
    .eq("id", runId);

  await logAgent(
    insforge,
    runId,
    userId,
    `Run complete — saved ${savedCount} of ${rawJobs.length} jobs.`,
    "success",
  );

  return { runId, jobsFound: rawJobs.length, savedCount };
}
