import Image from "next/image";

export function Testimonial() {
  return (
    <section
      className="w-full relative overflow-hidden"
      style={{
        background:
          "linear-gradient(150deg, var(--color-overlay) 0%, #2a1a8a 100%)",
      }}
    >
      {/* Decorative blobs */}
      <div
        className="absolute -top-24 -left-24 w-80 h-80 rounded-full pointer-events-none"
        style={{ background: "var(--color-accent)", opacity: 0.1 }}
      />
      <div
        className="absolute -bottom-16 -right-16 w-72 h-72 rounded-full pointer-events-none"
        style={{ background: "var(--color-accent-dark)", opacity: 0.15 }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-16 md:py-28 flex flex-col items-center text-center">
        {/* Label */}
        <div
          className="inline-flex items-center gap-2 rounded-full px-4 py-1.5 mb-10"
          style={{
            background: "rgba(124,92,252,0.2)",
            border: "1px solid rgba(124,92,252,0.35)",
          }}
        >
          <StarIcon />
          <span
            className="font-medium"
            style={{ fontSize: "12px", color: "rgba(255,255,255,0.8)" }}
          >
            Loved by job seekers
          </span>
        </div>

        {/* Large quote marks */}
        <div style={{ color: "var(--color-accent)", opacity: 0.5 }}>
          <BigQuoteIcon />
        </div>

        {/* Quote */}
        <blockquote
          className="text-white font-medium mt-6 mb-10 text-[17px] md:text-[22px] lg:text-[24px]"
          style={{
            lineHeight: "1.65",
            maxWidth: "720px",
            color: "rgba(255,255,255,0.92)",
          }}
        >
          &ldquo;I used to spend my evenings copy-pasting resumes. Now I open my
          dashboard to see interviews waiting. It feels like cheating — had 3
          offers on the table simultaneously.&rdquo;
        </blockquote>

        {/* Stars */}
        <div className="flex items-center gap-1 mb-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <svg key={i} width="18" height="18" viewBox="0 0 20 20" fill="none">
              <path
                d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.1l-4.94 2.6.94-5.49-4-3.9 5.53-.8L10 1.5z"
                fill="var(--color-warning)"
              />
            </svg>
          ))}
        </div>

        {/* Author */}
        <div className="flex items-center gap-3">
          <div
            className="w-12 h-12 rounded-full overflow-hidden"
            style={{ border: "2px solid rgba(255,255,255,0.2)" }}
          >
            <Image
              src="/images/user-icon.png"
              alt="Sarah Mitchell"
              width={48}
              height={48}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="text-left">
            <p className="text-white font-semibold text-sm">Sarah Mitchell</p>
            <p className="text-xs" style={{ color: "rgba(255,255,255,0.45)" }}>
              Senior Software Engineer
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}

function BigQuoteIcon() {
  return (
    <svg width="48" height="38" viewBox="0 0 40 32" fill="currentColor">
      <path d="M0 32V19.2C0 14.667 1.067 10.8 3.2 7.6 5.333 4.4 8.533 2.133 12.8.8L15.2 4.8C12.267 5.867 10.133 7.467 8.8 9.6 7.467 11.733 6.8 14.267 6.8 17.2H13.6V32H0ZM22.4 32V19.2C22.4 14.667 23.467 10.8 25.6 7.6 27.733 4.4 30.933 2.133 35.2.8L37.6 4.8C34.667 5.867 32.533 7.467 31.2 9.6 29.867 11.733 29.2 14.267 29.2 17.2H36V32H22.4Z" />
    </svg>
  );
}

function StarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 20 20" fill="none">
      <path
        d="M10 1.5l2.47 5.01 5.53.8-4 3.9.94 5.49L10 14.1l-4.94 2.6.94-5.49-4-3.9 5.53-.8L10 1.5z"
        fill="var(--color-warning)"
      />
    </svg>
  );
}
