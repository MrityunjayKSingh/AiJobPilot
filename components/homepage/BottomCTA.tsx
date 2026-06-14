import Link from "next/link";

export function BottomCTA() {
  return (
    <section className="w-full bg-surface">
      <div className="w-full max-w-[1440px] mx-auto px-6 py-8 pb-20">
        <div
          className="w-full rounded-3xl relative overflow-hidden flex flex-col items-center text-center px-6 sm:px-8 py-14 sm:py-24"
          style={{
            background:
              "linear-gradient(135deg, var(--color-accent) 0%, var(--color-accent-dark) 50%, #3b2fcc 100%)",
          }}
        >
          {/* Decorative blobs */}
          <div
            className="absolute -top-20 -right-20 w-72 h-72 rounded-full pointer-events-none"
            style={{ background: "rgba(255,255,255,0.06)" }}
          />
          <div
            className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full pointer-events-none"
            style={{ background: "rgba(255,255,255,0.05)" }}
          />
          <div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
            style={{ background: "rgba(255,255,255,0.03)" }}
          />

          {/* Content */}
          <div className="relative z-10 flex flex-col items-center">
            <div
              className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-8"
              style={{
                background: "rgba(255,255,255,0.12)",
                border: "1px solid rgba(255,255,255,0.2)",
              }}
            >
              <span
                className="w-1.5 h-1.5 rounded-full inline-block"
                style={{ background: "rgba(255,255,255,0.7)" }}
              />
              <span
                className="font-medium"
                style={{ fontSize: "12px", color: "rgba(255,255,255,0.85)" }}
              >
                Start for free · No credit card required
              </span>
            </div>

            <h2
              className="text-white font-bold mb-5 text-[28px] sm:text-[36px] lg:text-[46px]"
              style={{
                lineHeight: "1.15",
                maxWidth: "620px",
              }}
            >
              Your next job search can feel a lot less overwhelming
            </h2>
            <p
              className="mb-10"
              style={{
                fontSize: "17px",
                lineHeight: "1.7",
                maxWidth: "480px",
                color: "rgba(255,255,255,0.72)",
              }}
            >
              Set up your profile once and let JobPilot handle the searching,
              scoring, and research — so you can focus on the interviews.
            </p>

            <div className="flex flex-wrap justify-center items-center gap-3">
              <Link
                href="/login"
                className="font-semibold px-7 py-3.5 rounded-xl transition-opacity hover:opacity-90"
                style={{
                  fontSize: "15px",
                  background: "rgba(255,255,255,1)",
                  color: "var(--color-accent)",
                }}
              >
                Get Started Free
              </Link>
              <Link
                href="/find-jobs"
                className="font-medium px-7 py-3.5 rounded-xl flex items-center gap-2 transition-colors"
                style={{
                  fontSize: "15px",
                  background: "rgba(255,255,255,0.12)",
                  color: "rgba(255,255,255,1)",
                  border: "1px solid rgba(255,255,255,0.25)",
                }}
              >
                Find Your First Match
                <ArrowRightIcon />
              </Link>
            </div>
          </div>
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
