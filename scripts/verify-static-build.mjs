#!/usr/bin/env node
// Verify the static build output is ready to upload to MochaHost / cPanel.
import { existsSync, statSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.cwd());
const candidates = ["dist/client", "dist"].map((p) => join(root, p));

const required = ["index.html", ".htaccess", "assets", "robots.txt", "sitemap.xml"];

// Prerendered language pages we expect on disk (one HTML per crawlable URL).
const expectedPages = [
  "coworking-space/montreal-qc/index.html",
  "fr/espace-coworking/montreal-qc/index.html",
  // Products EN
  "day-pass/montreal-qc/index.html",
  "memberships/montreal-qc/index.html",
  "dedicated-desk/montreal-qc/index.html",
  "private-office/montreal-qc/index.html",
  "meeting-rooms/montreal-qc/index.html",
  "virtual-office/montreal-qc/index.html",
  "event-space/montreal-qc/index.html",
  "team-suite/montreal-qc/index.html",
  // Products FR
  "fr/laissez-passer-journalier/montreal-qc/index.html",
  "fr/abonnements/montreal-qc/index.html",
  "fr/poste-dedie/montreal-qc/index.html",
  "fr/bureau-prive/montreal-qc/index.html",
  "fr/salles-reunion/montreal-qc/index.html",
  "fr/bureau-virtuel/montreal-qc/index.html",
  "fr/espace-evenement/montreal-qc/index.html",
  "fr/suite-equipe/montreal-qc/index.html",
  // Locations EN
  "locations/downtown-montreal/index.html",
  "locations/old-montreal/index.html",
  "locations/place-ville-marie/index.html",
  // Locations FR
  "fr/emplacements/centre-ville-montreal/index.html",
  "fr/emplacements/vieux-montreal/index.html",
  "fr/emplacements/place-ville-marie/index.html",
  // Static EN
  "about/index.html",
  "contact/index.html",
  "privacy/index.html",
  "terms/index.html",
  "accessibility/index.html",
  // Static FR
  "fr/a-propos/index.html",
  "fr/contact/index.html",
  "fr/confidentialite/index.html",
  "fr/conditions/index.html",
  "fr/accessibilite/index.html",
  // Auth shells (noindex; SPA callback/dashboard are not prerendered)
  "login/index.html",
  "signup/index.html",
  "fr/connexion/index.html",
  "fr/inscription/index.html",
];

function findBuildDir() {
  for (const dir of candidates) {
    if (existsSync(join(dir, "index.html"))) return dir;
  }
  return null;
}

const buildDir = findBuildDir();

if (!buildDir) {
  console.error("\n❌ No build output found.");
  console.error("   Looked in: dist/client, dist");
  console.error("   Run `npm run build` first.\n");
  process.exit(1);
}

const rel = buildDir.replace(root + "/", "");
console.log(`\n🔎 Checking build output in: ${rel}\n`);

const missing = [];
for (const item of required) {
  const p = join(buildDir, item);
  if (!existsSync(p)) {
    missing.push(item);
    console.log(`  ✗ ${item}  — MISSING`);
    continue;
  }
  if (item === "assets") {
    const s = statSync(p);
    if (!s.isDirectory() || readdirSync(p).length === 0) {
      missing.push(item);
      console.log(`  ✗ ${item}/  — empty or not a directory`);
      continue;
    }
    console.log(`  ✓ ${item}/  (${readdirSync(p).length} files)`);
  } else {
    console.log(`  ✓ ${item}`);
  }
}

console.log("\n  Prerendered language pages:");
for (const page of expectedPages) {
  const p = join(buildDir, page);
  if (existsSync(p)) {
    console.log(`  ✓ ${page}`);
  } else {
    missing.push(page);
    console.log(`  ✗ ${page}  — MISSING (prerender did not emit this route)`);
  }
}

if (missing.length) {
  console.error(`\n❌ Build output is incomplete. Missing: ${missing.join(", ")}\n`);
  console.error("   Fixes:");
  if (missing.includes(".htaccess")) console.error("   - Confirm public/.htaccess exists (it gets copied at build time).");
  if (missing.includes("robots.txt")) console.error("   - Confirm public/robots.txt exists.");
  if (missing.includes("sitemap.xml")) console.error("   - Confirm public/sitemap.xml exists.");
  if (missing.includes("index.html")) console.error("   - Check that prerendering ran (see vite.config.ts).");
  if (missing.some((m) => m.endsWith("/index.html"))) {
    console.error("   - Check vite.config.ts `pages` list — every language URL must be prerendered.");
  }
  console.error("");
  process.exit(1);
}

console.log(`\n✅ Static build verified. Upload the contents of: ${rel}\n`);
console.log("   → Zip the files INSIDE that folder (not the folder itself)");
console.log("   → Extract into public_html/ on MochaHost cPanel");
console.log("   → Confirm index.html sits directly inside public_html/\n");
