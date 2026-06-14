"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { CompanyDossier } from "@/types";

type Props = {
  jobId: string;
  company: string;
  dossier: CompanyDossier | null;
};

export function CompanyResearch({ jobId, company, dossier }: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleResearch = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/agent/research", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ jobId }),
      });
      const json: unknown = await res.json();
      const errMsg =
        typeof json === "object" && json !== null && "error" in json
          ? String((json as { error: unknown }).error)
          : "Research failed. Please try again.";
      if (!res.ok) {
        setError(errMsg);
      } else {
        router.refresh();
      }
    } catch {
      setError("Research failed. Please check your connection.");
    }
    setLoading(false);
  };

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-base font-semibold text-text-primary">
          Company Research
        </h2>
        {dossier && (
          <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-success-lightest text-success-foreground">
            Researched
          </span>
        )}
      </div>

      {dossier ? (
        <DossierView dossier={dossier} />
      ) : (
        <EmptyState
          company={company}
          loading={loading}
          error={error}
          onResearch={handleResearch}
        />
      )}
    </div>
  );
}

function EmptyState({
  company,
  loading,
  error,
  onResearch,
}: {
  company: string;
  loading: boolean;
  error: string | null;
  onResearch: () => void;
}) {
  return (
    <div className="flex flex-col items-center py-8 text-center gap-4">
      <div className="w-12 h-12 rounded-xl bg-accent-light flex items-center justify-center">
        <svg
          className="w-6 h-6 text-accent"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
          />
        </svg>
      </div>
      <div>
        <p className="text-sm font-medium text-text-primary mb-1">
          No research yet for {company}
        </p>
        <p className="text-sm text-text-muted max-w-sm">
          Research this company to get a tailored dossier — tech stack, culture,
          why this role exists, and interview prep specific to your profile.
        </p>
      </div>

      <button
        onClick={onResearch}
        disabled={loading}
        className="flex items-center gap-2 bg-accent text-accent-foreground font-medium text-sm px-5 py-2.5 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? (
          <>
            <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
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
            Researching…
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
            Research Company
          </>
        )}
      </button>

      {error && (
        <p className="text-sm text-error font-medium">{error}</p>
      )}
    </div>
  );
}

function DossierView({ dossier }: { dossier: CompanyDossier }) {
  return (
    <div className="flex flex-col gap-6">
      {/* Company Overview */}
      <DossierSection title="Company Overview">
        <p className="text-sm text-text-primary leading-relaxed">
          {dossier.companyOverview}
        </p>
      </DossierSection>

      {/* Tech Stack + Culture */}
      <div className="grid grid-cols-2 gap-6">
        {dossier.techStack && dossier.techStack.length > 0 && (
          <DossierSection title="Tech Stack">
            <div className="flex flex-wrap gap-1.5">
              {dossier.techStack.map((tech) => (
                <span
                  key={tech}
                  className="text-xs font-medium px-2 py-0.5 rounded-full bg-info-lightest text-info-foreground"
                >
                  {tech}
                </span>
              ))}
            </div>
          </DossierSection>
        )}

        {dossier.culture && dossier.culture.length > 0 && (
          <DossierSection title="Culture">
            <BulletList items={dossier.culture} />
          </DossierSection>
        )}
      </div>

      {/* Why This Role */}
      {dossier.whyThisRole && (
        <DossierSection title="Why This Role Exists">
          <p className="text-sm text-text-primary leading-relaxed">
            {dossier.whyThisRole}
          </p>
        </DossierSection>
      )}

      {/* Your Edge + Gaps */}
      <div className="grid grid-cols-2 gap-6">
        {dossier.yourEdge && dossier.yourEdge.length > 0 && (
          <DossierSection title="Your Edge">
            <BulletList items={dossier.yourEdge} accent />
          </DossierSection>
        )}

        {dossier.gapsToAddress && dossier.gapsToAddress.length > 0 && (
          <DossierSection title="Gaps to Address">
            <BulletList items={dossier.gapsToAddress} />
          </DossierSection>
        )}
      </div>

      {/* Smart Questions */}
      {dossier.smartQuestions && dossier.smartQuestions.length > 0 && (
        <DossierSection title="Smart Questions to Ask">
          <BulletList items={dossier.smartQuestions} />
        </DossierSection>
      )}

      {/* Interview Prep */}
      {dossier.interviewPrep && dossier.interviewPrep.length > 0 && (
        <DossierSection title="Interview Prep">
          <BulletList items={dossier.interviewPrep} />
        </DossierSection>
      )}

      {/* Sources */}
      {dossier.sources && dossier.sources.length > 0 && (
        <div className="border-t border-border pt-4">
          <p className="text-xs text-text-muted">
            Sources:{" "}
            {dossier.sources.map((src, i) => (
              <span key={src}>
                <a
                  href={src}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline hover:text-text-secondary transition-colors"
                >
                  {src}
                </a>
                {i < dossier.sources.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
        </div>
      )}
    </div>
  );
}

function DossierSection({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-text-dark mb-2">{title}</h3>
      {children}
    </div>
  );
}

function BulletList({ items, accent }: { items: string[]; accent?: boolean }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li
          key={i}
          className="flex items-start gap-2 text-sm text-text-primary leading-relaxed"
        >
          <span
            className={`mt-1.5 w-1.5 h-1.5 rounded-full flex-shrink-0 ${
              accent ? "bg-success" : "bg-accent"
            }`}
          />
          {item}
        </li>
      ))}
    </ul>
  );
}
