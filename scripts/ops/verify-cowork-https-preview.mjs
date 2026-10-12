#!/usr/bin/env node
/**
 * CO-WORK HTTPS preview release smoke test.
 * Read-only, no credential use, no customer data, no production DNS writes.
 * A pass is NOT production cutover authorization.
 */
const arg = process.argv[2] || process.env.COWORK_HTTPS_PREVIEW_URL || '';
const fail = (message) => { console.error('CO-WORK preview gate failed: ' + message); process.exit(1); };
let base;
try { base = new URL(arg); } catch { fail('HTTPS preview URL missing/invalid'); }
if (base.protocol !== 'https:' || !base.hostname ||
    ['co-work.ca','www.co-work.ca','coolify.takatak.ca'].includes(base.hostname.toLowerCase()) ||
    base.username || base.password || base.search || base.hash || (base.pathname !== '/' && base.pathname !== '')) {
  fail('expected a dedicated HTTPS preview origin, NOT production co-work.ca or the Coolify dashboard');
}
const baseUrl = base.origin;
const endpoints = [
  {path: '/healthz', html: false},
  {path: '/', html: true, phrase: 'Our platform is in preparation'},
  {path: '/fr/contact/', html: true, phrase: 'Notre plateforme se prépare'},
  {path: '/robots.txt', html: false},
  {path: '/sitemap.xml', html: false},
];
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const attempts = Math.max(1, Math.min(45, Number(process.env.COWORK_PREVIEW_ATTEMPTS || '30') || 30));

async function run() {
  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      for (const e of endpoints) {
        const result = await fetch(baseUrl + e.path, {
          headers: { 'User-Agent': 'CO-WORK-Release-Preview-Gate/1.0', 'Cache-Control': 'no-cache' },
          redirect: 'follow', signal: AbortSignal.timeout(10000),
        });
        const finalUrl = new URL(result.url);
        // No cross-origin redirects to the real domain or another provider.
        if (finalUrl.origin !== baseUrl) throw Error('unexpected cross-origin redirect');
        if (!result.ok) throw Error('non-2xx response at ' + e.path);
        const body = await result.text();
        if (e.html) {
          if (!body.includes('<html')) throw Error('missing HTML at ' + e.path);
          if (!body.includes(e.phrase)) throw Error('launch guard not rendered at ' + e.path);
          if (!/noindex/i.test(body)) throw Error('draft inventory is indexable at ' + e.path);
          if (/\"@type\"\s*:\s*\"CoworkingSpace\"|C\$54|C\$408|Book a tour/i.test(body)) {
            throw Error('unverified business claims present at ' + e.path);
          }
        }
      }
      console.log('CO-WORK HTTPS preview gate PASSED on dedicated preview origin. Production cutover NOT approved.');
      return;
    } catch (error) {
      if (attempt === attempts) fail(error instanceof Error ? error.message : 'HTTP preview inaccessible');
      if (attempt === 1 || attempt % 5 === 0) console.log('Preview not yet validated (' + attempt + '/' + attempts + '); retrying.');
      await sleep(10000);
    }
  }
}
await run();
