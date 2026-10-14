# CO-WORK.CA — Verified project status

Last audited: 2026-10-14 UTC. Repository: `takatakca/co-work.ca-montreal-launch`; publication branch: `main`.
Authoritative running status: GitHub Actions and independently served HTTPS sources, **not** documentation status labels.

## Product scope
Bilingual Montréal coworking / flexible commercial space discovery marketplace built using React 19, TypeScript, TanStack Start, Vite, Tailwind, and a separately deployable Node/Fastify/Prisma tenant API. Respect the CO-WORK product UI boundary; GROUPE TAKATAK remains the master identity/data authority. Never disclose cross-tenant records.

## Confirmed implementation
- Full bilingual EN/FR browseable marketplace, routes, search/matching, categories, cards and comparisons. Frontend feature status badges now follow inventory/Auth/tenant activation flags, not a bare API URL. Legacy API status responses also cannot override closed tenant/Auth/booking gates.
- Illustrative (not owner-verified) sample location/product inventory with visible prelaunch disclaimers, noindex and disabled nonfunctional booking/enrolment flows.
- Standalone `Dockerfile.coolify` static site and `Dockerfile.cowork-api` fail-closed API; tests include unconfigured service, synthetic role and PostgreSQL row-level isolation.
- GitHub Actions runs `verify-static`, `verify-api`, `verify-db-isolation`; source commit `11d2060272c17a5fd8b32b212bd7c80b61a270aa` completed all three jobs successfully in run 38613134210. **That is not the latest HEAD**: newer runs are still waiting/processing.
- Since 2026-10-14, deployment identity is built into `/__release.json`. This is a reproducible SHA-256 source-tree digest, **not a Git SHA**; the automated deploy workflow must compare it against the exact checkout. A green workflow with skipped deploy steps is NOT proof of publication. Superseded CI verification cancels in favor of the latest main commit.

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
Run newest exact-main CI, inspect all workflow step conclusions, compare `/__release.json` on `co-work.ca`, `www.co-work.ca`, `preview.co-work.ca` to source digest. Continue the independent queue in `docs/TASK_QUEUE.md`. The release remains gated regardless of build success.
