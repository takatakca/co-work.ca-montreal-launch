import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { ProductLanding } from "@/components/site/ProductLanding";
import { productBySlug } from "@/data/site-pages";
import { buildHead } from "@/lib/seo";

const product = productBySlug("memberships");

export const Route = createFileRoute("/fr/abonnements/montreal-qc")({
  head: () => buildHead({
    lang: "fr", selfPath: product.path.fr, pair: product.path,
    title: product.metaTitle.fr, description: product.metaDescription.fr,
  }),
  component: () => <PageShell lang="fr"><ProductLanding product={product} lang="fr" /></PageShell>,
});
