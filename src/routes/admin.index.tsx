import { createFileRoute, Navigate } from "@tanstack/react-router";
import { buildHead } from "@/lib/seo";

export const Route = createFileRoute("/admin/")({
  head: () => buildHead({
    lang: "en", selfPath: "/admin", pair: { en: "/admin", fr: "/admin" },
    title: "Admin · CO WORK.CA", description: "Internal admin area.", noindex: true,
  }),
  component: () => <Navigate to="/admin/leads" replace />,
});
