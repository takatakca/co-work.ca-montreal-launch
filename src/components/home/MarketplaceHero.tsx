import { Link } from "@tanstack/react-router";
import { MapPin, ShieldCheck, Gauge } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketplaceSearch } from "@/components/search/MarketplaceSearch";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { useT } from "@/i18n/LanguageProvider";
import { locations } from "@/data/locations";
import { operatorPath } from "@/data/marketplace-routes";

export function MarketplaceHero() {
  const { lang } = useT();

  return (
    <section id="top" className="relative overflow-hidden border-b border-border bg-surface">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-80 bg-[radial-gradient(60%_60%_at_50%_50%,var(--color-brand)_0%,transparent_70%)] opacity-[0.12]"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start">
          <div className="min-w-0">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{M.hero.eyebrow[lang]}</p>
            <h1 className="mt-4 max-w-2xl text-3xl leading-[1.08] sm:text-5xl lg:text-6xl">{M.hero.title[lang]}</h1>
            <p className="mt-5 max-w-2xl text-base text-muted-foreground sm:text-lg">{M.hero.sub[lang]}</p>

            <div className="mt-8">
              <MarketplaceSearch variant="hero" />
            </div>

            <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2">
              {M.hero.trust[lang].map((item) => (
                <li key={item} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <aside className="rounded-[1.75rem] border border-border bg-card p-5 shadow-[0_30px_70px_-45px_rgba(15,25,55,0.6)]">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold">{M.hero.panelTitle[lang]}</h2>
                <p className="mt-1 text-xs text-muted-foreground">{M.hero.panelSub[lang]}</p>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand/10 text-brand">
                <Gauge className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>

            <div className="mt-4 overflow-hidden rounded-2xl border border-border bg-[linear-gradient(140deg,var(--color-surface),var(--color-muted))]">
              <div className="relative h-32">
                <div aria-hidden="true" className="absolute inset-0 opacity-40 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:26px_26px]" />
                {[
                  { top: "28%", left: "22%" },
                  { top: "56%", left: "48%" },
                  { top: "34%", left: "72%" },
                ].map((pos) => (
                  <span key={pos.left} style={pos} className="absolute -translate-x-1/2 -translate-y-1/2">
                    <span className="grid h-6 w-6 place-items-center rounded-full bg-brand text-brand-foreground shadow-md">
                      <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                    </span>
                  </span>
                ))}
              </div>
              <p className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">{M.hero.mapLabel[lang]}</p>
            </div>

            <ul className="mt-4 space-y-2">
              {locations.slice(0, 3).map((loc, i) => {
                const confidence = [92, 86, 79][i];
                return (
                  <li key={loc.slug} className="rounded-xl border border-border bg-background p-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-sm font-medium">{loc.name[lang]}</p>
                      <span className="shrink-0 text-[11px] font-semibold tabular-nums text-brand">{confidence}%</span>
                    </div>
                    <p className="mt-1 truncate text-xs text-muted-foreground">{loc.neighborhood[lang]} · {loc.prices.dayPass[lang]}</p>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full bg-brand transition-all duration-700" style={{ width: `${confidence}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
            <p className="mt-3 text-[11px] uppercase tracking-wide text-muted-foreground">{M.hero.confidence[lang]}</p>

            <Button asChild size="lg" className="mt-4 w-full rounded-full">
              <a href="#lead">{M.hero.requestCta[lang]}</a>
            </Button>
            <Button asChild variant="ghost" size="sm" className="mt-2 w-full rounded-full">
              <Link to={operatorPath(lang)}>{M.operator.cta[lang]}</Link>
            </Button>
            <p className="mt-3 text-[11px] leading-snug text-muted-foreground">{M.hero.requestNote[lang]}</p>
          </aside>
        </div>
      </div>
    </section>
  );
}
