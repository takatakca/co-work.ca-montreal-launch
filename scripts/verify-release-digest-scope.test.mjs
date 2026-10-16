import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { spawnSync } from "node:child_process";

// No network, customer data, DB, or production build is needed for this test.
const staticInputs = [
  ".dockerignore", "package.json", "package-lock.json", "vite.config.ts",
  "tsconfig.json", "Dockerfile.coolify", "src/example.ts",
  "public/robots.txt", "deploy/coolify/nginx.conf",
  "scripts/normalize-native-static-output.mjs",
];
const digestScript = "scripts/write-co-work-release-manifest.mjs";

function change(root, path, contents) {
  const target = join(root, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, contents, "utf8");
}

function digest(root) {
  const result = spawnSync(process.execPath, [digestScript, "--digest"], {
    cwd: root, encoding: "utf8", timeout: 10000,
  });
  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout.trim(), /^[a-f0-9]{64}$/);
  return result.stdout.trim();
}

test("release identity changes only with deployable static source inputs", () => {
  const root = mkdtempSync(join(tmpdir(), "cowork-release-scope-"));
  try {
    for (const path of staticInputs) change(root, path, "fixture:" + path);
    const target = join(root, digestScript);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(digestScript), target);

    const before = digest(root);
    change(root, "WORKLOG.md", "Agent status is updated");
    change(root, "docs/AGENT_HANDOFF.md", "Agent handoff is updated");
    change(root, "README.md", "Documentation is updated");
    change(root, "server/src/routes/cowork.ts", "Independent API changes");
    assert.equal(digest(root), before, "docs/API-only updates must not trigger a new static image");

    change(root, "src/example.ts", "actual changed client");
    const clientChange = digest(root);
    assert.notEqual(clientChange, before, "client code must affect the fingerprint");

    change(root, "deploy/coolify/nginx.conf", "changed static runtime");
    assert.notEqual(digest(root), clientChange, "Nginx runtime configuration must affect the fingerprint");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

test("public Vite configuration is attested, safe defaults normalized, and never published in cleartext", () => {
  const root = mkdtempSync(join(tmpdir(), "cowork-config-scope-"));
  const safeEnv = Object.fromEntries(Object.entries(process.env).filter(([name]) => !name.startsWith("VITE_")));
  try {
    for (const path of staticInputs) change(root, path, "fixture:" + path);
    const target = join(root, digestScript);
    mkdirSync(dirname(target), { recursive: true });
    copyFileSync(resolve(digestScript), target);
    change(root, "dist/client/index.html", "<html>Fixture</html>");

    const execute = (args, flags = {}) => {
      const result = spawnSync(process.execPath, [digestScript, ...args], {
        cwd: root, encoding: "utf8", timeout: 10000, env: { ...safeEnv, ...flags },
      });
      assert.equal(result.status, 0, result.stderr);
      return result.stdout.trim();
    };
    const source = execute(["--digest"]);
    const defaults = execute(["--config-digest"]);
    assert.equal(defaults, execute(["--config-digest"], {
      VITE_COWORK_AUTH_VERIFIED: "false", VITE_COWORK_LEADS_API_ENABLED: "false",
      VITE_COWORK_INVENTORY_VERIFIED: "false", VITE_COWORK_LEGACY_LEADS_ENABLED: "false",
    }), "unset CI flags and explicit Docker false flags must have one effective digest");

    execute([]);
    const safe = JSON.parse(readFileSync(join(root, "dist/client/__release.json"), "utf8"));
    assert.equal(safe.schema, 2);
    assert.equal(safe.sourceDigest, source);
    assert.equal(safe.buildConfigDigest, defaults);
    assert.equal(safe.previewSafe, true);

    const syntheticKey = "synthetic-public-key-not-a-real-credential";
    const altered = {
      VITE_COWORK_AUTH_VERIFIED: "true",
      VITE_SUPABASE_PUBLISHABLE_KEY: syntheticKey,
    };
    assert.notEqual(execute(["--config-digest"], altered), defaults);
    assert.equal(execute(["--digest"], altered), source,
      "changing only build flags must not pretend source files have changed");
    execute([], altered);
    const published = readFileSync(join(root, "dist/client/__release.json"), "utf8");
    const commercial = JSON.parse(published);
    assert.equal(commercial.previewSafe, false);
    assert.notEqual(commercial.buildConfigDigest, defaults);
    assert.equal(commercial.sourceDigest, source);
    assert.equal(published.includes(syntheticKey), false, "never publish raw provider data");
    // Even if the source matches, a generated config must be checked against
    // the same build environment by the release verifier.
    const result = spawnSync(process.execPath, [digestScript, "--verify"], {
      cwd: root, encoding: "utf8", timeout: 10000, env: safeEnv,
    });
    assert.equal(result.status, 1, "a mismatched public build must fail verification");
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
