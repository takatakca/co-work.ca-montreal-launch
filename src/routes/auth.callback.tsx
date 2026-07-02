import { createFileRoute } from "@tanstack/react-router";
import { AuthCallback } from "@/components/site/AuthCallback";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/auth/callback")({
  head: () => buildHead({
    lang: "en",
    selfPath: "/auth/callback",
    pair: { en: "/auth/callback", fr: "/fr/auth/callback" },
    title: "Signing you in… | CO WORK.CA",
    description: "Completing your secure sign-in.",
    noindex: true,
  }),
  component: () => <AuthCallback lang="en" />,
});
