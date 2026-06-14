"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { logoutAction } from "@/actions/auth";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/find-jobs", label: "Find Jobs" },
  { href: "/profile", label: "Profile" },
];

type Props = {
  isLoggedIn?: boolean;
};

export function NavLinks({ isLoggedIn = false }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const ctaButton = isLoggedIn ? (
    <form action={logoutAction}>
      <button
        type="submit"
        className="bg-overlay text-accent-foreground font-medium text-sm px-4 py-2 rounded-lg hover:bg-overlay-dark transition-colors"
      >
        Log out
      </button>
    </form>
  ) : (
    <Link
      href="/login"
      className="bg-overlay text-accent-foreground font-medium text-sm px-4 py-2 rounded-lg hover:bg-overlay-dark transition-colors"
    >
      Start for free
    </Link>
  );

  return (
    <>
      {/* Desktop nav */}
      <nav className="hidden md:flex items-center gap-8">
        {LINKS.map(({ href, label }) => {
          const isActive = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`font-medium text-sm transition-colors pb-0.5 border-b-2 ${
                isActive
                  ? "text-accent border-accent"
                  : "text-text-dark border-transparent hover:text-accent"
              }`}
            >
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Desktop CTA */}
      <div className="hidden md:block">{ctaButton}</div>

      {/* Mobile hamburger button */}
      <button
        className="md:hidden flex flex-col justify-center gap-[5px] w-9 h-9 p-1.5 rounded-md hover:bg-surface-secondary transition-colors"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle menu"
        aria-expanded={open}
      >
        <span
          className={`block w-full h-[2px] bg-text-primary origin-center transition-all duration-200 ${
            open ? "rotate-45 translate-y-[7px]" : ""
          }`}
        />
        <span
          className={`block w-full h-[2px] bg-text-primary transition-all duration-200 ${
            open ? "opacity-0" : ""
          }`}
        />
        <span
          className={`block w-full h-[2px] bg-text-primary origin-center transition-all duration-200 ${
            open ? "-rotate-45 -translate-y-[7px]" : ""
          }`}
        />
      </button>

      {/* Mobile dropdown */}
      {open && (
        <div className="md:hidden absolute top-full left-0 right-0 bg-surface border-b border-border shadow-lg z-50 px-6 py-3 flex flex-col">
          {LINKS.map(({ href, label }) => {
            const isActive = pathname.startsWith(href);
            return (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className={`font-medium text-sm py-3.5 border-b border-border last:border-0 ${
                  isActive ? "text-accent" : "text-text-dark"
                }`}
              >
                {label}
              </Link>
            );
          })}
          <div className="pt-3 pb-1">{ctaButton}</div>
        </div>
      )}
    </>
  );
}
