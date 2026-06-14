import { redirect } from "next/navigation";
import Link from "next/link";
import { createInsforgeServer } from "@/lib/insforge-server";
import { formatTimeAgo } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { StatsBar } from "@/components/dashboard/StatsBar";
import { RecentActivity, type ActivityItem } from "@/components/dashboard/RecentActivity";
import { AnalyticsCharts } from "@/components/dashboard/AnalyticsCharts";

function buildJobsOverTime(
  jobs: Array<{ found_at: string }>,
): Array<{ label: string; jobs: number }> {
  const now = new Date();
  const counts = new Map<string, number>();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    counts.set(d.toISOString().slice(0, 10), 0);
  }
  const cutoff = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
  for (const job of jobs) {
    if (job.found_at >= cutoff) {
      const key = job.found_at.slice(0, 10);
      if (counts.has(key)) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([key, jobs]) => {
    const d = new Date(key + "T12:00:00Z");
    return { label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }), jobs };
  });
}

function buildMatchDistribution(
  jobs: Array<{ match_score: number | null }>,
): Array<{ range: string; count: number }> {
  const buckets = [
    { range: "50-60%", min: 50, max: 59 },
    { range: "60-70%", min: 60, max: 69 },
    { range: "70-80%", min: 70, max: 79 },
    { range: "80-90%", min: 80, max: 89 },
    { range: "90-100%", min: 90, max: 100 },
  ];
  return buckets.map(({ range, min, max }) => ({
    range,
    count: jobs.filter(
      (j) => j.match_score !== null && j.match_score >= min && j.match_score <= max,
    ).length,
  }));
}

function buildResearchActivity(
  jobs: Array<{ found_at: string }>,
): Array<{ label: string; count: number }> {
  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const now = new Date();
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - (6 - i));
    const key = d.toISOString().slice(0, 10);
    return {
      label: DAY_NAMES[d.getDay()],
      count: jobs.filter((j) => j.found_at.slice(0, 10) === key).length,
    };
  });
}

export default async function DashboardPage() {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();

  const [
    { count: totalJobs },
    { data: jobsData },
    { count: companiesResearched },
    { count: jobsThisWeek },
    { data: profile },
    { data: recentRuns },
    { data: recentResearched },
    { data: researchedForChart },
  ] = await Promise.all([
    insforge.database.from("jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id),
    insforge.database.from("jobs").select("match_score, found_at").eq("user_id", user.id),
    insforge.database.from("jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id).not("company_research", "is", null),
    insforge.database.from("jobs").select("*", { count: "exact", head: true }).eq("user_id", user.id).gte("found_at", sevenDaysAgo),
    insforge.database.from("profiles").select("is_complete").eq("id", user.id).single(),
    insforge.database.from("agent_runs").select("id, jobs_found, job_title_searched, completed_at").eq("user_id", user.id).eq("status", "completed").order("completed_at", { ascending: false }).limit(5),
    insforge.database.from("jobs").select("id, company, found_at").eq("user_id", user.id).not("company_research", "is", null).order("found_at", { ascending: false }).limit(5),
    insforge.database.from("jobs").select("found_at").eq("user_id", user.id).not("company_research", "is", null).gte("found_at", sevenDaysAgo),
  ]);

  const safeTotal = totalJobs ?? 0;
  const safeJobsData = jobsData ?? [];
  const avgMatchRate =
    safeJobsData.length > 0
      ? Math.round(
          safeJobsData.reduce((sum, j) => sum + (j.match_score ?? 0), 0) /
            safeJobsData.length,
        )
      : 0;

  const isProfileIncomplete = !profile?.is_complete;

  const jobsOverTime = buildJobsOverTime(safeJobsData);
  const matchDistribution = buildMatchDistribution(safeJobsData);
  const researchActivity = buildResearchActivity(researchedForChart ?? []);

  const runActivities: (ActivityItem & { sortDate: string })[] = (recentRuns ?? [])
    .filter((r) => r.completed_at)
    .map((r) => ({
      id: r.id,
      message: `Found ${r.jobs_found ?? 0} job${r.jobs_found === 1 ? "" : "s"} for ${r.job_title_searched}`,
      timestamp: formatTimeAgo(r.completed_at!),
      type: "job_found" as const,
      sortDate: r.completed_at!,
    }));

  const researchActivities: (ActivityItem & { sortDate: string })[] = (recentResearched ?? []).map((j) => ({
    id: j.id,
    message: `Researched ${j.company}`,
    timestamp: formatTimeAgo(j.found_at),
    type: "company_researched" as const,
    sortDate: j.found_at,
  }));

  const activities: ActivityItem[] = [...runActivities, ...researchActivities]
    .sort((a, b) => new Date(b.sortDate).getTime() - new Date(a.sortDate).getTime())
    .slice(0, 8)
    .map(({ sortDate: _sortDate, ...item }) => item);

  return (
    <div className="min-h-screen bg-background">
      <Navbar isLoggedIn={true} />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-6">
          Dashboard
        </h1>

        {/* Incomplete profile banner */}
        {isProfileIncomplete && (
          <div className="mb-6 bg-accent-muted border border-accent-light rounded-xl px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3">
              <div className="w-5 h-5 text-accent flex-shrink-0">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-text-primary">
                  Complete your profile to get better job matches
                </p>
                <p className="text-xs text-text-secondary mt-0.5">
                  Add your skills, experience, and resume for accurate AI job scoring.
                </p>
              </div>
            </div>
            <Link
              href="/profile"
              className="flex-shrink-0 bg-accent text-accent-foreground font-medium text-sm px-4 py-2 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap"
            >
              Complete Profile
            </Link>
          </div>
        )}

        {/* Stats bar */}
        <StatsBar
          totalJobs={safeTotal}
          avgMatchRate={avgMatchRate}
          companiesResearched={companiesResearched ?? 0}
          jobsThisWeek={jobsThisWeek ?? 0}
        />

        {/* Recent activity + analytics charts */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_2fr] gap-6 mt-6">
          <RecentActivity activities={activities} />
          <AnalyticsCharts
            jobsOverTime={jobsOverTime}
            matchDistribution={matchDistribution}
            researchActivity={researchActivity}
          />
        </div>
      </main>
    </div>
  );
}
