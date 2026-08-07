import { createFileRoute } from "@tanstack/react-router";
import { MontrealLanding } from "@/components/site/MontrealLanding";
import { buildJsonLd, fontLinks, hreflangLinks, PAGE_URLS } from "@/lib/seo";

const title = "Coworking Space in Montreal, QC | CO WORK.CA";
const description = "Smart workspace matching for Montreal: coworking, private offices, meeting rooms, and day passes in Downtown, Old Montreal, and Place Ville-Marie.";

export const Route = createFileRoute("/coworking-space/montreal-qc")({
  head: () => ({
    meta: [
      { title },
      { name: "description", content: description },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "en_CA" },
      { property: "og:locale:alternate", content: "fr_CA" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
    ],
    links: [
      ...hreflangLinks(PAGE_URLS.enMontreal),
      ...fontLinks,
    ],
    scripts: buildJsonLd("en", PAGE_URLS.enMontreal).map((j) => ({
      type: "application/ld+json",
      children: JSON.stringify(j),
    })),
  }),
  component: () => <MontrealLanding lang="en" />,
});
