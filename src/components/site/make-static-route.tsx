// Tiny helper to build static/legal page route components.
import { createFileRoute, type RouteOptions } from "@tanstack/react-router";
import { PageShell } from "@/components/site/PageShell";
import { SimplePage } from "@/components/site/SimplePage";
import { staticPage, type StaticPage } from "@/data/site-pages";
import { buildHead } from "@/lib/seo";
import { staticBodies } from "@/components/site/static-bodies";
import type { Lang } from "@/i18n/translations";

export function makeStaticRoute(key: StaticPage["key"], lang: Lang): RouteOptions {
  const page = staticPage(key);
  const path = page.path[lang];
  const eyebrow = lang === "fr" ? "CO WORK.CA · Montréal" : "CO WORK.CA · Montreal";
  return {
    head: () => buildHead({
      lang, selfPath: path, pair: page.path,
      title: page.title[lang], description: page.description[lang],
      noindex: key === "login",
    }),
    component: () => (
      <PageShell lang={lang}>
        <SimplePage eyebrow={eyebrow} title={page.title[lang]}>
          {staticBodies[key](lang)}
        </SimplePage>
      </PageShell>
    ),
  } as RouteOptions;
}

// Re-export for convenience.
export { createFileRoute };
