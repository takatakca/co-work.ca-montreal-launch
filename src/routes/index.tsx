import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/site/Header";
import { Hero } from "@/components/site/Hero";
import { LocationCards } from "@/components/site/LocationCards";
import { LeadForm } from "@/components/site/LeadForm";
import { Amenities } from "@/components/site/Amenities";
import { WorkspaceProducts } from "@/components/site/WorkspaceProducts";
import { Testimonials } from "@/components/site/Testimonials";
import { LocalContent } from "@/components/site/LocalContent";
import { FAQ } from "@/components/site/FAQ";
import { Footer } from "@/components/site/Footer";
import { faqs } from "@/data/faqs";

const title = "Coworking Space in Montreal | CO WORK.CA";
const description = "Flexible coworking spaces, private offices, meeting rooms, and day passes in Montreal. Find a workspace built for freelancers, startups, and growing teams.";

const SITE_URL = "https://co-work.ca";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "CO WORK.CA",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.ico`,
  sameAs: [],
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: "CO WORK.CA",
  inLanguage: ["en-CA", "fr-CA"],
  publisher: { "@id": `${SITE_URL}/#organization` },
};

const breadcrumbJsonLd = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
    { "@type": "ListItem", position: 2, name: "Coworking Space in Montreal", item: SITE_URL + "/" },
  ],
};

const localBusinessJsonLd = {
  "@context": "https://schema.org",
  "@type": "CoworkingSpace",
  "@id": `${SITE_URL}/#coworkingspace-montreal`,
  name: "CO WORK.CA — Montreal",
  description,
  url: `${SITE_URL}/`,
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

const faqJsonLd = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_CA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      { rel: "canonical", href: "https://co-work.ca/" },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "" },
      { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,500&family=Inter:wght@400;500;600;700&display=swap" },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(organizationJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(websiteJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(breadcrumbJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(localBusinessJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(faqJsonLd) },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Header />
      <main>
        <Hero />
        <LocationCards />
        <WorkspaceProducts />
        <Amenities />
        <LeadForm />
        <Testimonials />
        <LocalContent />
        <FAQ />
      </main>
      <Footer />
    </div>
  );
}
