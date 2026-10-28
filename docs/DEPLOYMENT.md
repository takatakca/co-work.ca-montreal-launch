# CO-WORK.CA — Deployment & evidence contract

Updated: 2026-10-28. Intended site runtime is Contabo/Coolify resource `CO-WORK / production / co-work-web-production`, Nginx on container port 8080. The API is a separate isolated resource built from `Dockerfile.cowork-api`, exposed internally on port 8787. The legacy website and other product data MUST NOT be overwritten without issue #3 gates.

## Build and local verification
Use Node.js 22 and npm lockfile:
```sh
npm ci --no-audit --no-fund
node --experimental-strip-types scripts/verify-auth-redirects.mjs
node --experimental-strip-types scripts/verify-inquiry-kinds.mjs
node --test scripts/verify-api-client-transport.test.mjs
node scripts/verify-takatak-v1-boundary.mjs
npx tsc --noEmit
npm run build
npm run verify:static
node scripts/write-co-work-release-manifest.mjs --digest
node scripts/write-co-work-release-manifest.mjs --config-digest
docker build -f Dockerfile.coolify -t cowork-static:verify .
```
The build generates `dist/client/__release.json` schema **2** with `{ "schema": 2, "product": "co-work.ca", "sourceDigest": "...", "buildConfigDigest": "...", "previewSafe": true }`. `sourceDigest` is a SHA-256 digest of explicitly allowlisted **static build and Nginx runtime inputs** (client source, public files, dependency locks, Vite/TypeScript config, static Dockerfile and related build scripts). It intentionally excludes `WORKLOG.md`, `docs/`, and the separately deployed Fastify `server/`: editing these does not change the static image's identity. The source digest is **not the Git SHA**. `buildConfigDigest` independently hashes the actual public `VITE_*` values (including provider URL/publishable key) without exposing the values; boolean `false` and unset are equivalent. `previewSafe` is false whenever inventory, leads, legacy leads, Auth, or the unverified tenant API URL is enabled. These values do **not** prove Auth E2E, real inventory, or live lead persistence.

## CI and source assurance
- `.github/workflows/cowork-preview-verify.yml` must succeed for the **exact** `main` commit: `verify-static`, `verify-api`, `verify-db-isolation`.
- `.github/workflows/cowork-main-auto-deploy.yml` triggers from green CI, checks exact source/branch and latest main, synchronizes the existing Coolify branch, probes preview first (avoiding duplicate rebuilds), then sends the approved CO-WORK webhook only when needed. It **requires** noncached preview HTML + `/__release.json` fingerprint equality. Public root/www are a *separate read-only audit* until explicit documented `COWORK_PUBLIC_CUTOVER_APPROVED=true`; at that point they become mandatory. A green preview job **is not proof of public domain cutover**. Earlier green workflows with skipped steps were not deployments.
- Read the **individual workflow steps**, not merely `conclusion=success`.
- Preview acceptance requires **both exact source and exact public build configuration SHA-256 digests** from the same tested defaults, plus `previewSafe=true`; a legacy schema-1 fingerprint no longer qualifies. The Coolify build ARGs for the preview must match the CI-approved safe defaults. Any operator-approved future commercial configuration needs its own reviewed release policy and explicit build configuration attestation.
- A verified `/__release.json` digest on `preview.co-work.ca` proves the preview static source snapshot; root/www require independent equality **after** documented apex DNS and backup/mail approval. None of these proves tenant API, Auth, real inventory or booking capability.
- The `/__release.json` path must be served with `Cache-Control: no-store`; the whole web UI remains `noindex` until genuine inventory/consent and operations are approved.

## Manually comparing source and deployment
```sh
EXPECTED="$(node scripts/write-co-work-release-manifest.mjs --digest)"
EXPECTED_CONFIG="$(node scripts/write-co-work-release-manifest.mjs --config-digest)"
for HOST in co-work.ca www.co-work.ca preview.co-work.ca; do
  curl -fsS --max-time 15 "https://$HOST/__release.json?check=$(date +%s)"
done
```
Compare each JSON `sourceDigest` to `$EXPECTED`; check TLS/certificates and HTTP responses. A 404, old source digest, invalid HTTPS response or wrong HTML is a failed attestation. Dedicated diagnostic:
```sh
node scripts/ops/verify-cowork-release.mjs --expected "$EXPECTED" --expected-config "$EXPECTED_CONFIG" --hosts preview.co-work.ca
node scripts/ops/verify-cowork-release.mjs --expected "$EXPECTED" --expected-config "$EXPECTED_CONFIG" --hosts co-work.ca,www.co-work.ca
node --test scripts/ops/verify-cowork-release.test.mjs
node --test scripts/verify-release-digest-scope.test.mjs
```
Any HTTP redirect from the requested hostname is intentionally rejected (strict per-host attestation); each polling call uses a random nonce to avoid stale cache responses and bounds HTML/manifest length. A legitimate `www` canonical redirect will not count as independently verified unless the release policy explicitly incorporates and safely verifies that redirect. Do not declare public publication merely because the preview passes.

## Service controls
- Build-time public flags: `VITE_COWORK_INVENTORY_VERIFIED=false`, `VITE_COWORK_AUTH_VERIFIED=false`, `VITE_COWORK_LEADS_API_ENABLED=false`; `VITE_API_BASE_URL` unset until separately approved API E2E. Leads stay disabled unless both verified inventory and explicitly enabled tenant API are true; booking mode remains demo even if a generic API URL is supplied.
- Client-side `ConnectedTools` feature statuses must never be upgraded by generic legacy backend integration results when CO-WORK-specific gates remain closed. Booking remains `setup_required` until an actual transactional service exists.
- The draft/noindex preview also suppresses browser Supabase session initialization and OAuth/OTP callback exchange when `siteConfig.authEnabled` is false. Never test or activate historical OAuth callbacks on unverified preview; the absence of sign-in functionality is intentional.
- **Staff entitlement (not launch evidence):** browser admin view, navigation and status updates must use `GET /api/v1/cowork/me/access` and `/api/v1/cowork/admin/leads` on the isolated API, not `public.user_roles` or `public.workspace_leads`. The new entitlement endpoint checks TAKATAK V1's exact Auth issuer and CO-WORK tenant `staff_memberships` via the restricted database role; returns only an approved role and sets `Cache-Control: no-store`. Provider token checks must never follow redirects and treat upstream HTTP 429/5xx/3xx as unavailable. The legacy database remains untouched; commercial UI and all admin paths stay unavailable until both tenant API and Auth are approved and tested.
- Tenant API uses dedicated `cowork_app_*` PostgreSQL login, `COWORK_TENANT_ID` owned by control plane, exact `COWORK_AUTH_PROJECT_REF`, server-only credentials in Coolify; never generic master `service_role` or exposed browser secrets.
- `/healthz` proves container liveness only. `/readyz` requires configured isolated database mapping but is **not** Auth E2E.
- No new master schema or real customer records until recoverable backup, tenant/Auth contracts, reviewed migration and owner approval.

## Public cutover / rollback
Follow `docs/CO_WORK_CUTOVER_RUNBOOK.md` and `docs/CO_WORK_PRODUCTION_CUTOVER_20261012.md`. Original co-work.ca MochaHost files/SQL/media and other kitchen services require an independently tested off-server backup. Current historical mail MX follows apex; preserve or intentionally isolate verified no-mail route, plus FTP/calendar/other domains. Web DNS changes only after all release gates. Run `.github/workflows/cowork-live-domain-verify.yml` read-only after owner-approved switch; a passing run does not attest to Auth or bookings.
