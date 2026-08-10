import { createFileRoute } from "@tanstack/react-router";
import { ListYourSpacePage } from "@/components/site/ListYourSpacePage";
import { buildHead } from "@/lib/seo";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { OPERATOR_PATHS } from "@/data/marketplace-routes";

export const Route = createFileRoute("/fr/ajouter-un-espace")({
  head: () => buildHead({
    lang: "fr",
    selfPath: OPERATOR_PATHS.fr,
    pair: { en: OPERATOR_PATHS.en, fr: OPERATOR_PATHS.fr },
    title: M.operatorPage.metaTitle.fr,
    description: M.operatorPage.metaDescription.fr,
  }),
  component: () => <ListYourSpacePage lang="fr" />,
});
