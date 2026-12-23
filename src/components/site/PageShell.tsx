import { useEffect, type ReactNode } from "react";
import { Header } from "@/components/site/Header";
import { PrivacyPreferences } from "@/components/site/PrivacyPreferences";
import { SignupOffer } from "@/components/site/SignupOffer";
import { HelpDock } from "@/components/site/HelpDock";
import { Footer } from "@/components/site/Footer";
import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";

/** Header + content + Footer wrapper. Forces language on mount so URL is the source of truth. */
export function PageShell({ lang, children }: { lang: Lang; children: ReactNode }) {
  const { setLang } = useT();
  useEffect(() => { setLang(lang); }, [lang, setLang]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main><SignupOffer />{children}</main>
      <Footer />
      <PrivacyPreferences />
      <HelpDock />
    </div>
  );
}
