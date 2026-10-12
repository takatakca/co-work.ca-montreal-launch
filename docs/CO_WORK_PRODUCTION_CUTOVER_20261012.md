# CO-WORK production hostname cutover — verified packet (2026-10-12)

## Actual verified state

- GitHub preview deployment 38229346559 passed all smoke checks. Preview URL: https://preview.co-work.ca; container GET / and /healthz HTTP 200 with valid TLS certificate.
- The release branch passed its static/API/RLS checks, and PR #1 was merged to main at commit 22958a9222b73294ee8660bc07e75b2f7d73f818.
- GitHub-hosted fresh DNS/TLS audit: https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/38230694496
- Preview IPv4: **31.220.96.134**; existing apex/www IPv4: **209.42.24.127**. A and AAAA must be rechecked just before editing DNS.
- Current authoritative nameservers: ns1-4.mysecurecloudhost.com. www CNAME -> co-work.ca. Apex MX priority 0 -> co-work.ca. mail CNAME -> co-work.ca. Do not change NS to switch only this app.
- Production site still serves old MochaHost until web DNS changes and Coolify recognizes the live hostnames.

## Critical release status

This release intentionally displays a bilingual **non-indexable PRELAUNCH view** with no sign-in or lead-taking when VITE_COWORK_INVENTORY_VERIFIED=false. It is **not** a commercially complete, operating coworking booking platform. Do not set the flag true until real locations, prices, photos and availability are independently confirmed. Separate API and Auth/lead production setup is not completed by the static deployment.

Old MochaHost site/customer order media and SQL independent offsite archive with test restoration is STILL NOT VERIFIED. Preserve the old server, media and databases; do not delete, cancel, or repurpose the original cPanel install.

## Exact browser/operator cutover procedure — only after verified offsite archive/restore

1. In existing Coolify at https://coolify.takatak.ca open CO-WORK / production / co-work-web-production, confirm its **preview** deployment is healthy and that the resource actually runs on IPv4 31.220.96.134 (not merely the dashboard server). Verify Dockerfile.coolify, container port 8080, existing preview hostname. Copy deployment ID and record rollback target.
2. In that same application's **Domains** sidebar choose Add domain with Protocol HTTPS, Domain co-work.ca and Port 8080 if Coolify does not infer it; Add domain a second time for www.co-work.ca. Keep preview.co-work.ca. Confirm there are no collisions on another resource. Enable redirect www -> non-www, if desired, only after testing both hostnames. See https://coolify.io/docs/core/networking/domains.
3. BEFORE moving the apex web A record, resolve the existing apex MX that targets co-work.ca; moving A alone misroutes mail. Owner's declared policy: no @co-work.ca mailbox, forwards or catchall desired. Confirm external services do not send or receive as @co-work.ca. If no-mail policy remains approved, use RFC 7505 null MX (priority 0, target '.'), only if authoritative DNS accepts it. Otherwise preserve an actual verified mail service via an **independent non-CNAME mail target** before switching A. In particular, mail.co-work.ca CNAME to the apex should be removed or moved to a separately verified old-service address, rather than following the new website server. Do not change SPF, DKIM, DMARC, SRV, NS or unrelated business domains. Decouple ftp.co-work.ca or any calendaring SRV that depends on apex if in use.
4. In the **authoritative** cPanel Zone Editor (ns1-4.mysecurecloudhost.com), use Domains → Zone Editor → Manage next to co-work.ca. Copy/export all existing records privately before editing. Set existing co-work.ca A record from 209.42.24.127 to **31.220.96.134**. Keep www CNAME -> co-work.ca. Do not create IPv6 AAAA until IPv6 end-to-end is verified. Existing TTL shown on owner screenshots: 7200 seconds.
5. Redeploy the CO-WORK Coolify resource if necessary for new domain/proxy settings. Wait until A resolves to 31.220.96.134 and each new HTTPS certificate is valid on both root and www. Coolify must be allowed incoming 80/443. If issued certificate is invalid, stop and correct DNS/proxy before accepting customer sessions.
6. Run GitHub Actions manual-only **CO-WORK public domain post-cutover verification** at https://github.com/takatakca/co-work.ca-montreal-launch/actions/workflows/cowork-live-domain-verify.yml. It checks A, preview A, www CNAME, apex-dependent MX rejection, HTTPS, FR/EN/noindex and release safe-landing content. It never edits DNS. A passing result is holding-page-only verification, NOT proof of working Auth, database, lead capture or real offices.
7. Monitor errors/availability and preserve rollback. If broken, revert co-work.ca A to **209.42.24.127**, preserve/reconcile the intentional mail configuration separately, and redeploy/recheck old site; do not cancel MochaHost.

## To graduate the holding page to the real office platform

- Approve exact location rights, addresses, services, price schedule, independent customer reviews and photos.
- Validate old app identities and master CO-WORK client/tenant under TAKATAK V1; retain per-tenant staff access and independently recoverable database backup.
- Deploy isolated Fastify API to an HTTPS origin, confirm `/readyz` DB/RLS mapping and real provider test-user auth; synthetic lead ingress and staff admin status updates must pass.
- Only then rebuild with explicitly approved VITE_COWORK_INVENTORY_VERIFIED=true and VITE_COWORK_LEADS_API_ENABLED=true, correct public API URL, and tested privacy/accessibility request routing.
- Switch SEO noindex off only with genuine offerings and a functional commercial site.

**Do not interpret successful static preview, merged GitHub source, or a holding-page DNS switch as this final graduation.**
