# CO-WORK.CA — Agent handoff

**Updated:** 2026-10-15 UTC. **Repository:** `takatakca/co-work.ca-montreal-launch`; **branch:** `main`.
**Mandatory on resume:** read `AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`. Query GitHub HEAD and CI again. No competing PR was open at start.

## Last completed deliverable
Implemented source-aware deployment attestation to prevent a generic HTTPS 200 or a `success` job with skipped actions from being mislabeled as a verified production release. Built `dist/client/__release.json` containing SHA-256 allowlisted source digest. Nginx serves it without cache. Static CI checks the in-container fingerprint. Main Coolify deploy workflow now computes expected source fingerprint and requires equality from co-work.ca, www.co-work.ca and preview.co-work.ca after a **real** deployment; summary explicitly identifies outdated/superseded workflow skips.

Added five required living documents, and modified `AGENTS.md` to require the handoff and avoid false production claims. Hardened `src/lib/features.ts` to gate Auth/lead/staff availability badges and descriptions behind real flags, changed booking mode to `demo` regardless of a bare API URL, and required approved inventory before `coworkTenantApiEnabled` can accept real public inquiries. Protected the integrations status board against generic/legacy API responses incorrectly reactivating disabled lead/Auth/booking cards. Cancel superseded CI runs so the latest source gets runner priority.

## Currently in progress
**Unblock GitHub Actions runner execution** via [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7), then verify the **exact latest** main CI (all three jobs) and the newly separated preview-domain release attestation. On 2026-10-15 multiple runs failed all jobs without a single step or downloadable log (GitHub 404 BlobNotFound). One controlled retry of 38775608128 attempt 2 failed identically. Do **not** rerun repeatedly without a new diagnosis/correction or downgrade the gates.

## Files changed in this session

2026-10-15 continuation:
- `scripts/ops/verify-cowork-release.mjs` (new fail-closed read-only source fingerprint + safe-preview HTML verifier, approved hostnames only)
- `scripts/ops/verify-cowork-release.test.mjs` (7 mocked network/HTML/fingerprint regressions)
- `.github/workflows/cowork-main-auto-deploy.yml` (preview release attestation, skip duplicate webhook, separate owner-gated root/www audit and detailed failure causes)
- `.github/workflows/cowork-preview-verify.yml` (regression unit test job step)
- `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md` and this handoff (truthful status and release gate)
- `AGENTS.md`, `WORKLOG.md` (work claim and required handoff process)
- `scripts/write-co-work-release-manifest.mjs` (new deterministic build digest)
- `package.json` (build + verify manifest)
- `deploy/coolify/nginx.conf` (explicit noncached manifest route)
- `.github/workflows/cowork-main-auto-deploy.yml` (exact source digest release gate)
- `.github/workflows/cowork-preview-verify.yml` (local deployed-container manifest test and superseded-run concurrency)
- `src/lib/features.ts`, `src/config/site.ts`, `src/components/site/ConnectedTools.tsx` (no deceptive active features, integration status overrides or unverified lead/booking capture)
- `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/AGENT_HANDOFF.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`.

## Last pushed commit reference
Last pushed completed work-log commit **immediately before this handoff update:** `7fc1327dc1fda9217a494101911a829071eb3ad6`. **The commit containing this handoff is newer.** Read current `main` HEAD on resume; putting this file's own resulting SHA inside the file would be self-referential.

## Verification executed / proof boundaries

- **Verified previous final SHA:** `1d545bffa19098ee291a451b3c34e327913890f8`; exact `verify-static`, `verify-api`, `verify-db-isolation` jobs **all passed** in Actions run `38614632415`.
- **Actual deployment attempt** `38616319461` for that SHA: source branch `ops/coolify-co-work-pilot-20261011` updated to `1d545bf` (GitHub ref verified); specific Coolify webhook configuration and HTTP POST succeeded. **Live attestation FAILED** after 60 polling attempts because all root/www/preview domains were required to match simultaneously. No evidence that even the preview currently serves that digest.
- **Repair pushed on 2026-10-15:** source `scripts/ops/verify-cowork-release.mjs` prints per-host safe-preview and digest diagnostics; release workflow now requires only approved `preview.co-work.ca` source identity. `co-work.ca` and `www` remain a separate best-effort read-only audit until GitHub variable `COWORK_PUBLIC_CUTOVER_APPROVED=true` is explicitly set after old-site recovery and MX/owner approval; even this variable does not itself alter DNS.
- **New CI BLOCKED before testing:** Runs `38774672513`, `38774805014`, `38775129336`, `38775608128` returned failure across all three jobs with `steps: []`; GitHub job log fetch returned 404 BlobNotFound. **Attempt 2 retry** of exact-sha `38775608128` also returned three failed jobs with no steps. Owner-visible escalation is [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7). Cannot label these results a source-test failure OR a CI pass. At check time GitHub Status did not report a broad October 15 Actions outage.
- Read-only GitHub inspection: no open PR, issues #3 (legacy backups/office inventory/DNS), #4 (legacy Auth migration), #5 (TAKATAK V1 tenant API); GitHub write authorization exists on `main`.
- Previous project HEAD `bca7352394fa96f9ef546d866d3ff9727640c749`: exact three-job CI succeeded, run `38609430488`. A later green `deploy` job `38610128296` **did not deploy**: `Keep existing Coolify source branch synchronized`, webhook, redeploy and live verification steps were all skipped.
- New changes launched GitHub Actions automatically. `11d2060272c17a5fd8b32b212bd7c80b61a270aa` had three CI jobs completed successfully (run `38613134210`); that is **not** latest HEAD. Later commits had CI queued, and obsolete runs may be canceled by the new concurrency policy. The exact final SHA still needs independent verification; do not claim it has passed. The most recent checked run for current changes was queued/pending while older CI runs were cancelled under the new concurrency group.
- No production DB or domain mutation was performed. Stage has isolated `cowork` tables, empty; V1 production lacked `cowork` schema on most recent read-only check.
- No independent actual old-site file/database restore, office inventory approval, production tenant/Auth mapping or real booking E2E has been established.

## Known errors and risks
- Multiple CI-triggered deploy workflows report `success` while release gates skip actions as main moves; do not count these as deployments. Updated workflow adds explicit summary and digest check on actual executions.
- The new release probe code + regression tests are not yet validated by live CI because jobs currently fail before their first step. Once GitHub provides job steps, fix any genuine test/build failures without lowering security gates.
- Source fingerprint is independent of Git SHA and hashes only allowlisted source paths available inside Docker. A matching digest proves the static source snapshot, not a validated authorization, paid booking or live office.
- Real production schema, API endpoints, provider/Auth and business facts are blocked by evidenced external prerequisites. Do not force production data writes or DNS.
- Do not leak credentials, real customer records, backups or secret material into GitHub or this handoff.

## Deployment/access
Existing Coolify: `CO-WORK / production / co-work-web-production` behind `https://coolify.takatak.ca`; intended static Nginx :8080, API separate :8787. GitHub Action secrets `COWORK_COOLIFY_DEPLOY_WEBHOOK` / `COWORK_COOLIFY_DEPLOY_TOKEN`, var `COWORK_COOLIFY_RESOURCE_UUID`. Access is through owner-connected accounts, not source code; do not print secret values. Hosting screenshots and historical DNS/preview are not proof of this exact commit being live.

## Exact next action
1. Fetch latest `GET /repos/takatakca/co-work.ca-montreal-launch/commits/main` and run list; match exact-HEAD `CO WORK static preview verification`. Inspect job `steps` for `verify-static`, `verify-api`, `verify-db-isolation` before declaring green.
2. If the latest run still has `steps: []` for all jobs, **do not keep re-running it**: this failure has already reproduced on one controlled retry of `38775608128`. Examine issue #7, repo/account Settings → Actions permissions, billing/usage and GitHub Support (with run IDs). Only attempt a new verification after a reasoned corrective change to runner/account access or demonstrated service recovery.
3. Once all three CI jobs succeed, inspect `CO-WORK gated Coolify preview deployment from main`: branch synchronization, webhook (or already-live suppression) and `Verify Coolify preview serves exact approved source` must execute and pass. Per-host diagnostics come from `node scripts/ops/verify-cowork-release.mjs --expected <digest> --hosts preview.co-work.ca`.
4. Separately read-only audit `co-work.ca` and `www.co-work.ca`; public DNS cutover remains gated on original-site independent restore and mail safety. Never mark apex live because preview is healthy.
5. Preserve this handoff and `WORKLOG.md` after new evidence, then continue independent `docs/TASK_QUEUE.md` work on legitimate inventory/tenant/Auth and API endpoints after approved prerequisites.

**Never claim CO-WORK.CA is 100% commercially live solely from static preview.**
