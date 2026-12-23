import { analyticsAllowed } from "./consent";
// Lightweight analytics shim. Wire to GA / Meta Pixel / etc. later by
// replacing the implementation of `dispatch`. Never include PII here.
type EventProps = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

function dispatch(name: string, props: EventProps) {
  if (typeof window === "undefined" || !analyticsAllowed()) return;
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
  aiSearchSubmitted: "ai_search_submitted",
  aiSearchResult: "ai_search_result",
  aiSearchRequestClicked: "ai_search_request_clicked",
  voiceSearchStarted: "voice_search_started",
  voiceSearchTranscript: "voice_search_transcript",
  voiceResponsePlayed: "voice_response_played",
} as const;

