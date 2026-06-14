"use client";

import { useState } from "react";

type SearchResult = {
  jobsFound: number;
  strongMatches: number;
};

export function SearchControls() {
  const [jobTitle, setJobTitle] = useState("");
  const [location, setLocation] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<SearchResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async () => {
    if (!jobTitle.trim()) return;
    setLoading(true);
    setResult(null);
    setError(null);

    try {
      const res = await fetch("/api/agent/find", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobTitle: jobTitle.trim(), location: location.trim() }),
      });
      const text = await res.text();
      let json: { error?: string; jobsFound?: number; savedCount?: number; strongMatches?: number };
      try {
        json = JSON.parse(text);
      } catch {
        console.error("[find-jobs] non-JSON response:", text.slice(0, 300));
        setError("Search failed. Please try again.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError(json.error ?? "Search failed. Please try again.");
      } else {
        setResult({ jobsFound: json.jobsFound ?? 0, strongMatches: json.strongMatches ?? 0 });
        // Reload page so JobsSection shows new results
        window.location.reload();
      }
    } catch {
      setError("Search failed. Please check your connection.");
    }
    setLoading(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-end gap-3">
          {/* Job Title */}
          <div className="flex-1">
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wide mb-1.5">
              Job Title
            </label>
            <div className="relative">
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
                className="w-full bg-surface border border-border rounded-md pl-9 pr-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors disabled:opacity-50"
                placeholder="Frontend Engineer"
                value={jobTitle}
                onChange={(e) => setJobTitle(e.target.value)}
                onKeyDown={handleKeyDown}
                disabled={loading}
              />
            </div>
          </div>

          {/* Location */}
          <div className="flex-1">
            <label className="block text-xs font-medium text-text-secondary uppercase tracking-wide mb-1.5">
              Location
            </label>
            <input
              className="w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors disabled:opacity-50"
              placeholder="Remote, New York..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
            />
          </div>

          {/* Button */}
          <button
            type="button"
            onClick={handleSearch}
            disabled={loading || !jobTitle.trim()}
            className="flex items-center justify-center gap-2 bg-accent text-accent-foreground font-medium text-sm px-5 py-2 rounded-md hover:opacity-90 transition-opacity whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed sm:self-end"
          >
            {loading ? (
              <>
                <svg
                  className="w-4 h-4 animate-spin"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
                  />
                </svg>
                Searching...
              </>
            ) : (
              <>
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
                    d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                  />
                </svg>
                Find Jobs
              </>
            )}
          </button>
        </div>
      </div>

      {/* Success banner */}
      {result && (
        <div className="flex items-center gap-2.5 bg-success-lightest border border-success-light rounded-xl px-4 py-3">
          <svg
            className="w-4 h-4 text-success flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm font-medium text-success-foreground">
            Found {result.jobsFound} jobs and saved {result.strongMatches} strong matches.
          </p>
        </div>
      )}

      {/* Error banner */}
      {error && (
        <div className="flex items-center gap-2.5 bg-surface border border-error rounded-xl px-4 py-3">
          <svg
            className="w-4 h-4 text-error flex-shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <p className="text-sm font-medium text-error">{error}</p>
        </div>
      )}
    </div>
  );
}
