import { redirect } from "next/navigation";

// OAuth is now handled by /api/auth/callback route handler.
// This page is kept as a fallback only.
export default function CallbackPage() {
  redirect("/dashboard");
}

