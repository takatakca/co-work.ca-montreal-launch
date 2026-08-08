import { ClipboardCheck, MessageSquare, CalendarCheck2, ShieldCheck, Lock, Server } from "lucide-react";
import { useT } from "@/i18n/LanguageProvider";

/** Honest explanation of the request-based workflow + trust/compliance strip. */
export function RequestWorkflow() {
  const { lang } = useT();

  const steps = [
    {
      icon: MessageSquare,
      title: lang === "fr" ? "1. Vous envoyez une demande" : "1. You send a request",
      body: lang === "fr"
        ? "Recherche IA, carte d'espace ou formulaire : votre demande arrive à notre équipe de Montréal."
        : "AI search, a workspace card, or the form — your request reaches our Montreal team.",
    },
    {
      icon: ClipboardCheck,
      title: lang === "fr" ? "2. Nous vérifions la disponibilité" : "2. We verify availability",
      body: lang === "fr"
        ? "Un membre de l'équipe valide l'espace, la date et le prix réels avant de répondre."
        : "A team member checks the real space, date, and pricing before replying.",
    },
    {
      icon: CalendarCheck2,
      title: lang === "fr" ? "3. Confirmation par notre équipe" : "3. Our team confirms",
      body: lang === "fr"
        ? "Rien n'est réservé ni facturé automatiquement. La confirmation en temps réel arrive bientôt."
        : "Nothing is reserved or charged automatically. Real-time confirmation is coming soon.",
    },
  ];

  const trust = [
    {
      icon: ShieldCheck,
      title: lang === "fr" ? "Accès basé sur les rôles" : "Role-based access",
      body: lang === "fr"
        ? "Les données de prospects sont réservées au personnel, vérifiées côté serveur."
        : "Lead data is staff-only and verified server-side, never from browser claims.",
    },
    {
      icon: Lock,
      title: lang === "fr" ? "Clés gardées côté serveur" : "Keys stay server-side",
      body: lang === "fr"
        ? "Aucune clé privée d'IA, de paiement ou de base de données n'est exposée au navigateur."
        : "No AI, payment, or database secret is ever shipped to the browser.",
    },
    {
      icon: Server,
      title: lang === "fr" ? "Aucun audio vocal conservé" : "No voice audio stored",
      body: lang === "fr"
        ? "La reconnaissance vocale reste dans votre navigateur; nous ne stockons aucun enregistrement."
        : "Speech recognition stays in your browser; we store no recordings.",
    },
  ];

  return (
    <section id="how-requests-work" className="py-16 sm:py-24 bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl sm:text-4xl">
            {lang === "fr" ? "Comment fonctionne la réservation sur demande" : "How request-based booking works"}
          </h2>
          <p className="mt-3 text-muted-foreground">
            {lang === "fr"
              ? "Aujourd'hui, CO WORK.CA offre le jumelage IA, la capture de prospects, le pipeline admin et des flux d'espace sur demande. Notre équipe confirme la disponibilité avant toute finalisation."
              : "Today CO WORK.CA supports AI matching, lead capture, an admin pipeline, and request-based workspace workflows. Our team confirms availability before any booking is finalized."}
          </p>
        </div>

        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {steps.map((s) => (
            <li key={s.title} className="rounded-2xl border border-border bg-card p-5">
              <s.icon className="h-5 w-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 text-base font-medium">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.body}</p>
            </li>
          ))}
        </ol>

        <ul className="mt-6 grid gap-4 sm:grid-cols-3">
          {trust.map((t) => (
            <li key={t.title} className="rounded-2xl border border-border bg-background p-5">
              <t.icon className="h-5 w-5 text-brand" aria-hidden="true" />
              <h3 className="mt-3 text-sm font-medium">{t.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{t.body}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
