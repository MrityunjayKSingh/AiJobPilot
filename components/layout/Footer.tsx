import Image from "next/image";
import Link from "next/link";

export function Footer() {
  return (
    <footer className="w-full bg-surface border-t border-border">
      <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5">
          <Image src="/logo.png" alt="JobPilot" width={32} height={32} />
          <span className="text-text-darkest font-bold" style={{ fontSize: "16px" }}>
            jobpilot
          </span>
        </Link>

        <nav className="flex items-center gap-6">
          <Link
            href="/dashboard"
            className="text-text-secondary text-sm hover:text-text-primary transition-colors"
          >
            Dashboard
          </Link>
          <Link
            href="/find-jobs"
            className="text-text-secondary text-sm hover:text-text-primary transition-colors"
          >
            Find Jobs
          </Link>
          <Link
            href="/profile"
            className="text-text-secondary text-sm hover:text-text-primary transition-colors"
          >
            Profile
          </Link>
        </nav>

        <p className="text-text-muted text-xs">© 2026 JobPilot. All rights reserved.</p>
      </div>
    </footer>
  );
}
