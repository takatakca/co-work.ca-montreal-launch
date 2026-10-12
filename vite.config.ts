// CO-WORK native Vite + TanStack Start build (Lovable build wrapper removed).
// Static prerendering and routing use first-party TanStack/Vite plugins.
import { defineConfig } from "vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import tsconfigPaths from "vite-tsconfig-paths";
import { nitro } from "nitro/vite";
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

function staticHostingPostBuildPlugin() {
  return {
    name: "static-hosting-postbuild",
    apply: "build" as const,
    closeBundle: {
      sequential: true,
      order: "post" as const,
      handler() {
        const root = process.cwd();
        // Nitro emits the server entry as index.mjs (older versions used index.js).
        const candidates = ["dist/server/index.mjs", "dist/server/index.js"];
        const serverIndex = candidates
          .map((p) => resolve(root, p))
          .find((p) => existsSync(p));
        if (serverIndex) {
          const aliases = ["dist/server/server.js", "dist/server/server.mjs"].map((p) =>
            resolve(root, p),
          );
          for (const alias of aliases) {
            if (!existsSync(alias)) {
              mkdirSync(dirname(alias), { recursive: true });
              copyFileSync(serverIndex, alias);
            }
          }
          // Patch the Cloudflare augmentReq: the prerender preview-server
          // invokes the worker's fetch() with a standard Web Request whose
          // `ip` property is a read-only getter. The Cloudflare adapter
          // assigns `req.ip = ...` unconditionally and throws, aborting
          // every prerendered route. Wrap each assignment defensively so
          // prerender can crawl all pages.
          for (const target of [serverIndex, ...aliases]) {
            if (!existsSync(target)) continue;
            const src = readFileSync(target, "utf8");
            const patched = src
              .replace(
                /req\.ip = cfReq\.headers\.get\("cf-connecting-ip"\) \|\| void 0;/g,
                'try { req.ip = cfReq.headers.get("cf-connecting-ip") || void 0; } catch {}',
              )
              .replace(
                /req\.waitUntil = ctx\.context\?\.waitUntil\.bind\(ctx\.context\);/g,
                'try { req.waitUntil = ctx.context?.waitUntil?.bind(ctx.context); } catch {}',
              )
              .replace(
                /if \(env\.ASSETS && isPublicAssetURL\(url\.pathname\)\) \{/g,
                'if (env?.ASSETS && isPublicAssetURL(url.pathname)) {',
              );
            if (patched !== src) writeFileSync(target, patched);
          }
        }
        const htaccessSrc = resolve(root, "public/.htaccess");
        const htaccessDest = resolve(root, "dist/client/.htaccess");
        if (existsSync(htaccessSrc)) {
          mkdirSync(dirname(htaccessDest), { recursive: true });
          copyFileSync(htaccessSrc, htaccessDest);
        }
      },
    },
  };
}

export default defineConfig({
  server: { port: 3000, host: "0.0.0.0" },
  plugins: [
    tailwindcss(),
    tsconfigPaths(),
    tanstackStart({
    server: { entry: "server" },
    spa: {
      enabled: false,
      prerender: { crawlLinks: true },
    },
    prerender: {
      enabled: true,
      failOnError: false,
      autoSubfolderIndex: true,
    },
    pages: [
      { path: "/", prerender: { enabled: true } },
      { path: "/coworking-space/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/espace-coworking/montreal-qc", prerender: { enabled: true } },
      // Products (EN)
      { path: "/day-pass/montreal-qc", prerender: { enabled: true } },
      { path: "/memberships/montreal-qc", prerender: { enabled: true } },
      { path: "/dedicated-desk/montreal-qc", prerender: { enabled: true } },
      { path: "/private-office/montreal-qc", prerender: { enabled: true } },
      { path: "/meeting-rooms/montreal-qc", prerender: { enabled: true } },
      { path: "/virtual-office/montreal-qc", prerender: { enabled: true } },
      { path: "/event-space/montreal-qc", prerender: { enabled: true } },
      { path: "/team-suite/montreal-qc", prerender: { enabled: true } },
      // Products (FR)
      { path: "/fr/laissez-passer-journalier/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/abonnements/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/poste-dedie/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/bureau-prive/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/salles-reunion/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/bureau-virtuel/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/espace-evenement/montreal-qc", prerender: { enabled: true } },
      { path: "/fr/suite-equipe/montreal-qc", prerender: { enabled: true } },
      // Locations (EN)
      { path: "/locations/downtown-montreal", prerender: { enabled: true } },
      { path: "/locations/old-montreal", prerender: { enabled: true } },
      { path: "/locations/place-ville-marie", prerender: { enabled: true } },
      // Locations (FR)
      { path: "/fr/emplacements/centre-ville-montreal", prerender: { enabled: true } },
      { path: "/fr/emplacements/vieux-montreal", prerender: { enabled: true } },
      { path: "/fr/emplacements/place-ville-marie", prerender: { enabled: true } },
      { path: "/list-your-space", prerender: { enabled: true } },
      { path: "/fr/ajouter-un-espace", prerender: { enabled: true } },
      // Static (EN)
      { path: "/about", prerender: { enabled: true } },
      { path: "/contact", prerender: { enabled: true } },
      { path: "/privacy", prerender: { enabled: true } },
      { path: "/terms", prerender: { enabled: true } },
      { path: "/accessibility", prerender: { enabled: true } },
      { path: "/login", prerender: { enabled: true } },
      { path: "/signup", prerender: { enabled: true } },
      // Static (FR)
      { path: "/fr/a-propos", prerender: { enabled: true } },
      { path: "/fr/contact", prerender: { enabled: true } },
      { path: "/fr/confidentialite", prerender: { enabled: true } },
      { path: "/fr/conditions", prerender: { enabled: true } },
      { path: "/fr/accessibilite", prerender: { enabled: true } },
      { path: "/fr/connexion", prerender: { enabled: true } },
      { path: "/fr/inscription", prerender: { enabled: true } },
    ],
  }),
    viteReact(),
    nitro(),
    staticHostingPostBuildPlugin(),
  ],
});
