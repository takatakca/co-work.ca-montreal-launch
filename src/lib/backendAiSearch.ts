// Backend / hybrid workspace search runner.
// The browser only ever sends the submitted query text — no keys, no audio.
// Every failure path degrades to the local deterministic matcher.
import { siteConfig } from "@/config/site";
import { apiFetch, hasBackend } from "@/lib/api";
import { smartSearch, type SearchResult } from "@/lib/aiSearch";
import type { Lang } from "@/i18n/translations";
import type { ProductSlug, LocationSlug } from "@/data/site-pages";

export type SearchSource = "backend" | "local" | "fallback";

export type WorkspaceSearchOutcome = {
  result: SearchResult;
  source: SearchSource;
  /** Only set when the backend was attempted and failed. */
  backendError?: string;
};

type BackendPayload = {
  answer?: unknown;
  detectedIntent?: unknown;
  recommendations?: unknown;
  confidence?: unknown;
  source?: unknown;
};

// Backend knowledgebase keys -> local catalogue ids.
const PRODUCT_KEY_MAP: Record<string, ProductSlug> = {
  day_pass: "day-pass",
  coworking_membership: "memberships",
  dedicated_desk: "dedicated-desk",
  private_office: "private-office",
  meeting_room: "meeting-rooms",
  virtual_office: "virtual-office",
  event_space: "event-space",
  team_suite: "team-suite",
};

const LOCATION_KEYS: LocationSlug[] = ["downtown-montreal", "old-montreal", "place-ville-marie"];

type NormalizedRec = { kind: "product" | "location"; key: string };

function normalizeRecommendations(input: unknown): NormalizedRec[] {
  if (!Array.isArray(input)) return [];
  return input.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const rec = raw as Record<string, unknown>;
    const kind = rec.kind === "location" ? "location" : rec.kind === "product" ? "product" : null;
    const key = typeof rec.key === "string" ? rec.key : null;
    if (!kind || !key) return [];
    return [{ kind, key }];
  });
}

/** Re-rank the local shortlists using the backend's ordering, keep local card data. */
function mergeWithLocal(local: SearchResult, payload: BackendPayload): SearchResult {
  const recs = normalizeRecommendations(payload.recommendations);
  const productOrder = recs
    .filter((r) => r.kind === "product")
    .map((r) => PRODUCT_KEY_MAP[r.key])
    .filter((id): id is ProductSlug => Boolean(id));
  const locationOrder = recs
    .filter((r) => r.kind === "location")
    .map((r) => r.key as LocationSlug)
    .filter((slug) => LOCATION_KEYS.includes(slug));

  const rank = <T,>(items: T[], order: string[], idOf: (item: T) => string) =>
    [...items].sort((a, b) => {
      const ai = order.indexOf(idOf(a));
      const bi = order.indexOf(idOf(b));
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    });

  const products = productOrder.length
    ? rank(local.products, productOrder, (p) => p.product.id)
    : local.products;
  const locations = locationOrder.length
    ? rank(local.locations, locationOrder, (l) => l.location.slug)
    : local.locations;

  const answer = typeof payload.answer === "string" && payload.answer.trim() ? payload.answer.trim() : local.answer;
  const confidence = typeof payload.confidence === "number" ? payload.confidence : 0;

  return {
    ...local,
    answer,
    products,
    locations,
    confident: local.confident || (confidence > 0 && products.length > 0),
  };
}

/**
 * Run workspace search according to siteConfig.aiSearchMode.
 * local   -> deterministic matcher only
 * backend -> API only (caller surfaces the error when it fails)
 * hybrid  -> API first, automatic local fallback
 */
// Normalize common Spanish workspace terms into the existing bilingual matcher vocabulary.
export function normalizeSpanishWorkspaceQuery(query:string):string {
 const terms: [RegExp,string][] = [
 [/\boficinas? privadas?\b/gi,"private office"],[/\bsalas? de reuniones?\b/gi,"meeting room"],
 [/\bpases? diarios?\b/gi,"day pass"],[/\bescritorios? dedicados?\b/gi,"dedicated desk"],
 [/\boficinas? virtuales?\b/gi,"virtual office"],[/\bespacios? para eventos?\b/gi,"event space"],
 [/\boficinas? para equipos?\b/gi,"team suite"],[/\bpersonas\b/gi,"people"],
 [/\bcentro de montreal\b/gi,"downtown Montreal"],[/\bviejo montreal\b/gi,"Old Montreal"]
 ];
 return terms.reduce((value,[pattern,replacement])=>value.replace(pattern,replacement),query);
}
export async function runWorkspaceSearch(
  query: string,
  lang: Lang,
  sessionId?: string,
): Promise<WorkspaceSearchOutcome> {
  query = normalizeSpanishWorkspaceQuery(query);
  const local = smartSearch(query, lang);
  const mode = siteConfig.aiSearchMode;

  if (mode === "local" || !hasBackend()) {
    return { result: local, source: "local" };
  }

  const response = await apiFetch<BackendPayload>("/api/ai/search", {
    method: "POST",
    timeoutMs: 8000,
    body: JSON.stringify({ query, language: lang, sessionId }),
  });

  if (response.ok && response.data) {
    return { result: mergeWithLocal(local, response.data), source: "backend" };
  }

  return {
    result: local,
    source: "fallback",
    backendError: response.ok ? "empty_response" : response.error,
  };
}
