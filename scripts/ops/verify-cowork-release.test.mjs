import test from "node:test";
import assert from "node:assert/strict";
import { probeHost, main } from "./verify-cowork-release.mjs";

const DIGEST = "a".repeat(64);
const MARKUP = '<html><meta name="robots" content="noindex"><main data-cowork-full-ui="true">Illustrative preview</main></html>';
function responder(html = MARKUP, digest = DIGEST, manifestStatus = 200) {
  return async (url) => {
    if (url.includes("__release.json")) return new Response(
      manifestStatus === 200 ? JSON.stringify({ schema: 1, product: "co-work.ca", sourceDigest: digest }) : "Not Found",
      { status: manifestStatus },
    );
    return new Response(html, { status: 200 });
  };
}

test("exact safe preview and source snapshot are confirmed", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, responder());
  assert.equal(x.ok, true);
  assert.match(x.manifest, /source SHA-256 verified/);
});
test("old source does not pass even if HTML is healthy", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, responder(MARKUP, "b".repeat(64)));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /source mismatch/);
});
test("missing manifest is an explicit failed attestation", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, responder(MARKUP, DIGEST, 404));
  assert.equal(x.ok, false);
  assert.match(x.manifest, /HTTP 404/);
});
test("a different site cannot masquerade as the illustrative preview", async () => {
  const x = await probeHost("co-work.ca", DIGEST, responder("<html>old kitchen website</html>"));
  assert.equal(x.ok, false);
  assert.match(x.page, /markers missing/);
});
test("network failure is reported without leaking HTML or credentials", async () => {
  const x = await probeHost("preview.co-work.ca", DIGEST, async () => {
    throw Object.assign(new Error("secret must stay hidden"), { code: "ETIMEDOUT" });
  });
  assert.equal(x.ok, false);
  assert.match(x.page, /ETIMEDOUT/);
  assert.doesNotMatch(x.page, /secret/);
});
test("only the approved CO-WORK hosts are probed", async () => {
  await assert.rejects(() => probeHost("example.com", DIGEST), /Unexpected host/);
  await assert.rejects(() => probeHost("co-work.ca", "oops"), /SHA-256/);
  await assert.rejects(() => main(["--expected", DIGEST, "--hosts", "example.com"]), /Host list/);
});
test("CLI returns failure when an HTTPS hostname does not match", async () => {
  const result = await main(["--expected", DIGEST, "--hosts", "preview.co-work.ca"], responder(MARKUP, "b".repeat(64)));
  assert.equal(result, 1);
});
