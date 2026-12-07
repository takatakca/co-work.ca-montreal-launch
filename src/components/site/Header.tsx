import { useEffect, useState } from "react";
import { Menu, X, LogIn, LayoutDashboard, ShieldCheck } from "lucide-react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useT } from "@/i18n/LanguageProvider";
import { aiCopy } from "@/i18n/ai";
import type { Lang } from "@/i18n/translations";
import { PAGE_URLS } from "@/lib/seo";
import { useSession } from "@/hooks/use-session";
import { dashboardPath, loginPath, signupPath, signOut, isAdminOrStaff } from "@/lib/auth";
import { siteConfig } from "@/config/site";
import { staticPages, products as sitePageProducts, locations as sitePageLocations } from "@/data/site-pages";

// Every bilingual page pair, so the toggle always lands on the translated URL.
const LANG_PAIRS: { en: string; fr: string }[] = [
  { en: PAGE_URLS.home, fr: PAGE_URLS.frMontreal },
  { en: PAGE_URLS.enMontreal, fr: PAGE_URLS.frMontreal },
  ...staticPages.map((p) => p.path),
  ...sitePageProducts.map((p) => p.path),
  ...sitePageLocations.map((l) => l.path),
  { en: siteConfig.loginEnglish, fr: siteConfig.loginFrench },
  { en: siteConfig.signupEnglish, fr: siteConfig.signupFrench },
  { en: siteConfig.dashboardEnglish, fr: siteConfig.dashboardFrench },
];

const LANG_URL_MAP: Record<Lang, Record<string, string>> = {
  en: Object.fromEntries(LANG_PAIRS.map((p) => [p.fr, p.en])),
  fr: Object.fromEntries(LANG_PAIRS.map((p) => [p.en, p.fr])),
};

function LangToggle({ className = "", preferred, setPreferred }: { className?: string; preferred: Lang | "es"; setPreferred: (l: Lang | "es") => void }) {
  const { lang, setLang, t } = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const switchTo = (target: Lang | "es") => {
    setPreferred(target);
    try { localStorage.setItem("cowork.preferred.locale", target); localStorage.setItem("cowork.help.locale", target); } catch { /* storage unavailable */ }
    window.dispatchEvent(new Event("cowork:locale"));
    if (target === "es") return;
    if (target === lang) return;
    const next = LANG_URL_MAP[target][location.pathname];
    setLang(target);
    if (next && next !== location.pathname) navigate({ to: next });
  };
  return (
    <div role="group" aria-label={t.languageToggle.aria} className={`inline-flex rounded-full border border-border overflow-hidden text-xs font-medium ${className}`}>
      {(["fr", "en", "es"] as const).map((l) => (
        <button key={l} type="button" onClick={() => switchTo(l)} aria-pressed={preferred === l}
          aria-label={l === "en" ? "English" : l === "fr" ? "Français" : "Español — traducción parcial"}
          className={`px-2.5 py-1 transition-colors ${preferred === l ? "bg-primary text-primary-foreground" : "bg-background text-foreground/70 hover:text-foreground"}`}>
          {l.toUpperCase()}
        </button>
      ))}
      {preferred === "es" && <span lang="es" className="px-2 py-1">Traducción parcial</span>}
    </div>
  );
}

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { t, lang } = useT();
  const [preferred, setPreferred] = useState<Lang | "es">(lang);
  useEffect(() => { try { const saved = localStorage.getItem("cowork.preferred.locale") || navigator.language.toLowerCase().split("-")[0]; if (saved === "fr" || saved === "en" || saved === "es") setPreferred(saved); } catch {} }, []);
  const es = preferred === "es";
  const session = useSession();
  const homeHref = lang === "fr" ? PAGE_URLS.frMontreal : PAGE_URLS.home;
  const authed = session.status === "authenticated";
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (session.status !== "authenticated") { setIsAdmin(false); return; }
    let active = true;
    isAdminOrStaff(session.session.user.id).then((r) => { if (active) setIsAdmin(r); });
    return () => { active = false; };
  }, [session]);

  const nav = [
    { label: es ? "Cómo funciona" : aiCopy[lang].how.navLabel, href: "#how-it-works" },
    { label: es ? "Ubicaciones" : t.nav.locations, href: "#locations" },
    { label: es ? "Espacios de trabajo" : t.nav.products, href: "#products" },
    { label: es ? "Para quién" : t.nav.who, href: "#who" },
    { label: es ? "Recursos" : t.nav.resources, href: "#faq" },
  ];


  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const AuthButtons = ({ inMobile = false }: { inMobile?: boolean }) => {
    if (!siteConfig.authEnabled) return null;
    const baseCls = inMobile ? "flex-1" : "";
    if (authed) {
      return (
        <>
          {isAdmin && (
            <Button asChild variant="ghost" size="sm" className={`gap-2 ${baseCls}`}>
              <a href={siteConfig.adminPath}>
                <ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t.auth.header.admin}
              </a>
            </Button>
          )}
          <Button asChild variant="ghost" size="sm" className={`gap-2 ${baseCls}`}>
            <a href={dashboardPath(lang)}>
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> {t.auth.header.dashboard}
            </a>
          </Button>
          <Button variant="outline" size="sm" className={baseCls} onClick={() => void signOut()}>
            {t.auth.header.signOut}
          </Button>
        </>
      );
    }
    return (
      <>
        <Button asChild variant="ghost" size="sm" className={`gap-2 ${baseCls}`}>
          <a href={loginPath(lang)}>
            <LogIn className="h-4 w-4" aria-hidden="true" /> {t.auth.header.login}
          </a>
        </Button>
        <Button asChild size="sm" className={`rounded-full bg-primary text-primary-foreground hover:opacity-90 ${baseCls}`}>
          <a href={signupPath(lang)}>{t.auth.header.signup}</a>
        </Button>
      </>
    );
  };

  return (
    <>
      <div className="bg-primary text-primary-foreground text-center text-xs sm:text-sm py-2 px-4">
        {es ? "Espacios de trabajo en Montreal" : t.banner.lead} — <a href="#lead" className="underline underline-offset-2 font-medium">{es ? "Solicitar información" : t.banner.cta}</a>.
      </div>
      <header className={`sticky top-0 z-40 bg-background/85 backdrop-blur transition-shadow ${scrolled ? "shadow-[0_1px_0_0_var(--color-border),0_8px_24px_-12px_rgba(0,0,0,0.12)]" : ""}`}>
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to={homeHref} className="font-display text-xl tracking-tight font-semibold">
            CO WORK<span className="text-accent">.CA</span>
          </Link>
          <nav className="hidden lg:flex items-center gap-8" aria-label="Primary">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="text-sm text-foreground/80 hover:text-foreground transition-colors">{n.label}</a>
            ))}
          </nav>
          <div className="hidden lg:flex items-center gap-2">
            <LangToggle preferred={preferred} setPreferred={setPreferred} />
            <AuthButtons />
          </div>
          <button type="button" aria-label={es ? (open ? "Cerrar menú" : "Abrir menú") : (open ? "Close menu" : "Open menu")} aria-expanded={open} aria-controls="mobile-nav"
            className="lg:hidden p-2 rounded-md hover:bg-muted" onClick={() => setOpen((v) => !v)}>
            {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        {open && (
          <div id="mobile-nav" className="lg:hidden border-t border-border bg-background">
            <div className="px-4 py-4 flex flex-col gap-3">
              {nav.map((n) => (
                <a key={n.href} href={n.href} onClick={() => setOpen(false)} className="text-sm py-2">{n.label}</a>
              ))}
              <div className="pt-2"><LangToggle preferred={preferred} setPreferred={setPreferred} /></div>
              <div className="flex gap-2 pt-2"><AuthButtons inMobile /></div>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
