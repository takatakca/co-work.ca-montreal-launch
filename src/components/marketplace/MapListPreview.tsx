import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { MapPin, List, Map as MapIcon, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { locations } from "@/data/locations";
import { siteConfig } from "@/config/site";

/** Stylized Montreal map surface with pins. Placeholder until a real map provider is wired. */
const PIN_POSITIONS = [
  { top: "34%", left: "27%" },
  { top: "62%", left: "58%" },
  { top: "40%", left: "72%" },
];

export function MapListPreview() {
  const { lang } = useT();
  const [selected, setSelected] = useState(locations[0]?.slug ?? "");
  const [mobileView, setMobileView] = useState<"list" | "map">("list");
  const active = locations.find((l) => l.slug === selected) ?? locations[0];

  const ListPane = (
    <ul className="space-y-3">
      {locations.map((loc) => {
        const isActive = loc.slug === selected;
        return (
          <li key={loc.slug}>
            <button
              type="button"
              onClick={() => setSelected(loc.slug)}
              aria-pressed={isActive}
              className={`flex w-full min-w-0 items-center gap-3 rounded-2xl border p-3 text-left transition-all duration-200 ${
                isActive ? "border-brand bg-brand/5" : "border-border bg-card hover:border-brand/40"
              }`}
            >
              <img src={loc.images.cover} alt="" loading="lazy" className="h-16 w-20 shrink-0 rounded-xl object-cover" />
              <span className="min-w-0 flex-1">
                <span className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium">{loc.name[lang]}</span>
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground">{loc.neighborhood[lang]}</span>
                <span className="mt-1 block truncate text-xs font-medium tabular-nums">{loc.prices.dayPass[lang]}</span>
              </span>
            </button>
          </li>
        );
      })}
    </ul>
  );

  const MapPane = (
    <div className="overflow-hidden rounded-3xl border border-border bg-[linear-gradient(150deg,var(--color-surface),var(--color-muted))]">
      <div className="relative h-[280px] sm:h-[360px] lg:h-[440px]">
        <div
          aria-hidden="true"
          className="absolute inset-0 opacity-50 [background-image:linear-gradient(to_right,var(--color-border)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-border)_1px,transparent_1px)] [background-size:38px_38px]"
        />
        <div aria-hidden="true" className="absolute inset-x-0 top-1/3 h-14 -rotate-6 bg-brand/5" />
        <div aria-hidden="true" className="absolute inset-y-0 left-1/2 w-10 rotate-12 bg-brand/5" />

        {locations.map((loc, i) => {
          const pos = PIN_POSITIONS[i % PIN_POSITIONS.length];
          const isActive = loc.slug === selected;
          return (
            <button
              key={loc.slug}
              type="button"
              style={pos}
              onClick={() => setSelected(loc.slug)}
              aria-label={loc.name[lang]}
              aria-pressed={isActive}
              className="absolute grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center"
            >
              <span
                className={`grid h-8 w-8 place-items-center rounded-full shadow-md transition-all duration-300 ${
                  isActive ? "scale-110 bg-brand text-brand-foreground ring-4 ring-brand/20" : "bg-background text-brand"
                }`}
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
              </span>
            </button>
          );
        })}

        {active && (
          <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-border bg-card/95 p-3 backdrop-blur">
            <div className="flex min-w-0 items-center gap-3">
              <img src={active.images.interior} alt="" loading="lazy" className="h-14 w-16 shrink-0 rounded-lg object-cover" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{active.name[lang]}</p>
                <p className="truncate text-xs text-muted-foreground">{active.neighborhood[lang]} · {active.prices.dayPass[lang]}</p>
              </div>
              <Button asChild size="sm" className="min-h-11 shrink-0 rounded-full">
                <Link to={active.path[lang]}>{M.mapList.viewSpace[lang]}</Link>
              </Button>
            </div>
          </div>
        )}
      </div>
      <p className="flex items-center gap-2 border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground">
        <Info className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        {siteConfig.inventoryVerified ? M.mapList.mapNote[lang] : lang === "fr"
          ? "Illustration uniquement : les positions des épingles ne correspondent pas à des adresses vérifiées."
          : "Illustration only: pin positions do not represent verified addresses."}
      </p>
    </div>
  );

  return (
    <section id="map" className="border-b border-border bg-background py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-2xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">{M.mapList.eyebrow[lang]}</p>
            <h2 className="mt-3 text-3xl sm:text-4xl">{M.mapList.title[lang]}</h2>
            <p className="mt-3 text-muted-foreground">
              {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo"
                ? M.mapList.sub[lang]
                : lang === "fr"
                  ? "Carte schématique avec des exemples d'emplacements, sans coordonnées réelles ni disponibilités confirmées."
                  : "Schematic map with sample locations, not real coordinates or confirmed availability."}
            </p>
          </div>

          <div className="inline-flex rounded-full border border-border bg-card p-1 lg:hidden" role="group">
            {(["list", "map"] as const).map((v) => (
              <button
                key={v}
                type="button"
                aria-pressed={mobileView === v}
                onClick={() => setMobileView(v)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full px-4 text-sm font-medium transition-colors ${
                  mobileView === v ? "bg-brand text-brand-foreground" : "text-muted-foreground"
                }`}
              >
                {v === "list" ? <List className="h-4 w-4" aria-hidden="true" /> : <MapIcon className="h-4 w-4" aria-hidden="true" />}
                {M.mapList[v][lang]}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
          <div className={mobileView === "list" ? "" : "hidden lg:block"}>{ListPane}</div>
          <div className={mobileView === "map" ? "" : "hidden lg:block"}>{MapPane}</div>
        </div>
      </div>
    </section>
  );
}
