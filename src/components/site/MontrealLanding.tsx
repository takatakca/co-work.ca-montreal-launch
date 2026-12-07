import { useEffect } from "react";
import { PremiumHeader } from "@/components/home/PremiumHeader";
import { MarketplaceHero } from "@/components/home/MarketplaceHero";
import { CategoryExplorer } from "@/components/home/CategoryExplorer";
import { FeaturedSpaces } from "@/components/home/FeaturedSpaces";
import { MapListPreview } from "@/components/marketplace/MapListPreview";
import { LocationCards } from "@/components/site/LocationCards";
import { LeadForm } from "@/components/site/LeadForm";
import { Amenities } from "@/components/site/Amenities";
import { WorkspaceProducts } from "@/components/site/WorkspaceProducts";
import { FAQ } from "@/components/site/FAQ";
import { HelpDock } from "@/components/site/HelpDock";
import { SignupOffer } from "@/components/site/SignupOffer";
import { PrivacyPreferences } from "@/components/site/PrivacyPreferences";
import { Footer } from "@/components/site/Footer";

import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";

/** Shared Montreal landing page used by the EN and FR routes. */
export function MontrealLanding({ lang }: { lang: Lang }) {
  const { setLang } = useT();
  useEffect(() => { setLang(lang); }, [lang, setLang]);

  return (
    <div data-cowork-full-ui="true" className="min-h-screen bg-background text-foreground">
      <PremiumHeader />
      <main>
        <SignupOffer />
        <MarketplaceHero />
        <FeaturedSpaces />
        <CategoryExplorer />
        <MapListPreview />
        <LocationCards />
        <WorkspaceProducts />
        <Amenities />
        <FAQ />
        <LeadForm />
      </main>
      <Footer />
      <PrivacyPreferences />
      <HelpDock />
    </div>
  );
}
