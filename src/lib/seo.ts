// Centralized SEO metadata + hreflang mapping for CO WORK.CA.
import { siteConfig } from "@/config/site";
import { faqs } from "@/data/faqs";
import type { Lang } from "@/i18n/translations";

export const SITE_URL = siteConfig.siteUrl;

/**
 * Canonical URL pairs for bilingual landing pages.
 */
export const PAGE_URLS = {
  home: "/",
  enMontreal: "/coworking-space/montreal-qc",
  frMontreal: "/fr/espace-coworking/montreal-qc",
} as const;

export function abs(path: string) {
  return SITE_URL + path;
}

/**
 * Build hreflang + canonical links for a given page.
 * `pair` is the EN/FR URL pair for this content; `selfPath` is the URL being rendered.
 */
export function hreflangLinks(selfPath: string, pair?: { en: string; fr: string }) {
  const en = pair?.en ?? PAGE_URLS.enMontreal;
  const fr = pair?.fr ?? PAGE_URLS.frMontreal;
  return [
    { rel: "alternate", hrefLang: "en-CA", href: abs(en) },
    { rel: "alternate", hrefLang: "fr-CA", href: abs(fr) },
    { rel: "alternate", hrefLang: "x-default", href: abs(en) },
    { rel: "canonical", href: abs(selfPath) },
  ];
}

export const fontLinks = [
  { rel: "preconnect", href: "https://fonts.googleapis.com" },
  { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" as const },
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
    potentialAction: {
      "@type": "SearchAction",
      target: { "@type": "EntryPoint", urlTemplate: `${SITE_URL}/?q={search_term_string}` },
      "query-input": "required name=search_term_string",
    },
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

  // Draft office locations and services must not be asserted in public JSON-LD.
  // Only basic brand identity is emitted until inventory has been verified.
  return siteConfig.inventoryVerified
    ? [organization, website, breadcrumb, localBusiness, faqPage]
    : [organization, website];
}

/** Generic head builder for product / location / static pages. */
export function buildHead(opts: {
  lang: Lang;
  selfPath: string;
  pair: { en: string; fr: string };
  title: string;
  description: string;
  ogType?: string;
  noindex?: boolean;
}) {
  const ogLocale = opts.lang === "fr" ? "fr_CA" : "en_CA";
  const altLocale = opts.lang === "fr" ? "en_CA" : "fr_CA";
  const meta: Array<Record<string, string>> = [
    { title: opts.title },
    { name: "description", content: opts.description },
    { property: "og:title", content: opts.title },
    { property: "og:description", content: opts.description },
    { property: "og:type", content: opts.ogType ?? "website" },
    { property: "og:locale", content: ogLocale },
    { property: "og:locale:alternate", content: altLocale },
    { property: "og:url", content: abs(opts.selfPath) },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: opts.title },
    { name: "twitter:description", content: opts.description },
  ];
  if (opts.noindex) meta.push({ name: "robots", content: "noindex, nofollow" });
  return {
    meta,
    links: [...hreflangLinks(opts.selfPath, opts.pair), ...fontLinks],
  };
}
