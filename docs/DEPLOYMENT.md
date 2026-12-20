## Contrôle de livraison — 2026-12-14 ~08:40 HNE

- GET TTL=0 : apex, www, /healthz et /__release.json = HTTP 503; aucun manifeste ni digest actuel.
- DNS Google Public DNS DoH TTL=0 : preview A/AAAA/CNAME = NXDOMAIN; apex A 31.220.96.134; www CNAME co-work.ca.
- Coolify public endpoint timeout; pas de lecture app-scoped, FQDN/ingress/proxy/image non certifiés.
- PR #17 exact HEAD CI #49264774771 : trois jobs sans étapes, logs BlobNotFound 404; aucun build/test exécuté.
- PR #16 exact HEAD CI #49025654267 : 3/3 succès avec étapes; cela reste une validation de code, pas un reçu de publication.
- Aucun merge, webhook, déploiement, restart, DNS/MX, secret, migration ou changement runtime.

**Gate suivant :** obtenir la lecture app-scoped et les journaux; puis approbations distinctes DNS preview et route HTTPS; ensuite seulement manifeste HTTPS même-hôte avec sourceDigest/buildConfigDigest/previewSafe/noindex. Commercial #14 séparé.

---

## Reçu de vérification du 2026-12-11

- Source code `4c8ae5e56b2f232fd5e1ecfbb2c81608ddd76d88`, CI exacte [48675475964](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/48675475964) **3/3 PASS**. Le HEAD PR plus récent ajoute exclusivement des notes Markdown/WORKLOG et reste dans les limites du garde docs-only-forward; pas de nouveau code à re-tester.
- Tentatives curl HTTPS read-only sur les trois manifestes apex/www/preview échouent par résolution DNS du runtime (exit 6). Ne prouve pas NXDOMAIN public, mais aucun reçu LIVE exploitable n'est disponible.
- #13/#14 toujours ouvertes; PR #16 draft. Drive connector disabled by admin/not available; aucun changement Drive. Aucun changement externe/production, aucune communication.

**Prochaine preuve de release :** lecture même-host du manifeste schema2 et des digests exacts après vérification autorisée DNS + routeur Coolify. Garder l'environnement commercial verrouillé jusque-là.

---

## Reçu CI récent — 2026-12-10 (PR #16; ne vaut pas déploiement)

- Source exacte `4c8ae5e56b2f232fd5e1ecfbb2c81608ddd76d88`, [CI 48675475964](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/48675475964) : **3/3 jobs réussis**. `verify-static` valide build + image Nginx et Playwright mobile (320, 375, 390, 430 px); aucune requête tierce avant consentement. `verify-api` et `verify-db-isolation` réussis.
- Correction : retrait des Google Fonts tiers pré-consentement; les fallbacks locaux/système subsistent.
- PR #16 reste draft; 45 fichiers modifiés, revue nécessaire. Aucun workflow de déploiement n'a été exécuté et aucun manifeste HTTPS actuel n'a été attesté.
- #13/#14 restent ouvertes. Ne pas toucher DNS/MX/Coolify ni déclencher lancement commercial sans les autorisations et preuves exigées. Aucune mutation de production effectuée.

**Suite exacte :** approbations individuelles et vérifiables pour DNS preview et routage Coolify; après réparation, attestation schema 2 sur le même host avec digests exacts, previewSafe/noindex/HTTPS. Poursuivre séparément legacy backup/restore, mail, inventaire authentique, Auth/tenant et API avant toute ouverture au public.

---

## Priorités de livraison restantes après la CI complète

1. **DNS de prévisualisation** (#13) : Matt autorise individuellement la restauration d'un enregistrement `preview` avec zone/cible Coolify actuelle vérifiée, export et rollback; ne pas changer racine/www/MX.
2. **Routage serveur** (#13) : Matt autorise séparément un contrôle/correctif de l'application CO-WORK dédiée sur Coolify, puisque l'origine a renvoyé HTTP418 avec certificat TLS valide; jeton de lecture configuration précédemment absent/403.
3. **Déploiement strictement LIVE** : après 1 et 2 seulement, CI 3/3 exacte et workflow autorisé, manifeste `/__release.json` même domaine avec `sourceDigest`, `buildConfigDigest`, `previewSafe=true`, `noindex`, routes HTTPS correctes; pas d'interprétation à partir du seul webhook.
4. **Go-live commercial** (#14) : anciens clients/site restaurables, courriel/MX, locaux et disponibilités prouvés, transactions et tenant TAKATAK V1 autorisés. Ne pas publier de faux listings/avis ou faire de fausses réservations.
5. **Compétitivité** : lien de recherche sauvegardable livré dans code et CI; alertes/instant booking attendent consentement, opérateurs vérifiés et API transactionnelle réelle. Voir benchmark LiquidSpace.

---
## État final réellement vérifié — 2026-12-06

- **Source code validé** : `ec8c191258136777c53585e282ce99f00d020da9`, **3/3 jobs GitHub Actions verts** (vrais jobs) dans [47667089052](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47667089052) : `verify-static`, `verify-api`, `verify-db-isolation`, images Docker Nginx/Fastify et RLS PostgreSQL. Contrôles de recherche partageable et de transmission documentaire sans changement source réussis.
- **Déploiement LIVE NON RÉALISÉ** : [47667262221](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47667262221) a confirmé le SHA CI puis **échoué à `ENOTFOUND preview.co-work.ca` AVANT toute écriture**; synchronisation de branche Coolify, webhook et vérification de version tous ignorés. La branche Coolify est toujours au dernier SHA observé `dc80d830e90b6b0f7f670e781bd52436ebcf759f`.
- **Observation LIVE précédente** : [47661815637](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815637) : domaine `preview` NXDOMAIN, et origine actuelle avec TLS/SNI strict à `31.220.96.134` renvoie HTTP418 pour `/`, `/healthz`, `/__release.json`. Apex/www desservent une ancienne source `83b3c48c713f…`. Ce n'est pas une preuve de nouvelle publication.
- **CI bloquée auparavant, résolue pour ce SHA** : [issue #15](https://github.com/takatakca/co-work.ca-montreal-launch/issues/15) fermée `completed` après la CI verte. Les anciennes exécutions en attente ne doivent pas être réutilisées comme preuve; la validation ci-dessus suffit pour la source actuelle.
- **Un seul concurrent étudié** : [LiquidSpace Montréal](https://liquidspace.com/ca/qc/montreal). Les filtres, la comparaison et la sélection par capacité étaient déjà en code dans CO-WORK; la fonction ajoutée est **une recherche sauvegardable/partageable par URL**, bilingue, sept critères validés, presse-papiers et copie manuelle sans fuite de jetons, sans fournisseur ou envoi externe. Benchmark détaillé `docs/COMPETITOR_LIQUIDSPACE_2026-12-06.md`. Les réservations directes, calendriers de disponibilité, paiements et alertes du concurrent restent impossibles à proposer honnêtement sans opérateurs et données validées.
- **Réparation de release sans contournement** : un patch intermédiaire du workflow a été mal formé et immédiatement restauré. Nouvelle version valide `scripts/ops/verify-docs-only-forward.sh` + sa suite de contrôles Git : le workflow peut désormais reconnaître des commits de relève **uniquement** `WORKLOG.md` ou `docs/*.md` directement, si l'ancien SHA a réellement passé 3/3 CI. Tout changement source/SQL/workflows exige sa propre CI. La nouvelle CI verte inclut cette règle. Le blocage DNS reste effectif.
- **Dépend du propriétaire, non réalisé** : [issue #13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) — approbations séparées de Matt pour DNS `preview` et routage HTTPS Coolify, après vérification de la zone/ressource et plan de retour arrière; [issue #14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14) — ancien site sauvegardé/restaurable, MX/courrier, vrais bureaux/locations/photos/prix/disponibilités, TAKATAK V1 identité/tenants et autorisations commerciales. **Aucun achat, message externe, DNS/MX, paiement, activation commerciale ou base de production modifiés**.
- **Verdict** : **pas 100 %** d'après GitHub et Drive; l'ensemble du code indépendant de l'opérateur traité ici est validé par CI, mais la publication/les données live sont bloquées par les étapes précédentes. Un CI vert ne remplace jamais un vrai manifeste HTTPS actuel.

---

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

# CO-WORK — Read-only release receipt and next authorized operations (2026-12-06)

1. **Current green source:** `87ad11eac3d372f16793f6e01a0e4e6f140ea15f`, all three CI jobs succeeded [47661815555](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815555).
2. **Current release:** **NOT ATTESTED**. [Deploy 47661992986](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661992986) stopped at `preview.co-work.ca ENOTFOUND` before Git tracking-branch sync or Coolify webhook. Historical Coolify tracking head remains `dc80d830e90b6b0f7f670e781bd52436ebcf759f` until separately verified.
3. **Origin diagnostic:** [47661815637](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815637) read 31.220.96.134 from seven apex DNS resolvers and verified TLS on forced-preview SNI, but received **HTTP 418** for homepage, healthz and manifest. This cannot establish a configured/healthy proxy route. A current Coolify application read is unavailable (GET 403 under deploy token; no config token).
4. **Live public domains:** apex/www manifest sourceDigest prefix `83b3c48c713f`, current expected `29cc61ea1e44`; do NOT label published. Apex/www are not a shortcut for the approved preview-only release gate.
5. **Operator actions:** with Matt's separate per-item approvals for (A) preview-only DNS record (verified target, zone backup, TTL, rollback) and (B) Coolify preview-only HTTPS domain/port/router change, inspect and correct *only* the existing CO-WORK resource. Preserve mail MX and root/www. Never print tokens or run broad domain-repair workflows.
6. **Proof required AFTER changes:** public `preview.co-work.ca` must resolve; strict same-host HTTPS GET on `/`, `/healthz`, `/__release.json` must yield the **current** exact source+native config digests, schema 2, previewSafe, illustrative/noindex HTML, and safe HTTPS redirects. Coolify webhook acceptance and HTTP200 on another host do not suffice. Finally preserve #14 business and mail requirements.

Reference: [Coolify domain/routing documentation](https://coolify.io/docs/core/networking/domains) describes matching an HTTPS hostname to a specific resource and port, but **does not diagnose this account's actual 418 without access**.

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
# Latest deployment evidence — December 5, 2026

## Final December 5 release verification (2026-12-06 01:43 UTC)

- **Exact tested app-source SHA:** `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; complete GitHub CI [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421) **SUCCESS**: verify-static, verify-api and verify-db-isolation executed and passed, including new release workflow regressions, Nginx image, independent Fastify image and disposable PostgreSQL RLS.
- **Automated deploy run [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) FAILED after accepted webhook.** Exact source/CI gate, Coolify branch synchronization, dedicated target configuration, initial host probe and webhook POST all succeeded. Live preview attestation failed because `preview.co-work.ca` returned `ENOTFOUND` across all 36 checks, so no current source/build configuration or HTTPS route could be verified. The previous HTTP401 is not currently reproducible.
- **New active blocker:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) now tracks preview hostname DNS/HTTPS mapping, not historic webhook authorization. Check authoritative `preview` record, correct VPS2 target and TLS read-only before any scoped, approved preview-only DNS repair. Never guess an IP or modify production apex/www/MX. Original-site backup/real inventory/TAKATAK V1 Auth/tenant approvals remain independent [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).
- **No live release proof or commercial launch claim.** Public-site DNS or customer/prod database mutations were not performed. All code SHA source files remain exactly as tested. This is a documentation-only update; its GitHub commit intentionally contains `[skip ci]` to avoid retrying a validated code build against an unresolved DNS host. Future source-code changes require new full CI.

---

**Operator exact next read-only check:** query current authoritative DNS for `preview.co-work.ca`; validate that existing VPS2 CO-WORK app's approved HTTPS domain and certificate match. Do not invent IPs or make unrelated DNS changes. Recheck `https://preview.co-work.ca/__release.json` only once DNS is resolvable; require version 2 with sourceDigest for current tested source and reviewed buildConfigDigest `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`, `previewSafe=true`. Confirm `/healthz` and safe public-origin relative redirects. Historic HTTP401 is superseded by accepted webhook in 47593989783; DNS remains the failing gate.

# CO-WORK — Current native preview deployment gate (2026-12-05)

1. Verify **exact current main SHA** and all three `verify-static`, `verify-api`, `verify-db-isolation` jobs PASSED with actual steps. 2026-11-07 run [42378364973](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42378364973) was green on `eba0350423...`; any newer main requires its own green CI.
2. `.github/workflows/cowork-main-auto-deploy.yml` pins the reviewed **native** preview public build-config digest `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`, allowing an explicitly reviewed successor in repository variable `COWORK_APPROVED_PREVIEW_CONFIG_DIGEST`. Do not substitute CI's blank-provider digest: Coolify preserves two existing browser-publishable Supabase config values. Never commit or log their raw values.
3. Existing dedicated webhook `COWORK_COOLIFY_DEPLOY_WEBHOOK`, `COWORK_COOLIFY_DEPLOY_TOKEN`, `COWORK_COOLIFY_RESOURCE_UUID` must target **only approved VPS2 CO-WORK resource**. 2026-11-07 run 42378506543 failed at the webhook with HTTP401. Workflow now logs only status and fails closed on HTTP401/403; operator must correct **approved scoped credentials/resource route**, not reissue general admin tokens or bypass release checks.
4. Following webhook acceptance (not itself proof), require same-host HTTPS `preview.co-work.ca` response to show the exact `sourceDigest`, **approved** `buildConfigDigest`, `previewSafe=true`, noindex and illustrative markup. Native preview redirect rules must keep public HTTPS origin, never internal `http:8080`. A public 200 or Coolify Running state alone does not suffice.
5. **Public apex/www and all customer/booking/Auth/lead operations remain disallowed** until independent historical MochaHost offsite file/DB restore rehearsal, DNS/MX-safe switch, operator-approved real office/pricing/image rights, canonical TAKATAK V1 tenant login and provider E2E, and explicit written approval. See open [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).

Read-only HTTPS manifest checks from this runtime were unavailable (DNS lookup fails); do not equate that tooling limitation with a verified outage. The previous 11/07 Actions deploy log read the hosted preview serving **old** source digest `fd79e4bd53c8...` while expected `29cc61ea1e44...`. Re-check natively after authorized deploy. Do not edit production DNS, DB, provider settings, old customer records or commercial flags as part of this workflow repair.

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

Current native target is VPS2 Coolify application `co-work-web-production` (id 12), UUID rxwptzgd2n5uomq6ogrbv1to, branch ops/coolify-co-work-pilot-20261011, Dockerfile.coolify, Nginx 8080. The original-controller webhook must be checked against this actual target before trusting it. Existing preview/apex/www already resolve to VPS2 and return the same schema-1 bytes; this observation is not an original-site recovery or new DNS-cutover approval.

Runner diagnosis is now evidenced: run 40740654561 originally failed before setup with GitHub's account-payment/spending-limit annotation. Read-only November usage showed included capacity, so one controlled retry was justified. That retry executed real steps: verify-static and verify-db-isolation passed; verify-api failed at `server/src/lib/cowork-auth.ts:38` with TS2353 (`cache` is absent from the pinned Node RequestInit). This supersedes the earlier assumption that no source failure could be diagnosed.

Rollback: the existing static image and private compose were retained; a network-isolated copy of the rollback image returned healthy `/healthz` and the identical previous release manifest, then the test container was removed. The live static container has no mounted persistent data. This is static-app recovery evidence only, not a MochaHost legacy-site or shared V1 database backup.

No public commercial launch: #3–#5 remain open. No original customer data, V1 production schema, DNS/MX, provider identity settings, real inventory, payment or email changes. Preview inventory/Auth/leads/API must stay disabled. A generic HTTP 200 or skipped deployment step never counts as release proof.

Local backend verification: frozen npm install, Prisma client generation, Node22 typecheck, synthetic unconfigured Fastify HTTP test and production TypeScript build passed. The local test used `node --import tsx --test` because the tsx CLI IPC socket is unavailable in this environment. No production database/provider was contacted. Full GitHub PostgreSQL/static/API jobs for the corrected integration remain required before merge/release.

Signed: Codex — ChatGPT Work.

---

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
