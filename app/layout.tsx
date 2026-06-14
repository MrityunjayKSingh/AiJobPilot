import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { PostHogWrapper } from "@/app/providers";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });

export const metadata: Metadata = {
  title: "JobPilot — AI-Powered Job Search",
  description:
    "JobPilot finds, scores, and researches jobs so you can focus on applying to the right ones.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <PostHogWrapper>
      <html lang="en" className={`${inter.variable} h-full antialiased`}>
        <body className="min-h-full flex flex-col">{children}</body>
      </html>
    </PostHogWrapper>
  );
}
