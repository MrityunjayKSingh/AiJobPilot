"use server";

import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import { clearAuthCookies } from "@insforge/sdk/ssr";
import { createInsforgeServer } from "@/lib/insforge-server";

export async function logoutAction() {
  const insforge = await createInsforgeServer();
  await insforge.auth.signOut().catch((err: unknown) => {
    console.error("[actions/auth] logoutAction:", err);
  });

  // signOut() only clears in-memory state — cookies stay in the browser.
  // Explicitly delete them so the proxy doesn't redirect /login → /dashboard.
  const cookieStore = await cookies();
  clearAuthCookies(cookieStore);

  redirect("/login");
}
