// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Workaround plugin:
// 1) The Cloudflare Vite plugin emits the SSR bundle as `dist/server/index.js`,
//    but @tanstack/start-plugin-core's preview-server (used during prerender)
//    hard-imports `dist/server/server.js`. We mirror the entry under both names
//    so the prerender step can find a usable fetch() handler.
// 2) Some public-folder copy steps skip dotfiles, so we explicitly copy
//    `public/.htaccess` into the client output for MochaHost / cPanel.
function staticHostingPostBuildPlugin() {
  return {
    name: "static-hosting-postbuild",
    apply: "build" as const,
    closeBundle: {
      sequential: true,
      order: "post" as const,
      handler() {
        const root = process.cwd();
        const serverIndex = resolve(root, "dist/server/index.js");
        const serverAlias = resolve(root, "dist/server/server.js");
        if (existsSync(serverIndex) && !existsSync(serverAlias)) {
          mkdirSync(dirname(serverAlias), { recursive: true });
          copyFileSync(serverIndex, serverAlias);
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
  vite: {
    plugins: [staticHostingPostBuildPlugin()],
  },
  tanstackStart: {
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
    ],
  },
});
