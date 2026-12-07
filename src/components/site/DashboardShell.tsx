import { Loader2, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageShell } from "@/components/site/PageShell";
import { useSession } from "@/hooks/use-session";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { spanishDashboard } from "@/i18n/spanish-auth";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { loginPath, signOut } from "@/lib/auth";

export function DashboardShell({ lang }: { lang: Lang }) {
  const { t } = useT();
  const es = usePreferredLocale(lang) === "es";
  const copy = es ? spanishDashboard : t.auth.dashboard;
  const session = useSession();

  return (
    <PageShell lang={lang}>
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
          {session.status === "loading" && (
            <div className="flex justify-center py-24">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" aria-hidden="true" />
            </div>
          )}

          {session.status === "unauthenticated" && (
            <div className="rounded-2xl border border-border bg-card p-8 text-center">
              <h1 className="font-display text-2xl">{copy.authRequired}</h1>
              <Button asChild className="mt-6"><a href={loginPath(lang)}>{copy.goToLogin}</a></Button>
            </div>
          )}

          {session.status === "authenticated" && (
            <>
              <header className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">{copy.subtitle}</p>
                  <h1 className="mt-1 font-display text-3xl sm:text-4xl">
                    {copy.welcome}
                    {session.session.user.user_metadata?.first_name
                      ? `, ${session.session.user.user_metadata.first_name}`
                      : ""}
                  </h1>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {copy.signedInAs} <strong className="text-foreground">{session.session.user.email}</strong>
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => void signOut()}>
                  <LogOut className="mr-2 h-4 w-4" aria-hidden="true" /> {copy.signOut}
                </Button>
              </header>

              <div className="mt-10">
                <h2 className="font-display text-xl">{copy.quickActions}</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  <ActionLink href={homeAnchor(lang, "lead")} label={copy.requestWorkspace} />
                  <ActionLink href={homeAnchor(lang, "lead")} label={copy.bookTour} />
                  <ActionLink href={lang === "fr" ? "/fr/salles-reunion/montreal-qc" : "/meeting-rooms/montreal-qc"} label={copy.meetingRooms} />
                  <ActionLink href={lang === "fr" ? "/fr/contact" : "/contact"} label={copy.contact} />
                </div>
              </div>

              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                <Card title={copy.cards.bookings.title} empty={copy.cards.bookings.empty} />
                <Card title={copy.cards.membership.title} empty={copy.cards.membership.empty} />
                <Card title={copy.cards.invoices.title} empty={copy.cards.invoices.empty} />
                <Card title={copy.cards.profile.title} empty={copy.cards.profile.empty} />
              </div>
            </>
          )}
        </div>
      </section>
    </PageShell>
  );
}

function homeAnchor(lang: Lang, hash: string) {
  return (lang === "fr" ? "/fr/espace-coworking/montreal-qc" : "/coworking-space/montreal-qc") + "#" + hash;
}

function ActionLink({ href, label }: { href: string; label: string }) {
  return (
    <a href={href} className="rounded-xl border border-border bg-card px-4 py-4 text-sm font-medium hover:border-primary hover:shadow-sm transition-all">
      {label}
    </a>
  );
}

function Card({ title, empty }: { title: string; empty: string }) {
  return (
    <div className="rounded-2xl border border-border bg-card p-6">
      <h3 className="font-display text-lg">{title}</h3>
      <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
    </div>
  );
}
