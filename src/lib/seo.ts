// Centralized SEO metadata + hreflang mapping for CO WORK.CA.
import { siteConfig } from "@/config/site";
import { faqs } from "@/data/faqs";
import type { Lang } from "@/i18n/translations";

export const SITE_URL = siteConfig.siteUrl;

/**
 * Canonical URL pairs for bilingual landing pages.
 * Keep all three URLs prerendered so MochaHost can serve them as static HTML.
 */
export const PAGE_URLS = {
  home: "/",
  enMontreal: "/coworking-space/montreal-qc",
  frMontreal: "/fr/espace-coworking/montreal-qc",
} as const;

export function abs(path: string) {
  return SITE_URL + path;
}

export function hreflangLinks(selfPath: string) {
  // x-default points at the EN deep URL (the canonical Montreal page).
  return [
    { rel: "alternate", hreflang: "en-CA", href: abs(PAGE_URLS.enMontreal) },
    { rel: "alternate", hreflang: "fr-CA", href: abs(PAGE_URLS.frMontreal) },
    { rel: "alternate", hreflang: "x-default", href: abs(PAGE_URLS.enMontreal) },
    { rel: "canonical", href: abs(selfPath) },
  ];
}

export const fontLinks = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
  // Trimmed to the weights actually used by the design.
  { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500&family=Inter:wght@400;500;600;700&display=swap" },
];

export function buildJsonLd(lang: Lang, selfPath: string) {
  const inLang = lang === "fr" ? "fr-CA" : "en-CA";
  const orgId = `${SITE_URL}/#organization`;

  const organization = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": orgId,
    name: "CO WORK.CA",
    url: SITE_URL,
    logo: `${SITE_URL}/favicon.ico`,
  };

  const website = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE_URL}/#website`,
    url: SITE_URL,
    name: "CO WORK.CA",
    inLanguage: ["en-CA", "fr-CA"],
    publisher: { "@id": orgId },
  };

  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: lang === "fr" ? "Accueil" : "Home", item: abs("/") },
      { "@type": "ListItem", position: 2, name: lang === "fr" ? "Espace de coworking à Montréal" : "Coworking Space in Montreal", item: abs(selfPath) },
    ],
  };

  const localBusiness = {
    "@context": "https://schema.org",
    "@type": "CoworkingSpace",
    "@id": `${SITE_URL}/#coworkingspace-montreal`,
    name: "CO WORK.CA — Montreal",
    url: abs(selfPath),
    inLanguage: inLang,
    areaServed: "Montreal, Quebec, Canada",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Montreal",
      addressRegion: "QC",
      addressCountry: "CA",
    },
    priceRange: "C$54 - C$408+",
    amenityFeature: [
      "High-speed Wi-Fi", "Meeting rooms", "Phone booths", "Lounges",
      "Coffee and tea", "Mail handling", "Bike storage", "Secure access",
    ].map((name) => ({ "@type": "LocationFeatureSpecification", name, value: true })),
  };

  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: inLang,
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  return [organization, website, breadcrumb, localBusiness, faqPage];
}
