import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Menu, X, Search, LogIn, LayoutDashboard, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MarketplaceSearch } from "@/components/search/MarketplaceSearch";
import { usePreferredLocale } from "@/i18n/usePreferredLocale";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";
import { PAGE_URLS } from "@/lib/seo";
import { useSession } from "@/hooks/use-session";
import { dashboardPath, loginPath, signupPath, signOut, isAdminOrStaff } from "@/lib/auth";
import { siteConfig } from "@/config/site";
import { staticPages, products as sitePageProducts, locations as sitePageLocations } from "@/data/site-pages";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { OPERATOR_PATHS, operatorPath } from "@/data/marketplace-routes";

export const OPEN_SEARCH_EVENT = "cowork:open-search";
export const openMarketplaceSearch = () => {
  if (typeof window !== "undefined") window.dispatchEvent(new CustomEvent(OPEN_SEARCH_EVENT));
};

const LANG_PAIRS: { en: string; fr: string }[] = [
  { en: PAGE_URLS.home, fr: PAGE_URLS.frMontreal },
  { en: PAGE_URLS.enMontreal, fr: PAGE_URLS.frMontreal },
  ...staticPages.map((p) => p.path),
  ...sitePageProducts.map((p) => p.path),
  ...sitePageLocations.map((l) => l.path),
  { en: OPERATOR_PATHS.en, fr: OPERATOR_PATHS.fr },
  { en: siteConfig.loginEnglish, fr: siteConfig.loginFrench },
  { en: siteConfig.signupEnglish, fr: siteConfig.signupFrench },
  { en: siteConfig.dashboardEnglish, fr: siteConfig.dashboardFrench },
];

const LANG_URL_MAP: Record<Lang, Record<string, string>> = {
  en: Object.fromEntries(LANG_PAIRS.map((p) => [p.fr, p.en])),
  fr: Object.fromEntries(LANG_PAIRS.map((p) => [p.en, p.fr])),
};

function LangToggle({ className = "" }: { className?: string }) {
  const { lang, setLang, t } = useT();
  const location = useLocation();
  const navigate = useNavigate();
  const preferred = usePreferredLocale(lang);
  const switchTo = (target: Lang | "es") => {
    try { localStorage.setItem("cowork.preferred.locale",target); localStorage.setItem("cowork.help.locale",target); } catch {}
    window.dispatchEvent(new Event("cowork:locale"));
    if (target === "es") return;
    if (target === lang) return;
    const next = LANG_URL_MAP[target][location.pathname];
    setLang(target);
    if (next && next !== location.pathname) navigate({ to: next });
  };
  return (
    <div role="group" aria-label={t.languageToggle.aria} className={`inline-flex overflow-hidden rounded-full border border-border text-xs font-medium ${className}`}>
      {(["fr", "en", "es"] as const).map((l) => (
        <button key={l} type="button" onClick={() => switchTo(l)} aria-pressed={preferred === l}
          aria-label={l === "en" ? "English" : l === "fr" ? "Français" : "Español (traducción parcial)"}
          className={`min-h-[36px] px-3 transition-colors ${preferred === l ? "bg-primary text-primary-foreground" : "bg-background text-foreground/70 hover:text-foreground"}`}>
          {l.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

export function PremiumHeader() {
  const { t, lang } = useT();
  const es = usePreferredLocale(lang) === "es";
  const session = useSession();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const homeHref = lang === "fr" ? PAGE_URLS.frMontreal : PAGE_URLS.home;
  const authed = session.status === "authenticated";

  useEffect(() => {
    if (session.status !== "authenticated") { setIsAdmin(false); return; }
    let active = true;
    isAdminOrStaff(session.session.user.id).then((r) => { if (active) setIsAdmin(r); });
    return () => { active = false; };
  }, [session]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // "/" focuses search on desktop; Escape is handled by the dialog itself.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement;
      const typing = el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el as HTMLElement | null)?.isContentEditable;
      if (e.key === "/" && !typing && window.innerWidth >= 1024) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    const onOpen = () => setSearchOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(OPEN_SEARCH_EVENT, onOpen);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener(OPEN_SEARCH_EVENT, onOpen); };
  }, []);

  const nav: { label: string; to?: string; href?: string }[] = [
    { label: (es ? "Buscar espacios" : M.nav.find[lang]), href: "#categories" },
    { label: (es ? "Salas de reuniones" : M.nav.meeting[lang]), to: lang === "fr" ? "/fr/salles-reunion/montreal-qc" : "/meeting-rooms/montreal-qc" },
    { label: (es ? "Oficinas privadas" : M.nav.offices[lang]), to: lang === "fr" ? "/fr/bureau-prive/montreal-qc" : "/private-office/montreal-qc" },
    { label: (es ? "Publicar un espacio" : M.nav.list[lang]), to: operatorPath(lang) },
    { label: (es ? "Asistencia" : M.nav.concierge[lang]), href: "#concierge" },
    { label: (es ? "Precios" : M.nav.pricing[lang]), href: "#products" },
  ];

  const AuthButtons = ({ inMobile = false }: { inMobile?: boolean }) => {
    // Never encourage account creation on a preview without verified Auth.
    if (!siteConfig.authEnabled) return null;
    const cls = inMobile ? "flex-1" : "";
    if (authed) {
      return (
        <>
          {isAdmin && (
            <Button asChild variant="ghost" size="sm" className={`gap-2 ${cls}`}>
              <a href={siteConfig.adminPath}><ShieldCheck className="h-4 w-4" aria-hidden="true" /> {t.auth.header.admin}</a>
            </Button>
          )}
          <Button asChild variant="ghost" size="sm" className={`gap-2 ${cls}`}>
            <a href={dashboardPath(lang)}><LayoutDashboard className="h-4 w-4" aria-hidden="true" /> {t.auth.header.dashboard}</a>
          </Button>
          <Button variant="outline" size="sm" className={`rounded-full ${cls}`} onClick={() => void signOut()}>
            {t.auth.header.signOut}
          </Button>
        </>
      );
    }
    return (
      <>
        <Button asChild variant="ghost" size="sm" className={`gap-2 ${cls}`}>
          <a href={loginPath(lang)}><LogIn className="h-4 w-4" aria-hidden="true" /> {t.auth.header.login}</a>
        </Button>
        <Button asChild size="sm" variant="outline" className={`rounded-full ${cls}`}>
          <a href={signupPath(lang)}>{t.auth.header.signup}</a>
        </Button>
      </>
    );
  };

  return (
    <>
      <div className="bg-primary px-4 py-2 text-center text-xs text-primary-foreground sm:text-sm">
        <span className="opacity-90">{M.announce[lang]}</span>{" "}
        <Link to={operatorPath(lang)} className="font-medium underline underline-offset-4">{M.announceCta[lang]}</Link>
      </div>

      <header className={`sticky top-0 z-40 bg-background/90 backdrop-blur transition-shadow ${scrolled ? "shadow-[0_1px_0_0_var(--color-border),0_10px_30px_-18px_rgba(0,0,0,0.25)]" : "border-b border-border/60"}`}>
        <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-3 sm:px-6 lg:flex lg:h-[72px] lg:justify-between lg:py-0 lg:px-8">
          <div className="flex min-w-0 items-center gap-4">
            <Link to={homeHref} className="shrink-0 font-display text-xl font-semibold tracking-tight">
              CO WORK<span className="text-accent">.CA</span>
            </Link>
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden min-h-[40px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm text-muted-foreground transition-colors hover:border-brand/50 hover:text-foreground lg:inline-flex"
            >
              <Search className="h-4 w-4" aria-hidden="true" />
              {(es ? "Buscar" : M.nav.searchShortcut[lang])}
              <kbd className="ml-2 rounded border border-border bg-background px-1.5 text-[10px]">/</kbd>
            </button>
          </div>

          <nav className="hidden items-center gap-6 xl:flex" aria-label="Primary">
            {nav.map((n) =>
              n.to ? (
                <Link key={n.label} to={n.to} className="text-sm text-foreground/80 transition-colors hover:text-foreground">{n.label}</Link>
              ) : (
                <a key={n.label} href={n.href} className="text-sm text-foreground/80 transition-colors hover:text-foreground">{n.label}</a>
              ),
            )}
          </nav>

          <div className="hidden items-center gap-2 lg:flex">
            <LangToggle />
            <AuthButtons />
            <Button asChild size="sm" className="gap-2 rounded-full bg-accent text-accent-foreground hover:opacity-90">
              <Link to={operatorPath(lang)}><Store className="h-4 w-4" aria-hidden="true" /> {(es ? "Publicar un espacio" : M.nav.list[lang])}</Link>
            </Button>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <button type="button" aria-label={(es ? "Buscar" : M.nav.search[lang])} onClick={() => setSearchOpen(true)}
              className="grid h-11 w-11 place-items-center rounded-full hover:bg-muted">
              <Search className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label={open ? (es ? "Cerrar menú" : M.nav.close[lang]) : (es ? "Abrir menú" : M.nav.menu[lang])} aria-expanded={open} aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)} className="grid h-11 w-11 place-items-center rounded-full hover:bg-muted">
              {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {open && (
          <div id="mobile-nav" className="border-t border-border bg-background lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {nav.map((n) =>
                n.to ? (
                  <Link key={n.label} to={n.to} onClick={() => setOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-2 text-sm hover:bg-muted">{n.label}</Link>
                ) : (
                  <a key={n.label} href={n.href} onClick={() => setOpen(false)} className="flex min-h-[44px] items-center rounded-xl px-2 text-sm hover:bg-muted">{n.label}</a>
                ),
              )}
              <div className="pt-3"><LangToggle /></div>
              <div className="flex flex-wrap gap-2 pt-3"><AuthButtons inMobile /></div>
              <Button asChild size="lg" className="mt-3 gap-2 rounded-full bg-accent text-accent-foreground hover:opacity-90">
                <Link to={operatorPath(lang)} onClick={() => setOpen(false)}><Store className="h-4 w-4" aria-hidden="true" /> {(es ? "Publicar un espacio" : M.nav.list[lang])}</Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogContent className="max-h-[90dvh] max-w-3xl overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{M.search.query[lang]}</DialogTitle>
          </DialogHeader>
          <MarketplaceSearch variant="modal" autoFocus />
        </DialogContent>
      </Dialog>
    </>
  );
}
