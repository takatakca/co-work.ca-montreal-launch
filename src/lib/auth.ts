// Supabase OTP + Google OAuth helpers for CO WORK.CA.
// Never uses service role key. Runs entirely with the publishable/anon client.
import { supabase } from "@/integrations/supabase/client";
// Native Supabase Auth — no Lovable token broker or editor callbacks.
import { siteConfig } from "@/config/site";
import { apiFetch } from "@/lib/api";
import { trackEvent as track } from "@/lib/analytics";
import type { Lang } from "@/i18n/translations";
import { safeRedirect } from "@/lib/safe-redirect";
export { safeRedirect } from "@/lib/safe-redirect";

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

/** Google OAuth using this configured Supabase project's own provider. */
export async function signInWithGoogle(lang: Lang, redirect?: string | null) {
  track("auth_google_started", { lang });
  const safe = safeRedirect(redirect);
  const result = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: getAuthRedirect(lang, safe ?? undefined),
      // Let supabase-js navigate to the provider in a real browser.
      skipBrowserRedirect: false,
    },
  });
  // Keep the existing React login/signup result contract. A URL returned
  // means Supabase started an OAuth redirect. A missing URL must only count
  // as success if the callback/session actually completes.
  return { redirected: Boolean(result.data?.url), error: result.error };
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

/**
 * Navigation role hint only; server routes independently enforce membership.
 * Never use the legacy Supabase public.user_roles or global TAKATAK roles.
 * If canonical Auth or the isolated CO-WORK API is not approved, fail closed.
 */
export async function isAdminOrStaff(userId: string): Promise<boolean> {
  if (!siteConfig.authEnabled || !siteConfig.coworkTenantApiEnabled) return false;
  try {
    const { data, error } = await supabase.auth.getSession();
    const session = data.session;
    if (error || !session || session.user.id !== userId) return false;
    const result = await apiFetch<{ authorized: boolean; role: "staff" | "admin" }>(
      "/api/v1/cowork/me/access",
      { method: "GET", token: session.access_token },
    );
    return result.ok && result.data?.authorized === true &&
      (result.data.role === "staff" || result.data.role === "admin");
  } catch {
    return false;
  }
}
