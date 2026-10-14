import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, GitCompareArrows, MapPin, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { locations, locationBadgeLabels } from "@/data/locations";
import { products } from "@/data/products";
import { amenityLabel } from "@/data/amenities";
import { trackEvent } from "@/lib/analytics";
import { siteConfig } from "@/config/site";

/** Premium featured Montreal listings. Request-based only — no confirmed availability. */
export function FeaturedSpaces() {
  const { lang } = useT();
  const [saved, setSaved] = useState<string[]>([]);
  const [compare, setCompare] = useState<string[]>([]);

  const toggle = (list: string[], set: (v: string[]) => void, slug: string) =>
    set(list.includes(slug) ? list.filter((s) => s !== slug) : [...list, slug]);

  const typeName = (slug: string) => products.find((p) => p.id === slug)?.name[lang] ?? slug;

  return (
    <section id="featured" className="border-b border-border bg-surface/60 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{M.featured.eyebrow[lang]}</p>
          <h2 className="mt-3 text-3xl sm:text-4xl">{M.featured.title[lang]}</h2>
          <p className="mt-3 text-muted-foreground">
            {siteConfig.inventoryVerified ? M.featured.sub[lang] : lang === "fr"
              ? "Annonces et tarifs illustratifs. Les lieux et disponibilités doivent être vérifiés avant toute demande."
              : "Illustrative listings and prices. Locations and availability must be verified before inquiries open."}
          </p>
        </div>

        <ul className="-mx-4 mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto px-4 pb-3 [scrollbar-width:none] lg:mx-0 lg:grid lg:grid-cols-3 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
          {locations.map((loc) => {
            const isSaved = saved.includes(loc.slug);
            const isCompared = compare.includes(loc.slug);
            return (
              <li
                key={loc.slug}
                className="group flex w-[86vw] shrink-0 snap-start flex-col overflow-hidden rounded-3xl border border-border bg-card shadow-[0_24px_60px_-48px_rgba(15,25,55,0.6)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_34px_70px_-45px_rgba(15,25,55,0.6)] sm:w-[420px] lg:w-auto"
              >
                <div className="relative aspect-[16/10] overflow-hidden">
                  <img
                    src={loc.images.cover}
                    alt={loc.name[lang]}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      {siteConfig.inventoryVerified && loc.badges.map((b) => (
                        <span key={b} className="rounded-full bg-background/90 px-2.5 py-1 text-[11px] font-medium backdrop-blur">
                          {locationBadgeLabels[b][lang]}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      aria-pressed={isSaved}
                      aria-label={isSaved ? M.featured.saved[lang] : M.featured.save[lang]}
                      onClick={() => { toggle(saved, setSaved, loc.slug); trackEvent("featured_save", { slug: loc.slug }); }}
                      className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-background/90 text-foreground backdrop-blur transition-colors hover:text-brand"
                    >
                      <Heart className={`h-4 w-4 ${isSaved ? "fill-brand text-brand" : ""}`} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="flex min-w-0 flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-lg font-semibold">{loc.name[lang]}</h3>
                      <p className="mt-1 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        <span className="truncate">{loc.neighborhood[lang]}</span>
                      </p>
                    </div>
                  </div>

                  <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{loc.shortDescription[lang]}</p>

                  <div className="mt-4">
                    <p className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">{M.featured.spaceTypes[lang]}</p>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {loc.workspaceTypes.slice(0, 4).map((t) => (
                        <span key={t} className="rounded-full border border-border bg-background px-2.5 py-1 text-[11px] text-foreground/75">
                          {typeName(t)}
                        </span>
                      ))}
                    </div>
                  </div>

                  <ul className="mt-4 grid gap-1.5">
                    {loc.amenities.slice(0, 3).map((a) => (
                      <li key={a} className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Check className="h-3.5 w-3.5 shrink-0 text-brand" aria-hidden="true" />
                        {amenityLabel(a, lang)}
                      </li>
                    ))}
                  </ul>

                  <p className="mt-4 text-sm">
                    <span className="text-muted-foreground">{M.featured.from[lang]}: </span>
                    <span className="font-semibold tabular-nums">{loc.prices.dayPass[lang]}</span>
                  </p>

                  <div className="mt-5 flex flex-wrap items-center gap-2 pt-1">
                    <Button asChild size="sm" className="min-h-11 rounded-full">
                      <Link to={loc.path[lang]}>{M.featured.viewSpace[lang]}</Link>
                    </Button>
                    {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" && (
                      <Button asChild size="sm" variant="outline" className="min-h-11 rounded-full">
                        <a href="#lead" onClick={() => trackEvent("featured_tour_click", { slug: loc.slug })}>
                          {M.featured.requestTour[lang]}
                        </a>
                      </Button>
                    )}
                    <button
                      type="button"
                      aria-pressed={isCompared}
                      onClick={() => toggle(compare, setCompare, loc.slug)}
                      className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-xs font-medium transition-colors ${
                        isCompared ? "border-brand bg-brand/10 text-brand" : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      <GitCompareArrows className="h-3.5 w-3.5" aria-hidden="true" />
                      {M.featured.compare[lang]}
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        {compare.length > 1 && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-sm">
            <span className="font-medium">{M.featured.compare[lang]}: </span>
            <span className="text-muted-foreground">
              {compare.map((s) => locations.find((l) => l.slug === s)?.name[lang]).filter(Boolean).join(" · ")}
            </span>
            {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" && (
              <Button asChild size="sm" variant="outline" className="ml-3 min-h-11 rounded-full">
                <a href="#lead">{M.featured.requestTour[lang]}</a>
              </Button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
