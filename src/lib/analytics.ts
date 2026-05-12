// Lightweight analytics shim. Wire to GA / Meta Pixel / etc. later by
// replacing the implementation of `dispatch`. Never include PII here.
type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

function dispatch(name: string, props: EventProps) {
  if (typeof window === "undefined") return;
  // Push to a GTM-style dataLayer if present so wiring later is one line.
  if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push({ event: name, ...props });
  }
  // Dev visibility — kept lightweight in prod.
  if (import.meta.env.DEV) {
    // eslint-disable-next-line no-console
    console.info("[analytics]", name, props);
  }
}

export function trackEvent(name: string, props: EventProps = {}) {
  dispatch(name, props);
}

export const analyticsEvents = {
  leadFormSubmit: "lead_form_submit",
} as const;
