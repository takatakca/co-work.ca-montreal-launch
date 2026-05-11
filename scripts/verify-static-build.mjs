#!/usr/bin/env node
// Verify the static build output is ready to upload to MochaHost / cPanel.
import { existsSync, statSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";

const root = resolve(process.cwd());
const candidates = ["dist/client", "dist"].map((p) => join(root, p));

const required = ["index.html", ".htaccess", "assets", "robots.txt", "sitemap.xml"];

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

if (missing.length) {
  console.error(`\n❌ Build output is incomplete. Missing: ${missing.join(", ")}\n`);
  console.error("   Fixes:");
  if (missing.includes(".htaccess")) console.error("   - Confirm public/.htaccess exists (it gets copied at build time).");
  if (missing.includes("robots.txt")) console.error("   - Confirm public/robots.txt exists.");
  if (missing.includes("sitemap.xml")) console.error("   - Confirm public/sitemap.xml exists.");
  if (missing.includes("index.html")) console.error("   - Check that prerendering ran (see vite.config.ts).");
  console.error("");
  process.exit(1);
}

console.log(`\n✅ Static build verified. Upload the contents of: ${rel}\n`);
console.log("   → Zip the files INSIDE that folder (not the folder itself)");
console.log("   → Extract into public_html/ on MochaHost cPanel");
console.log("   → Confirm index.html sits directly inside public_html/\n");
