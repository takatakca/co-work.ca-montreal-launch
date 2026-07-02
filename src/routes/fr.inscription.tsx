import { createFileRoute } from "@tanstack/react-router";
import { SignupForm } from "@/components/site/SignupForm";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/fr/inscription")({
  head: () => buildHead({
    lang: "fr",
    selfPath: "/fr/inscription",
    pair: { en: "/signup", fr: "/fr/inscription" },
    title: "Créer votre compte | CO WORK.CA",
    description: "Créez votre compte CO WORK.CA avec une connexion sécurisée sans mot de passe.",
    noindex: true,
  }),
  component: () => <SignupForm lang="fr" />,
});
