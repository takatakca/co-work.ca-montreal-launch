# CO-WORK — LIVE release verification, 2026-12-06

**Tested code:** `87ad11eac3d372f16793f6e01a0e4e6f140ea15f`. [GitHub CI 47661815555](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815555) **3/3 passed** (static/Nginx, independent Fastify, isolated PostgreSQL/RLS and read-only origin diagnostics regression).

**Deployment:** [GitHub deploy 47661992986](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661992986) **FAIL-CLOSED** at `preview.co-work.ca ENOTFOUND` before source-branch synchronization, Coolify webhook, or any release proof. No new version published/attested. Public launch remains unapproved.

**LIVE origin evidence:** [Read-only audit 47661815637](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815637) found 7/7 agreeing on current apex origin `31.220.96.134`, but `preview` public DNS unresolved. Direct `--resolve` requests with strict TLS/SNI for `preview.co-work.ca` returned **HTTP 418** on `/`, `/healthz`, and `/__release.json` despite valid TLS. This is *not* proof of the precise proxy/router configuration. Public `co-work.ca` and `www.co-work.ca` served safe illustrative HTML but manifest sourceDigest `83b3c48c713f…`, not expected `29cc61ea1e44…`. Thus current tested code is NOT live on apex/www. Coolify application read via deploy token returned HTTP403; an approved app-config read token was unavailable.

**Owner gates:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) requires separate explicit Matt approval for preview-only DNS restoration **and** existing app-only Coolify HTTPS domain/route repair after operator confirms current resource, target, backups and rollback. Neither attempted. [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14) independently blocks commercial inventory, Auth/tenant activation, original-site recovery and mail/MX changes. No purchase, outbound email/SMS, provider/admin scope increase or production DNS/database write.

---
# CO-WORK — état courant et instructions de relève

## Point de relais LIVE — 2026-12-05 (23 h, Montréal)

Commit de code vérifié : c81f0a37d29bc6bf517db7d24df4134a76af8d5d. CI complète 47605921152 : verify-static, verify-api, verify-db-isolation, 3/3 SUCCÈS, incluant PostgreSQL final TCP et les nouvelles régressions.
Déploiement 47606096253 : échec VOULU au contrôle préalable DNS ENOTFOUND. GitHub a confirmé que les étapes de synchronisation de branche, requête webhook et attestation de version étaient toutes ignorées. La branche Coolify reste à dc80d830e90b6b0f7f670e781bd52436ebcf759f. Aucune publication de la nouvelle version prouvée.
Diagnostic public/autoritaire 47605745493 : preview.co-work.ca NXDOMAIN sur 1.1.1.1, 8.8.8.8, 9.9.9.9 et ns1-ns4.mysecurecloudhost.com. co-work.ca et www.co-work.ca renvoient HTTP 200, TLS vérifié, origine IPv4 31.220.96.134. Le MX 0 co-work.ca. dirige la réception du courrier vers l'hôte web, mais aucune preuve d'un serveur SMTP actif. Lecture GET application Coolify avec jeton de déploiement : HTTP 403. Le certificat preview sous SNI explicite n'est pas une preuve de DNS public.
Corrections poussées : contrôle DNS read-only avant toute écriture Git/Coolify; diagnostic DNS multi-résolveurs; correction du démarrage Docker PostgreSQL 17 pour attendre le TCP final et non la socket temporaire; tests de non-régression. Une sonde d'origine optionnelle introduite au commit 3a986c7c s'est révélée invalide et a été restaurée immédiatement au commit testé c81f0a37; le workflow de diagnostic valide a de nouveau exécuté ses jobs.
Blocage #13 : DNS preview manquant. Proposition conditionnelle seulement après vérification du routage Coolify : A preview vers l'origine actuellement observée 31.220.96.134; export DNS, TTL et retour arrière à confirmer. AUCUNE modification de DNS effectuée, aucune adresse inventée.
Blocage indépendant #14 : sauvegarde/récupération ancien site MochaHost, politique courriel/MX, inventaire physique et droits, identités/tenants TAKATAK V1, paiement et activation commerciale. Aucune approbation de livraison commerciale acquise.
Règles de Matt : zéro achat, zéro envoi externe, zéro contact, courriel ou SMS sans accord explicite pour CHAQUE item. LIVE vérifié seulement. Pas de modification DNS/MX, secrets, base de production ou clients par cet agent.
Suite exacte : approbation de Matt séparément pour l'enregistrement DNS de preview et pour la politique de courrier; opérateur vérifie zone et ingress Coolify avant toute écriture; après restauration DNS, contrôle réel TLS, release-manifest schéma2, sourceDigest/buildConfigDigest, previewSafe/noindex, puis déploiement protégé si nécessaire.
Notes de suivi : https://github.com/takatakca/co-work.ca-montreal-launch/issues/13 et /issues/14 ; Google Drive https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit

---
# Final live release verification — December 5, 2026

## Final December 5 release verification (2026-12-06 01:43 UTC)

- **Exact tested app-source SHA:** `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; complete GitHub CI [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421) **SUCCESS**: verify-static, verify-api and verify-db-isolation executed and passed, including new release workflow regressions, Nginx image, independent Fastify image and disposable PostgreSQL RLS.
- **Automated deploy run [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) FAILED after accepted webhook.** Exact source/CI gate, Coolify branch synchronization, dedicated target configuration, initial host probe and webhook POST all succeeded. Live preview attestation failed because `preview.co-work.ca` returned `ENOTFOUND` across all 36 checks, so no current source/build configuration or HTTPS route could be verified. The previous HTTP401 is not currently reproducible.
- **New active blocker:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) now tracks preview hostname DNS/HTTPS mapping, not historic webhook authorization. Check authoritative `preview` record, correct VPS2 target and TLS read-only before any scoped, approved preview-only DNS repair. Never guess an IP or modify production apex/www/MX. Original-site backup/real inventory/TAKATAK V1 Auth/tenant approvals remain independent [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).
- **No live release proof or commercial launch claim.** Public-site DNS or customer/prod database mutations were not performed. All code SHA source files remain exactly as tested. This is a documentation-only update; its GitHub commit intentionally contains `[skip ci]` to avoid retrying a validated code build against an unresolved DNS host. Future source-code changes require new full CI.

---
# CO-WORK — Current verified status (2026-12-05)

At start, `main` and Coolify tracking branch both pointed to `eba0350423b969d2525a7fc5cd88bb1fcf2a7fb8`. All **three real CI jobs PASSED** in [42378364973](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42378364973). Deploy [42378506543](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42378506543) synced source, verified target and checked preview, then received **HTTP 401** from the Coolify webhook: preview was still serving old source `fd79e4bd53c8...`, not required `29cc61ea1e44...`. Deploy step failed, preview attestation skipped: **not a verified current release**.

2026-12-05 source changes to workflow: native reviewed public build config SHA-256 `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6` now used for native preview attestation, rather than CI's unrelated blank-provider digest; optional repo var `COWORK_APPROVED_PREVIEW_CONFIG_DIGEST` allows an explicitly reviewed successor. Webhook HTTP status diagnosed without logging response/body/secret; HTTP 401/403 still fails. Added regression tests to exact three-job CI. Latest new SHA and resulting CI must be re-fetched. Neither web retrieval nor isolated container DNS could read the live manifest this session, so no current hosted release claim can be made.

Historical issues #3–#5 and #11 were closed **not_planned** on 2026-11-29, NOT completed; current open tracking is [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) (native safe preview publication) and [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14) (legacy backup/restore, real offices, email/DNS, owner-approved TAKATAK V1 Auth/tenant production E2E). Issue #7 CI runner problem is resolved. No customer data, provider values, DNS, MX, TAKATAK production schema or commercial flags changed.

--- 

# Proxy-safe redirect checkpoint — 2026-11-07

Last merged source: `9786b46eedc948343ea37342774830715b44855c` (PR #10), exact full main CI `42376570853` passed all three jobs. Runner issue #7 is resolved. Automatic webhook deployment `42376699213` failed HTTP401; follow-up #11 remains open.

Native rebuild `nqquji5sok7z689g6kz8rgoz` finished at 13:34:11 UTC after disabling **only** app12 `inject_build_args_to_dockerfile`. This stops Coolify rewriting an already-complete Dockerfile; all eight public build ARGs remain declared in source. Existing build values and preview gates are unchanged. Native source digest then exactly matched CI `fd79e4bd53c84fd418066039cdfb7164b49c0026a74855114dc6b69a809d86be`, and reviewed native configuration matched `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6` with previewSafe=true. The original setting is recorded in the private host rollback directory; the initial attempt to save it from the controller container failed because that host path was not mounted there, then the receipt was saved on the host.

Live route verification caught a separate defect: `/auth/callback` and `/fr/connexion` canonical redirects exposed internal `http:8080`. This follow-up sets Nginx `absolute_redirect off` so directory redirects are relative, preserving the caller's public HTTPS origin and query string. A real isolated container test failed on the old configuration and passed all 10 GET/HEAD cases with the corrected configuration, including a synthetic callback query and untrusted forwarded host. CI now runs this actual-container regression; curl --fail alone did not reject 301.

Candidate `801eb751d5012dd5ab60adba7b14ce274ace0854` passed all three actual jobs in run `42378021379`, including the 10 real Nginx redirect regressions. Corrected static source digest is `29cc61ea1e44fd9dd0428931be12a791c7c33c9d5959f0b621573ab9574856db`. This signed checkpoint changes documentation only. Follow [PR #12](https://github.com/takatakca/co-work.ca-montreal-launch/pull/12) for the final checkpoint/main CI and native/browser receipt; native publication was pending at this checkpoint. Do not reuse the old fd79 source digest after changing Nginx; derive the new expected value from exact approved source. Keep the reviewed native config hash and all preview gates unchanged.

Next: require all three exact candidate/main jobs, deploy the exact approved commit sequentially, verify public preview/apex/www bytes and relative redirects, then browser French/English/login and signed AFTER notes. Preserve #3–#5 and #11; no production V1 DDL, original-site/DNS/mail cutover, booking/Auth/lead activation or real provider/customer actions are authorized by this technical preview result.

Signed: Codex — ChatGPT Work.

---

# Current continuation — 2026-11-07, Codex

## Verified source checkpoint — 2026-11-07

Candidate `b2db6b06e7e04bf7b879c8a7c0f31dfc55de9cc2` passed all three actual jobs in [run 42376164334](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42376164334): static production image/HTTP checks, independent API typecheck/build/image/503 smoke, and disposable PostgreSQL RLS/tenant HTTP integration. The existing header regression passed. No CI gate was removed. This documentation-only receipt commit is newer; inspect its exact checks before release.

Native release outcome and final merged SHA are recorded after publication in [PR #10](https://github.com/takatakca/co-work.ca-montreal-launch/pull/10); do not infer deployment from this source checkpoint. Existing native build-config digest is `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`, with inventory/Auth/leads/API off. Retain the two existing provider configuration values; the blank-provider CI build config differs, so the existing automated deploy comparison may fail and must be reported accurately. Attest the reviewed native config independently with the exact tested static digest `fd79e4bd53c84fd418066039cdfb7164b49c0026a74855114dc6b69a809d86be`. These API/docs changes do not change that static digest.

Signed: Codex — ChatGPT Work.

Current status: existing static preview is healthy but serves old schema-1 release 1d545bffa19098ee291a451b3c34e327913890f8. The source correction below needs all three exact-candidate jobs before release. A passing baseline static job is not proof of the newer candidate.

Runner diagnosis is now evidenced: run 40740654561 originally failed before setup with GitHub's account-payment/spending-limit annotation. Read-only November usage showed included capacity, so one controlled retry was justified. That retry executed real steps: verify-static and verify-db-isolation passed; verify-api failed at `server/src/lib/cowork-auth.ts:38` with TS2353 (`cache` is absent from the pinned Node RequestInit). This supersedes the earlier assumption that no source failure could be diagnosed.

Rollback: the existing static image and private compose were retained; a network-isolated copy of the rollback image returned healthy `/healthz` and the identical previous release manifest, then the test container was removed. The live static container has no mounted persistent data. This is static-app recovery evidence only, not a MochaHost legacy-site or shared V1 database backup.

No public commercial launch: #3–#5 remain open. No original customer data, V1 production schema, DNS/MX, provider identity settings, real inventory, payment or email changes. Preview inventory/Auth/leads/API must stay disabled. A generic HTTP 200 or skipped deployment step never counts as release proof.

Local backend verification: frozen npm install, Prisma client generation, Node22 typecheck, synthetic unconfigured Fastify HTTP test and production TypeScript build passed. The local test used `node --import tsx --test` because the tsx CLI IPC socket is unavailable in this environment. No production database/provider was contacted. Full GitHub PostgreSQL/static/API jobs for the corrected integration remain required before merge/release.

Signed: Codex — ChatGPT Work.

---

# CO-WORK.CA — Verified project status

Last audited: 2026-10-28 UTC. Repository: `takatakca/co-work.ca-montreal-launch`; publication branch: `main`.
Authoritative running status: GitHub Actions and independently served HTTPS sources, **not** documentation status labels.

## Product scope
Bilingual Montréal coworking / flexible commercial space discovery marketplace built using React 19, TypeScript, TanStack Start, Vite, Tailwind, and a separately deployable Node/Fastify/Prisma tenant API. Respect the CO-WORK product UI boundary; GROUPE TAKATAK remains the master identity/data authority. Never disclose cross-tenant records.

## Latest 2026-10-28 source and CI evidence
- GitHub still identified `main=79d02604c09132369a957190acd9cc3b1558d7f9` at session entry; no open PR and Coolify branch `ops/coolify-co-work-pilot-20261011=1d545bffa19098ee291a451b3c34e327913890f8`. No newer live build was attested.
- Read-only Google Drive search found no clearly named, preexisting CO-WORK-specific agent handoff; a new verified native [CO-WORK technical handoff note](https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit) was created and updated with exact commit SHAs. Existing unrelated KLEAN notes were not overwritten.
- The browser API client `src/lib/api.ts` now blocks HTTP redirect following, excludes cookies, binds Authorization exclusively to a supplied canonical session, suppresses upstream error/secret text, rejects non-JSON, malformed, and oversized JSON responses. Added `scripts/verify-api-client-transport.test.mjs` and required it in `verify-static` CI. **7/7 focused tests passed in a separately reconstructed local TypeScript/VM harness using Node 22**, not a full private repository checkout/build or PostgreSQL test. Full CI result still not proven.
- CO-WORK's CI for the new code still fails `verify-static`, `verify-api`, `verify-db-isolation` before the first step, e.g. [40740091800](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/40740091800); deploy skipped. The older conclusion “all private repositories are blocked” is **no longer correct**: `takatakca/pppmtl` private CI [40660324160](https://github.com/takatakca/pppmtl/actions/runs/40660324160) succeeded with two 11-step jobs on 2026-10-28. Other private repos still show pre-job failures. Investigate CO-WORK-specific policy/runner/eligibility and account spending, see issue #7.
- The public apex `https://co-work.ca/` was crawlable on 2026-10-28 and displayed explicit illustrative/no-booking disclaimers. The website response is **not a current Git commit or release digest attestation**; preview and public `/__release.json` were not accessible by the read-only web retrieval tool. No production DNS, Auth, customers or database changes.

## Confirmed implementation
- Full bilingual EN/FR browseable marketplace, routes, search/matching, categories, cards and comparisons. Frontend feature status badges now follow inventory/Auth/tenant activation flags, not a bare API URL. Legacy API status responses also cannot override closed tenant/Auth/booking gates.
- Illustrative (not owner-verified) sample location/product inventory with visible prelaunch disclaimers, noindex and disabled nonfunctional booking/enrolment flows.
- Standalone `Dockerfile.coolify` static site and `Dockerfile.cowork-api` fail-closed API; tests include unconfigured service, synthetic role and PostgreSQL row-level isolation.
- GitHub Actions runs `verify-static`, `verify-api`, `verify-db-isolation`; all three jobs passed on 2026-10-14 for `1d545bffa19098ee291a451b3c34e327913890f8` in run **38614632415**. Changes after that commit require another exact-HEAD verification.
- On 2026-10-16, added browser-level guards in `use-session.ts` and `AuthCallback.tsx` so non-approved previews cannot initialize Supabase sessions or exchange a legacy OAuth/OTP callback. A ten-condition read-only GitHub source audit confirmed the new role endpoint and that admin code no longer uses legacy role/lead tables. This is **static source inspection only**, not TypeScript compilation, database integration, or a browser E2E pass.
- On 2026-10-16, implemented a new fail-closed CO-WORK staff membership endpoint `GET /api/v1/cowork/me/access` using the existing canonical TAKATAK V1 bearer verification + isolated tenant RLS membership. Browser admin/navigation no longer queries historic `public.user_roles` or `public.workspace_leads`; the admin view stays disabled until both canonical Auth and tenant API are approved. Provider bearer validation now refuses redirects and fails closed on HTTP 429. Added synthetic Postgres/Auth integration assertions and a static boundary regression to GitHub CI. These changes are code-pushed but are **NOT** yet validated by GitHub runners or deployed; no historical records were read, migrated, or deleted.
- On 2026-10-15 (later continuation), release manifest **schema 2** now attests the static source digest **and** a separately hashed public Vite build configuration (without printing provider URLs or publishable keys) and requires `previewSafe=true`. Release verification rejects mismatched build flags, premature Auth/lead/inventory/API activation, and schema-1 fingerprints; both CI's Docker smoke test and the Coolify preview workflow require exact configuration equality. Focused local Node.js 22 mirrored-source tests: **15/15 passed** (13 probe cases, 2 release identity/config cases); not the full repository build, real HTTP deployment or Postgres RLS CI.
- On 2026-10-15, introduced a read-only hostname probe with automated stale-source/HTTP-marker regression cases (`scripts/ops/verify-cowork-release.mjs` and `.test.mjs`), CI tests, Coolify preview-first release check and separately gated public apex/www audit; not yet CI-verified due zero-step Actions failures.
- **Cross-repository runner evidence (2026-10-15 19:17 UTC):** private CO-WORK, PPPMTL, ON2GO and PROMOHAVANA workflows all show jobs failing with zero recorded steps; public TAKATAK V1 has an active job with 81 steps and public ALKAO had an actual successful job. This strongly suggests a private-repository Actions account entitlement/billing/policy issue, but the exact cause remains unknown. Evidence posted to [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7); no more blind retries until a verified account-level correction.
- 2026-10-15 GitHub Actions runs `38774672513`, `38774805014`, `38775129336` failed across **all three jobs** with empty `steps: []`; attempts to fetch job logs returned HTTP 404 `BlobNotFound`. Exact-current-HEAD run `38775608128` for SHA `754556e83c9e836103d5a1cd6562068bbad42f95` reproduced the same failure, and its **one authorized retry (attempt 2)** also failed with no step. This is NOT evidence of an application test failure; it blocks deployment validation. [GitHub issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7) now carries operator/support diagnostics.
- Since 2026-10-14, deployment identity is built into `/__release.json`. On 2026-10-15 the probe now uses strict same-host HTTPS responses (`redirect: manual`), a unique cache-busting nonce per polling attempt, bounded HTML/manifest bodies and no response-body/credential logging. The static digest scope now excludes agent documentation and the separately deployed Fastify API, preventing rebuilds for irrelevant source changes. Ten targeted Node 22 probe regressions and one static-digest scope regression passed in a standalone local fixture/harness; those targeted checks do **not** replace this repository's blocked GitHub CI. This is a reproducible SHA-256 source-tree digest, **not a Git SHA**; automated verification must compare it against the exact checkout. Run **38616319461** confirmed main→Coolify branch synchronization and webhook acceptance but failed to prove *all three* hostnames served the new digest. The workflow has now been corrected to attest preview independently and audit apex/www without premature public cutover, with new failure diagnostics and regression tests. Exact-current-HEAD CI and preview publication remain to be proven.

- The public website was accessible in a web crawl dated 2026-10-14, but the crawl contained older unverified operator and tour claims. It does **not** attest to the 2026-10-15 source release or today's live bytes. Preview `/__release.json` could not be independently retrieved, so any live-version claim remains unverified.

## Not yet verified / release blocked
- Genuine 3 location ownership/addresses, images/rights, amenities, inventory, hours, prices, availability and legal entity (issue #3).
- Recoverable off-server backup and isolated restore of the old co-work.ca MochaHost kitchen/restaurant webroot, SQL, orders and media; independent master V1 recovery/Storage plan (issue #3).
- Existing TAKATAK V1 production `cowork` schema, canonical registered CO-WORK client/brand/domain, staff mappings and restricted production database login (issue #5).
- Old CO-WORK account inventory, provider migration and tested Google/OTP and admin authorization (issue #4).
- Separate HTTPS Fastify API deployment with actual consent/lead write, idempotency and authorized staff lifecycle E2E (issue #5).
- Safe mail-independent apex DNS transition with original site rollback. Never infer from a Coolify Running status or a generic HTTPS 200 that all functions work.
- Authentic booking/payment/calendar capabilities. Current UI is discovery/preview, not a reservation or payment platform.

## Database boundary
2026-10-14 read-only check: TAKATAK STAGING (`utuvzrqvivqyziibobvu`) has four `cowork` RLS tables, all empty. TAKATAK User Official Dashboard V1 production (`pcjfahhlozsseqqevimi`) has no `cowork` tables. Do **not** create another Supabase project, migrate live customer data, alter shared master production schema or register artificial master IDs without a proven rollback and required authorization.

## Next
Resolve zero-step runner failures first without bypassing CI, then verify newest exact-main three-job CI. Require preview.co-work.ca source attestation and separately audit `co-work.ca`/`www` only until public DNS cutover is authorized. Continue the independent queue in `docs/TASK_QUEUE.md`. The release remains gated regardless of build success.
