import { createFileRoute } from "@tanstack/react-router";
import { MontrealLanding } from "@/components/site/MontrealLanding";
import { buildJsonLd, fontLinks, hreflangLinks, PAGE_URLS } from "@/lib/seo";

const title = "Espace de coworking à Montréal, QC | CO WORK.CA";
const description = "Coworking, bureaux privés, salles de réunion et laissez-passer journaliers au centre de Montréal — Centre-ville, Vieux-Montréal et Place Ville-Marie.";

export const Route = createFileRoute("/fr/espace-coworking/montreal-qc")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "fr_CA" },
      { property: "og:locale:alternate", content: "en_CA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      ...hreflangLinks(PAGE_URLS.frMontreal),
      ...fontLinks,
    ],
    scripts: buildJsonLd("fr", PAGE_URLS.frMontreal).map((j) => ({
      type: "application/ld+json",
      children: JSON.stringify(j),
    })),
  }),
  component: () => <MontrealLanding lang="fr" />,
});
