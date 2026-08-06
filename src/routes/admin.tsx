import { createFileRoute, Outlet } from "@tanstack/react-router";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/admin")({
  head: () => buildHead({
    lang: "en", selfPath: "/admin", pair: { en: "/admin", fr: "/admin" },
    title: "Admin · CO WORK.CA", description: "Internal admin area.", noindex: true,
  }),
  // Layout route: children (e.g. /admin/leads) render here.
  component: () => <Outlet />,
});
