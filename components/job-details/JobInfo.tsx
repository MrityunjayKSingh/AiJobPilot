import type { ReactNode } from "react";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type { Job } from "@/types";

type Props = {
  job: Job;
};

function getScoreBadgeStyle(score: number): { bg: string; text: string } {
  if (score >= 90) return { bg: "bg-success-lightest", text: "text-success-foreground" };
  if (score >= MATCH_THRESHOLD) return { bg: "bg-success-light", text: "text-success-foreground" };
  if (score >= 50) return { bg: "bg-surface-secondary", text: "text-text-primary" };
  return { bg: "bg-surface-secondary", text: "text-text-muted" };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function CompanyInitials({ name }: { name: string }) {
  const initials = name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
  return (
    <div className="w-14 h-14 rounded-xl bg-accent-light flex items-center justify-center flex-shrink-0">
      <span className="text-accent font-bold text-lg">{initials}</span>
    </div>
  );
}

export function JobInfo({ job }: Props) {
  const { bg, text } = getScoreBadgeStyle(job.match_score);

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      {/* Header row */}
      <div className="flex items-start gap-4 mb-6">
        <CompanyInitials name={job.company} />

        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-semibold text-text-primary leading-snug">
                {job.title}
              </h1>
              <p className="text-sm text-text-secondary mt-0.5">{job.company}</p>
            </div>

            <div className="flex items-center gap-3 flex-shrink-0">
              <span
                className={`text-sm font-semibold px-3 py-1 rounded-full ${bg} ${text}`}
              >
                {job.match_score}% match
              </span>
              {job.source_url && (
                <a
                  href={job.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 bg-surface border border-border text-text-primary font-medium text-sm px-4 py-2 rounded-md hover:bg-surface-secondary transition-colors"
                >
                  View Job Post
                  <svg
                    className="w-3.5 h-3.5 text-text-muted"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
                    />
                  </svg>
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Info row */}
      <div className="grid grid-cols-4 gap-4">
        <InfoChip
          label="Salary Est."
          value={job.salary ?? "Not listed"}
          icon={
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          }
        />
        <InfoChip
          label="Location"
          value={job.location}
          icon={
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z"
            />
          }
        />
        <InfoChip
          label="Job Type"
          value={job.job_type ?? "Full-time"}
          icon={
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
            />
          }
        />
        <InfoChip
          label="Date Found"
          value={formatDate(job.found_at)}
          icon={
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
            />
          }
        />
      </div>
    </div>
  );
}

function InfoChip({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="bg-surface-secondary rounded-xl p-4">
      <div className="flex items-center gap-2 mb-1">
        <svg
          className="w-4 h-4 text-text-muted flex-shrink-0"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          {icon}
        </svg>
        <span className="text-xs font-medium text-text-secondary uppercase tracking-wide">
          {label}
        </span>
      </div>
      <p className="text-sm font-medium text-text-primary">{value}</p>
    </div>
  );
}
