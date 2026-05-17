import { createFileRoute } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { ProductLanding } from "@/components/site/ProductLanding";
import { productBySlug } from "@/data/site-pages";
import { buildHead } from "@/lib/seo";

const product = productBySlug("dedicated-desk");

export const Route = createFileRoute("/dedicated-desk/montreal-qc")({
  head: () => buildHead({
    lang: "en", selfPath: product.path.en, pair: product.path,
    title: product.metaTitle.en, description: product.metaDescription.en,
  }),
  component: () => <PageShell lang="en"><ProductLanding product={product} lang="en" /></PageShell>,
});
