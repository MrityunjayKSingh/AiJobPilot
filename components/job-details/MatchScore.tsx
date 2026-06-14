import { MATCH_THRESHOLD } from "@/lib/utils";
import type { Job } from "@/types";

type Props = {
  job: Job;
};

function getBarColor(score: number): string {
  if (score >= 80) return "bg-success";
  if (score >= 60) return "bg-info";
  return "bg-warning";
}

export function MatchScore({ job }: Props) {
  const barColor = getBarColor(job.match_score);
  const isHighMatch = job.match_score >= MATCH_THRESHOLD;

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      <h2 className="text-base font-semibold text-text-primary mb-4">
        AI Match Reasoning
      </h2>

      {/* Score display */}
      <div className="flex items-center gap-4 mb-6">
        <div className="flex-shrink-0 text-center">
          <span className="text-4xl font-bold text-text-primary">
            {job.match_score}
          </span>
          <span className="text-lg font-semibold text-text-secondary">%</span>
          <p className="text-xs text-text-muted mt-0.5">match score</p>
        </div>
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-xs text-text-secondary">
              {isHighMatch ? "Strong match" : "Partial match"}
            </span>
            <span className="text-xs text-text-muted">{job.match_score}/100</span>
          </div>
          <div className="w-full h-2 rounded-full bg-border-light overflow-hidden">
            <div
              className={`h-full rounded-full ${barColor} transition-all`}
              style={{ width: `${job.match_score}%` }}
            />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="grid grid-cols-2 gap-4 mb-5">
        {/* Matched */}
        <div>
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
            Skills you have
          </p>
          {job.matched_skills && job.matched_skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {job.matched_skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-medium px-2 py-0.5 rounded-full bg-success-lightest text-success-foreground"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-text-muted">None identified</p>
          )}
        </div>

        {/* Missing */}
        <div>
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
            Skills to develop
          </p>
          {job.missing_skills && job.missing_skills.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {job.missing_skills.map((skill) => (
                <span
                  key={skill}
                  className="text-xs font-medium px-2 py-0.5 rounded-full bg-accent-muted text-accent"
                >
                  {skill}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-text-muted">None identified</p>
          )}
        </div>
      </div>

      {/* Reasoning */}
      {job.match_reason && (
        <div className="border-t border-border pt-4">
          <p className="text-xs font-medium text-text-secondary uppercase tracking-wide mb-2">
            Why this score
          </p>
          <p className="text-sm text-text-primary leading-relaxed">
            {job.match_reason}
          </p>
        </div>
      )}
    </div>
  );
}
