import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { LocationLanding } from "@/components/site/LocationLanding";
import { locationBySlug } from "@/data/site-pages";
import { buildHead } from "@/lib/seo";

const loc = locationBySlug("place-ville-marie");

export const Route = createFileRoute("/locations/place-ville-marie")({
  head: () => buildHead({
    lang: "en", selfPath: loc.path.en, pair: loc.path,
    title: loc.metaTitle.en, description: loc.metaDescription.en,
  }),
  component: () => <PageShell lang="en"><LocationLanding location={loc} lang="en" /></PageShell>,
});
