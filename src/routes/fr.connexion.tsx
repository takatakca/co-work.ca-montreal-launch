import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "@/components/site/LoginForm";
import { buildHead } from "@/lib/seo";
import { staticPage } from "@/data/site-pages";

export const Route = createFileRoute("/fr/connexion")({
  head: () => buildHead({
    lang: "fr",
    selfPath: "/fr/connexion",
    pair: staticPage("login").path,
    title: "Connexion | CO WORK.CA",
    description: "Connexion sécurisée sans mot de passe à votre compte CO WORK.CA.",
    noindex: true,
  }),
  component: () => <LoginForm lang="fr" />,
});
