"use client";

import { useState } from "react";
import { ProfileForm } from "@/components/profile/ProfileForm";
import { ResumeUpload } from "@/components/profile/ResumeUpload";
import type { ProfileFormState } from "@/types";

type Props = {
  email: string;
  initialData: ProfileFormState;
  existingUrl: string | undefined;
  userId: string;
};

export function ProfileClient({
  email,
  initialData,
  existingUrl,
  userId,
}: Props) {
  const [extractedData, setExtractedData] =
    useState<Partial<ProfileFormState> | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [extractError, setExtractError] = useState<string | null>(null);

  const handleExtract = async () => {
    setExtracting(true);
    setExtractError(null);
    try {
      const res = await fetch("/api/profile/extract", { method: "POST" });
      const text = await res.text();
      let json: { error?: string; profile?: Partial<ProfileFormState> };
      try {
        json = JSON.parse(text);
      } catch {
        // API returned non-JSON (e.g. Next.js HTML error page)
        console.error("[extract] non-JSON response:", text.slice(0, 300));
        setExtractError("Extraction failed. Please try again.");
        setExtracting(false);
        return;
      }
      if (!res.ok) {
        setExtractError(json.error ?? "Extraction failed. Please try again.");
      } else {
        setExtractedData(json.profile ?? null);
      }
    } catch {
      setExtractError("Extraction failed. Please check your connection.");
    }
    setExtracting(false);
  };

  return (
    <div className="grid grid-cols-[1fr_320px] gap-6">
      <ProfileForm
        email={email}
        initialData={initialData}
        extractedData={extractedData}
      />
      <div className="self-start sticky top-8">
        <ResumeUpload
          userId={userId}
          existingUrl={existingUrl}
          onExtract={handleExtract}
          extracting={extracting}
          extractError={extractError}
        />
      </div>
    </div>
  );
}
