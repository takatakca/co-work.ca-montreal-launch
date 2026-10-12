# CO-WORK.CA — Office coworking production cutover runbook

**Status:** Planning/preparation only. Owner confirmed business **Decision B on 2026-10-11**: repurpose `co-work.ca` from the prior kitchen/restaurant website to the office coworking platform.

**Do NOT assume technical go-live approval.** Do not modify DNS, delete the current MochaHost installation, publish unverified office locations/prices/reviews, or run production database migrations until all gates below are signed off. Keep PR #1 in review, and track release in issue #3.

## Assets and release boundaries

| Asset | Current known state | Action |
|---|---|---|
| Existing `co-work.ca` public site | Indexes commercial kitchens, restaurant-brand links, order buttons and old About/Contact/FAQ | Archive before cutover; preserve commitments and third-party order links |
| Coolify resource | `CO-WORK / production / co-work-web-production` shown Running in 2026-10-11 screenshot | Preview validation needed; Running alone is not health/functionality |
| New static site | React/TanStack prerender, Dockerfile.coolify + Nginx on internal 8080 | CI passed Docker build and in-container smoke tests |
| Optional Node API | `server/` Fastify/Prisma, port 8787, documented undeployed | **Exclude** from static frontend cutover until separately verified |
| Identity/data | Supabase OTP/Google, admin/lead features | Test test-user login, RLS, submission and callbacks without production secrets |
| Email | `hello@co-work.ca` referenced in new repo | Preserve MX/SPF/DKIM/DMARC; verify recipient mailbox ownership |

## Gate A — Save the ORIGINAL WEBSITE (MochaHost operator)

### A1. Identify the source and external dependencies

Record (privately) the cPanel account, the correct document root of `co-work.ca`, active CMS or framework, database association, current web hosting IP and PHP/application runtime. Confirm if old kitchen content is hosted in WordPress or a separate builder; do not assume WordPress until verified. Identify the specific order service and restaurant brands in the current page. Inventory old URL routes and sitemaps.

### A2. Make two independent recovery copies

**Full cPanel account backup** where available:
- cPanel → Files → Backup / Backup Wizard → Full Backup.
- Select secure off-server delivery (or download once generated). Export may include *all* sites and mail within the account; treat it as highly confidential.
- Check completion and archive off-server with encryption. A full backup is **not** a replacement for direct SQL and webroot recovery exports.

**Website-specific files and databases:**
- cPanel → File Manager → correct domain document root → compress/download files including hidden `.htaccess` and media/uploads. Verify archive can be extracted.
- cPanel → phpMyAdmin or approved backup tool → export *the database(s) actually used by this domain* in SQL form, including tables, structure and data. Include any independent application/lead/order data stores.
- Export plugin/theme configurations, redirects, cron jobs and integrations. Do not expose database credentials, customer data or backups to GitHub.
- Note hosting/systems where orders, leads and payments are actually stored; preserve contracts, restaurant brand order links and customer records **regardless** of site retirement.

### A3. Prove recovery works

For each archive record private asset name, timestamp, byte size, SHA-256, encrypted storage location and restore procedure. **Test a restore** in isolated non-public hosting to verify media, database and customer data. Never claim backup complete from a progress indicator alone. Retain the original live site until release sign-off.

## Gate B — Prove NEW WEBSITE works (Coolify operator)

1. Check `co-work-web-production` is Running with the intended commit; record screenshot of resource and last successful deployment logs.
2. Record exact temporary preview URL. Require **HTTPS** for authentication; if the preview is HTTP-only, view only non-sensitive public pages and no real user sessions.
3. Validate via HTTPS preview: `/healthz`, `/`, `/fr/contact/`, `/coworking-space/montreal-qc/`, `/login/`, `/signup/`, `/robots.txt`, `/sitemap.xml` and direct route refresh. Capture HTTP codes, assets, language correctness and mobile screenshots.
4. Verify all `VITE_*` runtime **build-time** public URL/anon variables with authorized developer only; rebuild after changes. Do not copy server private keys into public build environment.
5. Test form submission, inquiries, booking, OTP, Google callback and admin RLS with approved test accounts (when using a secure origin). Deactivate or label incomplete features before live use.
6. Confirm no unrelated project resource, shared Docker proxy or existing customer data is changed.

## Gate C — Verify NEW BUSINESS CLAIMS (owner)

**CRITICAL:** new office site currently hardcodes specific locations, office pricing and review numbers, which have not been independently validated. Owner/development team must approve each data item or remove/hide it before publishing as fact.

- `src/data/locations.ts`: Downtown Sainte-Catherine, Old Montréal Saint-Antoine, Place Ville Marie (actual operator, address and business rights not yet verified).
- `src/data/products.ts`: prices and availability (including day passes, memberships, meeting rooms, dedicated desks).
- Ratings/review counts, photography/attribution, business hours, contact email, company and legal pages.
- New business type in SEO / canonical tags and sitemap; avoid pretense that old restaurant amenities/offers remain active.
- Do not take real money or accept bookings for unsupported physical inventory.

## Owner no-email decision (2026-10-11)

**There is no requirement to activate an email mailbox, forwarder, or catch-all for CO-WORK.** Owner explicitly declined email contact. An earlier recommendation to provision `hello@co-work.ca` has been superseded and must not be executed.

- Public web pages (Contact, Privacy, Accessibility) should route inquiries to the website form without claiming a working mailbox. Online forms, including privacy-rights requests and accessibility reports, are **NOT YET VERIFIED** and remain mandatory go-live checks.
- The API notification fallback previously pointed to nonexistent `hello@co-work.ca`; this was removed in the migration branch. A separate server feature may support optional notifications later; it is not a dependency for the static website.
- If the domain will accept **no inbound email**, approve a no-mail MX strategy: RFC 7505 null MX (`MX 0 .`) is a conventional way to say mail should not be delivered. Confirm no legitimate inboxes, forwarders, Supabase/auth or outbound email use the domain, and confirm the authoritative DNS provider supports a null MX. Do **not** make this DNS change until the mail inventory and release authorization are complete.
- A regular MX pointed to the old apex A must **not** be left to follow the new web-server A address. Existing `mail.co-work.ca CNAME co-work.ca` must also be reviewed to avoid accidental mail client connections to the new webserver. Preserve FTP/cPanel/calendar/other domains.
- Validate legal and privacy contacts accessible through the online system; do not declare forms functional based solely on a successful build.

## Gate D — DNS and mail inventory, rollback

### CPanel Default Address verified (2026-10-11)

cPanel screenshot for `co-work.ca` shows **`:fail: No Such User Here`** and the reject-at-SMTP-time option. There is no catch-all forwarding. Prior owner screenshots showed no mailboxes or forwarders for `@co-work.ca`. **Preserve this reject policy.** New public `hello@co-work.ca` cannot be relied upon until an explicitly selected single-address forwarder or mailbox has been provisioned and externally tested. Obtain the destination inbox approval; never assume it can go to an existing TAKATAK mailbox without authorization. Mail and DNS independence is still a hard stop before changing apex A.

### Email Accounts evidence and application recipient check (2026-10-11)

- Owner cPanel screenshot shows **10 ordinary mailboxes plus one system account**, with **no address at `@co-work.ca`**. This is *not* proof that no incoming email is being forwarded or caught by cPanel's default address, nor that an external provider has no mailboxes.
- cPanel Email Routing screenshot previously showed **Automatically Detect Configuration: Local**. Leave it unchanged until the authoritative mail route is decided.
- **Next read-only checks:** cPanel → **Forwarders** (address and domain forwarders for `co-work.ca`) and cPanel → **Default Address** (select `co-work.ca`, identify catch-all policy). Do not change these settings while investigating.
- `src/config/site.ts` sets public `notificationEmail: "hello@co-work.ca"`. `server/src/lib/notify.ts` also falls back to `hello@co-work.ca` as an admin recipient, and may record `setup_required` without sending if Resend is unconfigured. Its API is separately undeployed; do **not** assume front-end contact or booking notifications are functional.
- Before launch, owner must confirm an actual tested contact inbox or forwarder and the authorized receiving user, or choose a verified alternate address; test inquiries end to end and do not advertise an unreachable inbox.
- If no `@co-work.ca` mail service or aliases are needed, **do not create a new MX target automatically**. Instead first confirm the absence of external recipients/forwarders/catch-all and agree on the explicit mail policy. If mail is required, set up provider, independent MX routing, SPF/DKIM/DMARC and send/receive tests *before* web cutover.

### D1. **CRITICAL LIVE DNS FINDING — email depends on the apex**

A read-only GitHub Actions audit on **2026-10-11 12:40 UTC** confirmed:
- Apex `co-work.ca` A: `209.42.24.127` (current observed web/mail destination; may change).
- `www.co-work.ca` CNAME: `co-work.ca`, resolving to the same IP.
- Authoritative NS: `ns1` through `ns4.mysecurecloudhost.com`.
- Apex MX: **priority 0, `co-work.ca` itself**. Thus MX delivery depends on the apex A/AAAA target.
- TLS certificate verified for the observed public hostnames at audit time; observed homepage `403` and historical paths `404` from the GitHub runner. Do not rely on the old site being accessible from automated requests.
- Evidence: https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/38140123487 (download public-only baseline JSON artifact).

**DO NOT just leave MX unchanged while changing the apex A record.** This could silently route incoming mail to the wrong server and cause lost delivery. Before changing website DNS:
1. Identify real current mailbox provider, mail transport host/IP, active mailboxes, and whether cPanel currently handles `hello@co-work.ca` or other addresses.
2. Check `mail.co-work.ca` DNS (separately captured in updated baseline tool). Do not assume the old webserver IP is necessarily the correct mail target until the provider confirms.
3. Arrange with the mail administrator to move MX **to a stable mail-specific hostname** (for example `mail.co-work.ca` **only if** it resolves to the verified mail server), with required A/AAAA, TLS/SMTP, SPF/DKIM/DMARC, DNSSEC/MTA-STS considerations. Make and verify that mail change **in advance** of moving apex/web A, allowing TTL propagation.
4. Send/receive real external test emails and confirm webmail/IMAP/SMTP authentication work before and after cutover. Protect mail service during rollback.
5. Copy existing full DNS zone/export privately and preserve email aliases and credentials in the mail provider, not in the web repo.
6. Record exactly which record changed, who approved it, TTL and the verified rollback record. If mail continuity cannot be established, **block web DNS cutover**.

Before any DNS edit, operator records in a private ticket:

- DNS registrar/authoritative NS and existing web `@` and `www` A/AAAA/CNAME values, proxy/CDN and TTL.
- All mail MX/TXT/SPF/DKIM/DMARC, CAA, SRV and domain validation records; preserve them exactly.
- Existing origin/hosting and rollback via old DNS, previous Coolify image and restored backup.
- Current mail and brand domains independent from `co-work.ca` web service.
- A low TTL may be prepared ahead of time **only with owner permission** and understanding that existing TTL caches must expire.

**Release procedure after Gates A–C and explicit owner go-live sign-off:**
1. Confirm recovery assets and old DNS snapshots. Check new Coolify resource uses validated production code and approved public build variables.
2. In Coolify, add `co-work.ca` and `www.co-work.ca` to the approved application; verify reverse-proxy routes and HTTPS issuance sequence.
3. Change *only* the exact required A/AAAA/CNAME at the current DNS provider. Do not change NS, DKIM, SPF or unrelated mail records as part of the web cutover. The MX **must already be safely decoupled from the apex A/AAAA** and verified by the mail administrator before web DNS changes.
4. Validate both hostnames, HTTPS renewal, intended canonical host, 200/redirect routes and forms on multiple networks.
5. Migrate legacy URLs **case by case**: use 301 only for true equivalents. Old kitchen/order pages that have no appropriate replacement may intentionally return 410 or 404, or link to an approved retained brand site. Do not redirect every old restaurant page to office membership.
6. Monitor error rate, login, mail, site availability and search console during stabilization period. Revert DNS and/or image if business-critical failures occur.
7. Archive/retire original MochaHost web files only after release completion; leave other hosted sites and email untouched.

## Current release gate

- [x] Business identity decision B approved by owner
- [x] Code and GitHub Docker/container-smoke CI passed
- [x] Coolify screenshot showed resource Running
- [ ] Website and database/files recovery copies created and **restore tested**
- [ ] Old DNS/web/email zone captured
- [ ] New HTTPS preview + actual auth/forms and redirects verified
- [ ] Office locations, pricing, ratings, legal/contact claims verified by owner
- [ ] Explicit technical release approval and cutover window
- [ ] New public host and SSL tested
- [ ] Post-cutover production acceptance signed off

Release issue: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3

## Optional read-only DNS evidence

`node scripts/ops/co-work-public-baseline.mjs` collects public DNS answers and public HTTP response codes **without modifying** any network resource. CI has a separate workflow running this and attaching sanitized JSON evidence. It does **not** replace a provider zone export or certified full-site backup.
