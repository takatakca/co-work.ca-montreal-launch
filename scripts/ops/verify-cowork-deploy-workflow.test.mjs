#!/usr/bin/env node
/**
 * Static release safety regression for the *actual* protected Coolify workflow.
 * It does not deploy, read secrets, call the network or alter any server.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const workflow = readFileSync(
  new URL("../../.github/workflows/cowork-main-auto-deploy.yml", import.meta.url),
  "utf8",
);
const expectedNativeDigest =
  "2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6";

test("native Coolify preview uses its independently reviewed public config fingerprint", () => {
  assert.ok(workflow.includes(expectedNativeDigest));
  assert.match(workflow, /vars\.COWORK_APPROVED_PREVIEW_CONFIG_DIGEST/);
  assert.match(workflow, /APPROVED_NATIVE_CONFIG_DIGEST/);
  assert.match(workflow, /\^\[0-9a-f\]\{64\}\$/);
  assert.doesNotMatch(workflow, /echo "config_digest=\$\(node scripts\/write-co-work-release-manifest\.mjs --config-digest\)"/);
});

test("all three mandatory exact-source CI jobs and immutable main checks remain intact", () => {
  for (const name of ["verify-static", "verify-api", "verify-db-isolation"]) {
    assert.ok(workflow.includes("'" + name + "'"), name);
  }
  assert.match(workflow, /git rev-parse origin\/main/);
  assert.match(workflow, /git merge-base --is-ancestor/);
  assert.match(workflow, /Keep existing Coolify source branch synchronized with main/);
});

test("deploy request is restricted to the dedicated Coolify resource and secret header", () => {
  assert.match(workflow, /h\.hostname!=='coolify\.takatak\.ca'/);
  assert.match(workflow, /h\.pathname!=='\/api\/v1\/deploy'/);
  assert.match(workflow, /COWORK_COOLIFY_RESOURCE_UUID/);
  assert.match(workflow, /secrets\.COWORK_COOLIFY_DEPLOY_TOKEN/);
  assert.match(workflow, /--output \/dev\/null --write-out/);
  assert.match(workflow, /401\|403\)/);
  assert.doesNotMatch(workflow, /echo\s+["']?\$HOOK/);
});

test("a webhook acceptance alone never proves release or public cutover", () => {
  assert.match(workflow, /Verify Coolify preview serves exact approved source/);
  assert.match(workflow, /--expected-config "\$EXPECTED_CONFIG_DIGEST"/);
  assert.match(workflow, /COWORK_PUBLIC_CUTOVER_APPROVED/);
  assert.match(workflow, /COOLIFY WEBHOOK FAILED/);
  assert.match(workflow, /WEBHOOK.*NOT verified|preview release was NOT verified/i);
});

test("runner resolves the LIVE preview hostname before any branch sync or webhook request", () => {
  const dns = workflow.indexOf("Require live preview DNS before any Coolify or Git branch writes");
  const sync = workflow.indexOf("Keep existing Coolify source branch synchronized with main");
  const hook = workflow.indexOf("Redeploy approved main commit to Coolify");
  assert.ok(dns > 0 && dns < sync && sync < hook, "DNS preflight precedes writes");
  assert.match(workflow, /lookup\(host, \{ all: true \}\)/);
  assert.match(workflow, /const host = 'preview\.co-work\.ca'/);
  assert.match(workflow, /No Coolify webhook or branch synchronization was attempted/);
  assert.match(workflow, /steps\.preview_dns\.conclusion/);
  assert.match(workflow, /PREVIEW DNS UNRESOLVABLE/);
  assert.match(workflow, /NO CONFIRMED DEPLOY REQUEST OR PREVIEW RELEASE/);
});

test("a green source CI can advance only past Markdown handoff commits, never new runtime code", () => {
  assert.match(workflow, /git merge-base --is-ancestor "\$VERIFIED_SHA" "\$MAIN_TIP"/);
  assert.match(workflow, /git diff --name-only "\$VERIFIED_SHA" "\$MAIN_TIP"/);
  assert.match(workflow, /grep -vE '\^\(WORKLOG/);
  assert.match(workflow, /docs\/\[\^\/\]\+\\\.md/);
  assert.match(workflow, /new CI is mandatory/);
  assert.match(workflow, /main_tip=\$MAIN_TIP/);
  assert.match(workflow, /git rev-parse origin\/main/);
  assert.match(workflow, /steps\.gate\.outputs\.main_tip/);
  assert.match(workflow, /git push origin origin\/main:refs\/heads\/ops\/coolify-co-work-pilot-20261011/);
  assert.doesNotMatch(workflow, /git push origin HEAD:refs\/heads\/ops\/coolify-co-work-pilot-20261011/);
});
