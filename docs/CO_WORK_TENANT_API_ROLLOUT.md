# CO-WORK.CA — Existing TAKATAK V1 tenant integration rollout
**Status (2026-10-12): CO-WORK schema installed and verified on the EXISTING TAKATAK STAGING Supabase project; PRODUCTION TAKATAK V1 schema NOT APPLIED; dedicated Coolify API NOT DEPLOYED.**

## Evidence and backup checkpoint

Owner supplied a screenshot of **TAKATAK User Official Dashboard V1 → main PRODUCTION → Database → Backups → Scheduled backups**. The visible PHYSICAL backups run daily; latest shown **2026-10-11 02:30:45 UTC**, with preceding snapshots October 10–4.

The Supabase console expressly warns that backups **exclude Storage API objects** (only Storage metadata is present). No restoration or point-in-time test has been performed. The original MochaHost CO-WORK restaurant site must be separately backed up and restore-tested; it is **not** part of the Supabase screenshot.

**Stop before production DDL or DNS changes:** confirm usable protected database recovery, Storage object copy where necessary, legacy app/web recovery and an authorized migration window. Never click Restore on `main` to "test" it.

## What is actually built

- `docs/sql/CO_WORK_TAKATAK_V1_SCHEMA_PROPOSAL.sql`: dedicated `cowork` schema, tenant mapping to existing `public.clients`, staff memberships referencing central `auth.users`, leads and request idempotency, RLS. **Proposal only; no live mutation.**
- `server/src/lib/cowork-db.ts`: separate restricted DB client, fails closed unless all required settings are present.
- `server/src/routes/cowork.ts`: `POST /api/v1/cowork/leads`, `GET /api/v1/cowork/admin/leads`, `PATCH /api/v1/cowork/admin/leads/:id/status`, status endpoint. Anonymous requests are validated/rate-limited. Staff actions require an Auth token verified against the configured project and explicit `cowork.staff_memberships`. Every DB operation sets transaction-local tenant context.
- The existing CO-WORK forms and admin UI use these routes **only** with explicit build-time opt-in `VITE_COWORK_LEADS_API_ENABLED=true`. Without it, current historical paths are preserved.
- GitHub CI: frontend+Docker smoke, Fastify typecheck/build/fail-closed HTTP tests, and disposable PostgreSQL migration + tenant A/B isolation tests.

This does NOT establish production auth, tenant registration, Cloudflare/DNS, customer data, or Coolify deployment.

## Existing TAKATAK STAGING — actual DDL verification

The additive CO-WORK schema was applied to pre-existing TAKATAK STAGING (`utuvzrqvivqyziibobvu`) as migration `cowork_tenant_scoped_schema_staging_20261012` (recorded version `20261012012659`). Read-only audit found **four** `cowork` tables, **nine** RLS policies, **zero** tenant/staff/lead/principal-binding rows; anonymous direct table and schema access denied. This confirms basic schema compatibility outside disposable CI, not a live CO-WORK identity or login. No new Supabase project or billable branch created. See `docs/CO_WORK_STAGING_APPLY_20261012.md`.

The proposed production DDL must retain the **owner-controlled principal binding**: only database owner can insert into `cowork.api_principal_tenants(login_role, tenant_id)`; `cowork.api_tenant_access` checks both immutable `session_user` mapping and transaction-local `app.cowork_tenant_id`. A restricted login with a forged tenant setting must see zero rows for any other tenant. Do not grant the `cowork_api` role access to edit or read `cowork.api_principal_tenants`. Provision mapping only after TAKATAK master client and tenant identities are approved and backed up.

## Operator prerequisite: owner-approved tenant registration

1. Verify the exact lawful CO-WORK business entity and registered client in the TAKATAK control plane. **No exact CO-WORK `clients` or `business_brands` entry was found** in the read-only inspection. Do not reuse a similarly named unrelated client or invent a `master_client_id`.
2. Approve or provision one canonical TAKATAK `public.clients.id` and CO-WORK tenant mapping through the authorized master app workflow, not a browser signup.
3. Approve exact staff membership user IDs. Signing into TAKATAK is *not* equivalent to entitlement for CO-WORK.
4. Identify old CO-WORK Supabase Auth and lead source, currently referenced by historical `VITE_SUPABASE_URL`; do not reset or abandon its users until an identity/data mapping has been validated.

## After database backup and DDL approval — migration process

1. Review the proposed SQL with a Postgres security reviewer, including role creation, RLS and tenant id settings.
2. CI already runs the migration in a disposable PostgreSQL database, **not production**. Validate against a compatible isolated recovery environment before shared `main`.
3. During an approved change window, apply the reviewed migration to TAKATAK V1, record migration/checksum in release log, and validate the final schema/RLS metadata.
4. Provision a dedicated, least-privilege login named `cowork_app_...` and grant it membership in NOLOGIN `cowork_api`; **do not use** the default `postgres`, `service_role`, Supabase admin or the TAKATAK master application connection as the API's database credential. Install its password only in Coolify's secret manager. Confirm the login cannot read `public.clients`, `auth.users`, unrelated product schemas, or other tenants.
5. Insert the real, approved `cowork.tenants` mapping and separately authorize only actual CO-WORK staff in `cowork.staff_memberships`. Keep `auth.users` and master identity authoritative.
6. Test anonymous clients cannot access `cowork` tables directly and authenticated users without membership see no CO-WORK leads.

## Coolify API environment — server only, after migration

| Variable | Required purpose |
|---|---|
| `COWORK_DATABASE_URL` | Approved restricted `cowork_app_...` PostgreSQL login, individually bound to this tenant by database owner; never service role |
| `COWORK_API_ONLY` | Set `true` in dedicated tenant API service to disable legacy Prisma/customer endpoints |
| `COWORK_TENANT_ID` | Approved real tenant UUID from `cowork.tenants` |
| `COWORK_AUTH_PROJECT_REF` | Exact ref for **TAKATAK User Official Dashboard V1** |
| `SUPABASE_URL` | HTTPS URL of that exact Auth project |
| `SUPABASE_ANON_KEY` | Public Auth client key to verify legacy JWT using provider API fallback |
| `FRONTEND_URL` | Verified HTTPS CO-WORK site or HTTPS preview |
| `EXTRA_ALLOWED_ORIGINS` | Explicit additional HTTPS preview origins, only as necessary |
| `DATABASE_URL` | Existing legacy Prisma DB setting; do not repoint to the shared TAKATAK master automatically |

The new API refuses CO-WORK lead writes if its project/tenant/limited-login checks are missing. Do not print connection values into GitHub logs. Protect API behind HTTPS and configured rate limits; log no customer PII.

## Standalone Coolify API image (CI build only; no production deploy yet)

- Repository `takatakca/co-work.ca-montreal-launch`, branch `ops/coolify-co-work-pilot-20261011`.
- Independent Dockerfile `/Dockerfile.cowork-api`, build context/base directory `/`, internal port `8787`.
- Create a **separate Coolify API application** when authorized. Never replace the existing `co-work-web-production` static resource with this Fastify container.
- The image sets `COWORK_API_ONLY=true`; the legacy `/api/leads`, `/api/admin/*` and other Prisma endpoints are not registered.
- `GET /healthz` is **process liveness only**. Its payload explicitly says `ready:false`. `GET /api/v1/cowork/status` reports configuration but **does not claim production readiness** or test authentication. Don't treat a successful HTTP 200 as proof customer submissions work.
- Docker build includes OpenSSL/CA support for Prisma's PostgreSQL engine and runs unprivileged as Node's built-in `node` user. CI builds/runs this image without secrets and ensures unconfigured lead POSTs return HTTP 503.
- For dedicated API `COWORK_TRUSTED_PROXY_CIDRS`, use verified narrow Coolify reverse-proxy addresses/CIDRs only. Leave it blank until the proxy IP/network is established. **Never** use `0.0.0.0/0` or trust unrestricted `X-Forwarded-For`, which can bypass public form rate limits.
- The staff bearer is verified directly against the **exact configured TAKATAK V1 Supabase Auth `/auth/v1/user` service** and then checked against CO-WORK's tenant-specific `cowork.staff_memberships`. Identity-service outages fail closed; legacy global admin email allowlists are not used.
- Do not configure real DB credentials, provider tokens or test customer information over an HTTP-only `sslip.io` preview. Secure TLS, Auth redirect allowlists and restricted SQL first.
- Only after all isolation, provider, backup, legal inventory and application E2E checks pass should the operator set the public `VITE_API_BASE_URL`, `VITE_COWORK_LEADS_API_ENABLED=true` and approved TAKATAK Auth build-time publishable values for a **controlled preview deployment**. Production DNS remains an independent later approval.

## 2026-10-12 — Native build and Auth vendor exit (code, NOT live provider migration)

- Experiment [PR #6](https://github.com/takatakca/co-work.ca-montreal-launch/pull/6) was validated with all three CI jobs and squash-merged into the **CO-WORK release branch** (not `main`).
- Native `vite.config.ts` now uses standard `vite`, `@tanstack/react-start/plugin/vite`, `@vitejs/plugin-react`, `@tailwindcss/vite`, `vite-tsconfig-paths`, and `nitro/vite`; build normalizer copies the generated `.output/public` into `dist/client` for the existing Nginx Coolify container. Native build passed 56 prerender paths plus Docker smoke.
- CO-WORK Google sign-in code now calls `supabase.auth.signInWithOAuth` directly, and Supabase uses its normal browser storage; the editor-origin preview session broker was removed. Lovable adapter and direct build/auth packages, together with the unused Bun lock, were removed. Standard npm `package-lock.json` remains authoritative.
- Old CO-WORK Auth provider configuration and existing user IDs **were not migrated**. The correct TAKATAK V1 Supabase URL/publishable key, Google OAuth provider, redirect URI allowlists, email OTP deliverability and verified member entitlements still require real HTTPS end-to-end tests.
- `VITE_COWORK_LEGACY_LEADS_ENABLED=false` by default prevents new website submissions from silently going to the unverified historical DB. This safety feature is independent of `VITE_COWORK_LEADS_API_ENABLED` (also false until new API verified). Do not enable either without a signed-off tenant and data migration.
- Do not repoint the website's VITE Supabase Auth variables until existing identities and provider redirects are mapped. Code independence does **not** imply live authentication works.

## Frontend deployment — opt-in after actual Auth/DB/API verification

Only after authorized end-to-end testing set **build-time**:
- `VITE_API_BASE_URL=https://<approved CO-WORK API host>`
- `VITE_COWORK_LEADS_API_ENABLED=true`
- `VITE_SUPABASE_URL=https://<verified Auth project>.supabase.co` and only its public publishable key, **after** old account migration or identity broker readiness.

The public form sends `requestKind`, consent and stable `X-Request-Id` for retries. An API failure **never silently falls back** into the unrelated legacy Supabase database. The admin view uses server-verified tenant membership and a Bearer Auth token when opted in. No CO-WORK domain mailbox or forwarder is required.

## Customer-facing inquiry and provisional-inventory safeguards (2026-10-12)

- `LeadForm` has explicit bilingual request categories: workspace, general, privacy and accessibility. Contact/privacy/accessibility policy links select the correct request type using `?request=...#lead`; operator applications remain separate.
- The form requests consent **to process the particular inquiry**, not consent to marketing. No CO-WORK domain email mailbox or catch-all is required. Sensitive privacy/accessibility requests **do not fall back** into the historical Supabase lead table when the tenant API is off.
- Only `cowork.staff_memberships.role='admin'` may view or change privacy/accessibility records. Ordinary CO-WORK staff are restricted at both the Fastify API and the proposed authenticated-role SQL RLS policy. Disposable PostgreSQL tests verify a tenant's ordinary staff cannot see its admin-only privacy leads, and HTTP tests cover the same restriction.
- `VITE_COWORK_INVENTORY_VERIFIED` is **false by default** in `Dockerfile.coolify`. Default generated site must display a bilingual development/accuracy notice and contain a `robots: noindex,nofollow,noarchive` meta tag; CI checks the built HTML. This protects against treating illustrative photos, claimed physical locations, facility claims, prices and availability as verified listings.
- Do **not** set `VITE_COWORK_INVENTORY_VERIFIED=true` until owner signs off all office facts, imagery rights, prices, availability and any public claims in `docs/CO_WORK_BUSINESS_DATA_APPROVAL.md`. This setting is a content-integrity flag, **not** a deployment approval; production cutover still needs every other release gate.
- Actual privacy rights requests require an appointed CO-WORK administrator, verified Auth and tested staff follow-up/retention procedure. The frontend's under-construction warning is not evidence of operational legal compliance.

## Mandatory E2E acceptance before web cutover

- [ ] Health/status is honest; unconfigured tenant API returns HTTP 503 for submissions.
- [ ] Correct client/tenant and dedicated DB login exist and have verified minimum grants.
- [ ] Test workspace lead and operator lead each persist once (idempotent retry returns same result).
- [ ] Test staff with correct CO-WORK membership can list/update only their tenant's leads.
- [ ] Test signed-in TAKATAK user without entitlement gets 403, other tenant cannot read/write CO-WORK data, anonymous direct table access blocked.
- [ ] Test browser signup/login/Google, OTP callback and session expiration with approved identity source.
- [ ] Test privacy/accessibility online requests and operational review workflow, without nonexistent CO-WORK mailbox.
- [ ] Confirm genuine locations/prices, terms and inventory; don't accept paid or guaranteed bookings before verified fulfillment.
- [ ] Verify production HTTPS, mobile/desktop flows, logs, backups and separately tested restore, DNS no-mail records and rollback.
- [ ] Owner approves exact production deployment, DNS change and legacy-site retention.

**Rollback:** disable `VITE_COWORK_LEADS_API_ENABLED` and redeploy prior verified frontend artifact if needed; revert API deployment independently. Do not drop `cowork` data or overwrite shared V1 schemas as a rollback shortcut. Restore live DB only under supervised incident response.

See [issue #3](https://github.com/takatakca/co-work.ca-montreal-launch/issues/3) and [issue #5](https://github.com/takatakca/co-work.ca-montreal-launch/issues/5).

## Live readiness probe (separate from process health)

- `GET /healthz` is liveness only (HTTP 200, with `ready:false`), suitable for container restart checks.
- **NEW** `GET /readyz` returns **HTTP 503** if the tenant credentials/configuration are absent, the restricted PostgreSQL connection is unavailable, or the owner-bound `cowork.tenants` RLS mapping fails. A valid limited login for the actual approved tenant returns HTTP 200 with `scope:"database_and_tenant_mapping_only"` and `authE2E:false`.
- No tenant IDs, DB errors, tokens, or customer records are returned. Never treat 200 from `/readyz` as Google/OTP, authorized admin, lead writes, photo rights, or public cutover approval.
- Before enabling the frontend or changing DNS, confirm `/readyz` over the real **HTTPS Coolify API preview**, then test real approved provider accounts, safe synthetic form submissions, admin segregation, and recovery.

