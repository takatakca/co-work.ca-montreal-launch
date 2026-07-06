// Supabase OTP + Google OAuth helpers for CO WORK.CA.
// Never uses service role key. Runs entirely with the publishable/anon client.
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { siteConfig } from "@/config/site";
import { trackEvent as track } from "@/lib/analytics";
import type { Lang } from "@/i18n/translations";

export type ProfileMetadata = {
  first_name?: string;
  last_name?: string;
  company?: string;
  team_size?: string;
  workspace_interest?: string;
  preferred_language?: Lang;
};

/** Absolute callback URL for the current runtime (localhost, preview, prod). */
export function getAuthRedirect(lang: Lang, extraPath?: string): string {
  const path = lang === "fr" ? siteConfig.authRedirectFrench : siteConfig.authRedirectEnglish;
  const suffix = extraPath ? `?redirect=${encodeURIComponent(extraPath)}` : "";
  if (typeof window !== "undefined") {
    return `${window.location.origin}${path}${suffix}`;
  }
  return `${siteConfig.siteUrl}${path}${suffix}`;
}

export function dashboardPath(lang: Lang): string {
  return lang === "fr" ? siteConfig.dashboardFrench : siteConfig.dashboardEnglish;
}
export function loginPath(lang: Lang): string {
  return lang === "fr" ? siteConfig.loginFrench : siteConfig.loginEnglish;
}
export function signupPath(lang: Lang): string {
  return lang === "fr" ? siteConfig.signupFrench : siteConfig.signupEnglish;
}
export function adminLoginPath(): string {
  return siteConfig.adminLoginPath;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Only permit same-origin relative paths (prevents open-redirect). */
export function safeRedirect(param: string | null | undefined): string | null {
  if (!param) return null;
  if (!param.startsWith("/") || param.startsWith("//")) return null;
  return param;
}

/** Send passwordless magic link + OTP code to an existing user. */
export async function sendLoginOtp(email: string, lang: Lang, redirect?: string | null) {
  track("auth_otp_requested", { mode: "login", lang });
  const safe = safeRedirect(redirect);
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: getAuthRedirect(lang, safe ?? undefined),
    },
  });
  return { error };
}

/** Create account + send magic link with profile metadata attached. */
export async function sendSignupOtp(
  email: string,
  metadata: ProfileMetadata,
  lang: Lang,
  redirect?: string | null,
) {
  track("signup_started", { lang });
  const safe = safeRedirect(redirect);
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: metadata,
      emailRedirectTo: getAuthRedirect(lang, safe ?? undefined),
    },
  });
  if (!error) track("auth_otp_requested", { mode: "signup", lang });
  return { error };
}

/** Google OAuth via Lovable Cloud managed provider. */
export async function signInWithGoogle(lang: Lang, redirect?: string | null) {
  track("auth_google_started", { lang });
  const safe = safeRedirect(redirect);
  const result = await lovable.auth.signInWithOAuth("google", {
    redirect_uri: getAuthRedirect(lang, safe ?? undefined),
  });
  return result;
}

export async function signOut() {
  track("logout_clicked", {});
  await supabase.auth.signOut();
}

export async function getCurrentUser() {
  const { data } = await supabase.auth.getUser();
  return data.user;
}

export async function getSession() {
  const { data } = await supabase.auth.getSession();
  return data.session;
}

/** Safe admin/staff role check. Returns false on any error. */
export async function isAdminOrStaff(userId: string): Promise<boolean> {
  try {
    const { data, error } = await supabase
      .from("user_roles")
      .select("role")
      .eq("user_id", userId);
    if (error) return false;
    const roles = (data ?? []).map((r) => r.role);
    return roles.includes("admin") || roles.includes("staff");
  } catch {
    return false;
  }
}
