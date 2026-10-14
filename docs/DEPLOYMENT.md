# CO-WORK.CA — Deployment & evidence contract

Updated: 2026-10-14. Intended site runtime is Contabo/Coolify resource `CO-WORK / production / co-work-web-production`, Nginx on container port 8080. The API is a separate isolated resource built from `Dockerfile.cowork-api`, exposed internally on port 8787. The legacy website and other product data MUST NOT be overwritten without issue #3 gates.

## Build and local verification
Use Node.js 22 and npm lockfile:
```sh
npm ci --no-audit --no-fund
node --experimental-strip-types scripts/verify-auth-redirects.mjs
node --experimental-strip-types scripts/verify-inquiry-kinds.mjs
node scripts/verify-takatak-v1-boundary.mjs
npx tsc --noEmit
npm run build
npm run verify:static
node scripts/write-co-work-release-manifest.mjs --digest
docker build -f Dockerfile.coolify -t cowork-static:verify .
```
The build generates `dist/client/__release.json`, with `{ "schema": 1, "product": "co-work.ca", "sourceDigest": "..." }`. `sourceDigest` is a SHA-256 digest of explicitly allowlisted files available in both GitHub checkout and Coolify Docker build context; **it is not the Git SHA** and is not a signature or proof of approved business inventory.

## CI and source assurance
- `.github/workflows/cowork-preview-verify.yml` must succeed for the **exact** `main` commit: `verify-static`, `verify-api`, `verify-db-isolation`.
- `.github/workflows/cowork-main-auto-deploy.yml` triggers from green CI, checks exact source/branch and latest main, pushes to existing Coolify source branch and calls the dedicated CO-WORK Coolify webhook ONLY with authorized GitHub secrets; its final HTTP checks compare the source digest on root, www and preview. No deployment is proven when gate steps are skipped due to newer main.
- Read the **individual workflow steps**, not merely `conclusion=success`.
- A verified `/__release.json` digest on all three domains is proof only of the source snapshot served by static image, **not** tenant API, Auth readiness, office truth or payment capability.
- The `/__release.json` path must be served with `Cache-Control: no-store`; the whole web UI remains `noindex` until genuine inventory/consent and operations are approved.

## Manually comparing source and deployment
```sh
EXPECTED="$(node scripts/write-co-work-release-manifest.mjs --digest)"
for HOST in co-work.ca www.co-work.ca preview.co-work.ca; do
  curl -fsS --max-time 15 "https://$HOST/__release.json?check=$(date +%s)"
done
```
Compare each JSON `sourceDigest` to `$EXPECTED`; check TLS/certificates and HTTP responses. Do not declare a customer release on digest alone.

## Service controls
- Build-time public flags: `VITE_COWORK_INVENTORY_VERIFIED=false`, `VITE_COWORK_AUTH_VERIFIED=false`, `VITE_COWORK_LEADS_API_ENABLED=false`; `VITE_API_BASE_URL` unset until separately approved API E2E. Leads stay disabled unless both verified inventory and explicitly enabled tenant API are true; booking mode remains demo even if a generic API URL is supplied.
- Client-side `ConnectedTools` feature statuses must never be upgraded by generic legacy backend integration results when CO-WORK-specific gates remain closed. Booking remains `setup_required` until an actual transactional service exists.
- Tenant API uses dedicated `cowork_app_*` PostgreSQL login, `COWORK_TENANT_ID` owned by control plane, exact `COWORK_AUTH_PROJECT_REF`, server-only credentials in Coolify; never generic master `service_role` or exposed browser secrets.
- `/healthz` proves container liveness only. `/readyz` requires configured isolated database mapping but is **not** Auth E2E.
- No new master schema or real customer records until recoverable backup, tenant/Auth contracts, reviewed migration and owner approval.

## Public cutover / rollback
Follow `docs/CO_WORK_CUTOVER_RUNBOOK.md` and `docs/CO_WORK_PRODUCTION_CUTOVER_20261012.md`. Original co-work.ca MochaHost files/SQL/media and other kitchen services require an independently tested off-server backup. Current historical mail MX follows apex; preserve or intentionally isolate verified no-mail route, plus FTP/calendar/other domains. Web DNS changes only after all release gates. Run `.github/workflows/cowork-live-domain-verify.yml` read-only after owner-approved switch; a passing run does not attest to Auth or bookings.
