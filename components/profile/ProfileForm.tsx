"use client";

import { useEffect, useState } from "react";
import { TagInput } from "@/components/profile/TagInput";
import { saveProfile } from "@/actions/profile";
import type { ProfileFormState, WorkRole, Education } from "@/types";

export type { ProfileFormState };

type Props = {
  email: string;
  initialData: ProfileFormState;
  extractedData?: Partial<ProfileFormState> | null;
};

const input =
  "w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors";
const select =
  "w-full bg-surface border border-border rounded-md px-3 py-2 text-sm text-text-primary focus:outline-none focus:ring-1 focus:ring-accent focus:border-accent transition-colors";
const label = "block text-xs font-medium text-text-secondary uppercase tracking-wide mb-1.5";
const card = "bg-surface border border-border rounded-2xl p-6 shadow-sm";
const sectionHeading = "text-text-primary font-semibold text-base mb-4";

export function ProfileForm({ email, initialData, extractedData }: Props) {
  const [form, setForm] = useState<ProfileFormState>(initialData);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!extractedData) return;
    setForm((prev) => {
      const next = { ...prev };
      for (const [key, value] of Object.entries(extractedData) as [
        keyof ProfileFormState,
        unknown,
      ][]) {
        if (key === "education") {
          const edu = value as ProfileFormState["education"];
          next.education = {
            degree: edu.degree || prev.education.degree,
            field: edu.field || prev.education.field,
            institution: edu.institution || prev.education.institution,
            graduation_year:
              edu.graduation_year || prev.education.graduation_year,
          };
        } else if (key === "work_experience") {
          const roles = value as ProfileFormState["work_experience"];
          if (roles.length > 0) next.work_experience = roles.slice(0, 3);
        } else if (Array.isArray(value)) {
          if (value.length > 0)
            (next as Record<string, unknown>)[key] = value;
        } else if (typeof value === "string" && value.trim()) {
          (next as Record<string, unknown>)[key] = value;
        }
      }
      return next;
    });
    setStatus("idle");
  }, [extractedData]);

  const set = <K extends keyof ProfileFormState>(
    field: K,
    value: ProfileFormState[K],
  ) => setForm((prev) => ({ ...prev, [field]: value }));

  const setEdu = (field: keyof Education, value: string) =>
    setForm((prev) => ({
      ...prev,
      education: { ...prev.education, [field]: value },
    }));

  const setRole = (
    idx: number,
    field: keyof WorkRole,
    value: string | boolean,
  ) =>
    setForm((prev) => {
      const updated = [...prev.work_experience];
      updated[idx] = { ...updated[idx], [field]: value };
      return { ...prev, work_experience: updated };
    });

  const addRole = () => {
    if (form.work_experience.length >= 3) return;
    setForm((prev) => ({
      ...prev,
      work_experience: [
        ...prev.work_experience,
        {
          company: "",
          title: "",
          start_date: "",
          end_date: "",
          current: false,
          responsibilities: "",
        },
      ],
    }));
  };

  const removeRole = (idx: number) =>
    setForm((prev) => ({
      ...prev,
      work_experience: prev.work_experience.filter((_, i) => i !== idx),
    }));

  const handleSave = async () => {
    setSaving(true);
    setStatus("idle");
    setErrorMsg(null);
    const result = await saveProfile(form);
    setSaving(false);
    if (result.success) {
      setStatus("success");
      setTimeout(() => setStatus("idle"), 3000);
    } else {
      setStatus("error");
      setErrorMsg(result.error ?? "Something went wrong.");
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* ── Personal Information ── */}
      <div className={card}>
        <h2 className={sectionHeading}>Personal Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Full Name</label>
            <input
              className={input}
              value={form.full_name}
              onChange={(e) => set("full_name", e.target.value)}
              placeholder="Alex Johnson"
            />
          </div>
          <div>
            <label className={label}>Email</label>
            <input
              className={`${input} bg-surface-secondary text-text-secondary cursor-not-allowed`}
              value={email}
              readOnly
            />
          </div>
          <div>
            <label className={label}>Phone Number</label>
            <input
              className={input}
              value={form.phone}
              onChange={(e) => set("phone", e.target.value)}
              placeholder="+1 (555) 000-0000"
            />
          </div>
          <div>
            <label className={label}>Location</label>
            <input
              className={input}
              value={form.location}
              onChange={(e) => set("location", e.target.value)}
              placeholder="San Francisco, CA"
            />
          </div>
          <div>
            <label className={label}>LinkedIn URL</label>
            <input
              className={input}
              value={form.linkedin_url}
              onChange={(e) => set("linkedin_url", e.target.value)}
              placeholder="https://linkedin.com/in/..."
            />
          </div>
          <div>
            <label className={label}>Portfolio / GitHub</label>
            <input
              className={input}
              value={form.portfolio_url}
              onChange={(e) => set("portfolio_url", e.target.value)}
              placeholder="https://github.com/..."
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Work Authorization</label>
            <select
              className={select}
              value={form.work_authorization}
              onChange={(e) => set("work_authorization", e.target.value)}
            >
              <option value="">Select...</option>
              <option value="citizen">US Citizen</option>
              <option value="permanent_resident">Permanent Resident</option>
              <option value="visa_required">Visa Required</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Professional Information ── */}
      <div className={card}>
        <h2 className={sectionHeading}>Professional Information</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Current Job Title</label>
            <input
              className={input}
              value={form.current_title}
              onChange={(e) => set("current_title", e.target.value)}
              placeholder="Senior Frontend Developer"
            />
          </div>
          <div>
            <label className={label}>Experience Level</label>
            <select
              className={select}
              value={form.experience_level}
              onChange={(e) => set("experience_level", e.target.value)}
            >
              <option value="">Select...</option>
              <option value="junior">Junior</option>
              <option value="mid">Mid</option>
              <option value="senior">Senior</option>
              <option value="lead">Lead</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className={label}>Years of Experience</label>
            <input
              className={input}
              type="number"
              min="0"
              max="50"
              value={form.years_experience}
              onChange={(e) => set("years_experience", e.target.value)}
              placeholder="7"
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Skills</label>
            <TagInput
              values={form.skills}
              onChange={(v) => set("skills", v)}
              placeholder="e.g. React, TypeScript..."
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Industries</label>
            <TagInput
              values={form.industries}
              onChange={(v) => set("industries", v)}
              placeholder="e.g. SaaS, Fintech..."
            />
          </div>
        </div>
      </div>

      {/* ── Work Experience ── */}
      <div className={card}>
        <h2 className={sectionHeading}>Work Experience</h2>
        <div className="flex flex-col gap-6">
          {form.work_experience.map((role, idx) => (
            <div key={idx}>
              {idx > 0 && <div className="border-t border-border mb-6" />}
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-text-secondary">
                  Role {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => removeRole(idx)}
                  className="text-xs text-text-muted hover:text-error transition-colors"
                >
                  Remove
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label}>Company Name</label>
                  <input
                    className={input}
                    value={role.company}
                    onChange={(e) => setRole(idx, "company", e.target.value)}
                    placeholder="Acme Corp"
                  />
                </div>
                <div>
                  <label className={label}>Job Title</label>
                  <input
                    className={input}
                    value={role.title}
                    onChange={(e) => setRole(idx, "title", e.target.value)}
                    placeholder="Senior Engineer"
                  />
                </div>
                <div>
                  <label className={label}>Start Date</label>
                  <input
                    className={input}
                    type="month"
                    value={role.start_date}
                    onChange={(e) =>
                      setRole(idx, "start_date", e.target.value)
                    }
                  />
                </div>
                <div>
                  <label className={label}>End Date</label>
                  <input
                    className={`${input} ${role.current ? "opacity-40 cursor-not-allowed" : ""}`}
                    type="month"
                    value={role.end_date}
                    onChange={(e) => setRole(idx, "end_date", e.target.value)}
                    disabled={role.current}
                  />
                </div>
                <div className="col-span-2 flex items-center gap-2">
                  <input
                    type="checkbox"
                    id={`current-${idx}`}
                    checked={role.current}
                    onChange={(e) =>
                      setRole(idx, "current", e.target.checked)
                    }
                    className="w-4 h-4 rounded border-border"
                    style={{ accentColor: "var(--color-accent)" }}
                  />
                  <label
                    htmlFor={`current-${idx}`}
                    className="text-sm text-text-primary cursor-pointer"
                  >
                    Currently working here
                  </label>
                </div>
                <div className="col-span-2">
                  <label className={label}>Key Responsibilities</label>
                  <textarea
                    className={`${input} resize-none h-24`}
                    value={role.responsibilities}
                    onChange={(e) =>
                      setRole(idx, "responsibilities", e.target.value)
                    }
                    placeholder="Describe your key responsibilities and achievements..."
                  />
                </div>
              </div>
            </div>
          ))}

          {form.work_experience.length < 3 && (
            <button
              type="button"
              onClick={addRole}
              className="flex items-center gap-1.5 text-sm text-accent font-medium hover:opacity-80 transition-opacity w-fit"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 4v16m8-8H4"
                />
              </svg>
              Add Role
            </button>
          )}
        </div>
      </div>

      {/* ── Education ── */}
      <div className={card}>
        <h2 className={sectionHeading}>Education</h2>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className={label}>Highest Degree</label>
            <select
              className={select}
              value={form.education.degree}
              onChange={(e) => setEdu("degree", e.target.value)}
            >
              <option value="">Select...</option>
              <option value="high_school">High School</option>
              <option value="associate">Associate&#39;s</option>
              <option value="bachelor">Bachelor&#39;s</option>
              <option value="master">Master&#39;s</option>
              <option value="phd">PhD</option>
              <option value="bootcamp">Bootcamp</option>
              <option value="self_taught">Self-taught</option>
            </select>
          </div>
          <div>
            <label className={label}>Field of Study</label>
            <input
              className={input}
              value={form.education.field}
              onChange={(e) => setEdu("field", e.target.value)}
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label className={label}>Institution Name</label>
            <input
              className={input}
              value={form.education.institution}
              onChange={(e) => setEdu("institution", e.target.value)}
              placeholder="MIT"
            />
          </div>
          <div>
            <label className={label}>Graduation Year</label>
            <input
              className={input}
              type="number"
              min="1950"
              max="2030"
              value={form.education.graduation_year}
              onChange={(e) => setEdu("graduation_year", e.target.value)}
              placeholder="2018"
            />
          </div>
        </div>
      </div>

      {/* ── Job Preferences ── */}
      <div className={card}>
        <h2 className={sectionHeading}>Job Preferences</h2>
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2">
            <label className={label}>Job Titles Seeking</label>
            <TagInput
              values={form.job_titles_seeking}
              onChange={(v) => set("job_titles_seeking", v)}
              placeholder="e.g. Senior Frontend Engineer..."
            />
          </div>
          <div>
            <label className={label}>Remote Preference</label>
            <select
              className={select}
              value={form.remote_preference}
              onChange={(e) => set("remote_preference", e.target.value)}
            >
              <option value="">Select...</option>
              <option value="remote">Remote</option>
              <option value="onsite">On-site</option>
              <option value="hybrid">Hybrid</option>
              <option value="any">Any</option>
            </select>
          </div>
          <div>
            <label className={label}>Salary Expectation</label>
            <input
              className={input}
              value={form.salary_expectation}
              onChange={(e) => set("salary_expectation", e.target.value)}
              placeholder="$120k - $150k"
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Preferred Locations</label>
            <TagInput
              values={form.preferred_locations}
              onChange={(v) => set("preferred_locations", v)}
              placeholder="e.g. New York, London..."
            />
          </div>
          <div className="col-span-2">
            <label className={label}>Cover Letter Tone</label>
            <select
              className={select}
              value={form.cover_letter_tone}
              onChange={(e) => set("cover_letter_tone", e.target.value)}
            >
              <option value="">Select...</option>
              <option value="formal">Formal</option>
              <option value="casual">Casual</option>
              <option value="enthusiastic">Enthusiastic</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Save ── */}
      <div className="flex items-center justify-end gap-3 border-t border-border pt-4 pb-8">
        {status === "success" && (
          <span className="text-sm text-accent font-medium">
            Profile saved successfully.
          </span>
        )}
        {status === "error" && (
          <span className="text-sm text-error font-medium">{errorMsg}</span>
        )}
        <button
          type="button"
          onClick={handleSave}
          disabled={saving}
          className="bg-accent text-accent-foreground font-medium text-sm px-6 py-2.5 rounded-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </div>
    </div>
  );
}
