import { useEffect, useMemo, useRef, useState } from "react";
import { MapPin, X, GitCompareArrows, Link2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { locations } from "@/data/locations";
import { amenityLabel, type AmenityKey } from "@/data/amenities";
import { useT } from "@/i18n/LanguageProvider";
import { listingCopy } from "@/i18n/listings";
import { buildSearchPermalink, readSearchFilters } from "@/lib/search-permalink";
import { LocationCard } from "@/components/site/listing/LocationCard";
import { CompareDialog } from "@/components/site/listing/CompareDialog";
import { ListingEmpty } from "@/components/site/listing/ListingStates";
import {
  ListingFilters, defaultFilters, type FilterState,
} from "@/components/site/listing/ListingFilters";

const MAX_COMPARE = 3;

export function LocationCards() {
  const { lang } = useT();
  const c = listingCopy[lang];
  const [filters, setFilters] = useState<FilterState>(defaultFilters);
  const [shareStatus, setShareStatus] = useState<"idle" | "copied" | "manual">("idle");
  const [manualLink, setManualLink] = useState<string | null>(null);
  const [compare, setCompare] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [limitNotice, setLimitNotice] = useState(false);
  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => { if (noticeTimer.current) clearTimeout(noticeTimer.current); }, []);

  // Keep the sticky compare bar from covering page content (e.g. lead form buttons).
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.body.style.paddingBottom = compare.length > 0 ? "6.5rem" : "";
    return () => { document.body.style.paddingBottom = ""; };
  }, [compare.length]);

  const neighborhoods = useMemo(() => {
    const seen = new Map<string, string>();
    for (const l of locations) seen.set(l.neighborhood.en, l.neighborhood[lang]);
    return [...seen].map(([value, label]) => ({ value, label }));
  }, [lang]);

  const amenityOptions = useMemo(() => {
    const set = new Set<AmenityKey>();
    for (const l of locations) l.amenities.forEach((a) => set.add(a));
    return [...set].sort((a, b) => amenityLabel(a, lang).localeCompare(amenityLabel(b, lang), lang));
  }, [lang]);

  const permalinkOptions = useMemo(() => ({
    neighborhoods: new Set<string>(locations.map((l) => l.neighborhood.en)),
    workspaceTypes: new Set<string>(locations.flatMap((l) => l.workspaceTypes)),
    amenities: new Set<string>(locations.flatMap((l) => l.amenities)),
  }), []);

  // URLs describe search criteria only; no unverified listing becomes bookable.
  // Restore the selection after hydration without coupling it to a provider.
  useEffect(() => {
    if (typeof window === "undefined" || !window.location.search.includes("cw_")) return;
    setFilters(readSearchFilters(window.location.search, defaultFilters, permalinkOptions));
  }, [permalinkOptions]);

  const updateFilters = (next: FilterState) => {
    setFilters(next);
    setShareStatus("idle");
    setManualLink(null);
  };

  const shareSearch = async () => {
    if (typeof window === "undefined") return;
    const link = buildSearchPermalink(
      { origin: window.location.origin, pathname: window.location.pathname },
      filters, defaultFilters, permalinkOptions,
    );
    try {
      if (typeof navigator === "undefined" || !navigator.clipboard?.writeText)
        throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(link);
      setManualLink(null);
      setShareStatus("copied");
    } catch {
      // Functional manual-copy fallback even when Clipboard API is denied.
      setManualLink(link);
      setShareStatus("manual");
    }
  };

  const visible = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const matched = locations.filter((l) => {
      if (filters.neighborhood !== "all" && l.neighborhood.en !== filters.neighborhood) return false;
      if (filters.workspaceType !== "all" && !l.workspaceTypes.includes(filters.workspaceType as never)) return false;
      if (filters.amenity !== "any" && !l.amenities.includes(filters.amenity as AmenityKey)) return false;

      if (filters.teamSize === "solo" && l.maxTeamSize < 1) return false;
      if (filters.teamSize === "small" && l.maxTeamSize < 10) return false;
      if (filters.teamSize === "medium" && l.maxTeamSize < 30) return false;
      if (filters.teamSize === "large" && l.maxTeamSize <= 30) return false;

      if (filters.budget === "low" && l.fromPrice >= 55) return false;
      if (filters.budget === "mid" && (l.fromPrice < 55 || l.fromPrice > 70)) return false;
      if (filters.budget === "quote" && l.prices.privateOffice.en !== "on request") return false;

      if (q) {
        const haystack = [
          l.name[lang], l.neighborhood[lang], l.shortDescription[lang], l.bestFor[lang],
          ...l.amenities.map((a) => amenityLabel(a, lang)),
        ].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    const sorted = [...matched];
    if (filters.sort === "priceAsc") sorted.sort((a, b) => a.fromPrice - b.fromPrice);
    if (filters.sort === "nameAsc") sorted.sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang));
    return sorted;
  }, [filters, lang]);

  const compared = useMemo(
    () => compare.map((id) => locations.find((l) => l.id === id)).filter(Boolean) as typeof locations,
    [compare],
  );

  const showLimitNotice = () => {
    setLimitNotice(true);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setLimitNotice(false), 4000);
  };

  const toggleCompare = (id: string) =>
    setCompare((prev) => {
      if (prev.includes(id)) {
        setLimitNotice(false);
        return prev.filter((i) => i !== id);
      }
      if (prev.length >= MAX_COMPARE) {
        showLimitNotice();
        return prev;
      }
      return [...prev, id];
    });

  return (
    <section id="locations" className="scroll-mt-24 bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-4 md:flex md:justify-between">
          <div className="min-w-0 max-w-2xl">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl">{c.locations.title}</h2>
            <p className="mt-3 text-muted-foreground">{c.locations.sub}</p>
          </div>
          <Button asChild variant="outline" className="shrink-0 self-start rounded-full md:self-auto">
            <a href="#map">{c.locations.viewMap}</a>
          </Button>
        </div>

        <ListingFilters
          lang={lang}
          value={filters}
          onChange={updateFilters}
          neighborhoods={neighborhoods}
          amenityOptions={amenityOptions}
          resultCount={visible.length}
        />

        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <p className="max-w-xl text-xs text-muted-foreground">{c.locations.shareDescription}</p>
          <div className="flex items-center gap-3">
            <span className="text-xs text-muted-foreground" aria-live="polite">
              {shareStatus === "copied" ? c.locations.shareCopied : shareStatus === "manual" ? c.locations.shareManual : ""}
            </span>
            <Button type="button" size="sm" variant="outline" onClick={() => { void shareSearch(); }}
              className="gap-2 rounded-full">
              <Link2 className="h-4 w-4" aria-hidden="true" />
              {c.locations.shareSearch}
            </Button>
          </div>
          {manualLink && (
            <input type="text" readOnly value={manualLink}
              onFocus={(event) => event.currentTarget.select()}
              aria-label={c.locations.shareManual}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs"
            />
          )}
        </div>

        {visible.length === 0 ? (
          <ListingEmpty lang={lang} onReset={() => updateFilters(defaultFilters)} />
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visible.map((loc, i) => (
              <LocationCard
                key={loc.id}
                location={loc}
                lang={lang}
                selected={compare.includes(loc.id)}
                onToggleCompare={toggleCompare}
                eager={i === 0}
              />
            ))}
          </div>
        )}

        {/* Map overview */}
        <div id="map" className="mt-12 grid scroll-mt-24 gap-4 rounded-3xl border border-border bg-card p-6 md:grid-cols-3">
          <div className="relative flex min-h-[280px] items-center justify-center overflow-hidden rounded-2xl bg-[radial-gradient(circle_at_30%_30%,oklch(0.92_0.04_240)_0,oklch(0.96_0.01_80)_60%)] md:col-span-2">
            <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] [background-size:32px_32px]" />
            {locations.map((l, i) => (
              <span
                key={l.id}
                className="absolute flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground shadow-lg ring-4 ring-background"
                style={{ left: `${30 + i * 20}%`, top: `${40 + (i % 2) * 18}%` }}
              >
                {i + 1}
              </span>
            ))}
          </div>
          <div className="space-y-3">
            {locations.map((l, i) => (
              <div key={l.id} className="flex items-start gap-3 rounded-2xl border border-border p-3 text-sm">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {i + 1}
                </span>
                <div className="min-w-0">
                  <div className="truncate font-medium">{l.name[lang]}</div>
                  <div className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                    <MapPin className="h-3 w-3" aria-hidden /> {l.neighborhood[lang]}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky compare bar */}
      {compare.length > 0 && (
        <div className="fixed inset-x-0 bottom-0 z-30 px-3 pb-3 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:pb-4">
          <div className="mx-auto flex max-w-[95vw] items-center gap-3 rounded-2xl bg-primary px-4 py-3 text-primary-foreground shadow-2xl sm:rounded-full">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {compare.length === 1 ? c.compare.barOne : c.compare.barMany(compare.length)}
              </p>
              <p className="text-[11px] opacity-80" aria-live="polite">
                {limitNotice ? c.compare.maxReached : c.compare.hint}
              </p>
            </div>
            <Button
              size="sm"
              onClick={() => setCompareOpen(true)}
              className="ml-auto h-9 shrink-0 gap-1.5 rounded-full bg-accent text-accent-foreground hover:opacity-90"
            >
              <GitCompareArrows className="h-4 w-4" aria-hidden /> {c.compare.open}
            </Button>
            <button
              onClick={() => setCompare([])}
              aria-label={c.compare.clear}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-white/10"
            >
              <X className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>
      )}

      <CompareDialog
        open={compareOpen}
        onOpenChange={setCompareOpen}
        items={compared}
        lang={lang}
        onRemove={(id) => setCompare((prev) => prev.filter((i) => i !== id))}
      />
    </section>
  );
}
