import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardShell";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/fr/tableau-de-bord")({
  head: () => buildHead({
    lang: "fr",
    selfPath: "/fr/tableau-de-bord",
    pair: { en: "/dashboard", fr: "/fr/tableau-de-bord" },
    title: "Tableau de bord | CO WORK.CA",
    description: "Votre tableau de bord membre CO WORK.CA.",
    noindex: true,
  }),
  component: () => <DashboardShell lang="fr" />,
});
