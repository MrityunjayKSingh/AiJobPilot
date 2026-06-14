import Image from "next/image";
import Link from "next/link";

const STATS = [
  { value: "10+", label: "Jobs per search" },
  { value: "GPT-4o", label: "AI scoring" },
  { value: "< 2 min", label: "To first results" },
];

export function Hero() {
  return (
    <section
      className="w-full relative overflow-hidden"
      style={{
        background:
          "linear-gradient(150deg, var(--color-overlay) 0%, var(--color-accent-dark) 100%)",
      }}
    >
      {/* Decorative blur blobs */}
      <div
        className="absolute -top-40 -right-40 w-[560px] h-[560px] rounded-full pointer-events-none"
        style={{ background: "var(--color-accent)", opacity: 0.1 }}
      />
      <div
        className="absolute top-1/2 -left-28 w-96 h-96 rounded-full pointer-events-none"
        style={{ background: "var(--color-accent)", opacity: 0.07 }}
      />
      <div
        className="absolute bottom-8 right-1/3 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "var(--color-accent-dark)", opacity: 0.18 }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-16 md:pt-24 pb-0 flex flex-col items-center text-center">
        {/* Badge */}
        <div
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-6 md:mb-8"
          style={{
            background: "rgba(124,92,252,0.2)",
            border: "1px solid rgba(124,92,252,0.4)",
          }}
        >
          <span
            className="w-2 h-2 rounded-full inline-block"
            style={{ background: "var(--color-accent-light)" }}
          />
          <span
            className="font-medium"
            style={{ fontSize: "13px", color: "rgba(255,255,255,0.85)" }}
          >
            AI-Powered Job Matching
          </span>
        </div>

        {/* Headline */}
        <h1
          className="text-white font-bold tracking-tight mb-5 text-[32px] sm:text-[44px] lg:text-[62px]"
          style={{ lineHeight: "1.1", maxWidth: "780px" }}
        >
          Job hunting is hard.{" "}
          <span style={{ color: "var(--color-accent-light)" }}>
            Your&nbsp;tools
          </span>{" "}
          shouldn&apos;t be.
        </h1>

        <p
          className="mb-10"
          style={{
            fontSize: "18px",
            lineHeight: "1.7",
            maxWidth: "520px",
            color: "rgba(255,255,255,0.68)",
          }}
        >
          JobPilot finds relevant jobs, scores them against your profile, and
          researches every company — so you arrive at every application fully
          prepared.
        </p>

        {/* CTAs */}
        <div className="flex flex-wrap justify-center items-center gap-3 mb-10 md:mb-14">
          <Link
            href="/login"
            className="font-semibold px-6 py-3 rounded-xl transition-opacity hover:opacity-90"
            style={{
              fontSize: "15px",
              background: "var(--color-accent-foreground)",
              color: "var(--color-accent)",
            }}
          >
            Get Started Free
          </Link>
          <Link
            href="/find-jobs"
            className="font-medium px-6 py-3 rounded-xl flex items-center gap-2 transition-colors"
            style={{
              fontSize: "15px",
              background: "rgba(255,255,255,0.1)",
              color: "rgba(255,255,255,0.9)",
              border: "1px solid rgba(255,255,255,0.2)",
            }}
          >
            Find Your First Match
            <ArrowRightIcon />
          </Link>
        </div>

        {/* Stats row */}
        <div
          className="flex items-center gap-6 md:gap-10 mb-10 md:mb-14"
          style={{
            borderTop: "1px solid rgba(255,255,255,0.1)",
            paddingTop: "20px",
          }}
        >
          {STATS.map(({ value, label }, i) => (
            <div key={label} className="flex items-center gap-10">
              {i > 0 && (
                <div
                  className="w-px h-8"
                  style={{ background: "rgba(255,255,255,0.15)" }}
                />
              )}
              <div className="text-center">
                <p className="text-white font-bold text-xl">{value}</p>
                <p className="text-xs mt-0.5" style={{ color: "rgba(255,255,255,0.45)" }}>
                  {label}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Dashboard screenshot */}
        <div
          className="w-full rounded-t-2xl overflow-hidden"
          style={{
            maxWidth: "1100px",
            border: "1px solid rgba(255,255,255,0.1)",
            borderBottom: "none",
            boxShadow:
              "0 -4px 40px rgba(124,92,252,0.15), 0 32px 80px rgba(0,0,0,0.5)",
          }}
        >
          <Image
            src="/images/dashboard-demo.png"
            alt="JobPilot Dashboard"
            width={1100}
            height={650}
            className="w-full h-auto"
            priority
          />
        </div>
      </div>
    </section>
  );
}

function ArrowRightIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M3 8H13M13 8L9 4M13 8L9 12"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
