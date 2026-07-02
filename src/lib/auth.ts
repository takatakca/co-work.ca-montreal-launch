// Supabase OTP / passwordless auth helpers.
// Never uses service role key; only the public anon key via the shared client.
import { supabase } from "@/integrations/supabase/client";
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

/** Returns the OTP email redirect URL for the given language.
 *  Uses window.location.origin during dev / Lovable preview so magic links work locally. */
export function getAuthRedirect(lang: Lang): string {
  const path = lang === "fr" ? "/fr/auth/callback" : "/auth/callback";
  if (typeof window !== "undefined") {
    const origin = window.location.origin;
    if (!origin.startsWith("https://co-work.ca")) return `${origin}${path}`;
  }
  return lang === "fr" ? siteConfig.authRedirectFrench : siteConfig.authRedirectEnglish;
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

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/** Send passwordless magic link + OTP code to existing user (no signup). */
export async function sendLoginOtp(email: string, lang: Lang) {
  track("auth_otp_requested", { mode: "login", lang });
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: false,
      emailRedirectTo: getAuthRedirect(lang),
    },
  });
  return { error };
}

/** Create account + send magic link with profile metadata attached. */
export async function sendSignupOtp(email: string, metadata: ProfileMetadata, lang: Lang) {
  track("signup_started", { lang });
  const { error } = await supabase.auth.signInWithOtp({
    email,
    options: {
      shouldCreateUser: true,
      data: metadata,
      emailRedirectTo: getAuthRedirect(lang),
    },
  });
  if (!error) track("auth_otp_requested", { mode: "signup", lang });
  return { error };
}

export async function signOut() {
  track("logout_clicked", {});
  await supabase.auth.signOut();
}

/** Sanitize a redirect param to prevent open-redirect (must be same-origin absolute path). */
export function safeRedirect(param: string | null | undefined): string | null {
  if (!param) return null;
  if (!param.startsWith("/") || param.startsWith("//")) return null;
  return param;
}
