import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { createInsforgeServer } from "@/lib/insforge-server";
import { Navbar } from "@/components/layout/Navbar";
import { JobInfo } from "@/components/job-details/JobInfo";
import { MatchScore } from "@/components/job-details/MatchScore";
import { JobDescription } from "@/components/job-details/JobDescription";
import { CompanyResearch } from "@/components/job-details/CompanyResearch";
import { JobActions } from "@/components/job-details/JobActions";
import type { Job } from "@/types";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function JobDetailsPage({ params }: Props) {
  const { id } = await params;

  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  const { data: job } = await insforge.database
    .from("jobs")
    .select("*")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (!job) notFound();

  // insforge.database returns untyped Record<string, unknown>
  const typedJob = job as Job;

  return (
    <div className="min-h-screen bg-background">
      <Navbar isLoggedIn={true} />
      <main className="max-w-[1440px] mx-auto px-4 sm:px-6 py-6 md:py-8">
        <Link
          href="/find-jobs"
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text-primary mb-6 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Jobs
        </Link>

        <div className="flex flex-col gap-6">
          <JobInfo job={typedJob} />
          <MatchScore job={typedJob} />
          <JobDescription job={typedJob} />
          <CompanyResearch
            jobId={typedJob.id}
            company={typedJob.company}
            dossier={typedJob.company_research}
          />
          <JobActions applyUrl={typedJob.source_url} />
        </div>
      </main>
    </div>
  );
}
