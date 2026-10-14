// Site-wide configuration for CO WORK.CA.
export type LeadFormMode = "backend" | "supabase" | "external" | "demo";
export type AiSearchMode = "local" | "backend" | "hybrid";
export type BackendMode = "local" | "remote" | "hybrid";
export type BookingRequestMode = "backend" | "supabase" | "demo";

// Set at build time (e.g. VITE_API_BASE_URL=https://api.co-work.ca bun run build).
// Empty means "no backend deployed yet" and every feature falls back safely.
const apiBaseUrl =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) || "";

// OFF by default. Only the business owner may approve exact real-world
// locations, prices, inventory, image rights and public SEO indexing.
const inventoryVerified =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_COWORK_INVENTORY_VERIFIED === "true");

// Public forms must not take inquiries about unverified sample offices.
// Separate CO-WORK API/tenant RLS, verified inventory and an opt-in are all
// required. The API can still be E2E-tested independently in staging.
const coworkTenantApiEnabled = inventoryVerified && Boolean(apiBaseUrl) &&
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_COWORK_LEADS_API_ENABLED === "true");

// Inventory approval does NOT authorize OTP/OAuth or migrate historical accounts.
// Sign-in requires its own explicit owner-reviewed provider and account mapping.
const authProviderVerified =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_COWORK_AUTH_VERIFIED === "true");

// Historical externally hosted leads are NOT the verified TAKATAK V1 tenant
// database. Explicitly opt in only for a controlled legacy migration run;
// new preview builds must not silently write customer information there.
const legacyLeadsEnabled =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_COWORK_LEGACY_LEADS_ENABLED === "true");

export const siteConfig = {
  siteUrl: "https://co-work.ca",
  // No public contact mailbox is provided: customer inquiries use the online form.
  notificationEmail: "",

  // ---- Backend (Phase 2B) ----
  apiBaseUrl,
  coworkTenantApiEnabled,
  inventoryVerified,
  authProviderVerified,
  legacyLeadsEnabled,
  backendMode: (apiBaseUrl ? "hybrid" : "local") as BackendMode,

  // The historical Supabase lead table is opt-in, never a default fallback.
  leadFormMode: (coworkTenantApiEnabled ? "backend" : legacyLeadsEnabled ? (apiBaseUrl ? "backend" : "supabase") : "demo") as LeadFormMode,
  leadFormEndpoint: "",
  // A URL-only switch cannot turn on booking: tenant API implements lead
  // requests, not a transactional room/calendar reservation endpoint.
  bookingRequestMode: "demo" as BookingRequestMode,

  // Auth (Supabase OTP + first-party Google OAuth; exact provider must be verified before production).
  // Keep visual routes visible without issuing OTPs against unverified historical auth.
  authEnabled: inventoryVerified && authProviderVerified,
  authProvider: "supabase" as const,
  authMethods: ["otp", "google"] as const,

  // Relative paths — the client builds full URLs from window.location.origin
  // so localhost, an HTTPS staging host and production co-work.ca can be supported.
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

  // ---- Smart workspace search ----
  // "local"   = deterministic knowledgebase matching (no API key, static-export safe)
  // "backend" = Node/Prisma API only
  // "hybrid"  = try backend, fall back to local
  aiSearchEnabled: true,
  aiSearchMode: (apiBaseUrl ? "hybrid" : "local") as AiSearchMode,
  aiSearchFunctionName: "ai-workspace-search",
  voiceSearchEnabled: true,
  voiceResponseEnabled: true,
};
