#!/usr/bin/env node
/**
 * Executable, synthetic transport tests for the actual TypeScript API client.
 * Transpiles the checked-in module only; mocks its site config and fetch.
 * No credentials, network, customer records or production databases are used.
 */
import assert from "node:assert/strict";
import { test } from "node:test";
import { readFileSync } from "node:fs";
import { runInNewContext } from "node:vm";
import ts from "typescript";

const source = readFileSync(new URL("../src/lib/api.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, {
  fileName: "api.ts",
  reportDiagnostics: true,
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
assert.deepEqual(compiled.diagnostics ?? [], [], "API client transpilation diagnostics");

function client(fetchImpl, base = "https://api.co-work.ca") {
  const exports = {};
  const sandbox = {
    exports,
    require(specifier) {
      if (specifier === "@/config/site") return { siteConfig: { apiBaseUrl: base } };
      throw new Error("Unexpected dependency: " + specifier);
    },
    Headers,
    AbortController,
    setTimeout,
    clearTimeout,
    fetch: fetchImpl,
  };
  runInNewContext(compiled.outputText, sandbox, { filename: "api.cjs" });
  // Normalize the vm realm's result into this test realm for strict equality.
  return async (...args) => JSON.parse(JSON.stringify(await exports.apiFetch(...args)));
}

test("unconfigured API never transmits credentials or contacts network", async () => {
  const apiFetch = client(() => { throw new Error("must not fetch"); }, "");
  assert.deepEqual(await apiFetch("/api/v1/cowork/me/access", { token: "SYNTHETIC" }),
    { ok: false, error: "backend_not_configured" });
});

test("canonical bearer is not overridable; redirects and cookies are blocked", async () => {
  let calls = 0;
  const apiFetch = client(async (url, init) => {
    calls++;
    assert.equal(url, "https://api.co-work.ca/api/v1/cowork/me/access");
    assert.equal(init.redirect, "error");
    assert.equal(init.credentials, "omit");
    assert.equal(init.cache, "no-store");
    assert.equal(init.headers.get("Authorization"), "Bearer SYNTHETIC-SESSION");
    assert.equal(init.headers.get("Accept"), "application/json");
    return Response.json({ authorized: true, role: "staff" });
  });
  assert.deepEqual(await apiFetch("/api/v1/cowork/me/access", {
    token: "SYNTHETIC-SESSION",
    headers: { Authorization: "Bearer forged-session" },
    credentials: "include",
    redirect: "follow",
    cache: "force-cache",
  }), { ok: true, data: { authorized: true, role: "staff" } });
  assert.equal(calls, 1);
});

test("caller headers cannot supply Authorization without a canonical session token", async () => {
  const apiFetch = client(async (_url, init) => {
    assert.equal(init.headers.has("Authorization"), false);
    assert.equal(init.credentials, "omit");
    assert.equal(init.redirect, "error");
    return Response.json({ ok: true });
  });
  assert.deepEqual(await apiFetch("/api/public/integrations/status", {
    headers: { Authorization: "Bearer forged-session" },
  }), { ok: true, data: { ok: true } });
});

test("cross-origin redirect or network failure cannot leak upstream errors", async () => {
  const apiFetch = client(async () => {
    throw new Error("SYNTHETIC-SESSION was redirected to https://evil.invalid/");
  });
  assert.deepEqual(await apiFetch("/api/v1/cowork/me/access", { token: "SYNTHETIC-SESSION" }),
    { ok: false, error: "network_error" });
});

test("HTML proxy error never masquerades as a successful JSON API response", async () => {
  const apiFetch = client(async () => new Response("<html>proxy</html>", {
    status: 200, headers: { "Content-Type": "text/html" },
  }));
  assert.deepEqual(await apiFetch("/api/v1/cowork/me/access"),
    { ok: false, error: "invalid_api_response", status: 200 });
});

test("oversized and malformed JSON fail closed", async () => {
  const oversized = client(async () => Response.json({ payload: "X".repeat(262200) }));
  assert.deepEqual(await oversized("/api/v1/cowork/me/access"),
    { ok: false, error: "api_response_too_large", status: 200 });
  const malformed = client(async () => new Response("{broken", {
    status: 200, headers: { "Content-Type": "application/json" },
  }));
  assert.deepEqual(await malformed("/api/v1/cowork/me/access"),
    { ok: false, error: "invalid_api_response", status: 200 });
});

test("provider errors preserve safe HTTP status without reflecting huge error content", async () => {
  const apiFetch = client(async () => Response.json({
    error: { message: "PRIVATE".repeat(100) },
  }, { status: 403 }));
  assert.deepEqual(await apiFetch("/api/v1/cowork/me/access"),
    { ok: false, error: "Request failed (403)", status: 403 });
});
