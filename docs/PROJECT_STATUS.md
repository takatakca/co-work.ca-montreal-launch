# CO-WORK.CA — Verified project status

Last audited: 2026-10-15 UTC. Repository: `takatakca/co-work.ca-montreal-launch`; publication branch: `main`.
Authoritative running status: GitHub Actions and independently served HTTPS sources, **not** documentation status labels.

## Product scope
Bilingual Montréal coworking / flexible commercial space discovery marketplace built using React 19, TypeScript, TanStack Start, Vite, Tailwind, and a separately deployable Node/Fastify/Prisma tenant API. Respect the CO-WORK product UI boundary; GROUPE TAKATAK remains the master identity/data authority. Never disclose cross-tenant records.

## Confirmed implementation
- Full bilingual EN/FR browseable marketplace, routes, search/matching, categories, cards and comparisons. Frontend feature status badges now follow inventory/Auth/tenant activation flags, not a bare API URL. Legacy API status responses also cannot override closed tenant/Auth/booking gates.
- Illustrative (not owner-verified) sample location/product inventory with visible prelaunch disclaimers, noindex and disabled nonfunctional booking/enrolment flows.
- Standalone `Dockerfile.coolify` static site and `Dockerfile.cowork-api` fail-closed API; tests include unconfigured service, synthetic role and PostgreSQL row-level isolation.
- GitHub Actions runs `verify-static`, `verify-api`, `verify-db-isolation`; all three jobs passed on 2026-10-14 for `1d545bffa19098ee291a451b3c34e327913890f8` in run **38614632415**. Changes after that commit require another exact-HEAD verification.
- On 2026-10-15, introduced a read-only hostname probe with automated stale-source/HTTP-marker regression cases (`scripts/ops/verify-cowork-release.mjs` and `.test.mjs`), CI tests, Coolify preview-first release check and separately gated public apex/www audit; not yet CI-verified due zero-step Actions failures.
- **Cross-repository runner evidence (2026-10-15 19:17 UTC):** private CO-WORK, PPPMTL, ON2GO and PROMOHAVANA workflows all show jobs failing with zero recorded steps; public TAKATAK V1 has an active job with 81 steps and public ALKAO had an actual successful job. This strongly suggests a private-repository Actions account entitlement/billing/policy issue, but the exact cause remains unknown. Evidence posted to [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7); no more blind retries until a verified account-level correction.
- 2026-10-15 GitHub Actions runs `38774672513`, `38774805014`, `38775129336` failed across **all three jobs** with empty `steps: []`; attempts to fetch job logs returned HTTP 404 `BlobNotFound`. Exact-current-HEAD run `38775608128` for SHA `754556e83c9e836103d5a1cd6562068bbad42f95` reproduced the same failure, and its **one authorized retry (attempt 2)** also failed with no step. This is NOT evidence of an application test failure; it blocks deployment validation. [GitHub issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7) now carries operator/support diagnostics.
- Since 2026-10-14, deployment identity is built into `/__release.json`. On 2026-10-15 the probe now uses strict same-host HTTPS responses (`redirect: manual`), a unique cache-busting nonce per polling attempt, bounded HTML/manifest bodies and no response-body/credential logging. The static digest scope now excludes agent documentation and the separately deployed Fastify API, preventing rebuilds for irrelevant source changes. Ten targeted Node 22 probe regressions and one static-digest scope regression passed in a standalone local fixture/harness; those targeted checks do **not** replace this repository's blocked GitHub CI. This is a reproducible SHA-256 source-tree digest, **not a Git SHA**; automated verification must compare it against the exact checkout. Run **38616319461** confirmed main→Coolify branch synchronization and webhook acceptance but failed to prove *all three* hostnames served the new digest. The workflow has now been corrected to attest preview independently and audit apex/www without premature public cutover, with new failure diagnostics and regression tests. Exact-current-HEAD CI and preview publication remain to be proven.

- The public website was accessible in a web crawl dated 2026-10-14, but the crawl contained older unverified operator and tour claims. It does **not** attest to the 2026-10-15 source release or today's live bytes. Preview `/__release.json` could not be independently retrieved, so any live-version claim remains unverified.

## Not yet verified / release blocked
- Genuine 3 location ownership/addresses, images/rights, amenities, inventory, hours, prices, availability and legal entity (issue #3).
- Recoverable off-server backup and isolated restore of the old co-work.ca MochaHost kitchen/restaurant webroot, SQL, orders and media; independent master V1 recovery/Storage plan (issue #3).
- Existing TAKATAK V1 production `cowork` schema, canonical registered CO-WORK client/brand/domain, staff mappings and restricted production database login (issue #5).
- Old CO-WORK account inventory, provider migration and tested Google/OTP and admin authorization (issue #4).
- Separate HTTPS Fastify API deployment with actual consent/lead write, idempotency and authorized staff lifecycle E2E (issue #5).
- Safe mail-independent apex DNS transition with original site rollback. Never infer from a Coolify Running status or a generic HTTPS 200 that all functions work.
- Authentic booking/payment/calendar capabilities. Current UI is discovery/preview, not a reservation or payment platform.

## Database boundary
2026-10-14 read-only check: TAKATAK STAGING (`utuvzrqvivqyziibobvu`) has four `cowork` RLS tables, all empty. TAKATAK User Official Dashboard V1 production (`pcjfahhlozsseqqevimi`) has no `cowork` tables. Do **not** create another Supabase project, migrate live customer data, alter shared master production schema or register artificial master IDs without a proven rollback and required authorization.

## Next
Resolve zero-step runner failures first without bypassing CI, then verify newest exact-main three-job CI. Require preview.co-work.ca source attestation and separately audit `co-work.ca`/`www` only until public DNS cutover is authorized. Continue the independent queue in `docs/TASK_QUEUE.md`. The release remains gated regardless of build success.
