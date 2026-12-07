// Shared premium auth layout: split brand panel on desktop, single column on mobile.
import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import type { Lang } from "@/i18n/translations";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { spanishLogin } from "@/i18n/spanish-auth";
import { useT } from "@/i18n/LanguageProvider";
import { PAGE_URLS } from "@/lib/seo";

export function AuthLayout({
  lang,
  eyebrow,
  title,
  children,
}: {
  lang: Lang;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  const { t } = useT();
  const home = lang === "fr" ? PAGE_URLS.frMontreal : PAGE_URLS.home;
  const es = usePreferredLocale(lang) === "es";
  const benefits = es ? spanishLogin.benefits : t.auth.login.benefits;

  return (
    <div className="min-h-screen bg-background text-foreground grid lg:grid-cols-2">
      {/* Brand panel */}
      <aside className="hidden lg:flex flex-col justify-between bg-primary text-primary-foreground p-12 relative overflow-hidden">
        <Link to={home} className="font-display text-2xl tracking-tight font-semibold z-10">
          CO WORK<span className="text-accent">.CA</span>
        </Link>
        <div className="z-10 space-y-6 max-w-md">
          <h2 className="font-display text-4xl leading-tight">
            {es ? "Espacios de coworking flexibles en el corazón de Montreal." : lang === "fr"
              ? "Espaces de coworking flexibles au cœur de Montréal."
              : "Flexible coworking in the heart of Montreal."}
          </h2>
          <ul className="space-y-3 text-primary-foreground/85">
            {benefits.map((b) => (
              <li key={b} className="flex items-start gap-3">
                <ShieldCheck className="h-5 w-5 mt-0.5 flex-none text-accent" aria-hidden="true" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-primary-foreground/60 z-10">
          © {new Date().getFullYear()} CO WORK.CA
        </p>
      </aside>

      {/* Form panel */}
      <main className="flex flex-col justify-center px-4 sm:px-8 lg:px-16 py-12 min-h-screen">
        <div className="lg:hidden mb-8">
          <Link to={home} className="font-display text-xl tracking-tight font-semibold">
            CO WORK<span className="text-accent">.CA</span>
          </Link>
        </div>
        <div className="w-full max-w-md mx-auto">
          <span className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-medium text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" /> {eyebrow}
          </span>
          <h1 className="mt-4 font-display text-3xl sm:text-4xl leading-tight font-medium">{title}</h1>
          <div className="mt-8">{children}</div>
          <div className="mt-10 text-xs text-muted-foreground">
            <Link to={home} className="hover:text-foreground underline underline-offset-2">
              {es ? spanishLogin.backHome : t.auth.login.backHome}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
