import { Search, SlidersHorizontal, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { amenityLabel, type AmenityKey } from "@/data/amenities";
import { products } from "@/data/products";
import type { Lang } from "@/i18n/translations";
import { listingCopy } from "@/i18n/listings";

export type TeamSize = "any" | "solo" | "small" | "medium" | "large";
export type Budget = "any" | "low" | "mid" | "quote";
export type SortKey = "recommended" | "priceAsc" | "ratingDesc" | "nameAsc";

export type FilterState = {
  query: string;
  neighborhood: string;
  workspaceType: string;
  teamSize: TeamSize;
  amenity: string;
  budget: Budget;
  sort: SortKey;
};

export const defaultFilters: FilterState = {
  query: "",
  neighborhood: "all",
  workspaceType: "all",
  teamSize: "any",
  amenity: "any",
  budget: "any",
  sort: "recommended",
};

export type Chip = { key: keyof FilterState; label: string };

type Props = {
  lang: Lang;
  value: FilterState;
  onChange: (next: FilterState) => void;
  neighborhoods: { value: string; label: string }[];
  amenityOptions: AmenityKey[];
  resultCount: number;
};

export function ListingFilters({ lang, value, onChange, neighborhoods, amenityOptions, resultCount }: Props) {
  const c = listingCopy[lang];
  const f = c.filters;
  const set = <K extends keyof FilterState>(key: K, v: FilterState[K]) => onChange({ ...value, [key]: v });

  const chips: Chip[] = [];
  if (value.query.trim()) chips.push({ key: "query", label: `"${value.query.trim()}"` });
  if (value.neighborhood !== "all") {
    chips.push({ key: "neighborhood", label: neighborhoods.find((n) => n.value === value.neighborhood)?.label ?? value.neighborhood });
  }
  if (value.workspaceType !== "all") {
    const p = products.find((x) => x.id === value.workspaceType);
    if (p) chips.push({ key: "workspaceType", label: p.name[lang] });
  }
  if (value.teamSize !== "any") chips.push({ key: "teamSize", label: f.teamOptions[value.teamSize] });
  if (value.amenity !== "any") chips.push({ key: "amenity", label: amenityLabel(value.amenity as AmenityKey, lang) });
  if (value.budget !== "any") chips.push({ key: "budget", label: f.budgetOptions[value.budget] });

  const clearChip = (key: keyof FilterState) => onChange({ ...value, [key]: defaultFilters[key] });
  const reset = () => onChange(defaultFilters);

  return (
    <div className="mb-8">
      <div className="rounded-3xl border border-border bg-card p-3 sm:p-4 shadow-sm">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <input
            type="text"
            value={value.query}
            onChange={(e) => set("query", e.target.value)}
            placeholder={f.search}
            aria-label={f.searchAria}
            className="h-13 w-full rounded-2xl border border-input bg-background py-3.5 pl-11 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
          />
        </div>

        <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
          <Select value={value.neighborhood} onValueChange={(v) => set("neighborhood", v)}>
            <SelectTrigger className="h-12 rounded-2xl" aria-label={f.neighborhood}>
              <SelectValue placeholder={f.neighborhood} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{f.all}</SelectItem>
              {neighborhoods.map((n) => <SelectItem key={n.value} value={n.value}>{n.label}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={value.workspaceType} onValueChange={(v) => set("workspaceType", v)}>
            <SelectTrigger className="h-12 rounded-2xl" aria-label={f.workspaceType}>
              <SelectValue placeholder={f.workspaceType} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">{f.allTypes}</SelectItem>
              {products.map((p) => <SelectItem key={p.id} value={p.id}>{p.name[lang]}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={value.teamSize} onValueChange={(v) => set("teamSize", v as TeamSize)}>
            <SelectTrigger className="h-12 rounded-2xl" aria-label={f.teamSize}>
              <SelectValue placeholder={f.teamSize} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">{f.anyTeam}</SelectItem>
              <SelectItem value="solo">{f.teamOptions.solo}</SelectItem>
              <SelectItem value="small">{f.teamOptions.small}</SelectItem>
              <SelectItem value="medium">{f.teamOptions.medium}</SelectItem>
              <SelectItem value="large">{f.teamOptions.large}</SelectItem>
            </SelectContent>
          </Select>

          <Select value={value.amenity} onValueChange={(v) => set("amenity", v)}>
            <SelectTrigger className="h-12 rounded-2xl" aria-label={f.amenity}>
              <SelectValue placeholder={f.amenity} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">{f.anyAmenity}</SelectItem>
              {amenityOptions.map((a) => <SelectItem key={a} value={a}>{amenityLabel(a, lang)}</SelectItem>)}
            </SelectContent>
          </Select>

          <Select value={value.budget} onValueChange={(v) => set("budget", v as Budget)}>
            <SelectTrigger className="h-12 rounded-2xl" aria-label={f.budget}>
              <SelectValue placeholder={f.budget} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="any">{f.anyBudget}</SelectItem>
              <SelectItem value="low">{f.budgetOptions.low}</SelectItem>
              <SelectItem value="mid">{f.budgetOptions.mid}</SelectItem>
              <SelectItem value="quote">{f.budgetOptions.quote}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          <span className="font-semibold text-foreground">
            {resultCount === 1 ? f.resultsOne : f.resultsMany(resultCount)}
          </span>
        </p>

        {chips.length > 0 && (
          <ul className="flex flex-wrap items-center gap-2" aria-label={f.filtersLabel}>
            {chips.map((chip) => (
              <li key={chip.key}>
                <button
                  type="button"
                  onClick={() => clearChip(chip.key)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary text-secondary-foreground px-3 py-1.5 text-xs font-medium transition-colors hover:bg-primary hover:text-primary-foreground"
                >
                  {chip.label}
                  <X className="h-3 w-3" />
                </button>
              </li>
            ))}
            <li>
              <button
                type="button"
                onClick={reset}
                className="text-xs font-semibold text-brand underline underline-offset-4 hover:opacity-80 px-1"
              >
                {f.clearAll}
              </button>
            </li>
          </ul>
        )}

        <div className="ml-auto flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" aria-hidden />
          <Select value={value.sort} onValueChange={(v) => set("sort", v as SortKey)}>
            <SelectTrigger className="h-10 w-[190px] rounded-full" aria-label={f.sort}>
              <SelectValue placeholder={f.sort} />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="recommended">{f.sortOptions.recommended}</SelectItem>
              <SelectItem value="priceAsc">{f.sortOptions.priceAsc}</SelectItem>
              <SelectItem value="ratingDesc">{f.sortOptions.ratingDesc}</SelectItem>
              <SelectItem value="nameAsc">{f.sortOptions.nameAsc}</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Button onClick={reset} variant="ghost" className="sr-only focus:not-sr-only">
        {f.reset}
      </Button>
    </div>
  );
}
