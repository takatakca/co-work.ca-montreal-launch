#!/usr/bin/env node
/**
 * Reproducible CO-WORK deployment identity, independent of Git metadata.
 * Coolify builds without .git: hash an allowlisted source tree instead of
 * claiming a commit SHA that the container cannot verify.
 *
 * Usage: node scripts/write-co-work-release-manifest.mjs [--digest|--config-digest|--verify]
 */
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { relative, resolve, join } from "node:path";

const root = resolve(process.cwd());
const output = resolve(root, "dist/client/__release.json");
// Hash only files that can change the static website image or Nginx runtime.
// GitHub handoffs, README changes, API code and test fixtures are intentionally
// not part of the static artifact's identity. This avoids redundant Coolify
// rebuilds whenever an agent updates documentation or the separate API.
const inputs = [
  ".dockerignore", "package.json", "package-lock.json", "vite.config.ts",
  "tsconfig.json", "Dockerfile.coolify", "src", "public",
  "deploy/coolify/nginx.conf",
  "scripts/normalize-native-static-output.mjs",
  "scripts/write-co-work-release-manifest.mjs",
];
const ignore = (name) => name === "node_modules" || name === "dist" ||
  name === ".output" || name === ".git" || name === ".env" || name.startsWith(".env.");
function filesIn(path) {
  if (!existsSync(path)) throw new Error("Missing required release input: " + relative(root, path));
  const entries = readdirSync(path, { withFileTypes: true });
  const found = [];
  for (const e of entries) {
    if (ignore(e.name)) continue;
    const p = join(path, e.name);
    if (e.isDirectory()) found.push(...filesIn(p));
    else if (e.isFile()) found.push(p);
    else throw new Error("Release input cannot be a symlink: " + relative(root, p));
  }
  return found;
}
const paths = inputs.flatMap((p) => {
  const abs = resolve(root, p);
  if (!existsSync(abs)) throw new Error("Missing release input: " + p);
  // Only directory entries recurse; fixed file names are always included.
  return readdirSafe(abs) ? filesIn(abs) : [abs];
}).sort((a, b) => relative(root, a).localeCompare(relative(root, b), "en"));

function readdirSafe(path) {
  try { readdirSync(path); return true; } catch (e) {
    if (e.code === "ENOTDIR") return false;
    throw e;
  }
}
const hash = createHash("sha256");
for (const path of paths) {
  hash.update(relative(root, path).replaceAll("\\", "/"));
  hash.update("\0");
  hash.update(readFileSync(path));
  hash.update("\0");
}
const sourceDigest = hash.digest("hex");

// Vite bakes public VITE_* values into the output. Two images with identical
// source files can behave differently if Coolify supplies different build ARGs.
// Include only a SHA-256 fingerprint of the public configuration, never the
// values themselves (which may contain a provider URL or publishable key).
const publicBuildKeys = [
  "VITE_SUPABASE_URL",
  "VITE_SUPABASE_PUBLISHABLE_KEY",
  "VITE_SUPABASE_PROJECT_ID",
  "VITE_API_BASE_URL",
  "VITE_COWORK_LEADS_API_ENABLED",
  "VITE_COWORK_INVENTORY_VERIFIED",
  "VITE_COWORK_AUTH_VERIFIED",
  "VITE_COWORK_LEGACY_LEADS_ENABLED",
];
const booleanBuildFlags = new Set([
  "VITE_COWORK_LEADS_API_ENABLED", "VITE_COWORK_INVENTORY_VERIFIED",
  "VITE_COWORK_AUTH_VERIFIED", "VITE_COWORK_LEGACY_LEADS_ENABLED",
]);
// Dockerfile.coolify passes explicit "false" while GitHub Actions may leave
// the equivalent safe default unset. Treat both as the same effective feature
// state, otherwise exact-source CI could never attest its own Docker image.
const buildConfig = Object.fromEntries(publicBuildKeys.map((key) => [
  key, booleanBuildFlags.has(key)
    ? (process.env[key]?.toLowerCase() === "true" ? "true" : "false")
    : (process.env[key] || ""),
]));
const buildConfigDigest = createHash("sha256")
  .update(JSON.stringify(buildConfig)).digest("hex");
// This identifies the restricted commercial preview. It does not claim that
// any configured provider, lead API, or physical office is verified.
const previewSafe =
  !buildConfig.VITE_API_BASE_URL.trim() &&
  !["VITE_COWORK_LEADS_API_ENABLED", "VITE_COWORK_INVENTORY_VERIFIED",
    "VITE_COWORK_AUTH_VERIFIED", "VITE_COWORK_LEGACY_LEADS_ENABLED"]
    .some((key) => buildConfig[key].toLowerCase() === "true");
const manifest = {
  schema: 2, product: "co-work.ca", sourceDigest, buildConfigDigest,
  previewSafe,
};

if (process.argv.includes("--digest")) {
  process.stdout.write(sourceDigest + "\n");
} else if (process.argv.includes("--config-digest")) {
  process.stdout.write(buildConfigDigest + "\n");
} else if (process.argv.includes("--verify")) {
  const actual = JSON.parse(readFileSync(output, "utf8"));
  if (JSON.stringify(actual) !== JSON.stringify(manifest)) {
    console.error("Release manifest does not match checked-out source");
    process.exitCode = 1;
  } else {
    console.log("Verified CO-WORK build identity: " + sourceDigest);
  }
} else {
  if (!existsSync(resolve(root, "dist/client/index.html"))) {
    throw new Error("Build the static site before writing its release identity");
  }
  mkdirSync(resolve(root, "dist/client"), { recursive: true });
  writeFileSync(output, JSON.stringify(manifest) + "\n", { flag: "w" });
  console.log("CO-WORK release identity: " + sourceDigest);
}
