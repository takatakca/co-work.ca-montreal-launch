#!/usr/bin/env node
/**
 * CO-WORK LIVE origin-only HTTPS observation. No DNS/hosting mutations,
 * credentials, SMTP, payments, customer records or external messages.
 * Forced SNI is a diagnostic, NEVER proof that public preview DNS works.
 * Only probe the previously documented, current-apex-confirmed CO-WORK IP.
 */
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

export const REVIEWED_ORIGIN_IPV4 = '31.220.96.134';
export const DNS_SERVERS = [
  '1.1.1.1', '8.8.8.8', '9.9.9.9',
  'ns1.mysecurecloudhost.com', 'ns2.mysecurecloudhost.com',
  'ns3.mysecurecloudhost.com', 'ns4.mysecurecloudhost.com',
];
const HOST = 'preview.co-work.ca';
const CONFIG_DIGEST = '2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6';
const HEX64 = /^[0-9a-f]{64}$/;

// DNS disagreements must never silently authorize routing to another host.
export function hasVerifiedOriginConsensus(answers) {
  return Array.isArray(answers) && answers.length === DNS_SERVERS.length &&
    answers.every(answer => typeof answer === 'string' &&
      answer.trim() === REVIEWED_ORIGIN_IPV4);
}

export function assessOriginRelease({ html, manifest, expectedSource, expectedConfig }) {
  const safeHtml = typeof html === 'string' &&
    html.includes('data-cowork-full-ui="true"') &&
    /Illustrative preview/i.test(html) && /noindex/i.test(html);
  const validManifest = manifest && typeof manifest === 'object' &&
    manifest.schema === 2 && manifest.product === 'co-work.ca' &&
    HEX64.test(manifest.sourceDigest ?? '') &&
    HEX64.test(manifest.buildConfigDigest ?? '') &&
    manifest.previewSafe === true;
  return {
    safeHtml: !!safeHtml,
    validManifest: !!validManifest,
    sourceMatches: !!validManifest && manifest.sourceDigest === expectedSource,
    configMatches: !!validManifest && manifest.buildConfigDigest === expectedConfig,
  };
}

function command(binary, argv, limit = 8192) {
  return execFileSync(binary, argv, {
    encoding: 'utf8', timeout: 20000, maxBuffer: limit,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function dig(server, host) {
  try {
    return command('dig', ['@' + server, host, 'A', '+short', '+time=3', '+tries=1'], 4096);
  } catch { return ''; }
}

function strictHttpsAtOrigin(path, dir) {
  const output = join(dir, randomUUID() + '.body');
  const headersOutput = join(dir, randomUUID() + '.headers');
  const url = 'https://' + HOST + path + '?cowork_origin_probe=' + randomUUID();
  try {
    // --resolve changes ONLY this one request's socket destination. Curl still
    // verifies the TLS certificate for preview.co-work.ca, with correct SNI;
    // never use --insecure, --location or credential-bearing headers.
    const metrics = command('curl', [
      '--noproxy', '*', '--silent', '--show-error', '--max-time', '12',
      '--connect-timeout', '5', '--max-filesize', '2000000',
      '--proto', '=https', '--resolve', HOST + ':443:' + REVIEWED_ORIGIN_IPV4,
      '--header', 'Cache-Control: no-cache', '--output', output,
      '--dump-header', headersOutput,
      '--write-out', '%{http_code}|%{ssl_verify_result}|%{remote_ip}', url,
    ], 4096).trim();
    const [code, tls, ip] = metrics.split('|');
    const tlsVerified = tls === '0' && ip === REVIEWED_ORIGIN_IPV4;
    const rawHeaders = readFileSync(headersOutput, 'utf8').slice(0, 16384);
    // Only allow non-sensitive structural metadata in the GitHub job logs.
    // Never print Set-Cookie, Authorization, Location or full response bodies.
    const serverLine = rawHeaders.split(/\\r?\\n/).filter(x => /^server:/i.test(x)).at(-1) ?? '';
    const server = serverLine.slice(7).trim().replace(/[^a-zA-Z0-9 ._\\/-]/g, '').slice(0, 72);
    if (code !== '200' || !tlsVerified)
      return { verifiedTransport: false, tlsVerified, status: code || 'not-returned', server };
    return { verifiedTransport: true, tlsVerified, status: code,
      server, body: readFileSync(output, 'utf8') };
  } catch { return { verifiedTransport: false, status: 'unreachable-or-TLS-unverified' }; }
}

export async function main() {
  const apexAnswers = DNS_SERVERS.map(server => dig(server, 'co-work.ca'));
  const consensus = hasVerifiedOriginConsensus(apexAnswers);
  console.log('LIVE_ORIGIN_GATE', JSON.stringify({
    origin: REVIEWED_ORIGIN_IPV4, consensusOnExistingApex: consensus,
    testedResolvers: DNS_SERVERS.length, noDnsChanges: true,
  }));
  if (!consensus) {
    console.log('NOT VERIFIED: current public/authoritative apex A record consensus absent. No origin probe attempted.');
    return 0;
  }
  const publicPreviewAnswers = DNS_SERVERS.map(server => dig(server, HOST));
  const publicPreviewDnsVerified = hasVerifiedOriginConsensus(publicPreviewAnswers);
  const expectedSource = command(process.execPath, [
    'scripts/write-co-work-release-manifest.mjs', '--digest',
  ]).trim();
  const expectedConfig = process.env.COWORK_APPROVED_PREVIEW_CONFIG_DIGEST || CONFIG_DIGEST;
  assert.match(expectedSource, HEX64, 'Current source digest missing');
  assert.match(expectedConfig, HEX64, 'Approved native build digest invalid');
  const dir = mkdtempSync(join(tmpdir(), 'cowork-origin-only-'));
  try {
    const page = strictHttpsAtOrigin('/', dir);
    const health = strictHttpsAtOrigin('/healthz', dir);
    const manifestResponse = strictHttpsAtOrigin('/__release.json', dir);
    let manifest = null;
    if (manifestResponse.verifiedTransport && manifestResponse.body.length <= 4096) {
      try { manifest = JSON.parse(manifestResponse.body); } catch { /* fail closed */ }
    }
    const verdict = assessOriginRelease({
      html: page.verifiedTransport ? page.body : null,
      manifest, expectedSource, expectedConfig,
    });
    console.log('LIVE_ORIGIN_READONLY_RESULT', JSON.stringify({
      host: HOST, publicPreviewDnsVerified, forcedSniOnly: true,
      htmlHttp: page.status, healthHttp: health.status, manifestHttp: manifestResponse.status,
      htmlStrictTlsVerified: page.tlsVerified === true,
      healthStrictTlsVerified: health.tlsVerified === true,
      manifestStrictTlsVerified: manifestResponse.tlsVerified === true,
      htmlServer: page.server || null, manifestServer: manifestResponse.server || null,
      observedSourceDigest: HEX64.test(manifest?.sourceDigest ?? '') ? manifest.sourceDigest : null,
      observedBuildConfigDigest: HEX64.test(manifest?.buildConfigDigest ?? '') ? manifest.buildConfigDigest : null,
      ...verdict,
      originReleaseMatchesApprovedBuild: page.verifiedTransport &&
        manifestResponse.verifiedTransport && Object.values(verdict).every(Boolean),
      publicReleaseAttested: false,
    }));
    console.log('Origin-only observation: NEVER a public DNS or commercial launch approval.');
    return 0; // Diagnostics must not override the separately failing public go-live gate.
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then(code => { process.exitCode = code; }).catch(err => {
    console.error('LIVE origin read-only diagnostic failed safely:', err?.name || 'error');
    process.exitCode = 1;
  });
}
