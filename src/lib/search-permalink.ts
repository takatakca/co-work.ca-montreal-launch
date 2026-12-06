/**
 * Bilingual CO-WORK listing search permalinks.
 *
 * Pure and side-effect-free. The filter selection is deliberately encoded in
 * the URL, not persisted to analytics, third-party services or local storage.
 * A link describes search criteria ONLY; it never claims that the referenced
 * illustrative inventory, pricing or booking availability is confirmed.
 */
import type { FilterState, TeamSize, Budget, SortKey } from "@/components/site/listing/ListingFilters";

export type SearchOptions = {
  neighborhoods: ReadonlySet<string>;
  workspaceTypes: ReadonlySet<string>;
  amenities: ReadonlySet<string>;
};

const KEYS = {
  query: "cw_q",
  neighborhood: "cw_area",
  workspaceType: "cw_type",
  teamSize: "cw_team",
  amenity: "cw_feature",
  budget: "cw_budget",
  sort: "cw_sort",
} as const;

const teams: readonly TeamSize[] = ["any", "solo", "small", "medium", "large"];
const budgets: readonly Budget[] = ["any", "low", "mid", "quote"];
const sorts: readonly SortKey[] = ["recommended", "priceAsc", "nameAsc"];
const QUERY_MAX = 80;

function cleanQuery(query: string): string {
  return query.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, QUERY_MAX);
}

export function readSearchFilters(
  search: string, defaults: FilterState, allowed: SearchOptions,
): FilterState {
  // Unexpected/malformed fields are ignored, not executed or reflected.
  const params = new URLSearchParams(search.slice(0, 4096));
  const get = (name: string) => params.get(name) ?? "";
  const query = cleanQuery(get(KEYS.query));
  const neighborhood = get(KEYS.neighborhood);
  const workspaceType = get(KEYS.workspaceType);
  const teamSize = get(KEYS.teamSize);
  const amenity = get(KEYS.amenity);
  const budget = get(KEYS.budget);
  const sort = get(KEYS.sort);
  return {
    query,
    neighborhood: allowed.neighborhoods.has(neighborhood) ? neighborhood : defaults.neighborhood,
    workspaceType: allowed.workspaceTypes.has(workspaceType) ? workspaceType : defaults.workspaceType,
    teamSize: teams.includes(teamSize as TeamSize) ? teamSize as TeamSize : defaults.teamSize,
    amenity: allowed.amenities.has(amenity) ? amenity : defaults.amenity,
    budget: budgets.includes(budget as Budget) ? budget as Budget : defaults.budget,
    sort: sorts.includes(sort as SortKey) ? sort as SortKey : defaults.sort,
  };
}

export function buildSearchPermalink(
  location: { origin: string; pathname: string },
  filters: FilterState,
  defaults: FilterState,
  allowed: SearchOptions,
): string {
  // Always construct from only the origin + pathname. Never echo existing
  // authentication, tracking, sensitive URL params or user-provided hashes.
  // Caller provides the browser's trusted window.location object.
  const url = new URL(location.pathname, location.origin);
  if (url.protocol !== "https:" && url.hostname !== "localhost")
    throw new Error("Search links require HTTPS");
  if (url.username || url.password || url.origin !== location.origin)
    throw new Error("Invalid search link origin");

  const safe = readSearchFilters(
    new URLSearchParams(Object.entries(KEYS).map(([key, name]) => [
      name, String(filters[key as keyof FilterState]),
    ] as [string, string])).toString(),
    defaults, allowed,
  );
  const fields: (keyof FilterState)[] = [
    "query", "neighborhood", "workspaceType", "teamSize", "amenity", "budget", "sort",
  ];
  for (const field of fields) {
    if (safe[field] !== defaults[field])
      url.searchParams.set(KEYS[field], safe[field]);
  }
  url.hash = "locations";
  return url.toString();
}
