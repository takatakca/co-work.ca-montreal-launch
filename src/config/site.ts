// Site-wide configuration for CO WORK.CA.
// Edit these values to point the site at your real domain and lead pipeline.

export type LeadFormMode = "demo" | "external";

export const siteConfig = {
  siteUrl: "https://co-work.ca",
  notificationEmail: "hello@co-work.ca",

  // "demo"     → no network request; just shows the success state.
  // "external" → POSTs JSON to leadFormEndpoint (Formspree, Getform, Web3Forms, etc.)
  leadFormMode: "demo" as LeadFormMode,
  leadFormEndpoint: "",
};
