import Image from "next/image";
import Link from "next/link";
import { NavLinks } from "./NavLinks";

type Props = {
  isLoggedIn?: boolean;
};

export function Navbar({ isLoggedIn = false }: Props) {
  return (
    <header className="w-full bg-surface border-b border-border h-16 flex items-center relative z-40">
      <div className="w-full max-w-[1440px] mx-auto px-6 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <Image src="/logo.png" alt="JobPilot" width={36} height={36} />
          <span
            className="text-text-darkest font-bold hidden sm:block"
            style={{ fontSize: "20px", lineHeight: "28px" }}
          >
            jobpilot
          </span>
        </Link>

        <NavLinks isLoggedIn={isLoggedIn} />
      </div>
    </header>
  );
}
