import type { ProfileFormState, CompletionResult } from "@/types";

export function formatTimeAgo(isoDate: string): string {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} minute${mins === 1 ? "" : "s"} ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} day${days === 1 ? "" : "s"} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? "" : "s"} ago`;
}

export const MATCH_THRESHOLD = 70;

export function calculateProfileCompletion(
  form: ProfileFormState,
): CompletionResult {
  const missing: string[] = [];
  let filled = 0;
  const total = 10;

  if (form.full_name.trim()) filled++;
  else missing.push("FULL NAME");

  if (form.phone.trim()) filled++;
  else missing.push("PHONE");

  if (form.location.trim()) filled++;
  else missing.push("LOCATION");

  if (form.work_authorization) filled++;
  else missing.push("WORK AUTH");

  if (form.current_title.trim()) filled++;
  else missing.push("JOB TITLE");

  if (form.experience_level) filled++;
  else missing.push("EXP LEVEL");

  if (form.skills.length > 0) filled++;
  else missing.push("SKILLS");

  if (
    form.work_experience.length > 0 &&
    form.work_experience[0].company.trim()
  )
    filled++;
  else missing.push("WORK EXP");

  if (form.education.degree && form.education.institution.trim()) filled++;
  else missing.push("EDUCATION");

  if (form.job_titles_seeking.length > 0 && form.remote_preference) filled++;
  else missing.push("JOB PREFS");

  const percent = Math.round((filled / total) * 100);
  return { percent, missingFields: missing, isComplete: filled === total };
}
