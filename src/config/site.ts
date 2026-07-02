// Site-wide configuration for CO WORK.CA.
// Edit these values to point the site at your real domain and lead pipeline.

export type LeadFormMode = "demo" | "external" | "supabase";

export const siteConfig = {
  siteUrl: "https://co-work.ca",
  notificationEmail: "hello@co-work.ca",

  // "supabase" → insert into Lovable Cloud `workspace_leads` table (default).
  // "external" → POSTs JSON to leadFormEndpoint (Formspree, Getform, Web3Forms, etc.)
  // "demo"     → no network request; just shows the success state.
  leadFormMode: "supabase" as LeadFormMode,
  leadFormEndpoint: "",

  // Auth (Supabase OTP / passwordless).
  authEnabled: true,
  authProvider: "supabase" as const,
  authRedirectEnglish: "https://co-work.ca/auth/callback",
  authRedirectFrench: "https://co-work.ca/fr/auth/callback",
  dashboardEnglish: "/dashboard",
  dashboardFrench: "/fr/tableau-de-bord",
  loginEnglish: "/login",
  loginFrench: "/fr/connexion",
  signupEnglish: "/signup",
  signupFrench: "/fr/inscription",
};
