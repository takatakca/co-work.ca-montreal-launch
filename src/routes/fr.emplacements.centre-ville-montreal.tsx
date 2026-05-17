import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { LocationLanding } from "@/components/site/LocationLanding";
import { locationBySlug } from "@/data/site-pages";
import { buildHead } from "@/lib/seo";

const loc = locationBySlug("downtown-montreal");

export const Route = createFileRoute("/fr/emplacements/centre-ville-montreal")({
  head: () => buildHead({
    lang: "fr", selfPath: loc.path.fr, pair: loc.path,
    title: loc.metaTitle.fr, description: loc.metaDescription.fr,
  }),
  component: () => <PageShell lang="fr"><LocationLanding location={loc} lang="fr" /></PageShell>,
});
