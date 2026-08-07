// Site-wide configuration for CO WORK.CA.
export type LeadFormMode = "demo" | "external" | "supabase";
export type AiSearchMode = "local" | "cloud" | "hybrid";

export const siteConfig = {
  siteUrl: "https://co-work.ca",
  notificationEmail: "hello@co-work.ca",

  leadFormMode: "supabase" as LeadFormMode,
  leadFormEndpoint: "",

  // Auth (Supabase OTP + Google via Lovable Cloud managed OAuth).
  authEnabled: true,
  authProvider: "supabase" as const,
  authMethods: ["otp", "google"] as const,

  // Relative paths — the client builds full URLs from window.location.origin
  // so Lovable preview, localhost, and production co-work.ca all work.
  authRedirectEnglish: "/auth/callback",
  authRedirectFrench: "/fr/auth/callback",

  dashboardEnglish: "/dashboard",
  dashboardFrench: "/fr/tableau-de-bord",
  loginEnglish: "/login",
  loginFrench: "/fr/connexion",
  signupEnglish: "/signup",
  signupFrench: "/fr/inscription",

  adminPath: "/admin/leads",
  adminLoginPath: "/login?redirect=/admin/leads",

  // ---- Smart workspace search (Phase 2A) ----
  // "local"  = deterministic knowledgebase matching (no API key, static-export safe)
  // "cloud"  = server function backed by an AI provider
  // "hybrid" = try cloud, fall back to local
  aiSearchEnabled: true,
  aiSearchMode: "local" as AiSearchMode,
  aiSearchFunctionName: "ai-workspace-search",
  voiceSearchEnabled: true,
  voiceResponseEnabled: true,
};

