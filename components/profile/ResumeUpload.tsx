"use client";

import { useRef, useState } from "react";
import { insforge } from "@/lib/insforge-client";
import { saveResumeUrl } from "@/actions/profile";

type Props = {
  userId: string;
  existingUrl?: string;
  onExtract: () => void;
  extracting: boolean;
  extractError: string | null;
};

export function ResumeUpload({
  userId,
  existingUrl,
  onExtract,
  extracting,
  extractError,
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(
    existingUrl ? "resume.pdf" : null,
  );
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState<string | null>(null);

  const hasResume = !!(existingUrl || fileName);

  const handleGenerate = async () => {
    setGenerating(true);
    setGenerateError(null);
    try {
      const res = await fetch("/api/resume/generate", { method: "POST" });
      const json = await res.json();
      if (!res.ok) {
        setGenerateError(json.error ?? "Generation failed. Please try again.");
      } else {
        setFileName("resume.pdf");
      }
    } catch {
      setGenerateError("Generation failed. Please try again.");
    }
    setGenerating(false);
  };

  const handleFile = async (file: File) => {
    if (file.type !== "application/pdf") {
      setUploadError("Only PDF files are accepted.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size must be under 10MB.");
      return;
    }

    setUploading(true);
    setUploadError(null);

    const path = `${userId}/resume.pdf`;
    const { data, error: uploadErr } = await insforge.storage
      .from("resumes")
      .upload(path, file);

    if (uploadErr || !data) {
      console.error("[ResumeUpload] upload error:", uploadErr);
      setUploadError("Upload failed. Please try again.");
      setUploading(false);
      return;
    }

    const result = await saveResumeUrl(data.url);
    if (!result.success) {
      setUploadError(result.error ?? "Failed to save resume.");
      setUploading(false);
      return;
    }

    setFileName(file.name);
    setUploading(false);
  };

  const isBusy = uploading || extracting || generating;

  return (
    <div className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
      <h2 className="text-text-primary font-semibold text-base">Resume</h2>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!isBusy) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          const file = e.dataTransfer.files[0];
          if (file && !isBusy) handleFile(file);
        }}
        onClick={() => !isBusy && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-colors ${
          isBusy
            ? "cursor-wait opacity-60 border-border"
            : isDragging
              ? "border-accent bg-accent-muted cursor-pointer"
              : "border-border hover:border-accent hover:bg-accent-muted cursor-pointer"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept=".pdf"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
            e.target.value = "";
          }}
        />
        <div className="w-10 h-10 rounded-full bg-accent-light flex items-center justify-center mb-3">
          {uploading ? (
            <svg
              className="w-5 h-5 text-accent animate-spin"
              fill="none"
              viewBox="0 0 24 24"
            >
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8v8H4z"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5 text-accent"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
              />
            </svg>
          )}
        </div>
        {uploading ? (
          <p className="text-text-secondary text-sm text-center">
            Uploading...
          </p>
        ) : fileName ? (
          <p className="text-text-primary font-medium text-sm text-center break-all">
            {fileName}
          </p>
        ) : (
          <>
            <p className="text-text-primary font-medium text-sm text-center">
              Click to upload or drag and drop
            </p>
            <p className="text-text-muted text-xs mt-1">PDF only · Max 10MB</p>
          </>
        )}
      </div>

      {(uploadError || extractError || generateError) && (
        <p className="text-xs text-error font-medium text-center">
          {uploadError ?? extractError ?? generateError}
        </p>
      )}

      <button
        type="button"
        onClick={() => !isBusy && inputRef.current?.click()}
        disabled={isBusy}
        className="w-full bg-surface border border-border text-text-primary font-medium text-sm px-4 py-2 rounded-md hover:bg-surface-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {uploading ? "Uploading..." : "Select Resume"}
      </button>

      <button
        type="button"
        onClick={onExtract}
        disabled={!hasResume || isBusy}
        className="w-full bg-accent text-accent-foreground font-medium text-sm px-4 py-2 rounded-md hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
      >
        {extracting ? "Extracting..." : "Extract from Resume"}
      </button>

      <button
        type="button"
        onClick={handleGenerate}
        disabled={isBusy}
        className="w-full bg-surface border border-border text-text-primary font-medium text-sm px-4 py-2 rounded-md hover:bg-surface-secondary transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {generating ? "Generating..." : "Generate Resume from Profile"}
      </button>
    </div>
  );
}
