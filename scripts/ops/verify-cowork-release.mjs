#!/usr/bin/env node
/**
 * Read-only, safe CO-WORK static release probe.
 * - Compares actual HTML and build fingerprint, not webhook/HTTP 200 alone.
 * - Does not take credentials, mutate DNS or expose returned HTML.
 * - Only allows the project's three approved public hostnames.
 *
 * node scripts/ops/verify-cowork-release.mjs --expected <source-digest> --expected-config <config-digest> --hosts preview.co-work.ca
 */
import { pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";

const ALLOWED = new Set(["co-work.ca", "www.co-work.ca", "preview.co-work.ca"]);
const HEX = /^[0-9a-f]{64}$/;

export async function probeHost(host, expectedDigest, expectedConfigDigest, request = fetch) {
  if (!ALLOWED.has(host)) throw new Error("Unexpected host " + host);
  if (!HEX.test(expectedDigest)) throw new Error("Expected 64-digit SHA-256 digest");
  if (!HEX.test(expectedConfigDigest)) throw new Error("Expected 64-digit public build configuration digest");
  const url = "https://" + host;
  const options = {
    // Following a redirect could pass a different host as this deployment.
    // The requested hostname itself must serve its release identity.
    redirect: "manual",
    headers: { "Cache-Control": "no-cache", "Accept": "text/html,application/json" },
    signal: AbortSignal.timeout(12000),
  };
  // Give every poll a unique nonce: shared caches may otherwise keep the
  // first 404/stale image response for the entire Coolify build window.
  const query = "?cowork_release=" + expectedDigest.slice(0, 16) + "&probe=" + randomUUID();
  const outcome = { host, ok: false, page: "unchecked", manifest: "unchecked" };
  try {
    const page = await request(url + "/" + query, options);
    outcome.page = "HTTP " + page.status;
    if (!page.ok) {
      if (page.status >= 300 && page.status < 400)
        outcome.page += " (redirect refused; target host unverified)";
      return outcome;
    }
    const html = await page.text();
    if (html.length > 2_000_000) {
      outcome.page = "HTML unexpectedly large";
      return outcome;
    }
    const full = html.includes('data-cowork-full-ui="true"');
    const draft = /Illustrative preview/i.test(html);
    const noindex = /noindex/i.test(html);
    if (!(full && draft && noindex)) {
      outcome.page = "HTTP " + page.status + ", required safe-preview markers missing";
      return outcome;
    }
    outcome.page = "safe-preview HTML verified";
  } catch (e) {
    outcome.page = "unreachable: " + (e.cause?.code || e.code || e.name || "request error");
    return outcome;
  }
  try {
    const result = await request(url + "/__release.json" + query, {
      ...options, headers: { ...options.headers, Accept: "application/json" },
    });
    if (!result.ok) {
      outcome.manifest = "HTTP " + result.status + (result.status >= 300 && result.status < 400 ? " (redirect refused; target host unverified)" : " (not serving release identity)");
      return outcome;
    }
    const payload = await result.text();
    if (payload.length > 4096) {
      outcome.manifest = "release manifest unexpectedly large";
      return outcome;
    }
    const body = JSON.parse(payload);
    if (body?.schema !== 2 || body?.product !== "co-work.ca" ||
        !HEX.test(body?.sourceDigest) || !HEX.test(body?.buildConfigDigest) ||
        typeof body?.previewSafe !== "boolean") {
      outcome.manifest = "invalid or missing CO-WORK source manifest";
      return outcome;
    }
    if (body.sourceDigest !== expectedDigest) {
      outcome.manifest = "source mismatch: deployed " + body.sourceDigest.slice(0, 12) +
        " expected " + expectedDigest.slice(0, 12);
      return outcome;
    }
    if (!body.previewSafe) {
      outcome.manifest = "unsafe public build flags: commercial preview is not approved";
      return outcome;
    }
    if (body.buildConfigDigest !== expectedConfigDigest) {
      outcome.manifest = "public build configuration mismatch: deployed " +
        body.buildConfigDigest.slice(0, 12) + " expected " + expectedConfigDigest.slice(0, 12);
      return outcome;
    }
    outcome.manifest = "source and public build configuration SHA-256 verified: " + expectedDigest.slice(0, 12);
    outcome.ok = true;
  } catch (e) {
    outcome.manifest = "unreachable or invalid JSON: " + (e.cause?.code || e.code || e.name || "request error");
  }
  return outcome;
}

export async function main(argv = process.argv.slice(2), request = fetch) {
  const arg = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const expected = arg("--expected");
  const expectedConfig = arg("--expected-config");
  const hostList = arg("--hosts");
  if (!HEX.test(expected ?? "") || !HEX.test(expectedConfig ?? "") || !hostList) {
    throw new Error("Usage: --expected <source-sha256> --expected-config <public-config-sha256> --hosts <comma-separated approved hosts>");
  }
  const hosts = hostList.split(",").filter(Boolean);
  if (!hosts.length || new Set(hosts).size !== hosts.length || hosts.some((h) => !ALLOWED.has(h))) {
    throw new Error("Host list must contain unique approved public hostnames");
  }
  let okay = true;
  for (const host of hosts) {
    const result = await probeHost(host, expected, expectedConfig, request);
    console.log((result.ok ? "PASS" : "NOT VERIFIED") + " " + result.host + " | " +
      result.page + " | " + result.manifest);
    if (!result.ok) okay = false;
  }
  return okay ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().then((code) => { process.exitCode = code; }).catch((error) => {
    console.error("CO-WORK release probe:", error.message);
    process.exitCode = 2;
  });
}
