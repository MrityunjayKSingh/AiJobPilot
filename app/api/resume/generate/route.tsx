import React from "react";
import { NextResponse } from "next/server";
import OpenAI from "openai";
import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  renderToBuffer,
} from "@react-pdf/renderer";
import { createInsforgeServer } from "@/lib/insforge-server";
import type { ProfileFormState, WorkRole } from "@/types";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

// ── Types ──────────────────────────────────────────────────────────────────────

type GeneratedContent = {
  summary: string;
  workExperience: Array<{
    company: string;
    title: string;
    startDate: string;
    endDate: string;
    current: boolean;
    bullets: string[];
  }>;
};

// ── PDF Styles ─────────────────────────────────────────────────────────────────

const s = StyleSheet.create({
  page: {
    padding: 42,
    fontFamily: "Helvetica",
    fontSize: 10,
    color: "#1a1a1a",
  },
  name: { fontSize: 22, fontWeight: "bold", marginBottom: 2 },
  jobTitle: { fontSize: 11, color: "#555", marginBottom: 6 },
  contactRow: { flexDirection: "row", marginBottom: 14, fontSize: 9, color: "#555" },
  contactSep: { marginHorizontal: 8, color: "#ccc" },
  divider: { height: 1, marginVertical: 6 },
  sectionLabel: {
    fontSize: 9,
    fontWeight: "bold",
    color: "#888",
    marginBottom: 5,
    letterSpacing: 1,
  },
  summaryText: { lineHeight: 1.5, color: "#333" },
  skillsRow: { flexDirection: "row", flexWrap: "wrap" },
  skill: { marginRight: 6, marginBottom: 3, color: "#333" },
  skillSep: { color: "#bbb", marginRight: 6 },
  roleBlock: { marginBottom: 10 },
  roleHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  roleTitle: { fontWeight: "bold", fontSize: 10 },
  roleDates: { fontSize: 9, color: "#666" },
  roleCompany: { fontSize: 9, color: "#555", marginBottom: 4 },
  bullet: { flexDirection: "row", marginBottom: 2 },
  bulletDot: { width: 12, color: "#888", fontSize: 10 },
  bulletText: { flex: 1, lineHeight: 1.4, color: "#333" },
  eduRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 1,
  },
  eduDegree: { fontWeight: "bold" },
  eduYear: { fontSize: 9, color: "#666" },
  eduInstitution: { fontSize: 9, color: "#555" },
  section: { marginBottom: 10 },
});

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatDate(ym: string): string {
  if (!ym) return "";
  const [year, month] = ym.split("-");
  if (!month) return year;
  const months = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
  ];
  return `${months[parseInt(month, 10) - 1]} ${year}`;
}

function degreeLabel(d: string): string {
  const map: Record<string, string> = {
    high_school: "High School Diploma",
    associate: "Associate's Degree",
    bachelor: "Bachelor's Degree",
    master: "Master's Degree",
    phd: "PhD",
    bootcamp: "Bootcamp Certificate",
    self_taught: "Self-taught",
  };
  return map[d] ?? d;
}

// ── PDF Component ─────────────────────────────────────────────────────────────

function ResumePDF({
  profile,
  content,
}: {
  profile: ProfileFormState & { email: string };
  content: GeneratedContent;
}) {
  const contactParts: string[] = [];
  if (profile.email) contactParts.push(profile.email);
  if (profile.phone) contactParts.push(profile.phone);
  if (profile.location) contactParts.push(profile.location);
  if (profile.linkedin_url)
    contactParts.push(profile.linkedin_url.replace(/^https?:\/\//, ""));
  if (profile.portfolio_url)
    contactParts.push(profile.portfolio_url.replace(/^https?:\/\//, ""));

  return (
    <Document>
      <Page size="A4" style={s.page}>
        {/* ── Header ── */}
        <Text style={s.name}>{profile.full_name || "Your Name"}</Text>
        {profile.current_title && (
          <Text style={s.jobTitle}>{profile.current_title}</Text>
        )}
        {contactParts.length > 0 && (
          <View style={s.contactRow}>
            {contactParts.map((part, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Text style={s.contactSep}>·</Text>}
                <Text>{part}</Text>
              </React.Fragment>
            ))}
          </View>
        )}

        {/* ── Summary ── */}
        {content.summary && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>PROFESSIONAL SUMMARY</Text>
            <View style={s.divider} />
            <Text style={s.summaryText}>{content.summary}</Text>
          </View>
        )}

        {/* ── Skills ── */}
        {profile.skills.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>SKILLS</Text>
            <View style={s.divider} />
            <View style={s.skillsRow}>
              {profile.skills.map((skill, i) => (
                <React.Fragment key={i}>
                  <Text style={s.skill}>{skill}</Text>
                  {i < profile.skills.length - 1 && (
                    <Text style={s.skillSep}>·</Text>
                  )}
                </React.Fragment>
              ))}
            </View>
          </View>
        )}

        {/* ── Work Experience ── */}
        {content.workExperience.length > 0 && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>WORK EXPERIENCE</Text>
            <View style={s.divider} />
            {content.workExperience.map((role, i) => (
              <View key={i} style={s.roleBlock}>
                <View style={s.roleHeaderRow}>
                  <Text style={s.roleTitle}>{role.title}</Text>
                  <Text style={s.roleDates}>
                    {formatDate(role.startDate)} –{" "}
                    {role.current ? "Present" : formatDate(role.endDate)}
                  </Text>
                </View>
                <Text style={s.roleCompany}>{role.company}</Text>
                {role.bullets.map((b, j) => (
                  <View key={j} style={s.bullet}>
                    <Text style={s.bulletDot}>•</Text>
                    <Text style={s.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}

        {/* ── Education ── */}
        {profile.education.degree && (
          <View style={s.section}>
            <Text style={s.sectionLabel}>EDUCATION</Text>
            <View style={s.divider} />
            <View style={s.eduRow}>
              <Text style={s.eduDegree}>
                {degreeLabel(profile.education.degree)}
                {profile.education.field
                  ? ` · ${profile.education.field}`
                  : ""}
              </Text>
              {profile.education.graduation_year && (
                <Text style={s.eduYear}>{profile.education.graduation_year}</Text>
              )}
            </View>
            {profile.education.institution && (
              <Text style={s.eduInstitution}>
                {profile.education.institution}
              </Text>
            )}
          </View>
        )}
      </Page>
    </Document>
  );
}

// ── Route Handler ─────────────────────────────────────────────────────────────

export async function POST() {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Fetch profile from DB
  const { data: profile, error: profileError } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return NextResponse.json(
      { error: "Profile not found. Please save your profile first." },
      { status: 400 },
    );
  }

  if (!profile.full_name || !profile.current_title) {
    return NextResponse.json(
      { error: "Please fill in your name and job title before generating a resume." },
      { status: 400 },
    );
  }

  // Cast to typed form state
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const p = profile as Record<string, any>;
  const formProfile: ProfileFormState & { email: string } = {
    email: p.email ?? user.email ?? "",
    full_name: p.full_name ?? "",
    phone: p.phone ?? "",
    location: p.location ?? "",
    linkedin_url: p.linkedin_url ?? "",
    portfolio_url: p.portfolio_url ?? "",
    work_authorization: p.work_authorization ?? "",
    current_title: p.current_title ?? "",
    experience_level: p.experience_level ?? "",
    years_experience: p.years_experience != null ? String(p.years_experience) : "",
    skills: p.skills ?? [],
    industries: p.industries ?? [],
    work_experience: (p.work_experience as WorkRole[]) ?? [],
    education: p.education ?? { degree: "", field: "", institution: "", graduation_year: "" },
    job_titles_seeking: p.job_titles_seeking ?? [],
    remote_preference: p.remote_preference ?? "",
    salary_expectation: p.salary_expectation ?? "",
    preferred_locations: p.preferred_locations ?? [],
    cover_letter_tone: p.cover_letter_tone ?? "",
  };

  // GPT-4o: generate polished content
  let content: GeneratedContent;
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      response_format: { type: "json_object" },
      temperature: 0.7,
      max_tokens: 1000,
      messages: [
        {
          role: "system",
          content:
            "You are a professional resume writer. Produce clean, ATS-optimized resume content for a software professional. Use concise, impactful language. Start bullet points with strong action verbs (Led, Built, Designed, Reduced, Increased, Shipped, etc.). Return ONLY valid JSON.",
        },
        {
          role: "user",
          content: `Generate polished resume content from this profile. Return JSON with:
{
  "summary": string (3-4 sentence professional summary highlighting years of experience, key skills, and value proposition),
  "workExperience": [{ "company": string, "title": string, "startDate": string (use the original YYYY-MM value), "endDate": string (use original YYYY-MM or ""), "current": boolean, "bullets": string[] (3-4 achievement-focused bullet points) }]
}

Profile:
Name: ${formProfile.full_name}
Title: ${formProfile.current_title}
Years Experience: ${formProfile.years_experience}
Level: ${formProfile.experience_level}
Skills: ${formProfile.skills.join(", ")}
Industries: ${formProfile.industries.join(", ")}
Work Experience: ${JSON.stringify(formProfile.work_experience)}
Education: ${JSON.stringify(formProfile.education)}`,
        },
      ],
    });

    const raw = response.choices[0]?.message?.content ?? "{}";
    content = JSON.parse(raw) as GeneratedContent;
    if (!content.workExperience) content.workExperience = [];
    if (!content.summary) content.summary = "";
  } catch {
    return NextResponse.json(
      { error: "AI generation failed. Please try again." },
      { status: 500 },
    );
  }

  // Render PDF to buffer
  let pdfBuffer: Buffer;
  try {
    pdfBuffer = await renderToBuffer(
      <ResumePDF profile={formProfile} content={content} />,
    );
  } catch {
    return NextResponse.json(
      { error: "PDF generation failed. Please try again." },
      { status: 500 },
    );
  }

  // Delete existing file to allow re-upload (InsForge storage doesn't auto-upsert)
  await insforge.storage
    .from("resumes")
    .remove(`${user.id}/resume.pdf`);

  // Upload new PDF
  const blob = new Blob([new Uint8Array(pdfBuffer)], { type: "application/pdf" });
  const { data: uploadData, error: uploadError } = await insforge.storage
    .from("resumes")
    .upload(`${user.id}/resume.pdf`, blob);

  if (uploadError || !uploadData) {
    console.error("[resume/generate] upload error:", uploadError);
    return NextResponse.json(
      { error: "Failed to upload generated resume. Please try again." },
      { status: 500 },
    );
  }

  // Update resume_pdf_url in profiles table
  await insforge.database
    .from("profiles")
    .update({
      resume_pdf_url: uploadData.url,
      updated_at: new Date().toISOString(),
    })
    .eq("id", user.id);

  return NextResponse.json({ url: uploadData.url });
}
