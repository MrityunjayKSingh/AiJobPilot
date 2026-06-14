export type AdzunaRawJob = {
  title: string;
  company: { display_name: string };
  location: { display_name: string };
  salary_min?: number;
  salary_max?: number;
  description: string;
  redirect_url: string;
  created: string;
};

export type JobScore = {
  matchScore: number;
  matchReason: string;
  matchedSkills: string[];
  missingSkills: string[];
};

export type AgentProfile = {
  current_title: string | null;
  experience_level: string | null;
  years_experience: number | null;
  skills: string[] | null;
  industries: string[] | null;
  job_titles_seeking: string[] | null;
};

export type DiscoveryResult = {
  runId: string;
  jobsFound: number;
  savedCount: number;
};
