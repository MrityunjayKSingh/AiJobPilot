import Image from "next/image";

const FEATURE_LIST = [
  {
    title: "Find Jobs Across Platforms",
    description:
      "Search once and let JobPilot discover relevant opportunities from Adzuna — filtered to your exact title and location.",
  },
  {
    title: "Know the Company Before You Apply",
    description:
      "The research agent browses the company's public pages and builds a structured dossier — culture, tech stack, and interview prep — in seconds.",
  },
  {
    title: "Keep Track of Every Application",
    description:
      "Your dashboard shows match scores, recent searches, and company research in one place — no spreadsheets required.",
  },
];

type TagColor = "accent" | "success" | "info";

const RESEARCH_TAGS: { color: TagColor; label: string; description: string }[] = [
  {
    color: "accent",
    label: "AI Prospect Job Matching",
    description:
      "GPT-4o scores every job 0–100 against your actual skills and experience.",
  },
  {
    color: "success",
    label: "Focus on the Right Roles",
    description:
      "High-match jobs are highlighted so you know exactly where to invest your energy.",
  },
  {
    color: "info",
    label: "Interview-Ready in Seconds",
    description:
      "Smart questions, culture insights, and talking points — generated before you apply.",
  },
];

export function Features() {
  return (
    <section className="w-full bg-surface">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-16 md:py-28 flex flex-col gap-16 md:gap-28">
        {/* ── Feature 1 ── */}
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-20">
          {/* Text */}
          <div className="flex-1 flex flex-col gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: "var(--color-accent)" }}
                >
                  01
                </span>
                <div
                  className="h-px flex-1"
                  style={{
                    background:
                      "linear-gradient(to right, var(--color-accent-light), transparent)",
                    maxWidth: "48px",
                  }}
                />
                <span
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Job Discovery
                </span>
              </div>
              <h2
                className="text-text-primary font-bold leading-tight mb-4 text-[26px] lg:text-[38px]"
              >
                Manage Your Job Search
                <br />
                With Ease
              </h2>
              <p
                className="text-text-secondary"
                style={{ fontSize: "16px", lineHeight: "1.7" }}
              >
                Stop switching between job boards and spreadsheets. JobPilot
                handles discovery, scoring, and research in a single workflow.
              </p>
            </div>

            <div className="flex flex-col gap-5">
              {FEATURE_LIST.map((item) => (
                <div key={item.title} className="flex gap-4">
                  <div
                    className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center mt-0.5"
                    style={{ background: "var(--color-accent-light)" }}
                  >
                    <CheckIcon />
                  </div>
                  <div>
                    <p className="text-text-primary font-semibold text-sm mb-1">
                      {item.title}
                    </p>
                    <p className="text-text-secondary text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Image */}
          <div className="flex-1">
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                border: "1px solid var(--color-border)",
                boxShadow: "0 8px 40px rgba(0,0,0,0.08)",
              }}
            >
              <Image
                src="/images/jobs-lists.png"
                alt="Job listings with match scores"
                width={620}
                height={460}
                className="w-full h-auto"
              />
            </div>
          </div>
        </div>

        {/* ── Feature 2 ── */}
        <div className="flex flex-col lg:flex-row items-center gap-10 lg:gap-20">
          {/* Image */}
          <div className="flex-1">
            <div
              className="rounded-2xl overflow-hidden"
              style={{
                border: "1px solid var(--color-border)",
                boxShadow: "0 8px 40px rgba(0,0,0,0.08)",
              }}
            >
              <Image
                src="/images/agnet-log.png"
                alt="AI agent research in action"
                width={620}
                height={460}
                className="w-full h-auto"
              />
            </div>
          </div>

          {/* Text */}
          <div className="flex-1 flex flex-col gap-6">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: "var(--color-accent)" }}
                >
                  02
                </span>
                <div
                  className="h-px flex-1"
                  style={{
                    background:
                      "linear-gradient(to right, var(--color-accent-light), transparent)",
                    maxWidth: "48px",
                  }}
                />
                <span
                  className="text-xs font-medium uppercase tracking-wider"
                  style={{ color: "var(--color-text-muted)" }}
                >
                  Company Research
                </span>
              </div>
              <h2
                className="text-text-primary font-bold leading-tight mb-4 text-[26px] lg:text-[38px]"
              >
                Apply With More
                <br />
                Confidence, Every Time
              </h2>
              <p
                className="text-text-secondary"
                style={{ fontSize: "16px", lineHeight: "1.7" }}
              >
                One click launches the research agent. It browses the company&apos;s
                website, extracts what matters, and gives you a tailored
                briefing — so every application feels informed, not rushed.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {RESEARCH_TAGS.map((tag) => (
                <ResearchTag key={tag.label} {...tag} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
      <path
        d="M2 6l2.5 2.5L10 3"
        stroke="var(--color-accent)"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const colorMap: Record<TagColor, { bg: string; text: string; dot: string }> = {
  accent: { bg: "bg-accent-light", text: "text-accent", dot: "bg-accent" },
  success: {
    bg: "bg-success-lightest",
    text: "text-success-foreground",
    dot: "bg-success",
  },
  info: { bg: "bg-info-lightest", text: "text-info-foreground", dot: "bg-info" },
};

function ResearchTag({
  color,
  label,
  description,
}: {
  color: TagColor;
  label: string;
  description: string;
}) {
  const c = colorMap[color];
  return (
    <div
      className="flex gap-4 p-4 rounded-xl"
      style={{
        background: "var(--color-surface-secondary)",
        border: "1px solid var(--color-border)",
      }}
    >
      <div className="flex-shrink-0 mt-0.5">
        <span
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${c.bg} ${c.text}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${c.dot}`} />
          {label}
        </span>
      </div>
      <p className="text-text-secondary text-sm leading-relaxed">{description}</p>
    </div>
  );
}
