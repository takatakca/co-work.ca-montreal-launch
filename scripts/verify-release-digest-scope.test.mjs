import assert from "node:assert/strict";
import { test } from "node:test";
import { mkdtempSync, mkdirSync, writeFileSync, copyFileSync, rmSync } from "node:fs";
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
