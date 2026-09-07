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
import { Testimonials } from "@/components/site/Testimonials";
import { FAQ } from "@/components/site/FAQ";
import { Footer } from "@/components/site/Footer";

import { useT } from "@/i18n/LanguageProvider";
import type { Lang } from "@/i18n/translations";

/** Shared Montreal landing page used by the EN and FR routes. */
export function MontrealLanding({ lang }: { lang: Lang }) {
  const { setLang } = useT();
  useEffect(() => { setLang(lang); }, [lang, setLang]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <PremiumHeader />
      <main>
        <MarketplaceHero />
        <FeaturedSpaces />
        <CategoryExplorer />
        <MapListPreview />
        <LocationCards />
        <WorkspaceProducts />
        <Amenities />
        <Testimonials />
        <FAQ />
        <LeadForm />
      </main>
      <Footer />
    </div>
  );
}
