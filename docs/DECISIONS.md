## Décisions — 2026-12-14 ~08:40 HNE

- **CW-052 :** Les réponses HTTP 503 actuelles sur apex/www/healthz/manifest et le NXDOMAIN de preview sont des faits distincts. Ne pas attribuer le 503 à l'application, Traefik ou l'hébergement sans journaux corrélés.
- **CW-053 :** Un job GitHub en FAILURE avec `steps=[]` et `BlobNotFound` 404 ne prouve pas un échec d'assertion applicative. Aucun retry aveugle; restaurer d'abord l'exécution des runners, puis valider le SHA exact.
- **CW-054 :** La CI PR #16 3/3 PASS sur HEAD e297eec3 valide le candidat source testé seulement; PR reste DRAFT/UNMERGED et cela ne prouve aucun déploiement ni test d'envoi SMTP réel.
- **CW-055 :** Toute mutation DNS preview et route HTTPS Coolify demeure soumise aux autorisations distinctes de Matt et à l'identification vérifiée de la ressource. Ne pas toucher apex/www/MX.
- **CW-056 :** Havana est resté intact dans cette relève car PR #57, issue #32 et le checkpoint Drive Phase-2 montraient une activité parallèle fraîche; CO-WORK a été sélectionné comme projet de relève.

---

## Décision additionnelle — 2026-12-11

- **CW-049 :** Échec de résolution DNS depuis un runtime d'agent (`curl exit 6`) vers apex/www/preview ne prouve pas un NXDOMAIN public. Ne jamais déduire l'état authoritative DNS ou public à partir de cette seule panne du résolveur local; noter l'absence de preuve LIVE et attendre une lecture HTTPS same-host réussie.
- **CW-050 :** Le SHA source `4c8ae5e56b2f232fd5e1ecfbb2c81608ddd76d88` avec CI 3/3 réussie reste valable après des commits descendants limités à `WORKLOG.md` et Markdown racine `docs/*.md`, suivant le garde comportemental `verify-docs-only-forward.sh`. Aucun code, workflow, SQL ou runtime ne doit être couvert par cette exception.
- **CW-051 :** Google Drive/Docs est `DISABLED_BY_ADMIN` et `NOT_AVAILABLE`; ne pas prétendre synchroniser le document tant que l'administrateur n'a pas réactivé le connecteur.

---

## Décision additionnelle — 2026-12-10

- **CW-047 :** Les polices distantes ne doivent pas déclencher de requêtes tierces avant le consentement. Garder les fallbacks locaux/système et ajouter une preuve Playwright sur plusieurs largeurs; toute réintroduction de fonte externe exige un examen confidentialité et un chargement réellement conditionné au consentement.
- **CW-048 :** La CI 3/3 sur PR #16 valide le SHA source testé, pas le déploiement LIVE. La PR reste brouillon (45 fichiers) et ne doit pas être fusionnée sans revue. L'acceptation SMTP en production, les droits de confidentialité, les preuves DNS/Coolify et les exigences commerciales #13/#14 restent distincts.

---

## Décisions finales — 2026-12-06

- **CW-043** : la CI réussie `47667089052` est valable pour le source `ec8c191258136777c53585e282ce99f00d020da9` et la nouvelle fonction URL; ne pas convertir ce reçu en preuve de déploiement.
- **CW-044** : les commits post-CI touchant exclusivement `WORKLOG.md` ou un Markdown au premier niveau de `docs/` peuvent être transportés après le SHA testé grâce au garde `verify-docs-only-forward.sh`. Les scripts, SQL, workflows, configurations et sources exigent une nouvelle CI; vérifications Git obligatoires.
- **CW-045** : toute conclusion « 100 % LIVE » exige une réponse de l'hôte `preview.co-work.ca`, source/config du manifeste conformes, identité/tenancy et inventaire réel approuvés. Le DNS NXDOMAIN et HTTP418 ne peuvent être masqués.
- **CW-046** : l'amélioration inspirée de LiquidSpace n'est pas un service d'alerte, de réservation ou de paiement; elle ne transmet rien et ne revendique pas la présence de bureaux non vérifiés.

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

## Décisions nouvelles 2026-12-06

- **CW-039 :** Comparer **un seul** concurrent direct, LiquidSpace. Ne pas importer ses lieux, ses tarifs, ses photos ou de prétendues disponibilités. Source : `docs/COMPETITOR_LIQUIDSPACE_2026-12-06.md`.
- **CW-040 :** Les critères d'une recherche peuvent être conservés dans un lien URL de même origine, sans stockage tiers, profil client, courriel, alerte ou partage automatique. Les 7 filtres sont validés et les paramètres étrangers/sensibles exclus; repli manuel si Clipboard API indisponible.
- **CW-041 :** Ne jamais utiliser la CI verte d'un ancien SHA ni l'existence d'un commit source comme preuve de publication. Le dernier source `6e6ddbc7593c6a6b36aa13a637c52a7ef7bf9139` est en attente de validation exacte, et le DNS/routeur empêchent toujours le LIVE.
- **CW-042 :** Directive Matt « finaliser à 100 % » n'efface pas les autorisations par élément ni l'exigence de vérité; il est interdit de publier de faux locaux/avis/prix ou d'activer un paiement/une réservation sans inventaire et autorisations réelles.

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

# CO-WORK — 2026-12-06 LIVE-only decisions

- **CW-035:** Intra-origin strict TLS and HTTP routing are separate checks: valid certificate under explicit SNI does not imply the preview router serves CO-WORK. Observed `HTTP 418` on all three preview paths; root cause unverified. Never treat an origin-only forced DNS request as public preview release evidence.
- **CW-036:** Public apex/www serve old static source `83b3c48c…`, not current approved `29cc61ea…` (live read-only release probe). No public cutover, no fallback to apex, and no claims of current code in production.
- **CW-037:** Missing authoritative preview DNS and inaccessible resource config (403 with scoped deploy token, config token missing) are two distinct blockers in issue #13. Matt's approval is separately required for each external change; no secrets or permissions expanded.
- **CW-038:** Maintain exact-SHA 3/3 source CI and fail-before-write DNS guard. A green CI (47661815555) and failed no-write deploy (47661992986) prove protective behavior, NOT successful publication.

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
# Latest decisions — December 5, 2026

- **CW-028:** Exact source CI and Coolify webhook acceptance do not prove a release. In run 47593989783, the actual host check failed after 36 attempts because `preview.co-work.ca` was unresolvable (`ENOTFOUND`); do not mark production verified or silently switch to apex/www.
- **CW-029:** The private dedicated preview DNS/HTTPS mapping may be inspected read-only, but any record creation/repair requires an independently verified existing VPS2 app target, an approved scoped DNS change and a reversible record plan. Never invent a target address or alter legacy MochaHost root/MX or TAKATAK production records.
- **CW-030:** Preserve provenance: app code SHA `dc80d830e90b6b0f7f670e781bd52436ebcf759f` passed all three CI jobs; later documentation-only `[skip ci]` commit(s) do not change release source digest and must not cause redundant deployment attempts before preview DNS recovery.

## Final December 5 release verification (2026-12-06 01:43 UTC)

- **Exact tested app-source SHA:** `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; complete GitHub CI [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421) **SUCCESS**: verify-static, verify-api and verify-db-isolation executed and passed, including new release workflow regressions, Nginx image, independent Fastify image and disposable PostgreSQL RLS.
- **Automated deploy run [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) FAILED after accepted webhook.** Exact source/CI gate, Coolify branch synchronization, dedicated target configuration, initial host probe and webhook POST all succeeded. Live preview attestation failed because `preview.co-work.ca` returned `ENOTFOUND` across all 36 checks, so no current source/build configuration or HTTPS route could be verified. The previous HTTP401 is not currently reproducible.
- **New active blocker:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) now tracks preview hostname DNS/HTTPS mapping, not historic webhook authorization. Check authoritative `preview` record, correct VPS2 target and TLS read-only before any scoped, approved preview-only DNS repair. Never guess an IP or modify production apex/www/MX. Original-site backup/real inventory/TAKATAK V1 Auth/tenant approvals remain independent [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).
- **No live release proof or commercial launch claim.** Public-site DNS or customer/prod database mutations were not performed. All code SHA source files remain exactly as tested. This is a documentation-only update; its GitHub commit intentionally contains `[skip ci]` to avoid retrying a validated code build against an unresolved DNS host. Future source-code changes require new full CI.

---
# CO-WORK — Current architecture/release decisions (2026-12-05)

- **CW-024:** The static GitHub CI image and native VPS2 Coolify image can share source files while compiling different *public* provider settings. Attest the safe native build against its independently reviewed `buildConfigDigest` (`2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`) or an operator-reviewed successor in `COWORK_APPROVED_PREVIEW_CONFIG_DIGEST`; never force the blank-provider CI digest as a substitute or publish raw provider values.
- **CW-025:** Webhook HTTP401/403 is a **failed**, not queued, deployment. Diagnose only the status; preserve the GitHub secret boundary, exact resource allowlist, CI and same-host source/config HTTPS attestation. The app may be green in CI without being a new live release.
- **CW-026:** Historical commercial go-live issues #3–#5 and webhook issue #11 closed `not_planned` on Nov 29, with unresolved acceptance evidence. Track the unfinished work transparently in new issues [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) and [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14), never represent issue closure as successful backup, identity activation, inventory verification or launch.
- **CW-027:** Never repoint a production webhook, broaden token scopes, create paid providers, change MochaHost/DNS/MX or write master production data without independent operator proof and the repository's approved cutover gates.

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

Decision: preserve Node-only API types and dependencies. Send `Cache-Control: no-store` to the identity provider, retain manual redirects and fail-closed handling, and assert the header in the existing tenant HTTP test. Do not add browser DOM type libraries merely to silence the server compile error. Keep all three CI gates and private visibility; no billing setting changed.

Runner diagnosis is now evidenced: run 40740654561 originally failed before setup with GitHub's account-payment/spending-limit annotation. Read-only November usage showed included capacity, so one controlled retry was justified. That retry executed real steps: verify-static and verify-db-isolation passed; verify-api failed at `server/src/lib/cowork-auth.ts:38` with TS2353 (`cache` is absent from the pinned Node RequestInit). This supersedes the earlier assumption that no source failure could be diagnosed.

Rollback: the existing static image and private compose were retained; a network-isolated copy of the rollback image returned healthy `/healthz` and the identical previous release manifest, then the test container was removed. The live static container has no mounted persistent data. This is static-app recovery evidence only, not a MochaHost legacy-site or shared V1 database backup.

No public commercial launch: #3–#5 remain open. No original customer data, V1 production schema, DNS/MX, provider identity settings, real inventory, payment or email changes. Preview inventory/Auth/leads/API must stay disabled. A generic HTTP 200 or skipped deployment step never counts as release proof.

Local backend verification: frozen npm install, Prisma client generation, Node22 typecheck, synthetic unconfigured Fastify HTTP test and production TypeScript build passed. The local test used `node --import tsx --test` because the tsx CLI IPC socket is unavailable in this environment. No production database/provider was contacted. Full GitHub PostgreSQL/static/API jobs for the corrected integration remain required before merge/release.

Signed: Codex — ChatGPT Work.

---

# CO-WORK.CA — Architecture and release decisions

Latest review: 2026-10-28. These decisions represent confirmed owner choices and technical risk controls, not approval of unresolved operational facts.

| ID | Decision | Rationale / constraint |
|---|---|---|
| CW-001 | Keep existing GitHub `main` and full EN/FR workspace marketplace; no destructive rebuild. | Preserve prior work and product identity. |
| CW-002 | Owner selected office coworking / flexible space platform to replace former kitchen-themed co-work.ca website (2026-10-11, closed issue #2). | Old order/customer/site archives and other brand sites must be recoverable before cutover. |
| CW-003 | Shared TAKATAK V1 is master identity/data authority; CO-WORK is its own tenant-scoped product and interface. | No cross-tenant exposure or blanket `public.user_roles` promotion; owner-approved actual master IDs. |
| CW-004 | Do not create paid/duplicate Supabase project or migrate/overwrite legacy CO-WORK users without verified source/mapping. | Original Supabase project differs from connected production/staging V1. |
| CW-005 | Staging-only CO-WORK isolated schema and RLS testing accepted; production DDL is gated. | Four empty staging tables are not live production capability. |
| CW-006 | Keep commercial UI non-indexable and explicitly illustrative; never promise unverified offices, reviews, prices, response deadlines, tours or successful submissions. | Truthful UX while inventory and API remain incomplete. |
| CW-007 | Use separate controls for inventory, Auth and lead API activation. | `VITE_COWORK_INVENTORY_VERIFIED`, `VITE_COWORK_AUTH_VERIFIED`, `VITE_COWORK_LEADS_API_ENABLED`; all off by default. |
| CW-008 | Static site on existing Coolify resource; restricted API separate; production web cutover only after restore-tested legacy backup, safe MX/DNS, real office signoff. | Avoid irreversible disruption to old site, mail and payment/order records. |
| CW-009 | Owner explicitly requests no CO-WORK mailbox or forwarder. | Mail independence/no-mail policy must be verified by DNS operator before apex change, not assumed. |
| CW-010 | GitHub workflow `success` with skipped steps is NOT deployment. Verify noncached `/__release.json` source digest from each hosted domain. | Exact-source attestation, rather than mere 200 response or stale build banner; no sensitive data in digest. |
| CW-011 | Release verification and backup proof are separate from CI test results. | Static source attestation does not establish genuine lead persistence, provider Auth, tenant readiness or legal accuracy. |
| CW-012 | Public catalog approval is mandatory before live lead submission and form activation. | `coworkTenantApiEnabled` requires both inventory approval and the scoped API opt-in; no submissions about fabricated office inventory. |
| CW-013 | Only real functionality can be labelled active in customer capability cards. | The booking service has no transactional implementation; Auth, tenant leads and staff views remain setup-required until explicitly approved. |
| CW-014 | Cancel outdated CI verifications on rapid main pushes. | Prevent redundant Docker runner backlog and accidental release checks for obsolete source; retain complete three-job checks on newest SHA. |
| CW-015 | Reject legacy API integration-status overrides that claim unavailable CO-WORK bookings, Auth, leads, or admin are active. | `ConnectedTools` must honor tenant/inventory/Auth gates even when a generic backend reports `active`. |
| CW-016 | Verify automated Coolify release against preview alone until the independently authorized public DNS cutover. | GitHub run 38616319461 proved webhook and branch sync worked but mandatory simultaneous apex/www/preview equality failed. Public domains remain separately checked read-only until backup/restore, MX and signoff issues #3–#5 are satisfied. |
| CW-017 | Reject automatic HTTP redirects during per-host source attestation; force a unique cache-busting nonce and cap response text sizes. | A healthy alternate origin or CDN-cached old 404 must not be misattributed to the original hostname, nor should an oversized response exhaust the runner. |
| CW-018 | Fingerprint only the static site build and runtime input files, not agent documentation or the independent tenant API. | Unrelated docs and backend commits should not rebuild the static image or change its source identity; the separately computed public build-configuration digest attests to build flags. |
| CW-019 | Publish release schema 2 with source and public Vite build-configuration SHA-256 fingerprints, and require previewSafe=true. | Identical source can have a different compiled user-facing behavior when build ARGs differ. Hash the public config without revealing raw provider values. Preview must reject active inventory, Auth, lead capture, legacy capture or backend API until approved. Keep public cutover and API/Auth/DB business gates separate. |

| CW-020 | Staff navigation and admin lead access must use only TAKATAK V1 identity plus CO-WORK tenant-bound API membership, with no runtime fallback to legacy `public.user_roles` or `public.workspace_leads`. | Existing historical users and leads must be preserved for owner-approved migration, but their global role rows cannot authorize the independent CO-WORK product. Add `GET /api/v1/cowork/me/access` (server-enforced membership); all preview/admin paths remain unavailable until verified Auth and tenant API activation. |
| CW-021 | Do not follow redirects when verifying staff bearer tokens against the canonical Auth provider; treat provider redirects, rate limits and 5xx as unavailable. | Avoid forwarding credentials to an unexpected redirect target or misleading an invalid/failing provider as success. Preserve 401/403 canonical access checks, no fallback to public email/role tables. |
| CW-022 | CO-WORK browser API requests must not follow provider redirects or automatically send cookies; an explicit session is the only source of the Authorization header. | A misconfigured proxy/identity redirect must never lead to the browser leaking an authenticated API request. Invalid, HTML, malformed or oversized upstream responses must fail closed with bounded generic diagnostics. The static CI runs synthetic transport regression tests. |
| CW-023 | Do not infer all private TAKATAK Actions are broken from CO-WORK pre-step failures. | Private PPPMTL ran real 11-step CI jobs successfully on 2026-10-28, while CO-WORK/other private jobs can still fail before setup. Diagnose the actual repository/runner entitlement; never make private source public or weaken CI as a workaround. |

Changes requiring explicit approval: production database schema/recovery operation, historical user/customer import, privileged tenant grants, new billable external resources, web/DNS cutover, real purchase/booking activation and final office inventory claims.

Sources: `WORKLOG.md`, `docs/CO_WORK_BUSINESS_DATA_APPROVAL.md`, `docs/CO_WORK_TENANT_API_ROLLOUT.md`, issues #3–#5. Reevaluate decisions if authorized owner evidence changes.
