import type { AdzunaRawJob } from "@/agent/types";

function detectCountry(location: string): string {
  const l = location.toLowerCase();
  if (/\b(uk|gb|london|manchester|birmingham|england|scotland|wales|edinburgh)\b/.test(l))
    return "gb";
  if (/\b(canada|toronto|vancouver|montreal|calgary|ottawa)\b/.test(l)) return "ca";
  if (/\b(australia|sydney|melbourne|brisbane|perth|adelaide)\b/.test(l)) return "au";
  if (/\b(germany|berlin|munich|hamburg|frankfurt|cologne)\b/.test(l)) return "de";
  if (/\b(france|paris|lyon|marseille)\b/.test(l)) return "fr";
  return "us";
}

export async function searchAdzunaJobs(
  jobTitle: string,
  location: string,
): Promise<AdzunaRawJob[]> {
  const country = detectCountry(location);
  const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);
  url.searchParams.set("app_id", process.env.ADZUNA_APP_ID!);
  url.searchParams.set("app_key", process.env.ADZUNA_APP_KEY!);
  url.searchParams.set("what", jobTitle);
  if (location.trim()) url.searchParams.set("where", location);
  url.searchParams.set("category", "it-jobs");
  url.searchParams.set("results_per_page", "10");
  url.searchParams.set("content-type", "application/json");

  const res = await fetch(url.toString(), { cache: "no-store" });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    throw new Error(`Adzuna API ${res.status}: ${body.slice(0, 200)}`);
  }

  const data = (await res.json()) as { results?: AdzunaRawJob[] };
  return data.results ?? [];
}

export function formatSalary(min?: number, max?: number): string {
  if (!min && !max) return "";
  const fmt = (n: number) => `$${Math.round(n / 1000)}k`;
  if (min && max) return `${fmt(min)} – ${fmt(max)}`;
  if (min) return `${fmt(min)}+`;
  return `Up to ${fmt(max!)}`;
}
