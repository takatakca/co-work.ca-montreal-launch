export const CONSENT_KEY = "cowork.analytics.consent.v1";
export function analyticsAllowed(): boolean {
  try { return typeof window !== "undefined" && localStorage.getItem(CONSENT_KEY) === "accepted"; }
  catch { return false; }
}
