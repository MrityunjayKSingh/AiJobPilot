import type { ReactNode } from "react";
import type { Job } from "@/types";

type Props = {
  job: Job;
};

export function JobDescription({ job }: Props) {
  const hasContent =
    job.about_role ||
    (job.responsibilities && job.responsibilities.length > 0) ||
    (job.requirements && job.requirements.length > 0) ||
    (job.nice_to_have && job.nice_to_have.length > 0) ||
    (job.benefits && job.benefits.length > 0) ||
    job.about_company;

  if (!hasContent) return null;

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-6">
      <h2 className="text-base font-semibold text-text-primary">
        Job Description
      </h2>

      {job.about_role && (
        <Section title="About This Role">
          <p className="text-sm text-text-primary leading-relaxed">{job.about_role}</p>
        </Section>
      )}

      {job.responsibilities && job.responsibilities.length > 0 && (
        <Section title="Responsibilities">
          <BulletList items={job.responsibilities} />
        </Section>
      )}

      {job.requirements && job.requirements.length > 0 && (
        <Section title="Requirements">
          <BulletList items={job.requirements} />
        </Section>
      )}

      {job.nice_to_have && job.nice_to_have.length > 0 && (
        <Section title="Nice to Have">
          <BulletList items={job.nice_to_have} />
        </Section>
      )}

      {job.benefits && job.benefits.length > 0 && (
        <Section title="Benefits">
          <BulletList items={job.benefits} />
        </Section>
      )}

      {job.about_company && (
        <Section title="About the Company">
          <p className="text-sm text-text-primary leading-relaxed">{job.about_company}</p>
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-text-dark mb-2">{title}</h3>
      {children}
    </div>
  );
}

function BulletList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {items.map((item, i) => (
        <li key={i} className="flex items-start gap-2 text-sm text-text-primary leading-relaxed">
          <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-accent flex-shrink-0" />
          {item}
        </li>
      ))}
    </ul>
  );
}
