# CO-WORK.CA — Agent handoff

**Updated:** 2026-10-15 UTC. **Repository:** `takatakca/co-work.ca-montreal-launch`; **branch:** `main`.
**Mandatory on resume:** read `AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`. Query GitHub HEAD and CI again. No competing PR was open at start.

## Latest intervention — 2026-10-15, v2 preview public build attestation

**Last completed task:** replaced the insufficient source-only deployment proof with version-2 `/__release.json` containing `schema=2`, `product`, `sourceDigest`, `buildConfigDigest`, and `previewSafe`. Digest all frontend-public `VITE_*` inputs (including provider details only as a SHA-256, never raw), normalize unset vs literal `false` feature flags, reject unsafe preview builds (inventory, lead API, legacy leads, Auth, or API URL enabled). The release verifier checks both tested digests and explicit preview-safe flag. Production static Docker smoke and GitHub→Coolify preview workflow enforce the same; schema-1 images now fail close.

**Work claimed and closed:** `WORKLOG.md`, last committed `main` worklog before this handoff `905e7d16659cb1df9bbabb3995716a4a567e4fc5`. The handoff's own commit will be newer and must be read from `main` on restart, to avoid a self-referential SHA.

**Files changed:** `scripts/write-co-work-release-manifest.mjs`, `scripts/ops/verify-cowork-release.mjs`, `scripts/ops/verify-cowork-release.test.mjs`, `scripts/verify-release-digest-scope.test.mjs`, `.github/workflows/cowork-main-auto-deploy.yml`, `.github/workflows/cowork-preview-verify.yml`, `AGENTS.md`, `WORKLOG.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, and this handoff.

**Verification actually performed:** in a synthetic standalone Node.js 22 environment reproducing the checked-in Node source under test, `node --test scripts/ops/verify-cowork-release.test.mjs scripts/verify-release-digest-scope.test.mjs` returned **15/15 passing** (13 hostname/source/config/redirect/network cases; 2 digest scope/public build flag cases). This isolated copy was built from reviewed repo source; the full private repository checkout, `npm ci`, Vite/TypeScript build, Docker build, PostgreSQL RLS and HTTP API integration were **not** reexecuted. Never claim a green full CI on this basis.

**Latest repo state at start:** `main=b5a7e51f3020ed2098650a48bf2328a36bca613a` (prior session); no open PR or intervening source edits. Multiple authorized commits for v2 work were then pushed directly to main. CI for exact new HEAD is blocked until GitHub Actions runners on private repositories can start (issue #7). The last definitively green full three-job CI remains `1d545bffa19098ee291a451b3c34e327913890f8`, run `38614632415` from October 14.

**Live deployment truth:** current Coolify tracking branch `ops/coolify-co-work-pilot-20261011` was at old `1d545bf` on last GitHub ref inspection; the webhook had earlier accepted a deploy but exact hosted source was never attested. Independent HTTPS attempts to read `preview.co-work.ca/__release.json`, `co-work.ca/__release.json`, `www.co-work.ca/__release.json` were inaccessible through the web retrieval tool: **not proof of a network outage or a successful deployment**. No production DNS, MX, customer data, restricted tenant schema, credentials, Auth or billing changes were executed.

**Current task/blocker:** resolve privately hosted GitHub Actions runners (issue #7). CO-WORK and other private repos had multiple workflows with `steps: []` and no downloadable log; public repos' runners executed normally. Account-level private Actions billing/limits/permissions are a plausible, unverified cause, not yet proven. Do not run endless retries or weaken gates. Physical workspace facts/original-site restore/mail/DNS (issue #3), old customer identities (issue #4), approved TAKATAK V1 tenant RLS credentials (issue #5) remain external release blockers.

**Exact next action:**
1. Read current `main` SHA, issue #7 and newest three-job `CO WORK static preview verification`. If all three jobs again show zero steps, request that the authorized account operator checks GitHub billing/usage/Actions policy or GitHub Support before any retry.
2. After runners are restored, run exact-SHA CI. Investigate real failed build/test logs if present and repair code. Require static Docker smoke to confirm schema 2 + source/config digests + `previewSafe=true`, along with API and Postgres isolation success.
3. Then check full Coolify workflow *individual steps*: sync approved commit, accepted webhook (unless already live), and **confirmed** preview HTTPS source/config hashes. Root and www remain read-only until issue #3 release approval. Keep API/Auth/business verification independent.
4. Update `WORKLOG.md` and this handoff with exact SHA, actual CI and external release evidence. Preserve prior work and never introduce fake production inventory/permissions.

---

## Latest intervention — 2026-10-15, private-repository CI and static release hardening

**Last completed task:** harden release verification against HTTP redirects, stale CDN caches and unexpectedly large responses; restrict reproducible static SHA-256 to deployable web/Nginx inputs. All code/docs changes pushed to `main`. This session's last worklog commit before handoff: `be73894cfae301c0f2de89ed743ebc0b480c8c5e`. This handoff file's own commit will be newer; re-fetch GitHub `main` HEAD rather than inventing a self-referential SHA.

**Currently in progress:** recovery of GitHub-hosted Actions execution on private repositories, tracked in [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7). Latest source still needs exact-HEAD `verify-static`, `verify-api`, `verify-db-isolation` and a real Coolify preview release proof. Do not bypass the missing CI.

**Files changed in this intervention:**
- `scripts/ops/verify-cowork-release.mjs` — `redirect: manual`; no cross-host false proof; unique cache-busting nonce per poll; rejects oversized HTML/manifest values.
- `scripts/ops/verify-cowork-release.test.mjs` — three additional regressions (redirection, cached requests, malformed/oversized payload); ten checks total.
- `scripts/write-co-work-release-manifest.mjs` — fingerprint only static build inputs and Nginx runtime, no docs/WORKLOG or independent Fastify API.
- `scripts/verify-release-digest-scope.test.mjs` — new deterministic fixture verifies docs/API do not change static digest but frontend/Nginx edits do.
- `.github/workflows/cowork-preview-verify.yml` — added static digest-scope test.
- `AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DECISIONS.md`, `docs/DEPLOYMENT.md` and this file — release gates, diagnostics, and handoff.
- Issue #7 updated with cross-repository diagnostics; issue #3 updated with historical public-site content parity warning.

**Checks actually executed:** using Node.js 22.16.0 on a separate local fixture/harness that reproduces the updated probe logic: **10/10** network/redirect/HTML/source checks passed; scoped fingerprint fixture: **1/1** passed. The full repository `npm ci`, TypeScript build, RLS HTTP tests and Docker builds **could not be rerun locally from the private GitHub checkout**. Do not relabel these focused harness checks as full CI. Previously validated commit `1d545bffa19098ee291a451b3c34e327913890f8` had all three actual GitHub jobs pass (run `38614632415`); later source changes have no proven green CI.

**Precise CI failure and scope:** CO-WORK's CI jobs fail with zero recorded steps and missing job log blobs, even after the previously documented single controlled retry. Public `takatak-v1` (run `38792338349`) executes dozens of normal steps; public `Alkao.ca` (run `38775093020`) passed, while **private** `pppmtl` (run `38792640131`), `on2goca` (run `38792627967`), `promohavanaca` (run `38792591689`) and CO-WORK (run `38792688837`) all fail before a job step. Strong evidence for private-repository runner entitlement, billing/usage or account policy issue, but exact cause remains **unverified**; no evidence of a global GitHub Actions outage. Evidence posted to issue #7. Do not repeatedly retry before checking account Settings → Billing & Licensing → Actions and repository Settings → Actions → General / GitHub Support.

**Real deployed status:** the Coolify tracking branch `ops/coolify-co-work-pilot-20261011` was confirmed at `1d545bf` following an earlier webhook acceptance; neither current preview origin nor public root/www have been independently proven to serve current `main` static digest. A historical web crawl of the apex (dated October 14) showed older unsupported tour/operator claims; this is not a live current-byte audit. DNS/MX unchanged; no production Supabase, Auth migration, backup, customer account or billing mutation.

**Required access / external evidence:** operator-controlled GitHub account private Actions billing/limits/policy or Support; original MochaHost archive and isolated restore; owner-approved office rights/offer/photo/pricing; owner-reviewed TAKATAK V1 tenant/Auth mapping and restricted DB login; dedicated Coolify API setup and safe MX/DNS cutover. **Never publish secrets in issues, docs, tests or terminal output.**

**Exact next action:** 1) user/admin verifies private Actions billing and runner permissions in issue #7; 2) re-fetch `main` SHA, run latest required three-job CI once the underlying issue is corrected and fix any real logged tests; 3) inspect dedicated Coolify preview deploy steps, noncached same-host `/__release.json` source hash, and truthful noindex HTML; 4) keep root/www separate until issue #3 recovery+mail+business approvals; 5) continue issue #4/#5 authorized tenant/Auth/API E2E. GitHub issue #7 and this handoff are authoritative.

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
Last pushed work-log commit before the most recent 2026-10-15 handoff: `be73894cfae301c0f2de89ed743ebc0b480c8c5e`. See latest intervention above; this document's own commit is newer. **The commit containing this handoff is newer.** Read current `main` HEAD on resume; putting this file's own resulting SHA inside the file would be self-referential.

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
