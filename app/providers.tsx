"use client";

import { PostHogProvider } from "posthog-js/react";

export function PostHogWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  // Initialize PostHog directly in the provider
  return (
    <PostHogProvider
      apiKey={process.env.NEXT_PUBLIC_POSTHOG_KEY!}
      options={{
        api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST!,
      }}
    >
      {children}
    </PostHogProvider>
  );
}
