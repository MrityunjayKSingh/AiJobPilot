"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createInsforgeServer } from "@/lib/insforge-server";
import { calculateProfileCompletion } from "@/lib/utils";
import type { ProfileFormState } from "@/types";

export async function saveProfile(
  formData: ProfileFormState,
): Promise<{ success: boolean; error?: string }> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  const { isComplete } = calculateProfileCompletion(formData);

  try {
    const { error } = await insforge.database.from("profiles").upsert([
      {
        id: user.id,
        email: user.email ?? "",
        full_name: formData.full_name.trim() || null,
        phone: formData.phone.trim() || null,
        location: formData.location.trim() || null,
        linkedin_url: formData.linkedin_url.trim() || null,
        portfolio_url: formData.portfolio_url.trim() || null,
        work_authorization: formData.work_authorization || null,
        current_title: formData.current_title.trim() || null,
        experience_level: formData.experience_level || null,
        years_experience: formData.years_experience
          ? parseInt(formData.years_experience, 10)
          : null,
        skills: formData.skills,
        industries: formData.industries,
        work_experience: formData.work_experience,
        education: formData.education,
        job_titles_seeking: formData.job_titles_seeking,
        remote_preference: formData.remote_preference || null,
        salary_expectation: formData.salary_expectation.trim() || null,
        preferred_locations: formData.preferred_locations,
        cover_letter_tone: formData.cover_letter_tone || null,
        is_complete: isComplete,
        updated_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.error("[actions/profile] saveProfile error:", error);
      return { success: false, error: "Failed to save profile. Please try again." };
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (err) {
    console.error("[actions/profile] saveProfile unexpected:", err);
    return { success: false, error: "Failed to save profile. Please try again." };
  }
}

export async function saveResumeUrl(
  url: string,
): Promise<{ success: boolean; error?: string }> {
  const insforge = await createInsforgeServer();
  const {
    data: { user },
  } = await insforge.auth.getCurrentUser();

  if (!user) redirect("/login");

  try {
    const { error } = await insforge.database.from("profiles").upsert([
      {
        id: user.id,
        email: user.email ?? "",
        resume_pdf_url: url,
        updated_at: new Date().toISOString(),
      },
    ]);

    if (error) {
      console.error("[actions/profile] saveResumeUrl error:", error);
      return { success: false, error: "Failed to save resume URL." };
    }

    revalidatePath("/profile");
    return { success: true };
  } catch (err) {
    console.error("[actions/profile] saveResumeUrl unexpected:", err);
    return { success: false, error: "Failed to save resume URL." };
  }
}
