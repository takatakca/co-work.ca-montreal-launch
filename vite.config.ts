// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
//
// Static prerender for MochaHost / cPanel deployment:
//   spa.enabled  → emit a static SPA shell (index.html) that hydrates on the client.
//   prerender    → render the listed routes to static HTML at build time so search
//                  engines and social previews see real content without a server.
// After `npm run build`, upload the contents of `dist/` to public_html.
export default defineConfig({
  // Force the SSR build entry filename to `server.js` so that
  // @tanstack/start-plugin-core's preview-server-plugin (used during prerender)
  // can locate `dist/server/server.js`. Without this, rollup defaults to
  // `index.js` and prerender fails with ERR_MODULE_NOT_FOUND.
  vite: {
    environments: {
      server: {
        build: {
          rollupOptions: { input: "src/server.ts" },
        },
      },
    },
  },
  tanstackStart: {
    server: { entry: "server" },
    spa: {
      enabled: true,
      prerender: { crawlLinks: true },
    },
    prerender: {
      enabled: true,
      failOnError: false,
      autoSubfolderIndex: true,
    },
    pages: [
      { path: "/", prerender: { enabled: true } },
    ],
  },
});
