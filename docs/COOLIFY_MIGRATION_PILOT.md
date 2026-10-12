# CO WORK.CA — Coolify migration pilot (2026-10-11)

Status: **PREPARATION ONLY — no production deployment or DNS change verified**.

This is domain **01** of the GROUPE TAKATAK one-domain-at-a-time migration. Preserve the current working site and its data. Continue from the latest approved main branch; review AGENTS.md and WORKLOG.md first.

## October 11, 2026 — Operator verification request after SSH-key repair

GitHub source, static Vite build, route export verification and Docker build have passed on the migration branch. Additional automated **running-container smoke checks** are being added to CI. An operator has reported that Coolify is now running the CO-WORK deployment, but **container readiness and the preview's public response have not yet been independently confirmed**.

**Action required from authorized Coolify operator** (share nonsecret status only):

1. On `CO-WORK → production → co-work-web-production`, capture the final deployment status (`Running`, `Healthy` or failure), image/commit when visible, and the tail of **Deployment Logs** with credentials redacted.
2. Open the **temporary Coolify preview URL** before touching `co-work.ca`; validate homepage, a French route, direct navigation, assets, `/robots.txt`, `/sitemap.xml`, and `/healthz`. Record exact HTTP status codes and a screenshot for the review.
3. The original preview generated a plain HTTP address under `sslip.io`; do not enter passwords, real credentials, payment information or live sessions into a non-HTTPS preview. Configure TLS and optional access restriction in Coolify first. Proxy-level authentication can protect review routes while allowing internal container health checks.
4. Inspect Coolify **Environment Variables** without displaying values: frontend compile-time public variables are `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` and only if separately approved `VITE_API_BASE_URL`. Correcting build-time values requires a rebuild; do not copy Supabase service-role or other private keys into `VITE_*` variables.
5. Before switching the live hostname, obtain the **DNS zone, current A/AAAA/CNAME for root + www, MX/TXT/SPF/DKIM/DMARC records, provider name and TTL**; preserve mail and record rollback values.
6. Keep PR #1 unmerged and the public DNS unchanged until the final preview acceptance is signed off. The existing `main` branch is distinct from the migration branch.

**Owner's next checkpoint:** report Coolify application status and the exact working preview URL (or error log if it did not reach Running). Do not make a DNS change or delete another CO-WORK resource before that checkpoint.

## Observed code state (GitHub)

- Domain: `co-work.ca` (repository's canonical site URL).
- Repository: `takatakca/co-work.ca-montreal-launch` (private; default branch `main`).
- Public frontend: React/TanStack Start; prerendered static output under `dist/client` or `dist`. Root package scripts: `npm run build` then `npm run verify:static`. The existing verifier checks all required prerendered routes. Serve exactly the directory reported by the verifier.
- Backend: `server/` (Fastify/Prisma), independently deployable on port **8787** with `GET /api/health`. `server/README.md` explicitly says the API **is not deployed yet**; confirm live reality before enabling its build-time integration.
- Backend production commands (from the README): `npm ci`, `npm run prisma:generate`, `npm run build`, then `npm start` from `server/`. Database migration `npm run prisma:deploy` requires approved/verified `DATABASE_URL` and a backup.
- Public API URL candidate: `api.co-work.ca` (not proven to exist or to be assigned to this host).
- Frontend `VITE_API_BASE_URL` is baked into the static assets **at build time**. Leave unset while backend readiness is unverified; switch only after an API is healthy with real DB and integration tests.
- Frontend OTP/Google OAuth callback URLs include `/auth/callback` and `/fr/auth/callback`. Test direct navigation, redirects, sessions and admin authorization after hosting changes.
- Root of repository contains a committed `.env` file (contents **not inspected** in this audit). Treat as a potentially exposed configuration until safely audited. Adding ignore patterns does **not** untrack historic versions or rotate any credentials. Inspect privately and rotate any secrets if present, then remove from version control under separate, reviewed remediation (and history as appropriate). Keep `.env.example` for placeholders.

## Coolify v4 frontend resource settings (after private env audit)

The owner's 2026-10-11 Coolify screenshots show **six existing projects** (ALKAO, FOOD HUB, GROUPE TAKATAK, ISEXY, MIMT, takatak-server) and a single server named `localhost`, showing **Ready** with Ubuntu 24.04.5, six CPU cores, ~11.7 GB RAM, Docker 29.8.2. **CO-WORK was not in the visible project list**. These screenshots are not proof of current disk headroom, proxy health or backup readiness.

1. Create `CO-WORK` as a separate project if it remains absent. Prepare a `staging` environment.
2. Select `+ New` → **Private Repository (with GitHub App)** if an existing Coolify GitHub App has access to `takatakca/co-work.ca-montreal-launch`. Confirm access under **Sources** before adding a new GitHub App. Do not change credentials/access on unrelated projects.
3. Select server `localhost` only after confirming this is the validated Contabo deployment server, not a second host. Use repository `takatakca/co-work.ca-montreal-launch`, initial branch `ops/coolify-co-work-pilot-20261011` (preview only).
4. **Build pack: Dockerfile**. Base Directory `/`. Dockerfile Location: `Dockerfile.coolify`. Dockerfile uses a Node 22 builder, the repository's verified static checks, and an unprivileged Nginx runtime.
5. **Ports Exposes: `8080`**. Health path `/healthz` (200 `ok`). Do **not** expose host port 8080 directly to the Internet.
6. Use a non-production preview URL controlled by Coolify; restrict outside access. Do not set `co-work.ca` or `www.co-work.ca` on this resource yet.
7. Keep auto-production deployment disabled. Deploy only after the private security check of the currently tracked `.env` has finished. The workflow `.github/workflows/cowork-preview-verify.yml` **intentionally blocks verification** while a potentially sensitive tracked `.env` remains present, even though Docker's `.dockerignore` prevents it from entering image build context.
8. Check build and deployment logs, then `GET /healthz` and prerendered routes including `/fr/contact`. Treat a failed build as a code/build issue, never as permission to bypass CI.
9. Do not enable backend URL, Prisma migrations, live lead/booking processing, DNS switching or OAuth preview callbacks until separate approval and tests.

This configuration is a **candidate to test**, not a claim that the Dockerfile has already passed CI or has deployed successfully.

## 2026-10-11 — Coolify Git SSH authentication blocker (operator action)

Observed production-environment preview attempt at 07:48 UTC:

- `git ls-remote <private-SSH-remote> refs/heads/ops/coolify-co-work-pilot-20261011`
- `Permission denied (publickey)` / exit 128, before source checkout, build or container startup.
- This is a **Coolify Git authentication mismatch**, not an npm, Dockerfile or application-build failure. The source branch exists and its GitHub Actions CI passed install, production build, prerender verification and Docker-image build.
- The previously attached Coolify SSH key may be a GitHub App-generated/private key instead of a repository-authorized SSH deploy key. **Do not repurpose or replace the shared server SSH key**.

**Preferred operator resolution for the existing SSH-based Coolify resource:**

1. In Coolify **Keys & Tokens → Private Keys**, create a **dedicated** read-only repository deploy key such as `coolify-co-work-github-readonly` and copy only its **public** key.
2. In GitHub repo **Settings → Deploy keys → Add deploy key**, paste the matching public key; **Allow write access OFF**.
3. Select the corresponding dedicated Coolify private key on the **CO-WORK → co-work-web-production → Git Source** screen, then save.
4. Recheck the SSH repository location and branch and retry a protected preview deployment. Never expose a private key, Coolify token, or credentials in chat or logs.
5. If the existing resource was actually created through the GitHub App integration, first ensure it is installed for this repository via **Coolify → Sources → [GitHub App] → General → Repositories**, and recreate the resource using **Private Repository (with GitHub App)** only if the initial resource type cannot be corrected. Do not create a duplicate live hostname.

Keep production DNS and current MochaHost site unchanged until preview functions pass.

Official operator references:
- https://coolify.io/docs/applications/sources/github/deploy-key
- https://coolify.io/docs/applications/sources/github/app

## Mandatory access (share via authorized account invitations, not chat)

1. **Coolify**: designated infrastructure operator/team account with access to the existing Coolify server and project creation; provide resource inventory first. Do not create a second Coolify installation. A read-only tour is sufficient for initial verification; deployment permissions later.
2. **Contabo VPS**: named SSH account with existing public-key authentication and read-only diagnostic privileges first. Never paste SSH private keys, sudo passwords, or root access in PR/chat.
3. **Domain DNS registrar/provider** for `co-work.ca`: permission to read the current zone and TTLs, then separately authorize specific A/AAAA/CNAME updates for cutover. Preserve MX/SPF/DKIM/DMARC and all mail-related records.
4. **MochaHost cPanel**: access to inspect current document root, existing applications, rewrite rules, DNS and a recovery copy. Read-only is enough until cutover.
5. **Database/Auth**: Supabase project identification and read-only configuration review, plus approved operational access for staging. Never expose service-role or connection credentials in messages.
6. **GitHub**: existing repo permission is sufficient for code preparation. Keep protected production branch and reviewers.

### Preflight: do this before any write or domain switch

Record in a private operations ticket (without secret values):

- Coolify server identifier, version, proxy, CPU/RAM/disk headroom, running resource list, valid backups and recovery access.
- Live `co-work.ca` and `www.co-work.ca`: current DNS answer, HTTP response, SSL certificate, website screenshot, all redirects and auth routes.
- Current provider of DNS and email; any proxies or CDN.
- Whether `api.co-work.ca` already exists; if yes identify owner and release.
- Whether the frontend currently uses Supabase directly; which features depend on the API.
- A complete file/database/upload backup and tested rollback mechanism.
- Dependency/build lockfile, environment variable **names only**, secret exposure audit and action plan.

### Gate A — Prepare Coolify preview (no public cutover)

1. Reuse the existing Coolify server. Create **CO-WORK** project only if absent, environment `staging`.
2. First prepare a static frontend resource **without enabling the new API**. Build with the lockfile and verify output via `npm run verify:static`. Use a static-serving image/web server and correct SPA fallback for callback/private routes; do not run `vite dev` or `vite preview` as a production server.
3. Use a protected preview hostname; do not use the production domain yet. Apply HTTPS and restricted access.
4. Verify **every** prerendered route via the existing script plus direct HTTP tests. Verify languages, canonical tags, search/robots/sitemap, assets, forms, browser refresh on `/login` and callback routes, and mobile layout.
5. Run a dependency/security scan and secret audit prior to production image publication.
6. Keep an image/version identifier tied to the exact tested Git commit.

### Gate B — Optional backend preview (separate resource)

Only if the business needs backend capabilities and readiness has been approved:

1. Identify the correct Supabase/Prisma database **without creating a duplicate master customer database**.
2. Build a separate service from `server/` using its own `package-lock.json`; configure proper build context.
3. Deploy in `staging` with private credentials and port 8787; proxy HTTPS under an approved staging API hostname.
4. Validate `/api/health`; `database: unconfigured` is **not** acceptance for DB-backed features.
5. Back up and separately approve any production Prisma migration. Do not run it in an automatic Docker startup command.
6. Test lead capture, booking, protected admin routes, JWT verification, CORS, rate limiting and failure behavior.
7. Only when production-ready, set the correct production `VITE_API_BASE_URL` and rebuild the frontend. Changing a Coolify runtime environment variable without rebuilding does not alter a static JS bundle.

### Gate C — Production cutover, requiring owner approval

1. Capture final MochaHost state and a reliable rollback target.
2. Perform a version-pinned production deploy; test it using a safe preview/hostname route.
3. Change only the exact web DNS records required, leaving mail untouched.
4. Validate browser flows, all pages, TLS, forms, sign-in/OTP, OAuth callbacks, redirects, admin permissions, analytics and performance.
5. Monitor errors and 5xx, and verify automatic redeploy and rollback to a prior immutable version.
6. Disable obsolete **web** deployment workflows only after verification. Do not terminate cPanel/PHP/email services that serve other domains.

### Acceptance checklist

- [ ] Existing Contabo and Coolify state recorded
- [ ] Exact DNS/registrar/cPanel ownership verified
- [ ] Existing site and state-backed up
- [ ] Potential committed `.env` audited and remediated as necessary
- [ ] Preview deployment built and all static routes checked
- [ ] API necessity and canonical deployment status determined
- [ ] API tested with real dependencies if activated
- [ ] Approved production cutover and verified SSL
- [ ] Forms/auth/SEO/mobile fully tested in public production
- [ ] Rollback and monitoring verified
- [ ] MochaHost web processes retired *only if present*
- [ ] Release and DNS evidence recorded, then mark domain 01 VERIFIED

## After domain 01

Advance to `on2go.ca` as domain 02, reusing the validated static-deployment template. Do not proceed to live DNS changes before this pilot is verified. Never mark any domain migrated merely because documentation or a pull request exists.

## 2026-10-12 — Manually gated Coolify HTTPS preview deployment

The MAIN branch now holds a manual-only, single-application CO-WORK deployment workflow:
https://github.com/takatakca/co-work.ca-montreal-launch/actions/workflows/cowork-coolify-preview-deploy.yml

This workflow deploys the already configured CO-WORK **preview resource** only. It never merges PR #1, changes DNS, creates tenants, or applies database migrations.

One-time owner/infrastructure operator setup:

1. Coolify at https://coolify.takatak.ca → CO-WORK → production → co-work-web-production. Verify the resource points to the exact release branch ops/coolify-co-work-pilot-20261011, Dockerfile.coolify, internal port 8080, and a dedicated HTTPS preview hostname (not co-work.ca or www.co-work.ca).
2. Keep frontend build flags VITE_COWORK_INVENTORY_VERIFIED=false, VITE_COWORK_LEADS_API_ENABLED=false and VITE_COWORK_LEGACY_LEADS_ENABLED=false.
3. In the CO-WORK resource Webhooks, copy its single-resource Deploy Webhook (with UUID). In Coolify Keys & Tokens → API Tokens, create a short-lived, deploy-only token. Do not use a tag webhook, a full admin token, or another project's resource.
4. Under the private GitHub repo Settings → Secrets and variables → Actions, create SECRETS: COWORK_COOLIFY_DEPLOY_WEBHOOK, COWORK_COOLIFY_DEPLOY_TOKEN. Create VARIABLES: COWORK_COOLIFY_RESOURCE_UUID (exact URL uuid) and COWORK_HTTPS_PREVIEW_URL (dedicated secure preview URL origin).
5. Open the workflow link above, choose Run workflow from MAIN, supply the exact FULL pilot branch HEAD SHA that has passed the full three-job GitHub PR CI. The workflow validates SHA and target UUID before sending any deployment request. It then tests HTTPS, EN/FR routes, noindex and that unverified inventory remains concealed.

Do not paste secret values into chat, logs, issue comments, or the repository. A successful preview smoke test is NOT public go-live authorization. Still required: isolated old-MochaHost website/SQL restore proof; recoverable master DB snapshot; actual approved TAKATAK V1 client/staff mapping and Auth tests; real office inventory/price/photo proofs; independent DNS/email rollback plan. Do not attach co-work.ca public DNS until all are passed.

Official Coolify reference: https://coolify.io/docs/core/automation/deploy-webhooks
