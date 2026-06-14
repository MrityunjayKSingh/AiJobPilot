import { NextResponse } from "next/server";
import OpenAI from "openai";
import { createInsforgeServer } from "@/lib/insforge-server";
import type { ProfileFormState } from "@/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function POST() {
  try {
    const insforge = await createInsforgeServer();
    const {
      data: { user },
    } = await insforge.auth.getCurrentUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Download PDF from InsForge Storage — wrap in try/catch because the SDK
    // can throw (not just return { error }) on missing files or permission issues
    let blob: Blob;
    try {
      const { data, error: downloadError } = await insforge.storage
        .from("resumes")
        .download(`${user.id}/resume.pdf`);

      if (downloadError || !data) {
        return NextResponse.json(
          { error: "No resume found. Please upload your PDF first." },
          { status: 400 },
        );
      }
      blob = data;
    } catch {
      return NextResponse.json(
        { error: "No resume found. Please upload your PDF first." },
        { status: 400 },
      );
    }

    // Parse PDF text — require() is lazy (inside handler) so the module-level
    // scope is never polluted; serverExternalPackages in next.config.ts ensures
    // native Node.js require is used at runtime instead of the webpack bundle.
    let extractedText: string;
    try {
      const buffer = Buffer.from(await blob.arrayBuffer());
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const pdfParse = require("pdf-parse") as (
        buf: Buffer,
      ) => Promise<{ text: string }>;
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text ?? "";
    } catch (err) {
      console.error("[profile/extract] pdf-parse error:", err);
      return NextResponse.json(
        {
          error:
            "Could not extract text from this PDF. Please try a different file.",
        },
        { status: 422 },
      );
    }

    if (extractedText.trim().length < 100) {
      return NextResponse.json(
        {
          error:
            "Could not extract text from this PDF. Please try a different file.",
        },
        { status: 422 },
      );
    }

    // GPT-4o structured extraction
    let profile: Partial<ProfileFormState>;
    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        temperature: 0.3,
        max_tokens: 800,
        messages: [
          {
            role: "system",
            content: `You are a resume parser. Extract structured information from the resume text and return ONLY valid JSON. Use empty string "" for missing text fields, empty array [] for missing array fields. Never invent information not present in the resume. For experience_level infer from years of experience: 0-2→junior, 3-5→mid, 6-9→senior, 10+→lead.`,
          },
          {
            role: "user",
            content: `Extract profile information from this resume and return JSON with these exact fields:
{
  "full_name": string,
  "phone": string,
  "location": string (city, state/country),
  "linkedin_url": string,
  "portfolio_url": string (GitHub or personal site URL),
  "current_title": string (most recent job title),
  "experience_level": string (one of: "junior", "mid", "senior", "lead", or ""),
  "years_experience": string (total years as a number string, e.g. "7"),
  "skills": string[] (technical skills listed on resume),
  "industries": string[] (industries worked in, inferred from company types),
  "work_experience": array of up to 3 most recent roles: [{ "company": string, "title": string, "start_date": string (YYYY-MM or ""), "end_date": string (YYYY-MM or ""), "current": boolean, "responsibilities": string (key bullet points as one paragraph) }],
  "education": { "degree": string (one of: "high_school","associate","bachelor","master","phd","bootcamp","self_taught",""), "field": string, "institution": string, "graduation_year": string }
}

Resume text:
${extractedText.slice(0, 4000)}`,
          },
        ],
      });

      const content = response.choices[0]?.message?.content ?? "{}";
      profile = JSON.parse(content) as Partial<ProfileFormState>;
    } catch (err) {
      console.error("[profile/extract] openai error:", err);
      return NextResponse.json(
        { error: "AI extraction failed. Please try again." },
        { status: 500 },
      );
    }

    return NextResponse.json({ profile });
  } catch (err) {
    // Top-level safety net — ensures the response is always JSON, never HTML
    console.error("[profile/extract] unhandled error:", err);
    return NextResponse.json(
      { error: "Server error. Please try again." },
      { status: 500 },
    );
  }
}
