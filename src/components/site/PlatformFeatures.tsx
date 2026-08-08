import { Link } from "@tanstack/react-router";
import {
  Sparkles, Mic, Users, Ticket, Building2, Calendar, LayoutDashboard, ShieldCheck,
  Webhook, CalendarClock, ArrowRight,
} from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";
import { platformFeatures, statusClass, statusLabel } from "@/lib/features";

const icons: Record<string, React.ComponentType<{ className?: string }>> = {
  sparkles: Sparkles, mic: Mic, users: Users, ticket: Ticket, building: Building2,
  calendar: Calendar, layout: LayoutDashboard, shield: ShieldCheck, webhook: Webhook,
  "calendar-clock": CalendarClock,
};

/** Client-facing capability cards with honest, backend-aware statuses. */
export function PlatformFeatures() {
  const { lang } = useT();
  const features = platformFeatures();

  return (
    <section id="platform" className="py-16 sm:py-24 bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl">
            {lang === "fr" ? "Ce que vous pouvez faire avec CO WORK.CA" : "What you can do with CO WORK.CA"}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {lang === "fr"
              ? "Chaque carte indique l'état réel de la fonctionnalité. Aucune réservation n'est confirmée automatiquement."
              : "Every card shows the real status of the feature. Nothing is confirmed or charged automatically."}
          </p>
        </div>

        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = icons[f.icon] ?? Sparkles;
            return (
              <li
                key={f.key}
                className="group rounded-2xl border border-border bg-card p-5 shadow-sm transition-shadow hover:shadow-[0_20px_40px_-30px_rgba(20,30,60,0.5)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-secondary">
                    <Icon className="h-5 w-5 text-brand" aria-hidden="true" />
                  </span>
                  <span className={`rounded-full border px-2.5 py-1 text-[11px] font-medium ${statusClass[f.status]}`}>
                    {statusLabel[f.status][lang]}
                  </span>
                </div>
                <h3 className="mt-4 text-lg font-medium">{f.title[lang]}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{f.description[lang]}</p>
                <Link
                  to={f.href[lang]}
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
                >
                  {f.cta[lang]}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
