# CO-WORK — TAKATAK agent handoff (2026-10-11)

Read `AGENTS.md` and `WORKLOG.md` **before touching code**. Do not restart the website or open competing branches while PR #1 is active.

## Source of truth

- Product repo: https://github.com/takatakca/co-work.ca-montreal-launch
- Continuing branch: `ops/coolify-co-work-pilot-20261011` (PR #1)
- Master platform: https://github.com/takatakca/takatak-v1 (read for contracts; production changes require separate approval)
- Deployment target: owner's existing `CO-WORK → production → co-work-web-production` Coolify resource; owner previously showed **Running**.
- Release gate issue: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3
- Vendor-managed auth exit: https://github.com/takatakca/co-work.ca-montreal-launch/issues/4
- Historical business decision B: https://github.com/takatakca/co-work.ca-montreal-launch/issues/2
- Business and integration scope: `docs/TAKATAK_ECOSYSTEM.md`
- DNS/backup/rollback: `docs/CO_WORK_CUTOVER_RUNBOOK.md`

## 2026-10-11 — Confirmed intended Supabase home

Owner identified **TAKATAK User Official Dashboard V1** as the Supabase project under which CO-WORK should be organized. Direct read-only database inspection confirmed project active and product-isolated schemas exist, but **no CO-WORK schema, lead/role table or exact CO-WORK client/brand/domain entry currently exists**. The original CO-WORK VITE config refers to a different, unavailable Supabase project; do not blindly replace it.

- Prepared `docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql` for a new `cowork` tenant schema, **not applied** to production.
- CI static guard: `scripts/verify-takatak-v1-boundary.mjs`.
- CI disposable PostgreSQL RLS test: `scripts/sql/cowork-fixture.sql` plus `scripts/sql/cowork-isolation-tests.sql`. Tenant A/B and unrelated identity boundaries passed.
- Implementation and master linking backlog: [issue #5](https://github.com/takatakca/co-work.ca-montreal-launch/issues/5).
- Existing `server/` Fastify API still writes into its own Prisma models and is not wired to the new `cowork` schema. The React admin still reads `public.user_roles` and `public.workspace_leads`. Simply applying the SQL does not make it functional.
- Before deployment: verified database backup, legacy account mapping, tenant registration/entitlements, reviewed server-side ingress, RLS/role tests, authorized admin E2E. Never point the live frontend to V1 or another tenant until these tasks are done.

## 2026-10-11 — Tenant API security and standalone image follow-up

- Created `server/src/lib/cowork-auth.ts`: CO-WORK staff identity is verified against the **exact configured TAKATAK V1 Auth API** (`GET /auth/v1/user`), rather than merely accepting JWT claims or the older global admin email/Prisma role paths. Identity provider outages return a safe 503; invalid tokens fail 401; actual CO-WORK staff membership remains mandatory.
- Extended disposable database Fastify HTTP tests to cover synthetic authorized staff, cross-tenant denial, unentitled identity, foreign token, Auth outage, staff status edit limited to own tenant and forged forwarded-IP rate limiting. Mocked Auth responses prove the server's verification/authorization flow, not real provider E2E.
- `COWORK_TRUSTED_PROXY_CIDRS` is an explicit verified trusted-proxy allowlist. If absent, the dedicated API does NOT blindly trust X-Forwarded-For. The Fastify rate-limit error handler now preserves HTTP 429 rather than misleading 500.
- Created `Dockerfile.cowork-api`: isolated Node 22 Fastify API on 8787, non-root runtime, OpenSSL for Prisma, `COWORK_API_ONLY=true`, liveness-only `/healthz`. Separate container build and unconfigured HTTP smoke checks added to CI.
- Updated `server/.env.example` and `docs/CO_WORK_TENANT_API_ROLLOUT.md` with safe operator setup. **No server credentials, production schema, DNS changes or live Coolify API deployment** occurred.
- **Review latest GitHub Actions run before saying the exact current commit passes.** Last staging / DNS / legacy backups / office data blockers remain unchanged.

## Completed code changes on PR #1

- Fixed npm lockfile and static prerender.
- Coolify Dockerfile: Node 22 build and unprivileged Nginx 8080; healthz; runtime smoke checks.
- Root `.env` removed from **PR branch only**; old `main` and commit history still require separate security assessment; don't re-expose values.
- Removed unconfigured domain mail and fake newsletter; success messages now require actual lead/operator record persistence.
- Removed unsupported public testimonials/review counts/ratings pending real evidence; **listed locations, pricing, photos and availability still unverified**.
- Hardened post-auth redirect validation against absolute URLs, protocol-relative paths, backslash reinterpretation, encoded slashes and control characters; added `scripts/verify-auth-redirects.mjs` and GitHub CI gate.
- Added visible callback errors instead of permanent loading on identity-provider exceptions.
- Hardened OTP login/signup and Google OAuth failure handling: no permanent Sending state after exceptions, and a non-redirecting Google success only navigates after a real session check. Live provider E2E still pending.
- Upgraded CI with `npx tsc --noEmit`. Confirm latest run conclusion; never report the running image is same as PR HEAD without checking Coolify deployment revision.
- Audited TAKATAK `/api/v1` endpoints: existing generic-looking master endpoints are **1LV-authenticated only**; REVERS endpoint is also product-specific. No CO-WORK contract verified, therefore no master data integration activated.

## Blockers that must not be faked

1. **Correct CO-WORK Supabase project access:** public config points to a project outside connected Supabase account. No duplicate billable project, no substitute shared master tenant. Read-only schema/RLS SQL prepared at `docs/CO_WORK_SUPABASE_READONLY_CHECKS.sql`.
2. **Online inquiries:** browser test real lead/operator insert to correct project's DB, authorized admin list, unauthenticated SELECT denial and failure mode; remove only synthetic test records with approval.
3. **Business facts:** owner confirms exact office inventory, addresses, pricing, imagery/rights, amenities, availability and legal/contact information. Reject made-up ratings.
4. **Legacy recovery:** off-server full cPanel and website/DB/media copy with an isolated restoration test. Former kitchen/restaurant customer history and brand sites are independently preserved.
5. **DNS no-email route:** `co-work.ca MX 0 co-work.ca`; `mail.co-work.ca CNAME co-work.ca`. Owner explicitly wants **no co-work.ca mailbox/forwarder**; cPanel default rejects unknown addresses. Choose and verify a no-mail policy such as null MX with the authoritative DNS provider; preserve other domains/cPanel/FTP/calendar records.
6. **HTTPS preview:** obtain actual Coolify preview URL, test redirects, forms, auth, website pages and TLS; avoid live credentials on HTTP previews.
7. **Dedicated CO-WORK/TakATak API contract:** central repo would require a new, reviewed, tenant-scoped contract and auth. Never reuse 1LV or REVERS API keys/routes.

## Execution sequence for next agent

A. Review PR #1 latest changed files and GitHub checks; only continue that scope or claim separate independent work.
B. Validate access to existing CO-WORK Supabase project, migrations and entitlements without production mutation; if unavailable, mark BLOCKED and move to independent code/documentation QA.
C. Coordinate owner-verification of office claims; make only evidence-backed content fixes. Do not publish unverified offers.
D. Verify fully recoverable old website backup and new HTTPS preview/lead tests.
E. Complete controlled DNS switch ONLY after documented owner release sign-off and rollback tested; don't touch other TAKATAK deployments or master website.
F. Consider next domain ON2GO only after CO-WORK's release is verified and documented.

## Release status

- **CODE TESTED IN CI:** static site / Docker image / Nginx smoke / TypeScript and auth redirect tests, pending exact current head recheck.
- **COOLIFY:** previously Running in owner's screenshot, not proof latest branch is deployed.
- **SUPABASE / LOGIN / FORMS:** not verified in production.
- **TAKATAK MASTER:** integration not configured or approved.
- **LIVE DNS CUTOVER:** not authorized or completed.
- **BACKUP & RESTORE:** unverified; cannot retire legacy website.

Keep claims evidence-based, preserve independent branding and tenant boundaries, avoid passwords in chat, and update this handoff/WORKLOG after every execution.
