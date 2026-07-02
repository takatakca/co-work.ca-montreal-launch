import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/site/DashboardShell";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/dashboard")({
  head: () => buildHead({
    lang: "en",
    selfPath: "/dashboard",
    pair: { en: "/dashboard", fr: "/fr/tableau-de-bord" },
    title: "Dashboard | CO WORK.CA",
    description: "Your CO WORK.CA member dashboard.",
    noindex: true,
  }),
  component: () => <DashboardShell lang="en" />,
});
