import { createFileRoute } from "@tanstack/react-router";
import { SignupForm } from "@/components/site/SignupForm";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/signup")({
  head: () => buildHead({
    lang: "en",
    selfPath: "/signup",
    pair: { en: "/signup", fr: "/fr/inscription" },
    title: "Create your account | CO WORK.CA",
    description: "Create your CO WORK.CA account with secure passwordless email sign-in.",
    noindex: true,
  }),
  component: () => <SignupForm lang="en" />,
});
