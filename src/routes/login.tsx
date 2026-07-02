import { createFileRoute } from "@tanstack/react-router";
import { LoginForm } from "@/components/site/LoginForm";
import { buildHead } from "@/lib/seo";
import { staticPage } from "@/data/site-pages";

export const Route = createFileRoute("/login")({
  head: () => buildHead({
    lang: "en",
    selfPath: "/login",
    pair: staticPage("login").path,
    title: "Sign in | CO WORK.CA",
    description: "Secure passwordless sign-in to your CO WORK.CA account.",
    noindex: true,
  }),
  component: () => <LoginForm lang="en" />,
});
