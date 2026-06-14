"use client";

import { useState } from "react";
import Image from "next/image";

const FEATURES = [
  "Searches Adzuna and scores every job 0–100 against your actual skills",
  "Researches companies so you walk in knowing their stack and culture",
  "Tracks everything on a clean analytics dashboard",
];

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOAuthLogin = (provider: string) => {
    setIsLoading(true);
    setError(null);
    window.location.href = `/api/auth/initiate?provider=${provider}`;
  };

  return (
    <div className="min-h-screen flex">
      {/* ── Left panel — brand ── */}
      <div
        className="hidden lg:flex lg:w-[46%] flex-col justify-between p-14 relative overflow-hidden"
        style={{
          background:
            "linear-gradient(150deg, var(--color-overlay) 0%, var(--color-accent-dark) 100%)",
        }}
      >
        {/* Decorative blobs */}
        <div
          className="absolute -top-24 -right-24 w-80 h-80 rounded-full pointer-events-none"
          style={{ background: "var(--color-accent)", opacity: 0.18 }}
        />
        <div
          className="absolute -bottom-16 -left-16 w-64 h-64 rounded-full pointer-events-none"
          style={{ background: "var(--color-accent-dark)", opacity: 0.22 }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full pointer-events-none"
          style={{ background: "var(--color-accent)", opacity: 0.06 }}
        />

        {/* Logo */}
        <div className="flex items-center gap-3 relative z-10">
          <Image src="/logo.png" alt="JobPilot" width={42} height={42} />
          <span className="text-white font-bold text-xl tracking-tight">
            jobpilot
          </span>
        </div>

        {/* Copy */}
        <div className="relative z-10">
          <div
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 mb-6"
            style={{
              background: "rgba(124,92,252,0.25)",
              border: "1px solid rgba(124,92,252,0.4)",
            }}
          >
            <span
              className="w-1.5 h-1.5 rounded-full inline-block"
              style={{ background: "var(--color-accent-light)" }}
            />
            <span className="text-white/80 font-medium" style={{ fontSize: "12px" }}>
              AI-Powered Job Matching
            </span>
          </div>

          <h1
            className="text-white font-bold leading-tight mb-4"
            style={{ fontSize: "38px" }}
          >
            Your next role
            <br />
            starts here.
          </h1>
          <p className="text-white/65 text-base leading-relaxed mb-10 max-w-xs">
            AI-powered job hunting that finds, scores, and researches
            opportunities — so you show up to every application fully prepared.
          </p>

          <div className="flex flex-col gap-4">
            {FEATURES.map((feature) => (
              <div key={feature} className="flex items-start gap-3">
                <div
                  className="mt-0.5 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center"
                  style={{ background: "rgba(124,92,252,0.35)" }}
                >
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <path
                      d="M2 5l2.5 2.5L8 2.5"
                      stroke="white"
                      strokeWidth="1.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <span className="text-white/75 text-sm leading-relaxed">
                  {feature}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Testimonial */}
        <div
          className="relative z-10 rounded-2xl p-5"
          style={{ background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.1)" }}
        >
          <p className="text-white/70 text-sm leading-relaxed mb-4 italic">
            &ldquo;I got my last offer within two weeks of using JobPilot. The company
            research dossier was what made the difference in my interviews.&rdquo;
          </p>
          <div className="flex items-center gap-3">
            <div
              className="w-9 h-9 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0"
              style={{ background: "var(--color-accent)" }}
            >
              A
            </div>
            <div>
              <p className="text-white text-sm font-semibold">Alex Chen</p>
              <p className="text-white/45 text-xs">Senior Engineer · Stripe</p>
            </div>
          </div>
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 py-12 bg-background">
        {/* Mobile logo */}
        <div className="flex lg:hidden items-center gap-2.5 mb-10">
          <Image src="/logo.png" alt="JobPilot" width={38} height={38} />
          <span className="text-text-darkest font-bold text-xl">jobpilot</span>
        </div>

        <div className="w-full max-w-[360px]">
          {/* Heading */}
          <div className="mb-8">
            <h2 className="text-text-primary font-bold text-2xl mb-2">
              Welcome to JobPilot
            </h2>
            <p className="text-text-secondary text-sm leading-relaxed">
              Sign in to start discovering your perfect job match
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => handleOAuthLogin("google")}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 bg-surface border border-border rounded-xl px-4 py-3.5 text-text-primary font-medium text-sm hover:bg-surface-secondary disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              style={{ boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}
            >
              <GoogleIcon />
              Continue with Google
            </button>

            <button
              onClick={() => handleOAuthLogin("github")}
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-3 rounded-xl px-4 py-3.5 text-white font-medium text-sm disabled:opacity-50 disabled:cursor-not-allowed transition-opacity hover:opacity-90"
              style={{
                background: "var(--color-overlay)",
                boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
              }}
            >
              <GitHubIcon />
              Continue with GitHub
            </button>
          </div>

          {/* Divider */}
          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-border" />
            <span className="text-text-muted text-xs font-medium">
              Secure OAuth sign-in
            </span>
            <div className="flex-1 h-px bg-border" />
          </div>

          {/* Trust badges */}
          <div className="flex items-center justify-center gap-6">
            {[
              { icon: <LockIcon />, label: "No password needed" },
              { icon: <ShieldIcon />, label: "Data is private" },
            ].map(({ icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-1.5 text-text-muted"
                style={{ fontSize: "11px" }}
              >
                {icon}
                {label}
              </div>
            ))}
          </div>

          {/* Error */}
          {error && (
            <div className="mt-5 border rounded-xl px-4 py-3 text-sm text-center" style={{ background: "#fef2f2", borderColor: "#fecaca", color: "#dc2626" }}>
              {error}
            </div>
          )}

          {/* Terms */}
          <p className="text-text-muted text-xs text-center mt-8 leading-relaxed">
            By signing in you agree to our Terms of Service and Privacy Policy
          </p>
        </div>
      </div>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
        fill="#4285F4"
      />
      <path
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        fill="#34A853"
      />
      <path
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        fill="#FBBC05"
      />
      <path
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        fill="#EA4335"
      />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.374 0 0 5.373 0 12c0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23A11.509 11.509 0 0 1 12 5.803c1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576C20.566 21.797 24 17.3 24 12c0-6.627-5.373-12-12-12z" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

function ShieldIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    </svg>
  );
}
