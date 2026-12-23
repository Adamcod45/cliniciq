"use server";

import { signIn } from "../../auth";

// Only ever send people to onboarding or a page inside the dashboard.
// "/dashboard" itself decides between the doctor and patient dashboards.
const safeTarget = (value?: string | null) => {
  if (value === "/onboarding") return value;
  if (
    value &&
    /^\/dashboard(?:\/(?:doctors|patients)(?:[/?]|$)|$|\?)/.test(value) &&
    !value.includes("//") &&
    !value.includes("\\")
  ) {
    return value;
  }
  return "/dashboard";
};

export async function signInWithGoogle(redirectTo?: string) {
  await signIn("google", { redirectTo: safeTarget(redirectTo) });
}
