import { createFileRoute } from "@tanstack/react-router";
import { AuthCallback } from "@/components/site/AuthCallback";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/fr/auth/callback")({
  head: () => buildHead({
    lang: "fr",
    selfPath: "/fr/auth/callback",
    pair: { en: "/auth/callback", fr: "/fr/auth/callback" },
    title: "Connexion en cours… | CO WORK.CA",
    description: "Finalisation de votre connexion sécurisée.",
    noindex: true,
  }),
  component: () => <AuthCallback lang="fr" />,
});
