# CO-WORK.CA — Agent handoff

**Updated:** 2026-10-14 UTC. **Repository:** `takatakca/co-work.ca-montreal-launch`; **branch:** `main`.
**Mandatory on resume:** read `AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`. Query GitHub HEAD and CI again. No competing PR was open at start.

## Last completed deliverable
Implemented source-aware deployment attestation to prevent a generic HTTPS 200 or a `success` job with skipped actions from being mislabeled as a verified production release. Built `dist/client/__release.json` containing SHA-256 allowlisted source digest. Nginx serves it without cache. Static CI checks the in-container fingerprint. Main Coolify deploy workflow now computes expected source fingerprint and requires equality from co-work.ca, www.co-work.ca and preview.co-work.ca after a **real** deployment; summary explicitly identifies outdated/superseded workflow skips.

Added five required living documents, and modified `AGENTS.md` to require the handoff and avoid false production claims. Hardened `src/lib/features.ts` to gate Auth/lead/staff availability badges and descriptions behind real flags, changed booking mode to `demo` regardless of a bare API URL, and required approved inventory before `coworkTenantApiEnabled` can accept real public inquiries. Protected the integrations status board against generic/legacy API responses incorrectly reactivating disabled lead/Auth/booking cards. Cancel superseded CI runs so the latest source gets runner priority.

## Currently in progress
Read back the **exact latest** main CI (all three jobs) and inspect the newest deploy workflow step results. A newly pushed commit starts its own CI; earlier green jobs cannot replace the exact-HEAD result.

## Files changed in this session
- `AGENTS.md`, `WORKLOG.md` (work claim and required handoff process)
- `scripts/write-co-work-release-manifest.mjs` (new deterministic build digest)
- `package.json` (build + verify manifest)
- `deploy/coolify/nginx.conf` (explicit noncached manifest route)
- `.github/workflows/cowork-main-auto-deploy.yml` (exact source digest release gate)
- `.github/workflows/cowork-preview-verify.yml` (local deployed-container manifest test and superseded-run concurrency)
- `src/lib/features.ts`, `src/config/site.ts`, `src/components/site/ConnectedTools.tsx` (no deceptive active features, integration status overrides or unverified lead/booking capture)
- `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`.

## Last pushed commit reference
Last pushed completed work-log commit **immediately before this handoff update:** `9d3bca8a5fd67aa00f622fbddc562e413ceb4601`. **The commit containing this handoff is newer.** Read current `main` HEAD on resume; putting this file's own resulting SHA inside the file would be self-referential.

## Verification executed / proof boundaries
- Read-only GitHub inspection: no open PR, issues #3 (legacy backups/office inventory/DNS), #4 (legacy Auth migration), #5 (TAKATAK V1 tenant API); GitHub write authorization exists on `main`.
- Previous project HEAD `bca7352394fa96f9ef546d866d3ff9727640c749`: exact three-job CI succeeded, run `38609430488`. A later green `deploy` job `38610128296` **did not deploy**: `Keep existing Coolify source branch synchronized`, webhook, redeploy and live verification steps were all skipped.
- New changes launched GitHub Actions automatically. `11d2060272c17a5fd8b32b212bd7c80b61a270aa` had three CI jobs completed successfully (run `38613134210`); that is **not** latest HEAD. Later commits had CI queued, and obsolete runs may be canceled by the new concurrency policy. The exact final SHA still needs independent verification; do not claim it has passed. The most recent checked run for current changes was queued/pending while older CI runs were cancelled under the new concurrency group.
- No production DB or domain mutation was performed. Stage has isolated `cowork` tables, empty; V1 production lacked `cowork` schema on most recent read-only check.
- No independent actual old-site file/database restore, office inventory approval, production tenant/Auth mapping or real booking E2E has been established.

## Known errors and risks
- Multiple CI-triggered deploy workflows report `success` while release gates skip actions as main moves; do not count these as deployments. Updated workflow adds explicit summary and digest check on actual executions.
- The new release fingerprint job has not yet been confirmed green **for latest HEAD**. Investigate build/manifest/Docker-specific failures through GitHub Actions job logs and fix source, not by lowering security gates.
- Source fingerprint is independent of Git SHA and hashes only allowlisted source paths available inside Docker. A matching digest proves the static source snapshot, not a validated authorization, paid booking or live office.
- Real production schema, API endpoints, provider/Auth and business facts are blocked by evidenced external prerequisites. Do not force production data writes or DNS.
- Do not leak credentials, real customer records, backups or secret material into GitHub or this handoff.

## Deployment/access
Existing Coolify: `CO-WORK / production / co-work-web-production` behind `https://coolify.takatak.ca`; intended static Nginx :8080, API separate :8787. GitHub Action secrets `COWORK_COOLIFY_DEPLOY_WEBHOOK` / `COWORK_COOLIFY_DEPLOY_TOKEN`, var `COWORK_COOLIFY_RESOURCE_UUID`. Access is through owner-connected accounts, not source code; do not print secret values. Hosting screenshots and historical DNS/preview are not proof of this exact commit being live.

## Exact next action
1. Fetch `GET /repos/takatakca/co-work.ca-montreal-launch/commits/main` for actual latest SHA. Query GitHub Actions `actions/runs?per_page=30`; pick **exact-sha** `CO WORK static preview verification` run. Inspect all three jobs including `verify-static` Docker container manifest equality.
2. If failure, read failing step logs, repair code and push. Do not skip tests.
3. If all pass, inspect subsequent `CO-WORK automatic production deployment from main` **step conclusions**. Count as deployed only if webhook and exact-source verification steps both executed and passed.
4. Compare the noncached `https://co-work.ca/__release.json`, `https://www.co-work.ca/__release.json` and `https://preview.co-work.ca/__release.json` against `node scripts/write-co-work-release-manifest.mjs --digest` for checked-out current source.
5. Update this handoff with confirmed SHA/CI/deploy evidence and `WORKLOG.md` status. Continue independent work in `docs/TASK_QUEUE.md`. External owner/operator intervention only for original MochaHost recovery, verified business facts, tenant/Auth/prod changes and safe DNS cutover.

**Never claim CO-WORK.CA is 100% commercially live solely from static preview.**
