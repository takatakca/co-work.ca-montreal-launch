import { MapPin, Train, Clock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/site/LeadForm";
import type { Lang } from "@/i18n/translations";
import type { LocationPage } from "@/data/site-pages";

export function LocationLanding({ location, lang }: { location: LocationPage; lang: Lang }) {
  const t = (k: keyof LocationPage) => (location[k] as { en: string; fr: string })[lang];
  const amenities = location.amenities[lang];

  return (
    <>
      <section className="pt-12 sm:pt-16 lg:pt-24 pb-16 sm:pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" /> {t("neighborhood")}
          </span>
          <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05] font-medium">{t("name")}</h1>
          <p className="mt-6 text-lg text-muted-foreground max-w-2xl leading-relaxed">{t("intro")}</p>

          <div className="mt-10 grid sm:grid-cols-3 gap-4">
            <InfoCard icon={Train} label={lang === "fr" ? "Transport" : "Transit"} value={t("transit")} />
            <InfoCard icon={Clock} label={lang === "fr" ? "Heures" : "Hours"} value={t("hours")} />
            <InfoCard icon={MapPin} label={lang === "fr" ? "Adresse" : "Address"} value={t("address")} />
          </div>

          <div className="mt-10">
            <h2 className="text-2xl font-display">{lang === "fr" ? "Services sur place" : "Onsite amenities"}</h2>
            <ul className="mt-4 flex flex-wrap gap-2">
              {amenities.map((a) => (
                <li key={a} className="text-sm rounded-full bg-secondary text-secondary-foreground px-3 py-1.5">{a}</li>
              ))}
            </ul>
          </div>

          {/* Map placeholder — exact map plugged in once real addresses are wired */}
          <div className="mt-10 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="aspect-[16/7] bg-[radial-gradient(circle_at_30%_30%,oklch(0.92_0.04_240)_0,oklch(0.96_0.01_80)_60%)] relative flex items-center justify-center">
              <div className="absolute inset-0 opacity-40 [background-image:linear-gradient(var(--color-border)_1px,transparent_1px),linear-gradient(90deg,var(--color-border)_1px,transparent_1px)] [background-size:32px_32px]" />
              <span className="relative h-10 w-10 rounded-full bg-primary text-primary-foreground text-sm font-bold flex items-center justify-center shadow-lg ring-4 ring-background">
                <MapPin className="h-4 w-4" />
              </span>
            </div>
            <p className="px-5 py-3 text-xs text-muted-foreground">
              {lang === "fr"
                ? "Carte précise affichée une fois l'adresse confirmée. Réservez une visite pour les détails."
                : "Precise map shown once the address is confirmed. Book a tour for full details."}
            </p>
          </div>

          <div className="mt-10 flex flex-wrap gap-3">
            <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
              <a href="#lead">{lang === "fr" ? "Réserver une visite" : "Book a tour"} <ArrowRight className="h-4 w-4" /></a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-full">
              <a href="#lead">{lang === "fr" ? "Demander les tarifs" : "Request pricing"}</a>
            </Button>
          </div>
        </div>
      </section>

      <LeadForm />
    </>
  );
}

function InfoCard({ icon: Icon, label, value }: { icon: React.ComponentType<{ className?: string }>; label: string; value: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
        <Icon className="h-4 w-4 text-brand" />
        {label}
      </div>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{value}</p>
    </div>
  );
}
