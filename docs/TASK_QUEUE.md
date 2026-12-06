## Tâches de finalisation restantes au 2026-12-06

1. **CI GitHub** (#15) : terminer les trois jobs sur le SHA actuel, sans contourner leurs vérifications. Dernier run exact en attente `47666484902` avec zéro job démarré. Aucune dépense/upgrade sans accord.
2. **DNS uniquement** (#13) : validation par l'opérateur du nom de prévisualisation, sauvegarde DNS et cible, consentement explicite de Matt pour cet enregistrement précis.
3. **Routage Coolify uniquement** (#13) : lecture de la configuration de l'application dédiée (pas d'élargissement de jeton), remédier au HTTP 418 sous autorisation distincte puis vérifier certificat, ports et routes.
4. **Publication exacte** : seulement lorsque DNS et routage sont réellement utilisables, synchroniser la branche de déploiement et déclencher le workflow protégé avec CI 3/3 ; inspecter `/__release.json`, `sourceDigest`, `buildConfigDigest`, `previewSafe`, `noindex`, redirections et santé en direct.
5. **Commercial** (#14) : opérateurs, bureaux, images, prix et capacités confirmés, test de restauration ancien site, décisions mail/MX, identité/tenancy API et transactions autorisées avant de déclarer des réservations réelles.

Le module de lien de recherche (issu du benchmark LiquidSpace) est **dans GitHub, pas prouvé en LIVE**.

---

## Reprise finale CO-WORK — 6 décembre 2026, éléments réellement vérifiés

- **Source sur main avant cette relève** : `6e6ddbc7593c6a6b36aa13a637c52a7ef7bf9139`. Code de recherche partageable ajouté, **pas encore certifié par une CI complète sur ce SHA et non publié en LIVE**.
- **État de CI** : [47666484902](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47666484902) `pending` / **zéro job** au dernier contrôle. Un run antérieur [47666320695](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47666320695) demeure `in_progress` sans étapes réelles pour deux jobs. Issue [#15](https://github.com/takatakca/co-work.ca-montreal-launch/issues/15). **Dernière CI 3/3 réellement réussie** : [47661815555](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815555), mais sur **ancien SHA** `87ad11eac3d372f16793f6e01a0e4e6f140ea15f`.
- **Déploiement LIVE** : toujours **NON ATTESTÉ**. [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) : `preview.co-work.ca` NXDOMAIN, HTTPS/SNI direct vers origine renvoie 418 sur `/`, `/healthz`, `/__release.json`, jeton de lecture Coolify non disponible/403. Dernier contrôle enregistré : [47661815637](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815637), les domaines publics servent l'ancienne empreinte source `83b3c48c713f…`. Le webhook automatique doit continuer à refuser les écritures tant que DNS/route ne sont pas prouvés.
- **Un seul concurrent analysé** : [LiquidSpace Montréal](https://liquidspace.com/ca/qc/montreal), [recherche officielle](https://liquidspace.com/s/montr%C3%A9al%20qc) et [FAQ](https://em.liquidspace.com/faq). Réservation horaire/journalière, inventaire réel, filtres avancés et recherches sauvegardées/alertes : publiés sur son site; CO-WORK avait déjà filtres FR/EN, matching et comparaison (jusqu'à trois espaces). Étude détaillée : `docs/COMPETITOR_LIQUIDSPACE_2026-12-06.md`.
- **Ajout réellement poussé, sans nouveau fournisseur, achat ni envoi externe** : `src/lib/search-permalink.ts` (7 critères validés, contrôle de la longueur et de l'URL, sans jetons), `src/components/site/LocationCards.tsx` (chargement des paramètres depuis URL, bouton Copier le lien/Copy search link et copie manuelle si nécessaire), `src/i18n/listings.ts` (bilingue), `scripts/verify-search-permalink.test.mjs` + étape CI. Les liens décrivent des filtres, **pas une disponibilité ou une réservation vérifiée**. Aucune alerte/soumission/synchronisation n'a été envoyée.
- **Toujours dépendant du propriétaire — non exécuté** : [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14) : sauvegarde restaurable de l'ancien site, vrais opérateurs et adresses, tarifs, disponibilité, photos/droits, identité/tenancy TAKATAK V1, consentement, politique MX et activation commerciale. Les offres fictives ne peuvent pas être publiées comme réelles. [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) exige séparément l'accord de Matt pour DNS `preview` et configuration routeur Coolify après identification précise de la ressource. Aucune modification DNS/MX, client, paiement, fournisseur, ni communication externe.
- **Vérité de complétion** : le projet **NE PEUT PAS** être annoncé « complété à 100 % d'après GitHub et Drive » sans la CI de ce SHA, l'empreinte servie réellement en HTTPS et les preuves commerciales/tenant autorisées. Ne pas remplacer les preuves manquantes par un mode démo ou des réservations inventées.

---

# CO-WORK — Next executable work (LIVE only, 2026-12-06)

| Priority | Gate | Acceptance |
|---|---|---|
| P0, Matt approval item A | `preview.co-work.ca` remains NXDOMAIN | Verify authoritative zone and existing CO-WORK origin; obtain explicit approval for **only** preview DNS record restoration, with verified A target/TTL, zone export and rollback. Preserve apex/www/MX. |
| P0, Matt approval item B | HTTPS direct-origin returns 418 on `/`, `/healthz`, `/__release.json` with verified TLS | Owner-authorized read-only Coolify app/domain inspection, then narrowly scoped preview HTTPS router/port 8080 correction if required; GET app with deploy token 403 and configuration credential absent. Never broaden scopes as a workaround. |
| P0, after A+B receipts | LIVE release remains unattested | Reconfirm DNS and route; run exact-SHA guarded release only when ready, then strictly verify same-host schema2 sourceDigest + approved buildConfigDigest + previewSafe + noindex + redirect safety. |
| P0, independent commercial | Old site, mail MX, real inventory and tenant/Auth readiness | Remains issue #14; no customer registration, leads, booking, billing, DNS root/www or mail changes without separate owner item approvals. |

[Full CI 47661815555](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815555) is green for source `87ad11eac3d372f16793f6e01a0e4e6f140ea15f`; [release 47661992986](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661992986) stopped before writes on missing preview DNS. The public domains still serve an **older** sourceDigest (83b3c48c…) than current expected (29cc61ea…).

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
# Final release queue — December 5, 2026

**P0, external:** Restore or validate dedicated `preview.co-work.ca` DNS/HTTPS for existing VPS2 CO-WORK Coolify resource. The exact source passed all three GitHub CI jobs; webhook accepted but [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) failed after 36 `ENOTFOUND` preview probes. Owner/operator must verify authoritative DNS and approved preview-only mapping, not touch root/www/MX without #14. Once DNS resolves, rerun read-only schema-2 source + native config digest/noindex/redirect attestation; check native deploy receipt. See [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13).

**P0, commercial:** Real original MochaHost recoverable backup, mail-safe DNS plan, actual office listings and approvals, TAKATAK V1 tenant/identity/lead E2E remain [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14). No public launch until passed. No fake bookings/payments.

## Final December 5 release verification (2026-12-06 01:43 UTC)

- **Exact tested app-source SHA:** `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; complete GitHub CI [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421) **SUCCESS**: verify-static, verify-api and verify-db-isolation executed and passed, including new release workflow regressions, Nginx image, independent Fastify image and disposable PostgreSQL RLS.
- **Automated deploy run [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) FAILED after accepted webhook.** Exact source/CI gate, Coolify branch synchronization, dedicated target configuration, initial host probe and webhook POST all succeeded. Live preview attestation failed because `preview.co-work.ca` returned `ENOTFOUND` across all 36 checks, so no current source/build configuration or HTTPS route could be verified. The previous HTTP401 is not currently reproducible.
- **New active blocker:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) now tracks preview hostname DNS/HTTPS mapping, not historic webhook authorization. Check authoritative `preview` record, correct VPS2 target and TLS read-only before any scoped, approved preview-only DNS repair. Never guess an IP or modify production apex/www/MX. Original-site backup/real inventory/TAKATAK V1 Auth/tenant approvals remain independent [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).
- **No live release proof or commercial launch claim.** Public-site DNS or customer/prod database mutations were not performed. All code SHA source files remain exactly as tested. This is a documentation-only update; its GitHub commit intentionally contains `[skip ci]` to avoid retrying a validated code build against an unresolved DNS host. Future source-code changes require new full CI.

---
# CO-WORK — Current executable queue (2026-12-05)

| Priority | State | Acceptance | Evidence |
|---|---|---|---|
| P0 | code fix pushed / latest CI pending | Three exact-main CI jobs pass; deployment verifies same-host preview source + reviewed native build-config SHA-256 and previewSafe, or reports webhook 401/403 without leaking secrets. | [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13), last known deploy 42378506543 HTTP401; new gate regression runs in static CI. |
| P0 | operator-gated | Correct CO-WORK-only VPS2 Coolify API token and approved resource endpoint; verify real native preview release/HTTPS and 10 Nginx redirect cases. Never downgrade security or rewrite providers just to make CI green. | Previous workflow targeted `coolify.takatak.ca`, while actual resource is on VPS2; exact correct authenticated target and token require authorized operator verification. |
| P0 | blocked by external business/identity approval | Recoverable original-site backup+restore, mail/DNS rollback, real licensed office inventory, canonical TAKATAK tenant and identities, real lead/Auth E2E, public cutover approval. | [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14); historical #3–#5 closed *not_planned* not proven complete. |
| P1 | ready after preview + owner prerequisites | Publish approved commercial customer flows and source attestation without exposing other tenant data, false bookings, OTP or payments. | Inventory/Auth/leads/API flags remain off, preview remains illustrative/noindex. |

**Superseded below:** older queue entries suggesting all private GitHub Actions runners remain broken are historical, not current (three jobs succeeded Nov 7). Earlier #3–#5 and #11 links are still useful as provenance but their closure does not satisfy the gates.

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

Priority now: verify all three jobs for the API correction and integrated documentation; inspect actually executed deploy steps; attest schema-2 source/build digests and default disabled features. Then continue real inventory, legacy recovery and tenant/Auth work in #3–#5. Do not rerun the old failing source after the compile fault is known.

Runner diagnosis is now evidenced: run 40740654561 originally failed before setup with GitHub's account-payment/spending-limit annotation. Read-only November usage showed included capacity, so one controlled retry was justified. That retry executed real steps: verify-static and verify-db-isolation passed; verify-api failed at `server/src/lib/cowork-auth.ts:38` with TS2353 (`cache` is absent from the pinned Node RequestInit). This supersedes the earlier assumption that no source failure could be diagnosed.

Rollback: the existing static image and private compose were retained; a network-isolated copy of the rollback image returned healthy `/healthz` and the identical previous release manifest, then the test container was removed. The live static container has no mounted persistent data. This is static-app recovery evidence only, not a MochaHost legacy-site or shared V1 database backup.

No public commercial launch: #3–#5 remain open. No original customer data, V1 production schema, DNS/MX, provider identity settings, real inventory, payment or email changes. Preview inventory/Auth/leads/API must stay disabled. A generic HTTP 200 or skipped deployment step never counts as release proof.

Local backend verification: frozen npm install, Prisma client generation, Node22 typecheck, synthetic unconfigured Fastify HTTP test and production TypeScript build passed. The local test used `node --import tsx --test` because the tsx CLI IPC socket is unavailable in this environment. No production database/provider was contacted. Full GitHub PostgreSQL/static/API jobs for the corrected integration remain required before merge/release.

Signed: Codex — ChatGPT Work.

---

# CO-WORK.CA — Persistent development queue

Queue reviewed 2026-10-28. Never fabricate accounts, physical inventory, online bookings, payments or production data to close tasks. Mark tasks done only with evidence.

| Priority | Status | Task / acceptance criteria | Evidence or blocker |
|---|---|---|---|
| P0 | code done / CI blocked | Browser API transport: reject redirects/cookies/forged Authorization and fail closed for invalid/huge upstream responses. Require synthetic VM tests in CI. | `src/lib/api.ts`, `scripts/verify-api-client-transport.test.mjs`, `.github/workflows/cowork-preview-verify.yml`. Local isolated Node 22 7/7 tests pass; actual GitHub runner jobs still fail with zero steps. |
| P0 | blocked external / refined diagnosis | Determine **CO-WORK-specific** GitHub-hosted private-runner restriction without weakening security checks. | [Issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7); CO-WORK CI [40740091800](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/40740091800) 3 jobs zero steps, while private PPPMTL CI [40660324160](https://github.com/takatakca/pppmtl/actions/runs/40660324160) succeeded with real steps 2026-10-28; earlier broad private-account outage hypothesis no longer holds. |
| P0 | code done / CI & preview verification pending | Verify static `/__release.json` digest against the tested HEAD at the existing Coolify preview, with same-host HTTPS (no redirects), unique nonces avoiding cache staleness, accurate errors and regressions. | Prior SHA `1d545bf` passed all 3 CI jobs, Coolify sync/webhook succeeded but 3-host live fingerprint check failed in run 38616319461; source fix to scope preview separately now pushed, latest CI/live response pending. |
| P0 | code complete / exact CI blocked | Prevent false-positive deployment where matching frontend source was compiled with unverified public Vite flags: version-2 manifest hashes public build config and enforces preview-safe flags; verify both hashes from Nginx/Coolify. | `scripts/write-co-work-release-manifest.mjs`, `scripts/ops/verify-cowork-release.mjs` and both GitHub workflows updated; targeted isolated Node tests 15/15 pass, no exact-HEAD GitHub CI because issue #7. |
| P0 | blocked external / confirmed retry failure | GitHub Actions: all three required jobs fail **before any job step**; missing logs (`BlobNotFound`). Confirm actual hosted-runner/account/Actions/billing restriction; never bypass CI for release. | [Issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7); run 38775608128 on SHA 754556e8 failed with no steps even after a single controlled retry (attempt 2). Cross-repo comparison: private PPPMTL/ON2GO/PROMOHAVANA also fail before steps while public TAKATAK and ALKAO start normally. Check private Actions billing/limits/policy; account/support intervention now required. |
| P0 | blocked external | Move `co-work.ca` and `www` to Coolify after independently tested original-site restore, documented mail/MX separation and written approval; verify exact source on both domains only then. | Issue #3; current preview webhook success does not authorize public DNS changes. |
| P0 | code done / CI blocked | Keep static release fingerprint limited to deployable website inputs so documentation and standalone API updates do not force a static image rebuild. | Targeted local scoped-manifest test passed; exact latest GitHub CI still blocked in issue #7. |
| P0 | done | Add five canonical handoff/status/decisions/release files, update `AGENTS.md` to require them, track current SHA/steps. | All five files created; session handoff and worklog updated. |
| P0 | blocked external | Independently restorable old MochaHost CO-WORK kitchen/restaurant backup and secure storage. | Issue #3; owner/operator only. |
| P0 | blocked external | Verify real cowork locations, operator rights, photos, prices, availability, contact policy, legal content. | Issue #3; no guessed claims. |
| P0 | blocked external | Verify authoritative mail/MX route, original DNS inventory and rollback; later approve specific web cutover. | Issue #3; do not touch DNS prematurely. |
| P1 | code done / CI blocked | Block unapproved preview browser-session bootstrap and OAuth/OTP callback exchange until owner-reviewed canonical TAKATAK Auth activates. | Both `src/hooks/use-session.ts` and `src/components/site/AuthCallback.tsx` fail closed; static boundary script asserts gates; requires full browser/API CI after hosted runners work. |
| P1 | code complete / CI blocked | Remove all fallback to historical public role/lead tables in CO-WORK admin and navigation. Verify staff access solely with TAKATAK V1 validated bearer token and CO-WORK-scoped membership; fail closed until Auth and tenant API are approved. | New `/api/v1/cowork/me/access`, browser role helper and admin route hardened, provider redirect/throttle denied, synthetic RLS/Auth integration tests and a static boundary regression committed. Still needs actual CI, tenant config and reviewed source-account migration (#4/#5). |
| P1 | blocked external | Confirm old CO-WORK users/leads/Auth, owner-controlled Supabase provider migration and allowed redirects, staff entitlements. | Issue #4; must not merge identities by email alone. |
| P1 | blocked external | Register canonical CO-WORK tenant in existing TAKATAK control plane, restore-tested master V1 backup and separately approved additive schema/limited login. | Issue #5; staging schema alone insufficient. |
| P1 | ready after P1 prerequisites | HTTPS isolated Fastify API and integration E2E: saved lead once, duplicate idempotency, conflict 409, consent 422, unauthorized/cross-tenant reads denied, admin status transitions. | Use actual operator-approved staging/test identities first. |
| P1 | blocked external | Enable production forms and native Google/OTP only after successful E2E and owner approvals; no false success. | Leads additionally require `VITE_COWORK_INVENTORY_VERIFIED=true`; Auth flags and lead API independently gated. |
| P2 | future scope | Real operator-provisioned inventory, availability, booking/payments and notifications with authoritative backend. | No product facts or payment provider authorization yet. |
| P2 | ongoing | Accessibility, bilingual copy, mobile responsive QA, SEO review, release monitoring. | Verify on real site after deployed commit attestation. |

## Execution cycle
1. Read `AGENTS.md`, `WORKLOG.md`, `docs/AGENT_HANDOFF.md` and current GitHub issues/CI.
2. Pick highest-priority executable task that does not conflict with an active agent.
3. Implement, run focused tests, commit to `main` when permitted, inspect GitHub CI, then verify only those deploy steps actually executed.
4. Update `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md` and the single claimed work-log line. Never leave status `active` after the session ends.

## Source and release references
- Open release gate: https://github.com/takatakca/co-work.ca-montreal-launch/issues/3
- Auth/vendor migration: https://github.com/takatakca/co-work.ca-montreal-launch/issues/4
- Restricted TAKATAK tenant API: https://github.com/takatakca/co-work.ca-montreal-launch/issues/5
- Domain packet: `docs/CO_WORK_PRODUCTION_CUTOVER_20261012.md`
- Backups: `docs/CO_WORK_BACKUP_EVIDENCE.md`
