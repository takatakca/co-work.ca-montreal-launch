import { useEffect, useState } from "react";
import { Menu, X, LogIn } from "lucide-react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { PAGE_URLS } from "@/lib/seo";

/** Map every English route to its French equivalent (and back). */
const LANG_URL_MAP: Record<Lang, Record<string, string>> = {
  en: {
    [PAGE_URLS.frMontreal]: PAGE_URLS.enMontreal,
  },
  fr: {
    [PAGE_URLS.home]: PAGE_URLS.frMontreal,
    [PAGE_URLS.enMontreal]: PAGE_URLS.frMontreal,
  },
};

function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useT();
  const location = useLocation();
  const navigate = useNavigate();

  const switchTo = (target: Lang) => {
    if (target === lang) return;
    const current = location.pathname;
    const next = LANG_URL_MAP[target][current];
    setLang(target);
    if (next && next !== current) {
      navigate({ to: next });
    }
  };

  return (
    <div role="group" aria-label={t.languageToggle.aria} className={`inline-flex rounded-full border border-border overflow-hidden text-xs font-medium ${className}`}>
      {(["en", "fr"] as const).map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchTo(l)}
          aria-pressed={lang === l}
          aria-label={l === "en" ? "English" : "Français"}
          className={`px-2.5 py-1 transition-colors ${lang === l ? "bg-primary text-primary-foreground" : "bg-background text-foreground/70 hover:text-foreground"}`}
        >
          {t.languageToggle[l]}
        </button>
      ))}
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t, lang } = useT();
  const homeHref = lang === "fr" ? PAGE_URLS.frMontreal : PAGE_URLS.home;

  const nav = [
    { label: t.nav.locations, href: "#locations" },
    { label: t.nav.products, href: "#products" },
    { label: t.nav.who, href: "#who" },
    { label: t.nav.resources, href: "#faq" },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <div className="bg-primary text-primary-foreground text-center text-xs sm:text-sm py-2 px-4">
        {t.banner.lead} — <a href="#lead" className="underline underline-offset-2 font-medium">{t.banner.cta}</a>.
      </div>
      <header
        className={`sticky top-0 z-40 bg-background/85 backdrop-blur transition-shadow ${
          scrolled ? "shadow-[0_1px_0_0_var(--color-border),0_8px_24px_-12px_rgba(0,0,0,0.12)]" : ""
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to={homeHref} className="font-display text-xl tracking-tight font-semibold">
            CO WORK<span className="text-accent">.CA</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-foreground/80 hover:text-foreground transition-colors">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            <LangToggle />
            <Button variant="ghost" size="sm" className="gap-2">
              <LogIn className="h-4 w-4" aria-hidden="true" /> {t.nav.login}
            </Button>
            <Button asChild size="sm" className="rounded-full bg-primary text-primary-foreground hover:opacity-90">
              <a href="#lead">{t.nav.tour}</a>
            </Button>
          </div>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="lg:hidden p-2 rounded-md hover:bg-muted"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        {open && (
          <div id="mobile-nav" className="lg:hidden border-t border-border bg-background">
            <div className="px-4 py-4 flex flex-col gap-3">
              {nav.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="text-sm py-2">
                  {n.label}
                </a>
              ))}
              <div className="pt-2"><LangToggle /></div>
              <div className="flex gap-2 pt-2">
                <Button variant="outline" size="sm" className="flex-1">{t.nav.login}</Button>
                <Button asChild size="sm" className="flex-1 bg-primary text-primary-foreground">
                  <a href="#lead" onClick={() => setOpen(false)}>{t.nav.tour}</a>
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
