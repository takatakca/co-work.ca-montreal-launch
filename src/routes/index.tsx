import { createFileRoute } from "@tanstack/react-router";
import { MontrealLanding } from "@/components/site/MontrealLanding";
import { buildJsonLd, fontLinks, hreflangLinks, PAGE_URLS } from "@/lib/seo";

const title = "Coworking Space in Montreal | CO WORK.CA";
const description = "Flexible coworking spaces, private offices, meeting rooms, and day passes in Montreal. Find a workspace built for freelancers, startups, and growing teams.";

export const Route = createFileRoute("/")({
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
      ...hreflangLinks(PAGE_URLS.home),
      ...fontLinks,
    ],
    scripts: buildJsonLd("en", PAGE_URLS.home).map((j) => ({
      type: "application/ld+json",
      children: JSON.stringify(j),
    })),
  }),
  component: () => <MontrealLanding lang="en" />,
});
