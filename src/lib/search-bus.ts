// Tiny client-side bus so any homepage section can drive the hero marketplace search.
export const SEARCH_EVENT = "cowork:search";

export type SearchRequestDetail = { query: string; category?: string };

/** Fill and run the hero search, then scroll it into view. */
export function requestSearch(detail: SearchRequestDetail) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<SearchRequestDetail>(SEARCH_EVENT, { detail }));
  document.getElementById("top")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
