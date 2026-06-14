import OpenAI from "openai";
import type { AgentProfile, JobScore } from "@/agent/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function scoreJob(
  jobTitle: string,
  jobDescription: string,
  profile: AgentProfile,
): Promise<JobScore> {
  const skills = (profile.skills ?? []).join(", ") || "None listed";
  const industries = (profile.industries ?? []).join(", ") || "None listed";
  const seeking = (profile.job_titles_seeking ?? []).join(", ") || "Not specified";

  const response = await openai.chat.completions.create({
    model: "gpt-4o",
    response_format: { type: "json_object" },
    temperature: 0.3,
    max_tokens: 500,
    messages: [
      {
        role: "system",
        content:
          "You are a job match analyst. Score how well a candidate's profile matches a job listing. Return ONLY valid JSON.",
      },
      {
        role: "user",
        content: `Score this job match and return JSON with exactly these fields:
{
  "matchScore": integer 0-100 (how well the candidate fits this job),
  "matchReason": "one paragraph explaining the match quality, specific to this role",
  "matchedSkills": ["skills candidate has that this job requires"],
  "missingSkills": ["skills this job requires that the candidate lacks"]
}

Candidate profile:
- Current title: ${profile.current_title ?? "Not specified"}
- Experience level: ${profile.experience_level ?? "Not specified"}
- Years of experience: ${profile.years_experience ?? "Not specified"}
- Skills: ${skills}
- Industries: ${industries}
- Roles seeking: ${seeking}

Job:
Title: ${jobTitle}
Description: ${jobDescription.slice(0, 1500)}`,
      },
    ],
  });

  const content = response.choices[0]?.message?.content ?? "{}";
  const parsed = JSON.parse(content) as Partial<JobScore>;

  return {
    matchScore: Math.min(100, Math.max(0, Number(parsed.matchScore ?? 50))),
    matchReason: parsed.matchReason ?? "",
    matchedSkills: Array.isArray(parsed.matchedSkills) ? parsed.matchedSkills : [],
    missingSkills: Array.isArray(parsed.missingSkills) ? parsed.missingSkills : [],
  };
}
