#!/usr/bin/env node
/**
 * CO-WORK public precutover baseline.
 * Read-only external DNS + HTTP/TLS metadata. No DNS modifications, credentials,
 * cookies, HTML bodies, email messages, private tokens or database access.
 *
 * Usage: node scripts/ops/co-work-public-baseline.mjs
 * Output: artifacts/co-work-public-baseline.json (gitignored).
 */
import dns from 'node:dns/promises';
import tls from 'node:tls';
import fs from 'node:fs/promises';
import { setTimeout as delay } from 'node:timers/promises';

const rootDomain = 'co-work.ca';
const hosts = [rootDomain, `www.${rootDomain}`, `preview.${rootDomain}`];
const requests = [
  '/',
  '/about-us/',
  '/contact-us/',
  '/faq/',
  '/robots.txt',
  '/sitemap.xml',
];
const records = ['A', 'AAAA', 'CNAME', 'MX', 'NS', 'CAA'];

async function resolveSafe(host, type) {
  try {
    const result = await Promise.race([
      dns.resolve(host, type),
      delay(8000).then(() => { throw Error('DNS_TIMEOUT'); }),
    ]);
    if (type === 'MX') {
      return result.map(({ exchange, priority }) => ({ exchange, priority }));
    }
    return result;
  } catch (err) {
    const kind = String(err.code || err.message);
    // Normal for missing optional record types.
    return ['ENOTFOUND', 'ENODATA', 'ENOTIMP', 'ENODOMAIN', 'ESERVFAIL'].includes(kind) ? [] : { error: kind };
  }
}

async function observePage(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 13000);
  try {
    const response = await fetch(url, {
      method: 'HEAD',
      redirect: 'manual',
      signal: controller.signal,
      headers: { 'User-Agent': 'CO-WORK-Cutover-Baseline/1.0' },
    });
    return {
      url, status: response.status,
      location: response.headers.get('location') || null,
      contentType: response.headers.get('content-type') || null,
      server: response.headers.get('server') || null,
    };
  } catch (err) {
    return { url, error: err.name === 'AbortError' ? 'REQUEST_TIMEOUT' : String(err.cause?.code || err.name) };
  } finally {
    clearTimeout(timer);
  }
}

function tlsCertificate(host) {
  return new Promise((resolve) => {
    const sock = tls.connect({ host, port: 443, servername: host, timeout: 10000, rejectUnauthorized: true }, () => {
      const cert = sock.getPeerCertificate();
      resolve({
        hostname: host,
        verified: sock.authorized,
        validTo: cert?.valid_to || null,
        subjectCN: cert?.subject?.CN || null,
        issuerCN: cert?.issuer?.CN || null,
      });
      sock.end();
    });
    sock.on('timeout', () => { sock.destroy(); resolve({ hostname: host, error: 'TLS_TIMEOUT' }); });
    sock.on('error', (err) => resolve({ hostname: host, error: String(err.code || err.message) }));
  });
}

const report = {
  generatedAt: new Date().toISOString(),
  purpose: 'Public-only baseline; not a substitute for registrar zone export, backups or verification of application ownership.',
  domain: rootDomain,
  dns: {},
  tls: {},
  http: [],
};

for (const host of hosts) {
  report.dns[host] = {};
  for (const type of records) {
    report.dns[host][type] = await resolveSafe(host, type);
  }
  report.tls[host] = await tlsCertificate(host);
}
// Mail may be delivered to the apex itself; inspect a separate mail hostname
// before anyone changes the A record. Never assume it is configured or usable.
report.mailHostDns = {
  hostname: `mail.${rootDomain}`,
  A: await resolveSafe(`mail.${rootDomain}`, 'A'),
  AAAA: await resolveSafe(`mail.${rootDomain}`, 'AAAA'),
  CNAME: await resolveSafe(`mail.${rootDomain}`, 'CNAME'),
};
for (const path of requests) report.http.push(await observePage(`https://${rootDomain}${path}`));
report.http.push(await observePage(`https://www.${rootDomain}/`));
report.http.push(await observePage(`https://preview.${rootDomain}/`));
report.http.push(await observePage(`https://preview.${rootDomain}/healthz`));

await fs.mkdir('artifacts', { recursive: true });
await fs.writeFile('artifacts/co-work-public-baseline.json', JSON.stringify(report, null, 2) + '\n');
console.log(JSON.stringify(report, null, 2));
