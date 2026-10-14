import { Link } from "@tanstack/react-router";
import { MapPin, Train, Clock, ArrowRight, Compass, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/site/LeadForm";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { amenityCategoryLabels, amenityIcons, amenityLabel, groupAmenities, type AmenityCategory } from "@/data/amenities";
import { availabilityLabels, getLocationBySlug, locationBadgeLabels } from "@/data/locations";
import { products } from "@/data/products";
import { products as productPages } from "@/data/site-pages";
import { listingCopy } from "@/i18n/listings";
import type { Lang } from "@/i18n/translations";
import type { LocationPage } from "@/data/site-pages";
import { siteConfig } from "@/config/site";

const CATEGORY_ORDER: AmenityCategory[] = ["essentials", "comfort", "business", "access"];

export function LocationLanding({ location, lang }: { location: LocationPage; lang: Lang }) {
  const t = (k: keyof LocationPage) => (location[k] as { en: string; fr: string })[lang];
  const detail = getLocationBySlug(location.slug);
  const c = listingCopy[lang];
  const fr = lang === "fr";
  const inquiriesReady = siteConfig.inventoryVerified && siteConfig.leadFormMode !== "demo";

  const amenityKeys = detail?.amenities ?? [];
  const grouped = groupAmenities(amenityKeys);
  const options = products.filter((p) => detail?.workspaceTypes.includes(p.id));

  const faqs = [
    {
      q: fr ? "Puis-je visiter avant de m'engager ?" : "Can I tour before committing?",
      a: !inquiriesReady
        ? (fr ? "Ces annonces sont illustratives. Les visites ne sont pas ouvertes avant la vérification des lieux et du service de demandes." : "These listings are illustrative. Tours will not open until locations and the inquiry service are verified.")
        : (fr ? "Utilisez le formulaire de demande. L'équipe vérifiera les modalités avant de confirmer une éventuelle visite." : "Use the inquiry form. Our team will check the details before confirming a potential tour."),
    },
    {
      q: fr ? "Y a-t-il un engagement minimum ?" : "Is there a minimum commitment?",
      a: fr
        ? "Les laissez-passer journaliers n'ont aucun engagement. Les abonnements sont mensuels et les bureaux privés offrent des conditions flexibles."
        : "Day passes carry no commitment. Memberships run month to month, and private offices come with flexible terms.",
    },
    {
      q: fr ? "Les salles de réunion sont-elles incluses ?" : "Are meeting rooms included?",
      a: fr
        ? "Les abonnements incluent des crédits mensuels de salle de réunion. Les heures supplémentaires sont facturées à l'heure."
        : "Memberships include monthly meeting-room credits. Extra hours are billed hourly.",
    },
  ];

  return (
    <>
      {/* Hero */}
      <section className="pt-12 sm:pt-16 lg:pt-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[1.05fr_1fr]">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" aria-hidden /> {t("neighborhood")}
                </span>
                {siteConfig.inventoryVerified && detail?.badges.map((b) => (
                  <span key={b} className="rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
                    {locationBadgeLabels[b][lang]}
                  </span>
                ))}
              </div>

              <h1 className="mt-5 font-display text-4xl font-medium leading-[1.05] sm:text-5xl">{t("name")}</h1>


              <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">{t("intro")}</p>

              {inquiriesReady ? (
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button asChild size="lg" className="gap-2 rounded-full bg-primary text-primary-foreground hover:opacity-90">
                    <a href="#lead">{fr ? "Demander une visite" : "Request a tour"} <ArrowRight className="h-4 w-4" aria-hidden /></a>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="rounded-full">
                    <a href="#lead">{c.card.requestPricing}</a>
                  </Button>
                </div>
              ) : (
                <p role="status" className="mt-8 rounded-2xl border border-border bg-secondary px-5 py-4 text-sm text-muted-foreground">
                  {fr ? "Aperçu illustratif uniquement : aucune visite ni demande de prix n'est ouverte." : "Illustrative preview only: tour and pricing requests are not open."}
                </p>
              )}

              {siteConfig.inventoryVerified && detail && (
                <ul className="mt-6 flex flex-wrap gap-x-5 gap-y-2">
                  {detail.availability.map((a) => (
                    <li key={a} className="inline-flex items-center gap-1.5 text-sm text-brand">
                      <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />
                      {availabilityLabels[a][lang]}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {detail && (
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                <img
                  src={detail.images.cover}
                  alt={`${detail.name[lang]} — ${detail.neighborhood[lang]}`}
                  width={1200}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="aspect-[4/3] w-full rounded-3xl border border-border object-cover"
                />
                <img
                  src={detail.images.interior}
                  alt={fr ? `Intérieur — ${detail.name[lang]}` : `Interior — ${detail.name[lang]}`}
                  width={1200}
                  height={800}
                  loading="lazy"
                  decoding="async"
                  className="aspect-[4/3] w-full rounded-3xl border border-border object-cover lg:aspect-[16/9]"
                />
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Quick facts */}
      <section className="py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <InfoCard icon={Train} label={fr ? "Transport" : "Transit"} value={t("transit")} />
            <InfoCard icon={Clock} label={fr ? "Heures" : "Hours"} value={t("hours")} />
            <InfoCard icon={MapPin} label={fr ? "Adresse" : "Address"} value={t("address")} />
            <InfoCard
              icon={Users}
              label={c.card.bestFor}
              value={detail?.bestFor[lang] ?? (fr ? "Toutes les équipes" : "Teams of every size")}
            />
          </div>
        </div>
      </section>

      {/* Workspace options */}
      {options.length > 0 && (
        <section className="bg-surface py-14 sm:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl sm:text-3xl">{fr ? "Options d'espace ici" : "Workspace options here"}</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {options.map((p) => {
                const Icon = p.icon;
                const page = productPages.find((x) => x.slug === p.id);
                return (
                  <div key={p.id} className="flex flex-col rounded-3xl border border-border bg-card p-5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-secondary text-brand">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <h3 className="mt-3 font-display text-lg">{p.name[lang]}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">{p.capacity[lang]}</p>
                    <p className="mt-3 text-sm font-semibold text-brand">{p.price[lang]}</p>
                    <div className="mt-4 flex-1" />
                    {page ? (
                      <Button asChild variant="outline" size="sm" className="mt-2 rounded-full">
                        <Link to={page.path[lang]}>{c.product.viewDetails}</Link>
                      </Button>
                    ) : inquiriesReady ? (
                      <Button asChild variant="outline" size="sm" className="mt-2 rounded-full">
                        <a href="#lead">{c.card.requestPricing}</a>
                      </Button>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Amenities grouped */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl">{fr ? "Services sur place" : "Onsite amenities"}</h2>
          <div className="mt-6 space-y-7">
            {(amenityKeys.length > 0
              ? CATEGORY_ORDER.filter((cat) => grouped[cat].length > 0)
              : []
            ).map((cat) => (
              <div key={cat}>
                <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  {amenityCategoryLabels[cat][lang]}
                </h3>
                <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
                  {grouped[cat].map((key) => {
                    const Icon = amenityIcons[key];
                    return (
                      <li key={key} className="flex items-center gap-3 rounded-2xl border border-border bg-card px-4 py-3 text-sm">
                        <Icon className="h-4 w-4 shrink-0 text-brand" aria-hidden />
                        {amenityLabel(key, lang)}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
            {amenityKeys.length === 0 && (
              <ul className="flex flex-wrap gap-2">
                {location.amenities[lang].map((a) => (
                  <li key={a} className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">{a}</li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </section>

      {/* Map + nearby */}
      <section className="pb-14 sm:pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
            <div className="overflow-hidden rounded-3xl border border-border bg-card">
              <div className="relative flex aspect-[16/8] items-center justify-center bg-[radial-gradient(circle_at_30%_30%,oklch(0.92_0.04_240)_0,oklch(0.96_0.01_80)_60%)]">
                <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] [background-size:32px_32px]" />
                <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg ring-4 ring-background">
                  <MapPin className="h-4 w-4" aria-hidden />
                </span>
              </div>
              <p className="px-5 py-3 text-xs text-muted-foreground">
                {fr
                  ? "Carte précise affichée une fois l'adresse confirmée. Aucune visite ne peut être réservée dans cet aperçu."
                  : "Precise map shown once an address is confirmed. Tours cannot be booked in this preview."}
              </p>
            </div>

            <div className="rounded-3xl border border-border bg-card p-6">
              <h3 className="inline-flex items-center gap-2 font-display text-lg">
                <Compass className="h-4 w-4 text-brand" aria-hidden /> {fr ? "À proximité" : "Nearby"}
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">{detail?.serviceArea[lang]}</p>
              <ul className="mt-4 flex flex-wrap gap-2">
                {(detail?.nearby[lang] ?? []).map((n) => (
                  <li key={n} className="rounded-full bg-secondary px-3 py-1.5 text-sm text-secondary-foreground">{n}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-surface py-14 sm:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl">{fr ? "Questions fréquentes" : "Frequently asked questions"}</h2>
          <Accordion type="single" collapsible className="mt-6 rounded-3xl border border-border bg-card px-4">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <LeadForm />
    </>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-3xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 text-brand" />
        {label}
      </div>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{value}</p>
    </div>
  );
}
