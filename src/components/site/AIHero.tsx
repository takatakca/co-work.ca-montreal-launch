import hero from "@/assets/hero-coworking.jpg";
import { Button } from "@/components/ui/button";
import { ArrowRight, Sparkles } from "lucide-react";
import { AISearchBar } from "@/components/ai/AISearchBar";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";

/** 2026-style homepage hero: smart search first, imagery as supporting proof. */
export function AIHero() {
  const { lang } = useT();
  const copy = aiCopy[lang].hero;

  return (
    <section id="top" className="relative overflow-hidden pt-10 sm:pt-14 lg:pt-20 pb-14 sm:pb-20">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 -top-40 h-[420px] bg-[radial-gradient(60%_60%_at_50%_50%,var(--color-brand)_0%,transparent_70%)] opacity-[0.14]"
      />
      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-flex items-center gap-2 rounded-full bg-surface border border-border px-3 py-1 text-xs font-medium text-muted-foreground">
          <Sparkles className="h-3.5 w-3.5 text-brand" aria-hidden="true" /> {copy.eyebrow}
        </span>
        <h1 className="mt-5 font-display text-4xl sm:text-6xl lg:text-7xl leading-[1.04] font-medium">
          {copy.titleLine1} <br />
          <span className="italic text-brand">{copy.titleLine2}</span>
        </h1>
        <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-muted-foreground leading-relaxed">
          {copy.sub}
        </p>

        <div className="mx-auto mt-8 max-w-3xl text-left">
          <AISearchBar />
        </div>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild size="lg" className="rounded-full bg-primary text-primary-foreground hover:opacity-90 gap-2">
            <a href="#lead">{copy.ctaPrimary} <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
          </Button>
          <Button asChild size="lg" variant="outline" className="rounded-full">
            <a href="#locations">{copy.ctaSecondary}</a>
          </Button>
        </div>

        <ul className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-3 text-left">
          {copy.trust.map((item) => (
            <li key={item} className="rounded-xl border border-border bg-card p-3 text-xs leading-snug text-foreground/80">
              {item}
            </li>
          ))}
        </ul>

        <div className="mt-12 relative rounded-3xl overflow-hidden shadow-[0_40px_80px_-40px_rgba(20,30,60,0.45)]">
          <img
            src={hero}
            alt="Bright modern coworking lounge with plants and natural light in Montreal"
            width={1600}
            height={900}
            fetchPriority="high"
            decoding="async"
            className="w-full h-[280px] sm:h-[420px] object-cover"
          />
        </div>
      </div>
    </section>
  );
}
