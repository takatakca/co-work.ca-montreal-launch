import { MessageSquareText, Sparkles, CalendarCheck, Info } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";

const icons = [MessageSquareText, Sparkles, CalendarCheck];

/** Explains the smart matcher so expectations stay honest (no auto-booking). */
export function HowMatchingWorks() {
  const { lang } = useT();
  const copy = aiCopy[lang].how;

  return (
    <section id="how-it-works" className="py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl text-center">{copy.title}</h2>
        <p className="mt-3 text-center text-muted-foreground">{copy.sub}</p>
        <ol className="mt-10 grid gap-4 md:grid-cols-3">
          {copy.steps.map((step, i) => {
            const Icon = icons[i] ?? Sparkles;
            return (
              <li key={step.title} className="rounded-2xl border border-border bg-card p-6">
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-brand/10 text-brand">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span className="text-xs font-semibold text-muted-foreground">0{i + 1}</span>
                </div>
                <h3 className="mt-4 text-lg font-semibold">{step.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{step.body}</p>
              </li>
            );
          })}
        </ol>
        <p className="mt-6 flex items-start justify-center gap-2 text-xs text-muted-foreground">
          <Info className="h-3.5 w-3.5 mt-0.5 shrink-0" aria-hidden="true" /> {copy.note}
        </p>
      </div>
    </section>
  );
}
