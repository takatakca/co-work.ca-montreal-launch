#!/usr/bin/env node
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { DNS_SERVERS, REVIEWED_ORIGIN_IPV4, hasVerifiedOriginConsensus, assessOriginRelease } from './verify-cowork-origin-live.mjs';
const SOURCE = 'a'.repeat(64), CONFIG = 'c'.repeat(64);
const goodManifest = { schema: 2, product: 'co-work.ca', sourceDigest: SOURCE,
  buildConfigDigest: CONFIG, previewSafe: true };
const html = '<html><meta name="robots" content="noindex"><div data-cowork-full-ui="true">Illustrative preview</div></html>';
test('origin is considered only when every public and authoritative A answer matches the reviewed IP', () => {
  assert.equal(hasVerifiedOriginConsensus(DNS_SERVERS.map(() => REVIEWED_ORIGIN_IPV4+'\n')), true);
  assert.equal(hasVerifiedOriginConsensus(DNS_SERVERS.slice(1).map(() => REVIEWED_ORIGIN_IPV4)), false);
  assert.equal(hasVerifiedOriginConsensus(DNS_SERVERS.map((_,i) => i===2 ? '10.0.0.1' : REVIEWED_ORIGIN_IPV4)), false);
  assert.equal(hasVerifiedOriginConsensus(DNS_SERVERS.map(() => '')), false);
});
test('only schema-2 preview-safe manifest and noindex illustrative HTML can attest origin bytes', () => {
  assert.deepEqual(assessOriginRelease({html,manifest:goodManifest,expectedSource:SOURCE,expectedConfig:CONFIG}),
    { safeHtml:true,validManifest:true,sourceMatches:true,configMatches:true });
  assert.equal(assessOriginRelease({html,manifest:{...goodManifest,previewSafe:false},expectedSource:SOURCE,expectedConfig:CONFIG}).validManifest, false);
  assert.equal(assessOriginRelease({html,manifest:goodManifest,expectedSource:'b'.repeat(64),expectedConfig:CONFIG}).sourceMatches,false);
  assert.equal(assessOriginRelease({html,manifest:goodManifest,expectedSource:SOURCE,expectedConfig:'d'.repeat(64)}).configMatches,false);
  assert.equal(assessOriginRelease({html:'<html>Welcome</html>',manifest:goodManifest,expectedSource:SOURCE,expectedConfig:CONFIG}).safeHtml,false);
  assert.equal(assessOriginRelease({html,manifest:{...goodManifest,schema:1},expectedSource:SOURCE,expectedConfig:CONFIG}).validManifest,false);
});
test('origin diagnostic remains read-only, strict TLS and cannot be confused with public release attestation', () => {
  const code=readFileSync(new URL('./verify-cowork-origin-live.mjs',import.meta.url),'utf8');
  assert.match(code,/--resolve/);
  assert.match(code,/--proto', '=https'/);
  assert.match(code,/--noproxy', '\*'/);
  assert.match(code,/publicReleaseAttested: false/);
  assert.match(code,/noDnsChanges: true/);
  assert.doesNotMatch(code,/['"]--(?:insecure|location|request)['"]/);
  assert.doesNotMatch(code,/['"](?:POST|PUT|PATCH|DELETE)['"]/);
});
