import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Navbar } from "@/components/layout/Navbar";
import { SearchControls } from "@/components/find-jobs/SearchControls";
import { JobsSection } from "@/components/find-jobs/JobsSection";
import type { JobListItem } from "@/types";

export default async function FindJobsPage() {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  const { data: jobs } = await insforge.database
    .from("jobs")
    .select("id, title, company, location, salary, source, match_score, found_at")
    .eq("user_id", user.id)
    .order("found_at", { ascending: false });

  return (
    <div className="min-h-screen bg-background">
      <Navbar isLoggedIn={true} />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 md:py-8">
        <h1 className="text-2xl font-semibold text-text-primary mb-6">
          Find Jobs
        </h1>
        <div className="flex flex-col gap-6">
          <SearchControls />
          <JobsSection jobs={(jobs ?? []) as JobListItem[]} />
        </div>
      </main>
    </div>
  );
}
