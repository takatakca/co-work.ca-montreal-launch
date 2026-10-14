import { Link } from "@tanstack/react-router";
import { Check, ArrowRight, Users, Receipt, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/site/LeadForm";
import { billingLabels, getProductBySlug } from "@/data/products";
import { locations } from "@/data/locations";
import { listingCopy } from "@/i18n/listings";
import type { Lang } from "@/i18n/translations";
import type { ProductPage } from "@/data/site-pages";
import { siteConfig } from "@/config/site";

export function ProductLanding({ product, lang }: { product: ProductPage; lang: Lang }) {
  const t = (k: keyof ProductPage) => (product[k] as { en: string; fr: string })[lang];
  const features = product.features[lang];
  const detail = getProductBySlug(product.slug);
  const c = listingCopy[lang];
  const fr = lang === "fr";
  const inquiriesReady = siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo";

  const available = locations.filter((l) => detail?.availableAt.includes(l.slug));

  const useCases = fr
    ? ["Travail concentré au quotidien", "Rencontres clients à Montréal", "Équipes hybrides à horaire variable"]
    : ["Focused day-to-day work", "Client meetings in Montreal", "Hybrid teams on shifting schedules"];

  return (
    <>
      <section className="pb-14 pt-12 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden /> Montréal · Québec
          </span>

          <h1 className="mt-5 font-display text-4xl font-medium leading-[1.05] sm:text-5xl lg:text-6xl">{t("name")}</h1>
          <p className="mt-4 text-xl text-foreground/85">{t("tagline")}</p>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t("description")}</p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <FactCard icon={Receipt} label={fr ? "Tarif" : "Pricing"} value={t("priceLabel")} accent />
            <FactCard
              icon={Users}
              label={c.product.capacity}
              value={detail?.capacity[lang] ?? t("billing")}
            />
            <FactCard
              icon={Receipt}
              label={fr ? "Facturation" : "Billing"}
              value={detail ? billingLabels[detail.billing][lang] : t("billing")}
            />
          </div>

          <div className="mt-10 grid gap-3 sm:grid-cols-2">
            {features.map((f) => (
              <div key={f} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
                <Check className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden />
                <span className="text-sm leading-snug">{f}</span>
              </div>
            ))}
          </div>

          {inquiriesReady ? (
            <div className="mt-10 flex flex-wrap gap-3">
              <Button asChild size="lg" className="gap-2 rounded-full bg-primary text-primary-foreground hover:opacity-90">
                <a href="#lead">{t("cta")} <ArrowRight className="h-4 w-4" aria-hidden /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <a href="#lead">{c.product.requestQuote}</a>
              </Button>
            </div>
          ) : (
            <p role="status" className="mt-10 rounded-2xl border border-border bg-secondary px-5 py-4 text-sm text-muted-foreground">
              {fr ? "Offre illustrative non vérifiée : les demandes et réservations ne sont pas encore ouvertes." : "Unverified illustrative offer: requests and bookings are not open yet."}
            </p>
          )}
        </div>
      </section>

      {/* Use cases */}
      <section className="bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl">{fr ? "Conçu pour" : "Built for"}</h2>
          {detail && <p className="mt-2 text-muted-foreground">{detail.bestFor[lang]}</p>}
          <ul className="mt-6 grid gap-3 sm:grid-cols-3">
            {useCases.map((u) => (
              <li key={u} className="rounded-3xl border border-border bg-card p-5">
                <Sparkles className="h-4 w-4 text-brand" aria-hidden />
                <p className="mt-3 text-sm leading-relaxed">{u}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Where it is available */}
      {available.length > 0 && (
        <section className="py-14 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl">{siteConfig.inventoryVerified ? c.product.availableAt : (fr ? "Emplacements illustratifs" : "Illustrative locations")}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {available.map((l) => (
                <article key={l.id} className="overflow-hidden rounded-3xl border border-border bg-card">
                  <img
                    src={l.images.cover}
                    alt={`${l.name[lang]} — ${l.neighborhood[lang]}`}
                    width={1024}
                    height={768}
                    loading="lazy"
                    decoding="async"
                    className="h-36 w-full object-cover"
                  />
                  <div className="p-4">
                    <h3 className="font-display text-lg leading-snug">{l.name[lang]}</h3>
                    <p className="mt-1 inline-flex items-center gap-1 text-sm text-muted-foreground">
                      <MapPin className="h-3.5 w-3.5" aria-hidden /> {l.neighborhood[lang]}
                    </p>
                    <Button asChild variant="outline" size="sm" className="mt-4 w-full rounded-full">
                      <Link to={l.path[lang]}>{c.card.viewDetails}</Link>
                    </Button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      <LeadForm />
    </>
  );
}

function FactCard({
  icon: Icon, label, value, accent,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className={`rounded-3xl border p-5 ${accent ? "border-brand/30 bg-brand/5" : "border-border bg-card"}`}>
      <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        <Icon className="h-3.5 w-3.5 text-brand" />
        {label}
      </div>
      <p className={`mt-2 text-base font-semibold ${accent ? "text-brand" : "text-foreground"}`}>{value}</p>
    </div>
  );
}
