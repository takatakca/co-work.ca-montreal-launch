#!/usr/bin/env node
// Exercise real Nginx responses behind a TLS-terminating reverse proxy.
import assert from "node:assert/strict";

const base = new URL(process.argv[2] || "http://127.0.0.1:18080");
assert.ok(["127.0.0.1", "localhost"].includes(base.hostname), "Use an isolated local container");
const paths = [
  "/auth/callback?code=synthetic-only&state=a%2Fb",
  "/login",
  "/fr/connexion",
  "/fr/contact",
  "/coworking-space/montreal-qc",
];
let checked = 0;
for (const path of paths) {
  const parsed = new URL(path, base);
  const expected = parsed.pathname + "/" + parsed.search;
  for (const method of ["GET", "HEAD"]) {
    const response = await fetch(new URL(path, base), {
      method,
      redirect: "manual",
      headers: {
        Host: "preview.co-work.ca",
        "X-Forwarded-Proto": "https",
        "X-Forwarded-Host": "untrusted.example.invalid",
      },
      signal: AbortSignal.timeout(10_000),
    });
    assert.equal(response.status, 301, `${method} ${path}: canonical redirect`);
    assert.equal(response.headers.get("location"), expected, `${method} ${path}: relative redirect retains query`);
    assert.equal(new URL(expected, "https://preview.co-work.ca").origin, "https://preview.co-work.ca");
    await response.body?.cancel();
    const canonical = await fetch(new URL(expected, base), {
      redirect: "manual",
      signal: AbortSignal.timeout(10_000),
    });
    assert.equal(canonical.status, 200, `${expected}: canonical page renders`);
    assert.match(canonical.headers.get("content-type") || "", /text\/html/);
    await canonical.body?.cancel();
    checked++;
  }
}
console.log(`Verified ${checked} real Nginx redirects: relative paths, HTTPS origin retained, synthetic query preserved.`);
