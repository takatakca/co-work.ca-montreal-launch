import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MarketplaceSearch } from "@/components/search/MarketplaceSearch";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";
import { locations } from "@/data/locations";
import { siteConfig } from "@/config/site";
import { operatorPath } from "@/data/marketplace-routes";
import heroImage from "@/assets/hero-montreal.jpg";

/** Photo-led marketplace hero: full-bleed Montreal workspace image, search on top, live listing strip below. */
export function MarketplaceHero() {
  const { lang } = useT();
  const es = usePreferredLocale(lang) === "es";
  // Do not claim verified operators or response times while data is illustrative.
  const trust = es ? (siteConfig.inventoryVerified && siteConfig.coworkTenantApiEnabled ? ["Espacios de trabajo en Montreal"] : ["Anuncios ilustrativos","Ubicaciones y precios sin verificar","Solicitudes aún no disponibles"]) : siteConfig.inventoryVerified && siteConfig.coworkTenantApiEnabled
    ? M.hero.trust[lang]
    : lang === "fr"
      ? ["Annonces illustratives", "Lieux et prix non vérifiés", "Demandes pas encore ouvertes"]
      : ["Illustrative listings", "Locations and prices not verified", "Inquiries not yet open"];

  return (
    <section id="top" className="relative border-b border-border bg-background">
      <div className="relative isolate overflow-hidden">
        <img
          src={heroImage}
          alt={lang === "fr" ? "Espace de coworking à Montréal" : "Coworking space in Montreal"}
          width={1920}
          height={1088}
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(180deg,rgba(8,12,26,0.78),rgba(8,12,26,0.55)_45%,rgba(8,12,26,0.88))]" />

        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
          <div className="max-w-3xl">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-white/70">{es ? "Montreal · Quebec" : M.hero.eyebrow[lang]}</p>
            <h1 className="mt-4 text-3xl leading-[1.06] text-white sm:text-5xl lg:text-6xl">{es ? "Encuentra tu espacio de trabajo en Montreal" : M.hero.title[lang]}</h1>
            <p className="mt-5 max-w-2xl text-base text-white/80 sm:text-lg">{es ? "Explora oficinas privadas, espacios de coworking y salas de reuniones." : M.hero.sub[lang]}</p>
          </div>

          <div className="mt-8 rounded-[1.75rem] border border-white/15 bg-background/95 p-3 shadow-[0_40px_90px_-50px_rgba(0,0,0,0.9)] backdrop-blur sm:p-4">
            <MarketplaceSearch variant="hero" />
          </div>

          <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
            {trust.map((item) => (
              <li key={item} className="flex items-center gap-1.5 text-xs text-white/75">
                <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>

          <div className="mt-4 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full">
              <a href="#featured">{es ? (siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" ? "Solicitar información" : "Explorar ejemplos") : siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo"
                ? M.hero.requestCta[lang]
                : lang === "fr" ? "Explorer les exemples" : "Explore sample spaces"}</a>
            </Button>
            <Button asChild size="lg" variant="secondary" className="rounded-full">
              <Link to={operatorPath(lang)}>{es ? "Publicar un espacio" : M.operator.cta[lang]}</Link>
            </Button>
          </div>
        </div>
      </div>

      {/* Real listing strip straight under the hero */}
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <ul className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden">
          {locations.slice(0, 3).map((loc) => (
            <li key={loc.slug} className="w-[80vw] shrink-0 snap-start sm:w-auto">
              <Link
                to={loc.path[lang]}
                className="group flex items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-all duration-300 hover:-translate-y-0.5 hover:border-brand/40 hover:shadow-[0_24px_50px_-40px_rgba(15,25,55,0.6)]"
              >
                <img
                  src={loc.images.cover}
                  alt=""
                  loading="lazy"
                  className="h-16 w-20 shrink-0 rounded-xl object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-medium">{loc.name[lang]}</span>
                  </span>
                  <span className="mt-1 block truncate text-xs text-muted-foreground">{loc.neighborhood[lang]}</span>
                  <span className="mt-1 block truncate text-xs font-medium tabular-nums">{loc.prices.dayPass[lang]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
