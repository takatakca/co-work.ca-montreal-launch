import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeadForm } from "@/components/site/LeadForm";
import type { Lang } from "@/i18n/translations";
import type { ProductPage } from "@/data/site-pages";

export function ProductLanding({ product, lang }: { product: ProductPage; lang: Lang }) {
  const t = (k: keyof ProductPage) => (product[k] as { en: string; fr: string })[lang];
  const features = product.features[lang];

  return (
    <>
      <section className="pt-12 sm:pt-16 lg:pt-24 pb-16 sm:pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
            <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Montreal · Quebec
          </span>
          <h1 className="mt-5 font-display text-4xl sm:text-5xl lg:text-6xl leading-[1.05] font-medium">
            {t("name")}
          </h1>
          <p className="mt-4 text-xl text-foreground/85">{t("tagline")}</p>
          <p className="mt-6 text-lg text-muted-foreground leading-relaxed max-w-2xl">{t("description")}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-card border border-border px-4 py-2 text-base font-semibold text-brand">{t("priceLabel")}</span>
            <span className="text-sm text-muted-foreground">{t("billing")}</span>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 gap-3">
            {features.map((f) => (
              <div key={f} className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4">
                <Check className="h-5 w-5 text-brand mt-0.5 flex-shrink-0" />
                <span className="text-sm leading-snug">{f}</span>
              </div>
            ))}
          </div>

          <div className="mt-10">
            <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
              <a href="#lead">{t("cta")} <ArrowRight className="h-4 w-4" /></a>
            </Button>
          </div>
        </div>
      </section>

      <LeadForm />
    </>
  );
}
