import { createFileRoute } from "@tanstack/react-router";
import { makeStaticRoute } from "@/components/site/make-static-route";
export const Route = createFileRoute("/fr/accessibilite")(makeStaticRoute("accessibility", "fr"));
