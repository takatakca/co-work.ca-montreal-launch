import { Link } from "@tanstack/react-router";
import { Check, ArrowRight, Users, Receipt, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { billingLabels, products } from "@/data/products";
import { locations } from "@/data/locations";
import { products as productPages } from "@/data/site-pages";
import { useT } from "@/i18n/LanguageProvider";
import { listingCopy } from "@/i18n/listings";
import { siteConfig } from "@/config/site";

export function WorkspaceProducts() {
  const { lang } = useT();
  const c = listingCopy[lang];

  return (
    <section id="products" className="scroll-mt-24 py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-2xl text-3xl sm:text-4xl lg:text-5xl">{c.products.title}</h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          {siteConfig.inventoryVerified ? c.products.sub : lang === "fr"
            ? "Exemples de catégories et de tarifs pour découvrir la plateforme — aucune offre ni disponibilité vérifiée."
            : "Sample workspace categories and prices to preview the platform — no verified offers or availability."}
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((p) => {
            const Icon = p.icon;
            const page = productPages.find((x) => x.slug === p.id);
            const availableAll = p.availableAt.length === locations.length;
            const availability = availableAll
              ? c.product.allLocations
              : p.availableAt
                  .map((slug) => locations.find((l) => l.slug === slug)?.neighborhood[lang])
                  .filter(Boolean)
                  .join(" · ");

            return (
              <article
                key={p.id}
                className={`group relative flex flex-col rounded-3xl border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${
                  p.highlight ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                      p.highlight ? "bg-white/15 text-accent" : "bg-secondary text-brand"
                    }`}
                  >
                    <Icon className="h-5 w-5" aria-hidden />
                  </span>
                  {siteConfig.inventoryVerified && (p.label || p.highlight) && (
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider ${
                        p.highlight ? "bg-accent text-accent-foreground" : "bg-accent/15 text-accent"
                      }`}
                    >
                      {p.label ? p.label[lang] : c.product.popular}
                    </span>
                  )}
                </div>

                <h3 className="mt-4 font-display text-2xl leading-tight">{p.name[lang]}</h3>
                <p className={`mt-2 text-sm leading-relaxed ${p.highlight ? "text-primary-foreground/80" : "text-muted-foreground"}`}>
                  {p.description[lang]}
                </p>

                <div className="mt-4">
                  <div className={`text-lg font-semibold ${p.highlight ? "text-accent" : "text-brand"}`}>{p.price[lang]}</div>
                  <div className={`mt-0.5 inline-flex items-center gap-1.5 text-xs ${p.highlight ? "text-primary-foreground/70" : "text-muted-foreground"}`}>
                    <Receipt className="h-3 w-3" aria-hidden /> {billingLabels[p.billing][lang]}
                  </div>
                </div>

                <dl className={`mt-4 space-y-1.5 border-t pt-4 text-xs ${p.highlight ? "border-white/15" : "border-border"}`}>
                  <div className="flex items-start gap-1.5">
                    <Users className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${p.highlight ? "text-accent" : "text-brand"}`} aria-hidden />
                    <dt className="sr-only">{c.product.capacity}</dt>
                    <dd>{p.capacity[lang]}</dd>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <MapPin className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${p.highlight ? "text-accent" : "text-brand"}`} aria-hidden />
                    <dt className="sr-only">{siteConfig.inventoryVerified ? c.product.availableAt : (lang === "fr" ? "Zones illustratives" : "Illustrative areas")}</dt>
                    <dd>{availability}</dd>
                  </div>
                </dl>

                <ul className="mt-4 flex-1 space-y-2.5 text-sm">
                  {p.features[lang].map((f) => (
                    <li key={f} className="flex items-start gap-2">
                      <Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.highlight ? "text-accent" : "text-brand"}`} aria-hidden />
                      <span className="leading-snug">{f}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-col gap-2">
                  {siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo" && (
                    <Button
                      asChild
                      className={`rounded-full ${
                        p.highlight
                          ? "bg-accent text-accent-foreground hover:opacity-90"
                          : "bg-primary text-primary-foreground hover:opacity-90"
                      }`}
                    >
                      <a href="#lead">{p.cta[lang]}</a>
                    </Button>
                  )}
                  {page && (
                    <Button
                      asChild
                      variant={p.highlight ? "secondary" : "outline"}
                      className="rounded-full"
                    >
                      <Link to={page.path[lang]}>
                        {c.product.viewDetails} <ArrowRight className="ml-1 h-4 w-4" aria-hidden />
                      </Link>
                    </Button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
