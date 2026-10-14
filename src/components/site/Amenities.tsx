import {
  allAmenityKeys, amenityCategoryLabels, amenityDetails, amenityIcons, amenityLabel,
  groupAmenities, type AmenityCategory,
} from "@/data/amenities";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { useT } from "@/i18n/LanguageProvider";
import { siteConfig } from "@/config/site";

const CATEGORY_ORDER: AmenityCategory[] = ["essentials", "comfort", "business", "access"];

export function Amenities() {
  const { lang } = useT();
  const grouped = groupAmenities(allAmenityKeys);

  return (
    <section className="bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <h2 className="max-w-2xl text-3xl sm:text-4xl lg:text-5xl">
          {siteConfig.inventoryVerified
            ? (lang === "fr" ? "Services inclus" : "Included amenities")
            : (lang === "fr" ? "Services possibles" : "Potential amenities")}
        </h2>
        <p className="mt-3 max-w-xl text-muted-foreground">
          {lang === "fr"
            ? (siteConfig.inventoryVerified ? "Tout ce qu'il faut pour bien travailler — inclus avec chaque abonnement." : "Présentation des services possibles. Les équipements inclus dépendront de chaque espace vérifié.")
            : (siteConfig.inventoryVerified ? "Everything you need to do your best work — included with every membership." : "A preview of possible amenities. Included features will depend on each verified workspace.")}
        </p>

        <div className="mt-10 space-y-8">
          {CATEGORY_ORDER.map((cat) => (
            <div key={cat}>
              <h3 className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                {amenityCategoryLabels[cat][lang]}
              </h3>
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {grouped[cat].map((key) => {
                  const Icon = amenityIcons[key];
                  return (
                    <div
                      key={key}
                      className="flex items-center gap-3 rounded-2xl border border-border bg-card p-4 transition-colors hover:bg-secondary"
                    >
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary">
                        <Icon className="h-5 w-5 text-primary" aria-hidden />
                      </span>
                      <span className="min-w-0 text-sm font-medium leading-snug">{amenityLabel(key, lang)}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-2">
          <div>
            <h3 className="text-2xl sm:text-3xl">{lang === "fr" ? "Les services en détail" : "Amenities, in detail"}</h3>
            <p className="mt-3 text-muted-foreground">
              {lang === "fr"
                ? (siteConfig.inventoryVerified ? "Sachez exactement ce qui est inclus avant votre visite." : "Ces descriptions sont des exemples, pas des équipements confirmés.")
                : (siteConfig.inventoryVerified ? "Get to know exactly what's included before you visit." : "These descriptions are examples, not confirmed amenities.")}
            </p>
          </div>
          <Accordion type="single" collapsible className="rounded-3xl border border-border bg-card px-4">
            {amenityDetails.map((d) => (
              <AccordionItem key={d.id} value={d.id}>
                <AccordionTrigger className="text-left">{d.title[lang]}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">{d.body[lang]}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </section>
  );
}
