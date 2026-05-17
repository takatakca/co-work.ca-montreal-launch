import { createFileRoute } from "@tanstack/react-router";
import { makeStaticRoute } from "@/components/site/make-static-route";
export const Route = createFileRoute("/accessibility")(makeStaticRoute("accessibility", "en"));
