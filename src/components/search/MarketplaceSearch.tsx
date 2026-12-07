import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Search, Sparkles, SlidersHorizontal, AlertTriangle, RotateCcw, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { VoiceSearchButton } from "@/components/ai/VoiceSearchButton";
import { SearchResultsPanel } from "@/components/search/SearchResultsPanel";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { siteConfig } from "@/config/site";
import { categories, categoryStatusLabel } from "@/data/categories";
import { locations } from "@/data/locations";
import { runWorkspaceSearch, type SearchSource } from "@/lib/backendAiSearch";
import type { SearchResult } from "@/lib/aiSearch";
import { trackEvent } from "@/lib/analytics";

const spanishCategories: Record<string,string> = {"coworking":"Coworking","private-office":"Oficinas privadas","meeting-rooms":"Salas de reuniones","day-pass":"Pases diarios","dedicated-desk":"Escritorios dedicados","virtual-office":"Oficinas virtuales","event-space":"Espacios para eventos","team-suite":"Oficinas para equipos","storefront":"Locales comerciales"};
const TEAM_SIZES = ["1", "2-5", "6-10", "11-25", "26-50", "50+"];
const BUDGETS: { id: string; label: { en: string; fr: string }; hint: string }[] = [
  { id: "lt500", label: { en: "Under $500 / mo", fr: "Moins de 500 $ / mois" }, hint: "under $500 per month" },
  { id: "500-1500", label: { en: "$500 – $1,500", fr: "500 $ – 1 500 $" }, hint: "budget between $500 and $1500" },
  { id: "1500-4000", label: { en: "$1,500 – $4,000", fr: "1 500 $ – 4 000 $" }, hint: "budget between $1500 and $4000" },
  { id: "gt4000", label: { en: "$4,000+", fr: "4 000 $ et plus" }, hint: "budget over $4000" },
];

const OWNER_PATTERNS =
  /\b(list (my|our)|i have (a )?space|space to (list|offer|rent out)|operator|landlord|broker|sublet|propri[ée]taire|op[ée]rateur|courtier|louer mon|espace [àa] (proposer|louer))\b/i;

export type MarketplaceSearchProps = {
  /** "hero" = full inline experience, "modal" = compact panel in the header dialog. */
  variant?: "hero" | "modal";
  autoFocus?: boolean;
  onSearched?: () => void;
};

export function MarketplaceSearch({ variant = "hero", autoFocus = false, onSearched }: MarketplaceSearchProps) {
  const { lang } = useT();
  const es = usePreferredLocale(lang) === "es";
  const c = es ? { ...aiCopy[lang].search, suggestionsTitle:"Sugerencias",errorTitle:"Búsqueda no disponible",errorBody:"Inténtalo de nuevo más tarde.",retry:"Reintentar" } : aiCopy[lang].search;
  const compact = variant === "modal";

  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<string>("");
  const [locationSlug, setLocationSlug] = useState<string>("");
  const [teamSize, setTeamSize] = useState<string>("");
  const [budget, setBudget] = useState<string>("");
  const [when, setWhen] = useState<string>("");
  const [showFilters, setShowFilters] = useState(false);

  const [result, setResult] = useState<SearchResult | null>(null);
  const [source, setSource] = useState<SearchSource>("local");
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [ownerIntent, setOwnerIntent] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const placeholder = useMemo(() => es ? "Buscar oficinas y salas en Montreal" : M.search.placeholders[lang][0], [lang,es]);

  useEffect(() => {
    if (autoFocus) inputRef.current?.focus();
  }, [autoFocus]);

  const buildQuery = useCallback(
    (text: string, catId: string, loc: string, team: string, bud: string) => {
      const parts = [text];
      const cat = categories.find((x) => x.id === catId);
      if (cat && cat.status !== "coming_soon") parts.push(cat.intent[lang]);
      const location = locations.find((l) => l.slug === loc);
      if (location) parts.push(location.neighborhood[lang]);
      if (team) parts.push(lang === "fr" ? `équipe de ${team} personnes` : `team of ${team} people`);
      const b = BUDGETS.find((x) => x.id === bud);
      if (b) parts.push(b.hint);
      return parts.filter(Boolean).join(" ").trim();
    },
    [lang],
  );

  const run = useCallback(
    async (rawText: string, overrides?: { category?: string }) => {
      const catId = overrides?.category ?? category;
      const text = rawText.trim();
      const composed = buildQuery(text, catId, locationSlug, teamSize, budget);
      if (!composed) return;

      setSearching(true);
      setError(null);
      setLastQuery(text);
      setOwnerIntent(OWNER_PATTERNS.test(text));
      trackEvent("ai_search_submitted", {
        lang, length: text.length, mode: siteConfig.aiSearchMode,
        category: catId || "any", location: locationSlug || "any", teamSize: teamSize || "any", budget: budget || "any",
      });

      const outcome = await runWorkspaceSearch(composed, lang);

      if (outcome.source === "fallback" && siteConfig.aiSearchMode === "backend") {
        setResult(null);
        setError(outcome.backendError ?? "backend_unavailable");
        setSearching(false);
        trackEvent("ai_search_error", { lang, reason: outcome.backendError ?? "unknown" });
        return;
      }

      setResult(outcome.result);
      setSource(outcome.source);
      setSearching(false);
      onSearched?.();
      trackEvent("ai_search_result", {
        lang,
        source: outcome.source,
        confident: outcome.result.confident,
        product: outcome.result.products[0]?.product.id ?? "none",
      });
      resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    },
    [buildQuery, category, locationSlug, teamSize, budget, lang, onSearched],
  );

  // Deep link support: /?q=private+office+for+6
  useEffect(() => {
    if (typeof window === "undefined" || compact) return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q && q.trim()) { setQuery(q); void run(q); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const selectedCategory = categories.find((x) => x.id === category);
  const comingSoonSelected = selectedCategory?.status === "coming_soon";

  const reset = () => {
    setCategory(""); setLocationSlug(""); setTeamSize(""); setBudget(""); setWhen("");
  };

  if (!siteConfig.aiSearchEnabled) return null;

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => { e.preventDefault(); void run(query); }}
        className="rounded-[1.75rem] border border-border bg-card/95 p-2.5 shadow-[0_30px_80px_-50px_rgba(15,25,55,0.65)] backdrop-blur sm:p-3"
      >
        <label htmlFor={`mkt-q-${variant}`} className="sr-only">{(es ? "Buscar espacios" : M.search.query[lang])}</label>
        <div className="flex items-center gap-2">
          <Search className="ml-2 h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          <Input
            id={`mkt-q-${variant}`}
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={placeholder}
            autoComplete="off"
            className="h-12 border-0 px-0 text-base shadow-none focus-visible:ring-0"
          />
          {siteConfig.voiceSearchEnabled && (
            <VoiceSearchButton
              onTranscript={setQuery}
              onFinalTranscript={(text) => setQuery(text)}
            />
          )}
          <Button
            type="submit"
            size="lg"
            disabled={searching || (!query.trim() && !category && !locationSlug)}
            className="h-12 shrink-0 gap-2 rounded-full px-5"
          >
            {searching ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Sparkles className="h-4 w-4" aria-hidden="true" />}
            <span className="hidden sm:inline">{searching ? (es ? "Buscando…" : M.search.searching[lang]) : (es ? "Buscar" : M.search.submit[lang])}</span>
          </Button>
        </div>

        <div className="mt-2 flex items-center gap-2 border-t border-border/70 px-1 pt-2">
          <div className="-mx-1 flex flex-1 gap-2 overflow-x-auto px-1 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {categories.map((cat) => {
              const active = cat.id === category;
              const soon = cat.status === "coming_soon";
              return (
                <button
                  key={cat.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    const next = active ? "" : cat.id;
                    setCategory(next);
                    if (!soon && (query.trim() || next)) void run(query, { category: next });
                  }}
                  className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-all duration-200 ${
                    active
                      ? "border-brand bg-brand text-brand-foreground shadow-[0_8px_20px_-12px_var(--color-brand)]"
                      : "border-border bg-background text-foreground/75 hover:-translate-y-0.5 hover:border-brand/50 hover:text-foreground"
                  }`}
                >
                  <cat.icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {es ? spanishCategories[cat.id] ?? cat.name[lang] : cat.name[lang]}
                  {soon && <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{es ? "Próximamente" : categoryStatusLabel.coming_soon[lang]}</span>}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-expanded={showFilters}
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border border-border bg-background px-3 text-xs font-medium text-foreground/75 transition-colors hover:text-foreground"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{showFilters ? (es ? "Menos filtros" : M.search.less[lang]) : (es ? "Más filtros" : M.search.more[lang])}</span>
          </button>
        </div>

        {showFilters && (
          <div className="grid gap-3 px-1 pb-1 pt-3 sm:grid-cols-2 lg:grid-cols-4">
            <SelectField
              id="mkt-loc" label={(es ? "Ubicación" : M.search.location[lang])} value={locationSlug} onChange={setLocationSlug}
              options={[{ value: "", label: (es ? "Cualquier ubicación" : M.search.anyLocation[lang]) }, ...locations.map((l) => ({ value: l.slug, label: l.name[lang] }))]}
            />
            <SelectField
              id="mkt-team" label={(es ? "Tamaño del equipo" : M.search.teamSize[lang])} value={teamSize} onChange={setTeamSize}
              options={[{ value: "", label: (es ? "Cualquier tamaño" : M.search.anyTeam[lang]) }, ...TEAM_SIZES.map((t) => ({ value: t, label: t }))]}
            />
            <SelectField
              id="mkt-budget" label={(es ? "Presupuesto" : M.search.budget[lang])} value={budget} onChange={setBudget}
              options={[{ value: "", label: (es ? "Cualquier presupuesto" : M.search.anyBudget[lang]) }, ...BUDGETS.map((b) => ({ value: b.id, label: b.label[lang] }))]}
            />
            <div>
              <Label htmlFor="mkt-when" className="mb-1.5 block text-xs text-muted-foreground">{(es ? "Fecha" : M.search.when[lang])}</Label>
              <Input id="mkt-when" type="date" value={when} onChange={(e) => setWhen(e.target.value)} className="h-11" />
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="button" variant="ghost" size="sm" className="rounded-full" onClick={reset}>
                {(es ? "Restablecer" : M.search.reset[lang])}
              </Button>
            </div>
          </div>
        )}
      </form>

      {comingSoonSelected && (
        <p className="mt-3 rounded-2xl border border-border bg-muted/60 px-4 py-3 text-xs text-muted-foreground">
          {(es ? "Esta categoría aún no está disponible." : M.search.comingSoonNote[lang])}
        </p>
      )}

      {!compact && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-xs text-muted-foreground">{c.suggestionsTitle}:</span>
          {M.search.placeholders[lang].slice(0, 3).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => { setQuery(s); void run(s); }}
              className="rounded-full border border-border bg-background px-3 py-1.5 text-xs text-foreground/75 transition-colors hover:border-brand hover:text-foreground"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <div ref={resultsRef} aria-live="polite">
        {error && (
          <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold">{c.errorTitle}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{c.errorBody}</p>
                <Button type="button" size="sm" variant="outline" className="mt-3 gap-2 rounded-full" onClick={() => void run(lastQuery)}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {c.retry}
                </Button>
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-6">
            <SearchResultsPanel result={result} source={source} lang={lang} ownerIntent={ownerIntent} compact={compact} />
          </div>
        )}
      </div>
    </div>
  );
}

function SelectField({ id, label, value, onChange, options }: {
  id: string; label: string; value: string; onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <Label htmlFor={id} className="mb-1.5 block text-xs text-muted-foreground">{label}</Label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {options.map((o) => <option key={o.value || "any"} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}
