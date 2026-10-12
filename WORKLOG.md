# Work log

Newest first, one line per piece of work. Rule: `AGENTS.md` › Work log rule.
Format: `YYYY-MM-DD | agent | branch → PR | status | what | next step`

- 2026-10-12 | ChatGPT (CO-WORK DB tenant boundary) | ops/coolify-co-work-pilot-20261011 → PR #1 | active | Bind dedicated API logins to immutable owner-provisioned tenant mapping to prevent forged session variable cross-tenant access | SQL + disposable login tests, CI, rollout documentation

- 2026-10-12 | ChatGPT (CO-WORK inquiry routing) | ops/coolify-co-work-pilot-20261011 → PR #1 | done in CI; production tenant NOT ENABLED | Added bilingual workspace/general/privacy/accessibility deep links and no-marketing consent; restricted sensitive inquiries to CO-WORK admins at Fastify + proposed RLS layers with disposable Postgres/HTTP tests; added noindex bilingual preview guard for unverified location/pricing/imagery; all 3 CI jobs passed at 4bba4cc9 | keep public cutover blocked pending original backup/restore, real venue signoff, CO-WORK client/tenant/Auth migration and authorized HTTPS Coolify API E2E

- 2026-10-11 | ChatGPT (CO-WORK staff auth hardening) | ops/coolify-co-work-pilot-20261011 → PR #1 | done in CI; production provider UNVERIFIED | Pinned staff bearer validation to exact TAKATAK V1 Auth user endpoint; added cross-tenant/foreign-token/outage/rate-limit HTTP tests; corrected 429 responses, trusted proxy handling and Postgres bootstrap race; built independent unprivileged Prisma-capable Docker image; 3 CI jobs passed on code revision dd8bfe09 | verify owner backups/restore, exact staff entitlements + legacy user mapping, HTTPS Coolify staged E2E; do NOT switch live Supabase or DNS

- 2026-10-11 | ChatGPT (CO-WORK protected API) | ops/coolify-co-work-pilot-20261011 → PR #1 | code/test done; production NOT ENABLED | Built fail-closed tenant API, dedicated DB role and transaction scope, idempotent lead/consent/rate limits, membership-gated admin list/status; wired lead/operator/admin behind explicit opt-in; disposable PostgreSQL restricted-login HTTP/RLS tests and frontend/backend CI passed | owner verify independent DB/storage restoration, exact CO-WORK tenant mapping + old Auth source and office facts; approve schema rollout and HTTPS Coolify test before any cutover

- 2026-10-11 | ChatGPT (CO-WORK database) | ops/coolify-co-work-pilot-20261011 → PR #1 | done, production schema NOT APPLIED | Verified correct TAKATAK V1 project but no CO-WORK tables/tenant link and historical app URL points elsewhere; prepared cowork schema and CI static SQL checks, tested tenant A/B RLS in disposable PostgreSQL; Fastify backend CI build passed; issue #5 covers protected API integration | owner verify TAKATAK V1 backup/restore and old CO-WORK identity/data mapping; approve tenant and schema rollout before any production DB write

- 2026-10-11 | ChatGPT (CO-WORK auth UX) | ops/coolify-co-work-pilot-20261011 → PR #1 | done; provider E2E BLOCKED | Hardened OTP login, signup and OAuth error paths; nonredirecting Google session checked before navigation; TypeScript CI passed | verify final Docker CI, then test against authorized existing CO-WORK Supabase provider before enabling live auth

- 2026-10-11 | ChatGPT (CO-WORK integration/security) | ops/coolify-co-work-pilot-20261011 → PR #1 | done, release BLOCKED | Applied tailored ecosystem/agent-handoff docs; verified master 1LV/REVERS-only contracts; fixed open-redirect patterns and callback error handling, added 16 regression cases and TypeScript CI; README truthfulness corrected; vendor-exit issue #4 opened | verify latest CI and Coolify commit; owner provide existing CO-WORK database, verified legacy backup, HTTPS preview and office facts before cutover

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | blocked: database/backup/preview approval | Fixed false newsletter, customer/operator submission success and removed unsupported testimonials/reviews; CI passed for code; created read-only Supabase RLS audit; existing CO-WORK Supabase project not accessible in connected account | owner provide authorized existing CO-WORK Supabase connection, old-site backup/restore and HTTPS preview; verify physical office info before DNS cutover

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | pending: CI and contact-form validation | Owner declined @co-work.ca mailboxes/forwarders; removed unconfigured hello@ address from public, server fallback and docs; no DNS changes | confirm GitHub CI and prove contact/privacy/accessibility form persistence and no-email DNS disposition before cutover

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | blocked: backups/mail/preview/release sign-off | Owner approved office-replacement B; CI and container checks passed, public DNS baseline captured; MX points apex and mail subdomain CNAME follows apex; release issue #3 opened and runbook/data sheet prepared | owner obtain verified MochaHost backup, cPanel Email Routing/DNS zone, HTTPS preview URL and physical-office facts; then perform controlled mail and web DNS cutover

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | blocked: live Coolify verification | CI npm/build/static/Docker/runtime smoke checks passed; operator reports running | operator provide final Coolify status and safe preview URL, then verify DNS/mail/rollback before production cutover

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | blocked: Coolify SSH auth | CI passed; Coolify git ls-remote failed publickey before build | operator register dedicated read-only GitHub deploy key or repair installed GitHub App source, then retry preview

- 2026-10-11 | ChatGPT (infrastructure) | ops/coolify-co-work-pilot-20261011 → PR #1 | done | Documented static+API Coolify pilot, access and no-cutover safeguards; added env ignore patterns | review PR; audit already-tracked .env; verify Coolify/DNS before deployments

- 2026-10-08 | claude (owner setup) | default branch | done | Added the work log rule, this log and the stop reminder | every agent follows AGENTS.md › Work log rule
