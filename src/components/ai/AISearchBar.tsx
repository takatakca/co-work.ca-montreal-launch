import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Sparkles, Search, Info, RotateCcw, AlertTriangle, Server, Database } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { VoiceSearchButton } from "@/components/ai/VoiceSearchButton";
import { VoiceResponse } from "@/components/ai/VoiceResponse";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";
import { siteConfig } from "@/config/site";
import { matchPercent, type SearchResult } from "@/lib/aiSearch";
import { runWorkspaceSearch, type SearchSource } from "@/lib/backendAiSearch";
import { products as productPages, locations as locationPages } from "@/data/site-pages";
import { trackEvent } from "@/lib/analytics";


function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-surface border border-border px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
      {children}
    </span>
  );
}

export function AISearchBar() {
  const { lang } = useT();
  const copy = aiCopy[lang].search;
  const [query, setQuery] = useState("");
  const [result, setResult] = useState<SearchResult | null>(null);
  const [source, setSource] = useState<SearchSource>("local");
  const [error, setError] = useState<string | null>(null);
  const [lastQuery, setLastQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  const run = useCallback(async (value: string) => {
    const text = value.trim();
    if (!text) return;
    setSearching(true);
    setError(null);
    setLastQuery(text);
    trackEvent("ai_search_submitted", { lang, length: text.length, mode: siteConfig.aiSearchMode });

    const outcome = await runWorkspaceSearch(text, lang);

    // Backend-only mode surfaces a real error instead of silently degrading.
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
    trackEvent("ai_search_result", {
      lang,
      source: outcome.source,
      confident: outcome.result.confident,
      product: outcome.result.products[0]?.product.id ?? "none",
      location: outcome.result.locations[0]?.location.slug ?? "none",
    });
    resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [lang]);

  // Support deep links like /?q=private+office+for+6 (also used by the sitelinks search action).
  useEffect(() => {
    if (typeof window === "undefined") return;
    const q = new URLSearchParams(window.location.search).get("q");
    if (q && q.trim()) { setQuery(q); void run(q); }
  }, [run]);


  const bestProductScore = result?.products[0]?.score ?? 0;
  const bestLocationScore = result?.locations[0]?.score ?? 0;

  const productPath = useMemo(
    () => (slug: string) => productPages.find((p) => p.slug === slug)?.path[lang] ?? "#lead",
    [lang],
  );
  const locationPath = useMemo(
    () => (slug: string) => locationPages.find((l) => l.slug === slug)?.path[lang] ?? "#locations",
    [lang],
  );

  const sourceLabel =
    source === "backend" ? copy.sourceBackend : source === "fallback" ? copy.sourceFallback : copy.sourceLocal;
  const SourceIcon = source === "backend" ? Server : Database;
  const sourceNote =
    source === "fallback" ? copy.fallbackNote : source === "local" ? copy.localNote : null;

  if (!siteConfig.aiSearchEnabled) return null;

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => { e.preventDefault(); void run(query); }}

        className="rounded-2xl border border-border bg-card/90 backdrop-blur p-3 shadow-[0_20px_50px_-30px_rgba(20,30,60,0.55)]"
      >
        <label htmlFor="ai-search" className="sr-only">{copy.label}</label>
        <div className="flex items-center gap-2">
          <Search className="ml-2 h-4 w-4 text-muted-foreground shrink-0" aria-hidden="true" />
          <Input
            id="ai-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={copy.placeholder}
            autoComplete="off"
            className="border-0 shadow-none focus-visible:ring-0 px-0 text-base h-11"
          />
          {siteConfig.voiceSearchEnabled && (
            <VoiceSearchButton
              onTranscript={setQuery}
              onFinalTranscript={(text) => { setQuery(text); void run(text); }}
            />
          )}
          <Button type="submit" size="lg" disabled={searching || !query.trim()}
            className="rounded-full bg-primary text-primary-foreground hover:opacity-90 gap-2 shrink-0">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{searching ? copy.searching : copy.submit}</span>
          </Button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-xs text-muted-foreground">{copy.suggestionsTitle}:</span>
        {copy.suggestions.map((s) => (
          <button key={s} type="button"
            onClick={() => { setQuery(s); void run(s); }}
            className="rounded-full border border-border bg-background px-3 py-1 text-xs text-foreground/75 hover:text-foreground hover:border-brand transition-colors">
            {s}
          </button>
        ))}
      </div>

      <div ref={resultsRef} aria-live="polite">
        {error && (
          <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 text-destructive shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-base font-semibold">{copy.errorTitle}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{copy.errorBody}</p>
                <Button type="button" size="sm" variant="outline" className="mt-3 rounded-full gap-2"
                  onClick={() => { void run(lastQuery); }}>
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" /> {copy.retry}
                </Button>
              </div>
            </div>
          </div>
        )}

        {result && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="mt-0.5 inline-flex h-8 w-8 items-center justify-center rounded-full bg-brand/10 text-brand">
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <h3 className="text-lg font-semibold">
                    {result.confident ? copy.resultsTitle : copy.noResultTitle}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground max-w-2xl">
                    {result.confident ? result.answer : copy.noResultBody}
                  </p>
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
                      <SourceIcon className="h-3 w-3" aria-hidden="true" /> {sourceLabel}
                    </span>
                    {sourceNote && <span className="text-[11px] text-muted-foreground">{sourceNote}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {siteConfig.voiceResponseEnabled && result.confident && (
                  <VoiceResponse text={result.answer} />
                )}
                <Button type="button" variant="ghost" size="sm" className="gap-2 rounded-full"
                  onClick={() => { setResult(null); setQuery(""); setError(null); }}>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" /> {copy.askAnother}
                </Button>
              </div>
            </div>


            {result.confident && (
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <div className="space-y-3">
                  {result.products.map(({ product, score, reasons }) => (
                    <div key={product.id} className="rounded-xl border border-border bg-background p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <product.icon className="h-5 w-5 text-brand mt-0.5" aria-hidden="true" />
                          <div>
                            <p className="font-medium">{product.name[lang]}</p>
                            <p className="text-xs text-muted-foreground">{product.price[lang]} · {product.capacity[lang]}</p>
                          </div>
                        </div>
                        <Pill>{matchPercent(score, bestProductScore)}% {copy.matchLabel}</Pill>
                      </div>
                      {reasons.length > 0 && (
                        <ul className="mt-3 space-y-1">
                          {reasons.slice(0, 3).map((r) => (
                            <li key={r} className="text-xs text-muted-foreground">· {r}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3 flex flex-wrap gap-2">
                        <Button asChild size="sm" variant="outline" className="rounded-full">
                          <Link to={productPath(product.id)}>{copy.viewDetails}</Link>
                        </Button>
                        <Button asChild size="sm" className="rounded-full gap-1">
                          <a href="#lead" onClick={() => trackEvent("ai_search_request_clicked", { product: product.id, lang })}>
                            {copy.requestThis} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  {result.locations.map(({ location, score, reasons }) => (
                    <div key={location.slug} className="rounded-xl border border-border bg-background p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="font-medium">{location.name[lang]}</p>
                          <p className="text-xs text-muted-foreground">{location.neighborhood[lang]} · {location.prices.dayPass[lang]}</p>
                        </div>
                        <Pill>{matchPercent(score, bestLocationScore)}% {copy.matchLabel}</Pill>
                      </div>
                      {reasons.length > 0 && (
                        <ul className="mt-3 space-y-1">
                          {reasons.slice(0, 3).map((r) => (
                            <li key={r} className="text-xs text-muted-foreground">· {r}</li>
                          ))}
                        </ul>
                      )}
                      <div className="mt-3">
                        <Button asChild size="sm" variant="outline" className="rounded-full">
                          <Link to={locationPath(location.slug)}>{copy.viewDetails}</Link>
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
              <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" />
              {copy.disclaimer}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
