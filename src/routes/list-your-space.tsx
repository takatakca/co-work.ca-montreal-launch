import { createFileRoute } from "@tanstack/react-router";
import { ListYourSpacePage } from "@/components/site/ListYourSpacePage";
import { buildHead } from "@/lib/seo";
import { marketplaceCopy as M } from "@/i18n/marketplace";
import { OPERATOR_PATHS } from "@/data/marketplace-routes";

export const Route = createFileRoute("/list-your-space")({
  head: () => buildHead({
    lang: "en",
    selfPath: OPERATOR_PATHS.en,
    pair: { en: OPERATOR_PATHS.en, fr: OPERATOR_PATHS.fr },
    title: M.operatorPage.metaTitle.en,
    description: M.operatorPage.metaDescription.en,
  }),
  component: () => <ListYourSpacePage lang="en" />,
});
