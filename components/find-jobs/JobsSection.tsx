"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MATCH_THRESHOLD } from "@/lib/utils";
import type { JobListItem } from "@/types";

const PAGE_SIZE = 20;

type MatchFilter = "all" | "high" | "low";
type SortOption = "score-desc" | "newest" | "oldest";

type Props = {
  jobs: JobListItem[];
};

function getScoreStyle(score: number): {
  barColor: string;
  badgeText: string;
  badgeBg: string;
} {
  if (score >= 90) {
    return {
      barColor: "bg-success",
      badgeText: "text-success-foreground",
      badgeBg: "bg-success-lightest",
    };
  }
  if (score >= MATCH_THRESHOLD) {
    return {
      barColor: "bg-success",
      badgeText: "text-success-foreground",
      badgeBg: "bg-success-light",
    };
  }
  if (score >= 50) {
    return {
      barColor: "bg-warning",
      badgeText: "text-text-primary",
      badgeBg: "bg-surface-secondary",
    };
  }
  return {
    barColor: "bg-text-muted",
    badgeText: "text-text-muted",
    badgeBg: "bg-surface-secondary",
  };
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function JobsSection({ jobs }: Props) {
  const router = useRouter();
  const [textFilter, setTextFilter] = useState("");
  const [matchFilter, setMatchFilter] = useState<MatchFilter>("all");
  const [sort, setSort] = useState<SortOption>("score-desc");
  const [page, setPage] = useState(1);

  const filtered = jobs.filter((job) => {
    const q = textFilter.toLowerCase();
    const matchesText =
      q === "" ||
      job.company.toLowerCase().includes(q) ||
      job.title.toLowerCase().includes(q);
    const matchesScore =
      matchFilter === "all" ||
      (matchFilter === "high" && job.match_score >= MATCH_THRESHOLD) ||
      (matchFilter === "low" && job.match_score < MATCH_THRESHOLD);
    return matchesText && matchesScore;
  });

  const sorted = [...filtered].sort((a, b) => {
    if (sort === "score-desc") return b.match_score - a.match_score;
    if (sort === "newest")
      return new Date(b.found_at).getTime() - new Date(a.found_at).getTime();
    return new Date(a.found_at).getTime() - new Date(b.found_at).getTime();
  });

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = sorted.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const startItem = sorted.length === 0 ? 0 : (currentPage - 1) * PAGE_SIZE + 1;
  const endItem = Math.min(currentPage * PAGE_SIZE, sorted.length);

  const handleTextChange = (value: string) => {
    setTextFilter(value);
    setPage(1);
  };

  const handleMatchFilter = (value: MatchFilter) => {
    setMatchFilter(value);
    setPage(1);
  };

  const handleSort = (value: SortOption) => {
    setSort(value);
    setPage(1);
  };

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1)
    .filter((p) => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
    .reduce<(number | "...")[]>((acc, p, i, arr) => {
      if (i > 0 && p - (arr[i - 1] as number) > 1) acc.push("...");
      acc.push(p);
      return acc;
    }, []);

  return (
    <div className="bg-surface border border-border rounded-2xl shadow-sm overflow-hidden">
      {/* Filter bar */}
      <div className="flex flex-wrap items-center gap-3 px-4 sm:px-6 py-4 border-b border-border">
        <div className="relative flex-1 min-w-[160px] max-w-xs">
          <svg
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted pointer-events-none"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
          <input
            className="w-full bg-surface border border-border rounded-md pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors"
            placeholder="Filter by company or role..."
            value={textFilter}
            onChange={(e) => handleTextChange(e.target.value)}
          />
        </div>

        <select
          className="bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
          value={matchFilter}
          onChange={(e) => handleMatchFilter(e.target.value as MatchFilter)}
        >
          <option value="all">All Matches</option>
          <option value="high">High Match</option>
          <option value="low">Low Match</option>
        </select>

        <select
          className="bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent cursor-pointer"
          value={sort}
          onChange={(e) => handleSort(e.target.value as SortOption)}
        >
          <option value="score-desc">Match Score</option>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
      <table className="w-full min-w-[640px]">
        <thead>
          <tr className="bg-surface-secondary border-b border-border">
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Company
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Role
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Match Score
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Salary Est.
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Source
            </th>
            <th className="px-6 py-3 text-left text-xs font-medium text-text-secondary uppercase tracking-wide">
              Date Found
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {paginated.length === 0 ? (
            <tr>
              <td
                colSpan={6}
                className="px-6 py-12 text-center text-sm text-text-muted"
              >
                {jobs.length === 0
                  ? "No jobs yet. Use the search above to find jobs."
                  : "No jobs match your current filters."}
              </td>
            </tr>
          ) : (
            paginated.map((job) => {
              const { barColor, badgeText, badgeBg } = getScoreStyle(job.match_score);
              return (
                <tr
                  key={job.id}
                  onClick={() => router.push(`/find-jobs/${job.id}`)}
                  className="bg-surface hover:bg-surface-secondary transition-colors cursor-pointer"
                >
                  <td className="px-6 py-4">
                    <span className="text-sm font-semibold text-text-primary">
                      {job.company}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-text-primary">{job.title}</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-24 h-1.5 rounded-full bg-border-light overflow-hidden">
                        <div
                          className={`h-full rounded-full ${barColor}`}
                          style={{ width: `${job.match_score}%` }}
                        />
                      </div>
                      <span
                        className={`text-xs font-semibold px-2 py-0.5 rounded-full ${badgeBg} ${badgeText}`}
                      >
                        {job.match_score}%
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-text-secondary">
                      {job.salary ?? "—"}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {job.source === "search" ? (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-accent-light text-accent">
                        Search
                      </span>
                    ) : (
                      <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-surface-secondary text-text-secondary border border-border">
                        URL
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-text-muted">
                      {formatDate(job.found_at)}
                    </span>
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
      </div>

      {/* Pagination */}
      <div className="flex items-center justify-between px-6 py-4 border-t border-border">
        <p className="text-sm text-text-secondary">
          {sorted.length === 0
            ? "No results"
            : `Showing ${startItem} to ${endItem} of ${sorted.length} results`}
        </p>
        <div className="flex items-center gap-1">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={currentPage === 1}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-text-secondary border border-border rounded-md hover:bg-surface-secondary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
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
            Previous
          </button>

          {pageNumbers.map((item, i) =>
            item === "..." ? (
              <span
                key={`ellipsis-${i}`}
                className="w-8 h-8 flex items-center justify-center text-sm text-text-muted"
              >
                …
              </span>
            ) : (
              <button
                key={item}
                onClick={() => setPage(item as number)}
                className={`w-8 h-8 text-sm rounded-md transition-colors ${
                  item === currentPage
                    ? "bg-accent text-accent-foreground font-medium"
                    : "text-text-secondary border border-border hover:bg-surface-secondary"
                }`}
              >
                {item}
              </button>
            ),
          )}

          <button
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
            className="flex items-center gap-1 px-3 py-1.5 text-sm text-text-secondary border border-border rounded-md hover:bg-surface-secondary transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Next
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
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
