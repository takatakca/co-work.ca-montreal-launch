import { Link } from "@tanstack/react-router";
import {
  ArrowRight, MapPin, Info, Server, Database, Sparkles, GitCompareArrows, Store,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceResponse } from "@/components/ai/VoiceResponse";
import { siteConfig } from "@/config/site";
import { matchPercent, type SearchResult } from "@/lib/aiSearch";
import type { SearchSource } from "@/lib/backendAiSearch";
import { products as productPages, locations as locationPages } from "@/data/site-pages";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { aiCopy } from "@/i18n/ai";
import type { Lang } from "@/i18n/translations";
import { trackEvent } from "@/lib/analytics";
import { operatorPath } from "@/data/marketplace-routes";

function Score({ value }: { value: number }) {
  return (
    <span className="inline-flex shrink-0 items-center rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-semibold tabular-nums">
      {value}%
    </span>
  );
}

export function SearchResultsPanel({
  result, source, lang, ownerIntent, compact = false, onRequest,
}: {
  result: SearchResult;
  source: SearchSource;
  lang: Lang;
  ownerIntent?: boolean;
  compact?: boolean;
  onRequest?: () => void;
}) {
  const es = usePreferredLocale(lang) === "es";
  const c = es ? {...aiCopy[lang].search,sourceBackend:"Servicio de búsqueda",sourceFallback:"Búsqueda alternativa",sourceLocal:"Búsqueda local",noResultTitle:"Sin coincidencias",noResultBody:"Prueba otros criterios.",viewDetails:"Ver detalles"} : aiCopy[lang].search;
  const bestP = result.products[0]?.score ?? 0;
  const bestL = result.locations[0]?.score ?? 0;
  const SourceIcon = source === "backend" ? Server : Database;
  const sourceLabel =
    source === "backend" ? c.sourceBackend : source === "fallback" ? c.sourceFallback : c.sourceLocal;

  const productPath = (slug: string) => productPages.find((x) => x.slug === slug)?.path[lang] ?? "#lead";
  const locationPath = (slug: string) => locationPages.find((x) => x.slug === slug)?.path[lang] ?? "#locations";

  return (
    <div className="rounded-3xl border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">
              {result.confident ? (es ? "Resultados de búsqueda" : M.search.resultsTitle[lang]) : c.noResultTitle}
            </h3>
            <p className="mt-1 max-w-2xl text-sm text-muted-foreground">
              {result.confident ? result.answer : c.noResultBody}
            </p>
            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <SourceIcon className="h-3 w-3" aria-hidden="true" /> {sourceLabel}
            </span>
          </div>
        </div>
        {siteConfig.voiceResponseEnabled && result.confident && <VoiceResponse text={result.answer} />}
      </div>

      {ownerIntent && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/40 bg-accent/10 p-4">
          <p className="flex min-w-0 items-center gap-2 text-sm">
            <Store className="h-4 w-4 shrink-0 text-accent-foreground/70" aria-hidden="true" />
            {(es ? "¿Tienes un espacio para ofrecer?" : M.search.ownerHint[lang])}
          </p>
          <Button asChild size="sm" className="rounded-full">
            <Link to={operatorPath(lang)}>{(es ? "Publicar un espacio" : M.search.ownerCta[lang])}</Link>
          </Button>
        </div>
      )}

      {result.confident && (
        <div className={`mt-6 grid gap-4 ${compact ? "" : "md:grid-cols-2"}`}>
          <div className="space-y-3">
            {result.products.slice(0, compact ? 2 : 3).map(({ product, score, reasons }) => (
              <article key={product.id} className="group rounded-2xl border border-border bg-background p-4 transition-shadow hover:shadow-[0_18px_40px_-28px_rgba(20,30,60,0.5)]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <product.icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{product.name[lang]}</p>
                      <p className="text-xs text-muted-foreground">{product.price[lang]} · {product.capacity[lang]}</p>
                    </div>
                  </div>
                  <Score value={matchPercent(score, bestP)} />
                </div>
                {reasons.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    <li className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground/80">{(es ? "Por qué coincide" : M.search.whyMatch[lang])}</li>
                    {reasons.slice(0, 3).map((r) => (
                      <li key={r} className="text-xs text-muted-foreground">· {r}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <Link to={productPath(product.id)}>{c.viewDetails}</Link>
                  </Button>
                  {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" && (
                    <Button asChild size="sm" className="gap-1 rounded-full">
                      <a href="#lead" onClick={() => { onRequest?.(); trackEvent("ai_search_request_clicked", { product: product.id, lang }); }}>
                        {(es ? "Consultar disponibilidad" : M.search.requestAvailability[lang])} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                </div>
              </article>
            ))}
          </div>

          <div className="space-y-3">
            {result.locations.slice(0, compact ? 1 : 3).map(({ location, score, reasons }) => (
              <article key={location.slug} className="rounded-2xl border border-border bg-background p-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-medium">{location.name[lang]}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                      {location.neighborhood[lang]} · {location.prices.dayPass[lang]}
                    </p>
                  </div>
                  <Score value={matchPercent(score, bestL)} />
                </div>
                {reasons.length > 0 && (
                  <ul className="mt-3 space-y-1">
                    {reasons.slice(0, 2).map((r) => (
                      <li key={r} className="text-xs text-muted-foreground">· {r}</li>
                    ))}
                  </ul>
                )}
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm" variant="outline" className="rounded-full">
                    <Link to={locationPath(location.slug)}>{(es ? "Ver espacio" : M.mapList.viewSpace[lang])}</Link>
                  </Button>
                  <Button asChild size="sm" variant="ghost" className="gap-1 rounded-full">
                    <a href="#locations"><GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" /> {(es ? "Comparar espacios" : M.search.compareSpaces[lang])}</a>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      <p className="mt-5 flex items-start gap-2 text-xs text-muted-foreground">
        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {M.hero.requestNote[lang]}
      </p>
    </div>
  );
}
