import test from "node:test";
import assert from "node:assert/strict";
import { probeHost, main } from "./verify-cowork-release.mjs";

const DIGEST = "a".repeat(64);
const CONFIG = "c".repeat(64);
const MARKUP = '<html><meta name="robots" content="noindex"><main data-cowork-full-ui="true">Illustrative preview</main></html>';
function responder(html = MARKUP, digest = DIGEST, manifestStatus = 200, configDigest = CONFIG, previewSafe = true) {
  return async (url) => {
    if (url.includes("__release.json")) return new Response(
      manifestStatus === 200 ? JSON.stringify({ schema: 2, product: "co-work.ca", sourceDigest: digest, buildConfigDigest: configDigest, previewSafe }) : "Not Found",
      { status: manifestStatus },
    );
    return new Response(html, { status: 200 });
  };
}

test("exact safe preview and source snapshot are confirmed", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG, responder());
  assert.equal(x.ok, true);
  assert.match(x.manifest, /source and public build configuration SHA-256 verified/);
});
test("old source does not pass even if HTML is healthy", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG, responder(MARKUP, "b".repeat(64)));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /source mismatch/);
});
test("missing manifest is an explicit failed attestation", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG, responder(MARKUP, DIGEST, 404));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /HTTP 404/);
});
test("a different site cannot masquerade as the illustrative preview", async () => {
  const x = await probeHost("co-work.ca", DIGEST, CONFIG, responder("<html>old kitchen website</html>"));
  assert.equal(x.ok, false);
  assert.match(x.page, /markers missing/);
});
test("network failure is reported without leaking HTML or credentials", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG, async () => {
    throw Object.assign(new Error("secret must stay hidden"), { code: "ETIMEDOUT" });
  });
  assert.equal(x.ok, false);
  assert.match(x.page, /ETIMEDOUT/);
  assert.doesNotMatch(x.page, /secret/);
});
test("only the approved CO-WORK hosts are probed", async () => {
  await assert.rejects(() => probeHost("example.com", DIGEST, CONFIG), /Unexpected host/);
  await assert.rejects(() => probeHost("co-work.ca", "oops", CONFIG), /SHA-256/);
  await assert.rejects(() => main(["--expected", DIGEST, "--expected-config", CONFIG, "--hosts", "example.com"]), /Host list/);
});
test("CLI returns failure when an HTTPS hostname does not match", async () => {
  const result = await main(["--expected", DIGEST, "--expected-config", CONFIG, "--hosts", "preview.co-work.ca"], responder(MARKUP, "b".repeat(64)));
  assert.equal(result, 1);
});

test("does not follow redirects to another host even if HTML there is valid", async () => {
  const seen = [];
  const request = async (url, options) => {
    seen.push({ url, redirect: options.redirect });
    return new Response(null, { status: 302, headers: { Location: "https://elsewhere.example/" } });
  };
  const result = await probeHost("preview.co-work.ca", DIGEST, CONFIG, request);
  assert.equal(result.ok, false);
  assert.match(result.page, /redirect refused/);
  assert.deepEqual(seen.length, 1);
  assert.equal(seen[0].redirect, "manual");
});

test("every live poll has a fresh cache-busting nonce", async () => {
  const seen = [];
  const request = async (url) => {
    seen.push(new URL(url));
    return responder()(url);
  };
  assert.equal((await probeHost("preview.co-work.ca", DIGEST, CONFIG, request)).ok, true);
  assert.equal((await probeHost("preview.co-work.ca", DIGEST, CONFIG, request)).ok, true);
  assert.equal(seen.length, 4);
  assert.equal(new Set(seen.map((u) => u.searchParams.get("probe"))).size, 2);
  assert.equal(seen.every((u) => u.hostname === "preview.co-work.ca"), true);
});

test("oversized untrusted release metadata fails closed", async () => {
  const request = async (url) => url.includes("__release.json")
    ? new Response("x".repeat(4500), { status: 200 })
    : new Response(MARKUP, { status: 200 });
  const result = await probeHost("preview.co-work.ca", DIGEST, CONFIG, request);
  assert.equal(result.ok, false);
  assert.match(result.manifest, /unexpectedly large/);
});

test("rejects identical static source built with different public environment flags", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG,
    responder(MARKUP, DIGEST, 200, "d".repeat(64)));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /public build configuration mismatch/);
});
test("rejects a commercial preview built with unapproved lead or auth flags", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG,
    responder(MARKUP, DIGEST, 200, CONFIG, false));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /unsafe public build flags/);
});
test("refuses legacy v1 manifest without public build attestation", async () => {
  const requester = async (url) => url.includes("__release.json")
    ? Response.json({ schema: 1, product: "co-work.ca", sourceDigest: DIGEST })
    : new Response(MARKUP);
  const x = await probeHost("preview.co-work.ca", DIGEST, CONFIG, requester);
  assert.equal(x.ok, false);
  assert.match(x.manifest, /invalid or missing/);
});
