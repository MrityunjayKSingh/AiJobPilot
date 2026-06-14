import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { calculateProfileCompletion } from "@/lib/utils";
import { Navbar } from "@/components/layout/Navbar";
import { CompletionIndicator } from "@/components/profile/CompletionIndicator";
import { ProfileClient } from "@/components/profile/ProfileClient";
import type { ProfileFormState } from "@/types";

const EMPTY_PROFILE: ProfileFormState = {
  full_name: "",
  phone: "",
  location: "",
  linkedin_url: "",
  portfolio_url: "",
  work_authorization: "",
  current_title: "",
  experience_level: "",
  years_experience: "",
  skills: [],
  industries: [],
  work_experience: [],
  education: { degree: "", field: "", institution: "", graduation_year: "" },
  job_titles_seeking: [],
  remote_preference: "",
  salary_expectation: "",
  preferred_locations: [],
  cover_letter_tone: "",
};

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function dbToForm(profile: Record<string, any>): ProfileFormState {
  return {
    full_name: profile.full_name ?? "",
    phone: profile.phone ?? "",
    location: profile.location ?? "",
    linkedin_url: profile.linkedin_url ?? "",
    portfolio_url: profile.portfolio_url ?? "",
    work_authorization: profile.work_authorization ?? "",
    current_title: profile.current_title ?? "",
    experience_level: profile.experience_level ?? "",
    years_experience:
      profile.years_experience != null
        ? String(profile.years_experience)
        : "",
    skills: profile.skills ?? [],
    industries: profile.industries ?? [],
    work_experience: profile.work_experience ?? [],
    education: profile.education ?? {
      degree: "",
      field: "",
      institution: "",
      graduation_year: "",
    },
    job_titles_seeking: profile.job_titles_seeking ?? [],
    remote_preference: profile.remote_preference ?? "",
    salary_expectation: profile.salary_expectation ?? "",
    preferred_locations: profile.preferred_locations ?? [],
    cover_letter_tone: profile.cover_letter_tone ?? "",
  };
}

export default async function ProfilePage() {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  const { data: profile } = await insforge.database
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  const formData = profile ? dbToForm(profile) : EMPTY_PROFILE;
  const { percent, missingFields } = calculateProfileCompletion(formData);
  const resumeUrl = profile?.resume_pdf_url as string | undefined;

  return (
    <>
      <Navbar isLoggedIn={true} />
      <main className="w-full bg-background min-h-screen">
        <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 md:px-8 py-6 md:py-8 flex flex-col gap-6">
          <h1 className="text-text-primary font-bold text-2xl">Profile</h1>

          <CompletionIndicator
            completionPercent={percent}
            missingFields={missingFields}
          />

          <ProfileClient
            email={user.email ?? ""}
            initialData={formData}
            existingUrl={resumeUrl}
            userId={user.id}
          />
        </div>
      </main>
    </>
  );
}
