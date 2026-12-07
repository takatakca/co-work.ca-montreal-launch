2026-12-07 — CI 47816615578 for 817996ed verified 3/3, six SMTP tests and probe refusal step green. No production SMTP runtime or receipt established. Added trilingual HelpDock with browser locale and persisted independent help preference (36aa70d0), mounted PageShell (26067ed2). This is partial help feature only: sticky bottom dock, mobile CTA clearance not yet tested, site-wide ES not implemented; signup discount and Loi 25 remain outstanding. New CI not verified. Existing #14 gates preserved, no merge/DNS/Coolify/production changes. Drive remains blocked per prior instruction; no completion email. LiquidSpace historical benchmark unchanged.

2026-12-07 — CI 47812098828 for probe commit 6f90f980 verified 3/3 success, SMTP suite step green. server/tsconfig.json includes src only, so prior CI did not execute/typecheck probe itself. Added explicit no-send refusal execution in CI at 817996edddc728261b3d7b5e718ef748d03e6c5d; fresh CI not yet verified. Production SMTP runtime and authorized inbox evidence remain unavailable; no real send. Matt directives added to scope: visible FR/EN/ES browser default persisted choice, essential translations; trilingual new-customer signup popup with approved discount only and suppression after signup; bottom-right help bubble with mobile CTA clearance; Loi 25 bilingual policy, Pierre Lévesque designated contact, actual cookie consent and rights workflows. Not implemented in this pass; no invented discount or signup activation while #14 gates remain. PostgreSQL/Auth/inventory still blocked. Drive remains excluded per prior explicit restriction; DNS/Coolify unchanged; no PR16 merge or completion email.

2026-12-07 — Both exact CI runs 47800688263 (77cc4d62) and 47806558723 (ca130266) verified 3/3 success with SMTP step success; six fixtures now validated. Added opt-in SMTP correlation probe server/scripts/smtp-probe.ts at 6f90f980f062cf16b6bfd5742af708418c16d212 and documented invocation. Probe not executed: no established production SMTP runtime or approved inbox access; no real receipt or email claimed. New source CI pending verification. Drive excluded by explicit instruction, DNS/Coolify excluded, no Matt request, no PR16 merge. #14 production tenant/Auth/inventory gates remain; historical LiquidSpace benchmark unchanged. No completion email.

2026-12-07 — CI 47800688263 for 77cc4d62 verified directly 3/3 success including SMTP step. Added deterministic reader regressions: buffered final 250 survives close, incomplete multiline reply fails closed; commits a8ce3ed9a829b9eb9a9ae75b76ba6134fb6467a1 and ca1302667240d99da7b5a276026791e56b85cef7. New exact CI not yet certified. Real SMTP receipt remains blocked: no established production SMTP connection or authorized mailbox evidence; no real mail sent. No Drive access, DNS/Coolify, Matt request, merge or production DB writes. #14 commercial/Auth/tenant gates remain. Completion email withheld.

2026-12-07 — CI 47795787451 for aa0318c3 verified 3/3 success including SMTP test step (four fixtures: injection, missing STARTTLS, implicit TLS, positive STARTTLS). Follow-up source fix 77cc4d623f6ed160051d4c89f4b57595397aebbe consumes buffered SMTP acceptance before socket close; requires fresh CI and regression coverage. Issue #14 reread: production DDL still requires verified backup/restore, canonical tenant and scoped login; no production mutation. No production SMTP access or real mailbox receipt established. Inventory/Auth remain uncertified; LiquidSpace report reread, no new feature. Drive blocked/excluded, no DNS/Coolify, no Matt request, no PR merge, no completion email.

2026-12-07 — Verified CI 47791313648 for 5162352c: 3/3 success including SMTP positive implicit TLS fixture. Added positive STARTTLS upgrade/auth/DATA fixture aa0318c35932015efb5913e9c547e61144e910f3; exact new CI not yet certified. Real mailbox receipt remains unverified; no production SMTP access established, no mail sent. Production cowork schema remains gated by #14 backup/restore and canonical tenant mapping; GitHub-only scope, no production DDL. Inventory/Auth and commercial LiquidSpace gaps remain uncertified. No Drive access (blocked), DNS/Coolify, Matt request or PR #16 merge. Next verify exact STARTTLS CI and real authorized receipt, then approved tenant prerequisites. Completion email withheld.

2026-12-07 — Added positive implicit TLS SMTP fixture with generated temporary certificate, trusted child process CA, AUTH PLAIN and DATA acceptance; commit 5162352c14b481746f70f11bab36a3ebeb31d26d. New CI not yet returned at initial lookup; no execution or real receipt claimed. STARTTLS positive path still needs coverage. Existing isolated SQL proposal blob 257a908f878d298384954015553a2331c0c73e9d and rollout reread: staging previously applied, production requires backup/restore and approved tenant mapping; no DDL performed. Inventory and LIVE Auth remain uncertified; no new evidence. Google Drive blocked and excluded, DNS/Coolify excluded, no request to Matt, no mail or merge. Next: inspect exact CI for positive fixture, verify real authorized SMTP mailbox, production tenant prerequisites and inventory.

2026-12-07 — CI 47781773346 directly verified 3/3 success, verify-api SMTP fail-closed step success (header injection and missing STARTTLS). Positive SMTP TLS/auth and real receipt still unverified; no mail sent. Supabase project list confirms TAKATAK V1 active healthy; read-only SQL confirms PostgreSQL 17.6, cowork schema absent, cowork.tenants and cowork.staff_memberships absent, auth.users exists. No production writes. Historical CO-WORK Auth project not in connected list; LIVE Auth not verified. LiquidSpace benchmark reread, no new feature. Google Drive excluded by explicit instruction this pass, no authorization request. DNS preview and Coolify routing excluded, no request to Matt. No merge or completion email. Next: positive SMTP delivery tests and authorized mailbox receipt, verified inventory, tenant provisioning under #14 safeguards.

## RELÈVE IMMÉDIATE — CO-WORK 2026-12-06, preuves de fin de session

**Dernier SHA exécutable validé : `ec8c191258136777c53585e282ce99f00d020da9`.** Tous les trois jobs CI GitHub [47667089052](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47667089052) sont verts, avec étapes réellement exécutées : TypeScript/static/Container Nginx, API Fastify/Container, base SQL/RLS/Postgres. Tests des liens de recherche FR/EN et du garde de livraison documentaire verts. **Déploiement [47667262221](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47667262221) échoué avant tout webhook en raison de `preview.co-work.ca ENOTFOUND`**. La branche Coolify n'a pas changé. Pas de site LIVE courant ni preuve commerciale. Issue [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) reste ouverte.

**Benchmark un seul concurrent** : LiquidSpace Montréal, avec listes/filtrage/réservation et sauvegarde de recherche. Ajout CO-WORK : `src/lib/search-permalink.ts`, `LocationCards.tsx`, i18n et tests, sans envoyer d'alertes ni publier de faux prix. Rapport : `docs/COMPETITOR_LIQUIDSPACE_2026-12-06.md`. Inventaire, calendrier, paiement, authentification et autorisations toujours bloqués par issue [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).

**Code release préservé** : après une tentative de patch YAML défectueuse, ancien workflow restauré, nouveau garde documentaire construit en script shell avec tests Git temporaires (refus si changement de code/workflow/SQL ou commit non descendant), branché à la CI et validé sur source `ec8c191258136777c53585e282ce99f00d020da9`. Les nouveaux fichiers `scripts/ops/verify-docs-only-forward.sh` et `.test.mjs` sont dans GitHub. Les derniers commits du correctif : `a9e8d45066a8835174fc71fa887ed73ff094ada9` (invalidé et restauré), `ca99ab6d2df79881466b93ca5d02b66525973f73` (test initial restauré), `f8add14157279a6ce6dbc06678beb01d5b4b6888` (workflow restauré), `399ebf841f0ba1a36b27ad70bd27676ddcf9971b` (test restauré), `a5476c36becea89a911451a952da0687e54514ef` (nouveau garde), `028792e33159be764999ae6b5acb5726cf9bbfa1` (workflow valide), `19114073f3cb693469a10c195dc0c30f07bf2b5d` (tests), `ec8c191258136777c53585e282ce99f00d020da9` (CI intégrée et verte). Un commit **documentaire seulement** suit, lire `main` pour son SHA exact.

**Blocages** : issue #15 d'attente Actions fermée après 3/3 CI verts. Issues #13 et #14 toujours ouvertes, dépendent de Matt ou de l'accès à la vraie infrastructure/aux vrais opérateurs. Aucune modification DNS/MX, pas d'envoi externe, achat, paiement ou mutation d'une base commerciale. Après autorisations, prouver directement source+config sur HTTPS, puis seulement déclarer une version LIVE. Une déclaration « 100 % terminé d'après GitHub+Drive » est inexacte actuellement.

**Relève Google Drive** : https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit. Lire les décisions existantes et les issues avant toute reprise.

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

## Relève immédiate (2026-12-06) — ajouter avant tout autre code

Source actuelle avant commit documentaire : `6e6ddbc7593c6a6b36aa13a637c52a7ef7bf9139`. Le benchmark officiel **LiquidSpace Montréal** est documenté dans `docs/COMPETITOR_LIQUIDSPACE_2026-12-06.md`. Fonctionnalité ajoutée : liens sauvegardables et partageables pour recherches à 7 critères, bilingues et sans paramètre sensible, avec reconstitution du filtre à l'ouverture et repli si le presse-papiers est interdit. Aucun fournisseur, paiement, compte ou courriel n'a été ajouté. Code : `src/lib/search-permalink.ts`, `src/components/site/LocationCards.tsx`, `src/i18n/listings.ts`, `scripts/verify-search-permalink.test.mjs` et `.github/workflows/cowork-preview-verify.yml`.

**Preuves** : code poussé sur `main`; la CI exacte [47666484902](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47666484902) est `pending` avec zéro job au dernier point de contrôle, donc ne pas déclarer cette fonctionnalité validée par CI. CI antérieure 47661815555 **3/3 verte** pour ancien SHA, non applicable au nouveau code. Issue #15 documente le blocage de planification et l'ancien run 47666320695 encore `in_progress` sans étapes. Les domaines LIVE n'ont pas été redéployés; leur ancienne empreinte et le NXDOMAIN/HTTP418 de #13 persistent d'après les derniers relevés. Les données commerciales restent non vérifiées dans #14.

**Commits produits pendant la reprise, ordre :** `823ee736bce66a14d48e1a219a4bb63312d39170` (WORKLOG active), `425e6f53853a80669765ffe6f31680434fb6b56e` (URL), `087b016945b42877e4bb71480d2ddd0b8e2b7524` (typage), `9bd0068154605464f2a748469cb6a37808787979` (tests), `f85a2c1b352b8f1a74e0b0b9ead01dd8a4b10952` (FR/EN), `c2aaf1e10b84f1c8bae635570f5f65dd4880b95d` (interface), `28953ac8088cc18b19927472fce65c3bf270b4b7` (CI), `83419abe4616094419d1dc029da03435711f2141` (benchmark), `6e6ddbc7593c6a6b36aa13a637c52a7ef7bf9139` (nettoyage). Le commit documentaire final est postérieur; lire GitHub `main` pour son SHA.

**Suite sans redemander les décisions connues :** résoudre l'exécution CI actuelle selon #15; obtenir autorisations Matt distinctes pour DNS et routeur, puis preuve du manifeste sur le vrai HTTPS, avant activation de ce qui dépend des données/fournisseurs d'après #14. Aucun envoi externe ni achat sans oui de Matt par item. L'absence d'une preuve doit être notée, jamais dissimulée.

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

# CO-WORK — Latest LIVE handoff, 2026-12-06

**HEAD source before final documentation:** `87ad11eac3d372f16793f6e01a0e4e6f140ea15f`. **Green CI:** [47661815555](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815555) 3/3 jobs actually passed. **Latest automatic deploy:** [47661992986](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661992986) failed safely at `preview.co-work.ca ENOTFOUND` before branch sync or webhook. No new live release attested, no consumer or commercial activation.

**New read-only original-host probe:** `scripts/ops/verify-cowork-origin-live.mjs` pins the historically reviewed/apex currently corroborated origin IP `31.220.96.134` only after all seven DNS queries agree; `curl --resolve` retains HTTPS SNI and certificate verification, no insecure mode or credentials. Synthetic test file `scripts/ops/verify-cowork-origin-live.test.mjs` passed 3/3 locally and in the static CI. The existing read-only live workflow now also attempts CO-WORK-only config GET using *already stored* config secret, if present, and checks apex/www manifests; it performs no mutations. Every request is bounded and read-only.

**Live audit evidence:** [47661815637](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47661815637) reported 7/7 apex A consensus `31.220.96.134`; preview DNS still not verified (previous public/authoritative NXDOMAIN). Forced-SNI preview TLS VERIFIED but `/`, `/healthz`, `/__release.json` each **HTTP 418**; no version available on preview. Public `co-work.ca` and `www.co-work.ca` returned safe illustrative/noindex HTML with manifest sourceDigest prefix `83b3c48c713f`, whereas current expected is `29cc61ea1e44`. Latest app config GET with deployment token HTTP403, config token unavailable. No current Coolify router identity, image ID or port mapping verified.

**New source commits pushed, oldest to newest:** `2657bf7b318ed47ab182773e7f20dc71e1789ed9` (claim), `9fcebae9b6cb3c7c414742a8f8fd9d5f7981ba0d` (probe), `4586d2d78c7c55e259a488df0ca001698ca8076f` (tests), `a00d2b683dc6d77ff661d6ff99ee093ce10ddeeb` (read-only workflow), `00ed4ce0905faf155b0ff05af2bb4b7587a49226` (CI tests), `cf47faf9202732775aa0903c68c94b5d20742c0f` (TLS/health responses), `2cb15895bc3d595098c36d01987376ce8afa68b0` (header parsing), `87ad11eac3d372f16793f6e01a0e4e6f140ea15f` (app config read-only and live apex release test). Final docs-only commit will be newer; fetch main HEAD to obtain real SHA.

**Blocked #13:** preview DNS record absent **AND** direct-origin HTTPS 418; separate item-level Matt approvals needed for preview-only DNS restoration and app-only Coolify domain/router changes, after target/zone/backup/rollback validation. #14 separately protects original-site backup/restore, email MX (observed pointing at the apex), real offices/rights, tenant API and TAKATAK V1 Auth before any commercial activation. No real messages/emails/SMS, purchases, production DNS/MX, billing or customer data writes took place.

**Exact next authorized workflow:** obtain two discrete Matt approvals; operator with verified DNS zone and existing Coolify resource access corrects *only* the preview hostname/HTTPS route, preserving root/www/mail. Confirm fresh public DNS and same-host HTTPS exact sourceDigest, independently reviewed buildConfigDigest `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`, schema2 previewSafe/noindex before running or claiming a release; if not already live use guarded exact-green-CI deploy. Do not declare 100% while #13/#14 open.

**Google Drive mirror:** https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit. **This documentation-only commit uses [skip ci]**; no executable source change after the 3/3 green run.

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
# Current handoff — December 5, 2026 (final verification)

**Last completed:** repository code and native-preview release workflow hardened, structural regression tests added, exact app source `dc80d830e90b6b0f7f670e781bd52436ebcf759f` validated by 3/3 real GitHub CI jobs in [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421). Complete previously pushed code/test/docs SHA chain is in the prior 2026-12-05 entry below. **Final deploy [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) failed** because preview hostname returned `ENOTFOUND` on all 36 HTTPS probes, even though webhook POST **succeeded**. No new image was independently attested. GitHub issue [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) updated with exact logs and retitled for DNS, commercial gates tracked separately in [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14). No public cutover or TAKATAK production changes.

**Files modified this documentation-only final checkpoint:** `docs/AGENT_HANDOFF.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`, `WORKLOG.md`. The previous tested app-source SHA is `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; obtain the new docs-only commit SHA from `main` GitHub after this atomic write. Message includes `[skip ci]` deliberately: there are **no additional executable source changes**, and rerunning the entire pipeline before DNS repair would trigger another pointless release attempt.

**Verification actually executed:** GitHub read back exact CI 47593828421 all three green; deploy job 47593989783 step-by-step logs showed an accepted webhook, then `preview.co-work.ca: ENOTFOUND` at attempts 1, 6, 12, 18, 24, 30, 36 and final release failure. External read-only web/container attempts also couldn't resolve the hostname; authoritative record target not independently determined here. No operator DNS/cloud settings or secrets were modified.

**Next precise action:** operator validates authoritative preview DNS, correct existing Coolify VPS2 app domain and TLS; update only approved preview record if independently authorized with documented rollback. Once DNS resolves, attest actual HTTPS schema2 release hash, reviewed native config hash and safe redirect/noindex on the matching same host. If native source is still old, inspect VPS2 Coolify build/deploy evidence and reattempt only through the gated workflow. Preserve commercial #14 constraints and never declare 100% without all required business/identity gates. Google Drive continuity mirror: https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit.

---

## Final December 5 release verification (2026-12-06 01:43 UTC)

- **Exact tested app-source SHA:** `dc80d830e90b6b0f7f670e781bd52436ebcf759f`; complete GitHub CI [47593828421](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593828421) **SUCCESS**: verify-static, verify-api and verify-db-isolation executed and passed, including new release workflow regressions, Nginx image, independent Fastify image and disposable PostgreSQL RLS.
- **Automated deploy run [47593989783](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/47593989783) FAILED after accepted webhook.** Exact source/CI gate, Coolify branch synchronization, dedicated target configuration, initial host probe and webhook POST all succeeded. Live preview attestation failed because `preview.co-work.ca` returned `ENOTFOUND` across all 36 checks, so no current source/build configuration or HTTPS route could be verified. The previous HTTP401 is not currently reproducible.
- **New active blocker:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) now tracks preview hostname DNS/HTTPS mapping, not historic webhook authorization. Check authoritative `preview` record, correct VPS2 target and TLS read-only before any scoped, approved preview-only DNS repair. Never guess an IP or modify production apex/www/MX. Original-site backup/real inventory/TAKATAK V1 Auth/tenant approvals remain independent [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14).
- **No live release proof or commercial launch claim.** Public-site DNS or customer/prod database mutations were not performed. All code SHA source files remain exactly as tested. This is a documentation-only update; its GitHub commit intentionally contains `[skip ci]` to avoid retrying a validated code build against an unresolved DNS host. Future source-code changes require new full CI.

---
# CO-WORK — CURRENT HANDOFF — 2026-12-05 (GPT-6)

**Repository / publish branch:** `takatakca/co-work.ca-montreal-launch` / `main`. **Before work:** main `eba0350423b969d2525a7fc5cd88bb1fcf2a7fb8`, Coolify tracking branch `ops/coolify-co-work-pilot-20261011` same SHA, no open PRs or issues. `AGENTS.md`, five canonical docs, `WORKLOG.md`, existing Google Drive handoff and last 3 CI/auto-deploy runs read before code modifications. Last worklog commit before this handoff: **`0da401231007f8636624b076dccf0acbb9e2b11a`**. This handoff's own commit is necessarily newer; read live `main` HEAD after it is pushed.

**Verified baseline (Nov 7):** all three `verify-static`, `verify-api`, `verify-db-isolation` jobs **PASSED with actual steps** on `eba035...` in [run 42378364973](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42378364973). Its [deploy 42378506543](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/42378506543) passed source/main/CI/resource checks and synced branch, but native preview HTTP probe observed **old source `fd79e4bd53c8...`** against required **`29cc61ea1e44...`**, then webhook POST failed **HTTP401**. Remaining preview attestation steps were skipped. Green source CI and synced branch **DO NOT** prove the current image is published.

**Root cause found:** the webhook URL/token still fails scoped Coolify authorization (operator-only GitHub secrets/VPS2 resource validation). Additionally, previous deploy workflow computed `--config-digest` from GitHub CI's *blank provider values*, producing `687a05656a5a80f2457bf76fa4d9dc908619c189b5e892c4934d7ad37d172635`, while a previously reviewed safe native VPS2 preview preserved two existing publishable browser provider values, with **buildConfigDigest `2e6a19a49bf9125ffc26907c85d4c9cf79ef41b732380e0a9d19796a3ef22cd6`** and `previewSafe=true`. Never print raw provider values or replace their config just to achieve a match.

**Source tasks completed and pushed:**
1. `41e333171943be68cb1333b3c248e8db0e3b96e4` — claimed active WORKLOG session.
2. `45801b821d2d2cc418827be9aff1841e3f0b5e8f` — updated `.github/workflows/cowork-main-auto-deploy.yml`: use the reviewed native config digest by default or explicitly reviewed `vars.COWORK_APPROVED_PREVIEW_CONFIG_DIGEST` SHA-256; keep exact main/3-job CI gates, existing approved hostname/UUID target and full same-host preview source+config attestation; fail with clear HTTP401/403 errors, no response body/token leak, truthful job summary.
3. `9302c6c2518648dcd1d265b20e37c0e9c5c092b5` — new `scripts/ops/verify-cowork-deploy-workflow.test.mjs`: structural regressions for pinned native build hash, mandatory CI jobs, resource-scoped secrets and no webhook-only success.
4. `a34a33c0a499f3396ae6563291fd90c872bb8c55` — require new regression in `.github/workflows/cowork-preview-verify.yml` static CI.
5. `70a5035e47b939ff7a9c3fd49f01bb0b1659bfda` — updated `docs/PROJECT_STATUS.md`.
6. `8640f6c6d31ce28e9124b950729a71f884180f51` — updated `docs/TASK_QUEUE.md`.
7. `179fecf115ed8dbb41e7f0aba7f7da2718c5ba2d` — updated `docs/DEPLOYMENT.md`.
8. `c6a6af2009262afd94f8568f078f17cd3077de96` — updated `docs/DECISIONS.md`.
9. `0da401231007f8636624b076dccf0acbb9e2b11a` — closed WORKLOG entry; no real new deploy claimed.
10. Handoff commit: resolve actual `main` SHA after this write, never invent a self-reference.

**Issues / non-code blockers:** [#13](https://github.com/takatakca/co-work.ca-montreal-launch/issues/13) tracks native scoped webhook 401 and exact preview source/config release, [#14](https://github.com/takatakca/co-work.ca-montreal-launch/issues/14) tracks original-site backup+restore, mail/MX/DNS, real office/pricing/image rights and owner-reviewed TAKATAK V1 tenant/Auth/lead API E2E. Historical #3–#5 and #11 closed **not_planned** on Nov 29 (not proven complete); CI runner #7 is resolved. No DB migrations, DNS/MX, customer data, provider/Auth credentials, billing, commercial feature switches or live VPS resources changed in this session.

**Verification conducted:** read actual green November CI and failed deployment job-step logs; re-fetched changed workflow and confirmed no CI bypass, no raw secrets, explicit 401/403 and both source/config checks. Read-only live URL retrieval via web and container DNS was unavailable: **not proof of an actual outage or successful deployment**. GitHub's latest December CI runs started as the new changes were pushed; verify the **exact final SHA** job results before any deployment claim. The four structural regression tests are committed to CI but must be executed by that CI before claiming pass. No local full repo checkout, npm build, Docker start or PostgreSQL/real identity integration was performed.

**Exact next action:** 1) re-fetch final `main`, three CI job steps, and dependent Coolify run. 2) If all three are green, verify the webhook status and actual `https://preview.co-work.ca/__release.json` schema2 sourceDigest, reviewed buildConfigDigest, `previewSafe=true`, noindex and safe relative HTTPS redirects. 3) If HTTP401 persists, owner/operator must validate only existing VPS2 `COWORK_COOLIFY_DEPLOY_WEBHOOK` and scoped `COWORK_COOLIFY_DEPLOY_TOKEN` / UUID; never log secrets or broaden permissions. 4) After real native publish, update full handoff/Drive with version, source and config hashes. 5) Keep public apex and commercial Auth/leads/bookings gated by #14. Never claim 100% without release and business evidence.

**Google Drive mirror:** https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit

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

Resume from `release/verified-cowork-20261107` and its PR. Main at review start: c097ff1d02f2fc2dff040f962bd12a35c99b3ba6. Reviewed documentation PR #8 ada3539494e870bb78d9250c65f0ec2bdc8ba661 and #9 b6d6e4097de18d87673e5e8ab849a8f905157c55; preserve them as dated records. Exact new commit and subsequent checks are recorded in the PR receipt, not self-referentially in this file.

Runner diagnosis is now evidenced: run 40740654561 originally failed before setup with GitHub's account-payment/spending-limit annotation. Read-only November usage showed included capacity, so one controlled retry was justified. That retry executed real steps: verify-static and verify-db-isolation passed; verify-api failed at `server/src/lib/cowork-auth.ts:38` with TS2353 (`cache` is absent from the pinned Node RequestInit). This supersedes the earlier assumption that no source failure could be diagnosed.

Rollback: the existing static image and private compose were retained; a network-isolated copy of the rollback image returned healthy `/healthz` and the identical previous release manifest, then the test container was removed. The live static container has no mounted persistent data. This is static-app recovery evidence only, not a MochaHost legacy-site or shared V1 database backup.

No public commercial launch: #3–#5 remain open. No original customer data, V1 production schema, DNS/MX, provider identity settings, real inventory, payment or email changes. Preview inventory/Auth/leads/API must stay disabled. A generic HTTP 200 or skipped deployment step never counts as release proof.

Local backend verification: frozen npm install, Prisma client generation, Node22 typecheck, synthetic unconfigured Fastify HTTP test and production TypeScript build passed. The local test used `node --import tsx --test` because the tsx CLI IPC socket is unavailable in this environment. No production database/provider was contacted. Full GitHub PostgreSQL/static/API jobs for the corrected integration remain required before merge/release.

Signed: Codex — ChatGPT Work.

---

# CO-WORK.CA — Agent handoff

**Updated:** 2026-10-28 UTC. **Repository:** `takatakca/co-work.ca-montreal-launch`; **branch:** `main`.
**Mandatory on resume:** read `AGENTS.md`, `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md`. Query GitHub HEAD and CI again. No competing PR was open at start.

## Latest intervention — 2026-10-28, browser bearer transport and GitHub/Drive reconciliation

**Session identity and scope:** ChatGPT GPT-6, directly authorized `main`. Repository `takatakca/co-work.ca-montreal-launch`. Last actual source SHA at start `79d02604c09132369a957190acd9cc3b1558d7f9`; branches unchanged (`main`, `copilot/fix-code-errors`, `ops/coolify-co-work-pilot-20261011`, `ops/cowork-native-vite-validation-20261012`); no open PR. Existing `AGENTS.md`, `WORKLOG.md` and all five canonical docs read before modification. Issues #3, #4, #5 and #7 remain open. No concurrent agent edits observed.

**Google Drive note:** A search did not identify a clearly named preexisting CO-WORK agent handoff. Created a dedicated [CO-WORK technical continuity document, 2026-10-28](https://docs.google.com/document/d/1_she7F-30qJts-N2kRaUc04pHlycixNMDb2YocsfVdg/edit?usp=drivesdk), and filled it with verified initial SHA, issue/CI status, explicit blocked publication, this session's pushed SHA sequence and focused test evidence. Did not modify KLEAN or another agent's Drive notes. Keep this document aligned with GitHub handoff; **GitHub remains source of truth.**

**Completed implementation:**
- `src/lib/api.ts` — authenticated browser API requests explicitly use `redirect: "error"`, `credentials: "omit"`, no-store token requests, canonical bearer only (strip caller-supplied `Authorization` first); reject non-JSON, malformed JSON or bodies over 256 KiB; do not display upstream redirect URLs or network exception text.
- `scripts/verify-api-client-transport.test.mjs` — seven synthetic tests exercising the checked-in TS client through TypeScript transpilation and isolated VM: no backend => no request, canonical bearer beats forged headers, forged header without token removed, redirect/network leak fails closed, HTML proxy response denied, oversized and malformed JSON denied, bounded provider error. No live network, production token or customer data.
- `.github/workflows/cowork-preview-verify.yml` — static CI now executes this test after `npm ci`; no jobs or required release gates removed.
- `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md` — synchronized with fresh evidence and Drive note.

**Exact source/CI/docs commits pushed in order:**
1. `7a7726ac87f52fc8a6efa2d53ab8bd03b78fe3a9` — claim worklog and Drive handoff.
2. `5992dded3be72d7d976ff84149eb7a3c4cdc03be` — API redirect/cookie/json safety.
3. `c5309055e7b4b7880cbe3aa1b2dd0dde9af74c85` — synthetic HTTP transport test.
4. `d3a9f2a9f67a61b53a6055048f3702de831d715b` — deterministic VM realm comparisons.
5. `deb6f7c991cd9a76911144ad05aec2da4ca40d25` — include transport test in CI.
6. `39c7fb74c8d1c28e22a3245b16cfb2e897f1bd84` — strip forged authorization when token absent.
7. `81433e5a22dc6c634857bf13bcfb9065ac22bd54` — regression for unauthorized headers.
8. `647d419d9bb757900b13981d94ab433073b41bfb` — verified project status.
9. `9764412de950a021a8443e391fa3b70abc70a4e6` — persistent task queue.
10. `4ef1bbe09214d6927a2ea84702af30232ca192b0` — deployment runbook test command.
11. `4a2b380c1ffa149b3b8d12190877a4d88a2a7619` — architecture and CI decisions.
12. `b9985b8b3e6051b8c0c5f3f6d3cec095e8048736` — close WORKLOG after checks.
This handoff commit itself will be newer; get its immutable SHA by reading GitHub `main` after the write rather than referring to itself.

**Verifications actually performed:** GitHub re-read changed `src/lib/api.ts`, test file, CI YAML and verified bearer/redirect/content limits and 7 test registrations. Local Node.js **22.16.0** with TypeScript transpilations ran a **manually reconstructed isolated mirror** of the updated module and **7/7 focused synthetic tests PASS**. This is **NOT** a complete checked-out private repo test, npm ci, Vite/TypeScript full build, DB/RLS test, image build or authenticated browser E2E. Attempted container `curl` for private GitHub source, but resolver could not resolve github.com. The production website `https://co-work.ca/` is publicly readable and displays illustrative/no-booking disclaimers; public and preview `/__release.json` endpoints were not accessible to the read-only web fetch, so **no current source version can be attested.**

**Exact CI and deployment:** latest reviewed `main` before closing worklog `4a2b380c1ffa149b3b8d12190877a4d88a2a7619` CI [40740449936](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/40740449936) failed all three jobs `verify-static`, `verify-api`, `verify-db-isolation`, each **zero steps**, with dependent deploy skipped. Running jobs had already been zero-step since 2026-10-15. Coolify tracking branch `ops/coolify-co-work-pilot-20261011` still `1d545bffa19098ee291a451b3c34e327913890f8`. **No new actual deployment executed or validated.** Verified fresh cross-repo distinction: private PPPMTL [40660324160](https://github.com/takatakca/pppmtl/actions/runs/40660324160) **succeeded with two jobs of 11 recorded steps** on 2026-10-28; ON2GO and PROMOHAVANA private jobs still show zero-step failures. This refutes an absolute claim that all private TAKATAK repos are currently blocked. Issue #7 received a corrective diagnosis comment.

**Access/evidence required:** operator-controlled GitHub repo Actions runner policy and account billing/usage/eligibility or GitHub Support. Old MochaHost backup + isolated restore, mail/MX and legal office/price/photo approval (#3), old user mapping (#4), and TAKATAK V1 restricted tenant API/identity and DB grants (#5) remain blockers. Never disclose secrets or change production DNS/DB/clients or create paid resources to work around them.

**Exact next action for following agent:** re-fetch latest `main` SHA, issue #7, last CI jobs and this handoff, read the Drive mirror. If CO-WORK CI still fails before job setup, **do not blindly retry or bypass required tests**; have owner inspect exact repo settings and Actions private billing/runner policy. Meanwhile continue safe independent source/test work and keep notes. Once all three jobs actually pass at the exact current SHA, permit existing gated Coolify webhook, then verify preview `/__release.json` schema 2 exact source/build-config digests and `previewSafe=true`. Public co-work.ca/www remain separately gated by #3 and identity/tenant readiness by #4/#5. Record every SHA on main and in Drive; don't claim 100% completion without live evidence.

---

## Latest intervention — 2026-10-16, canonical tenant staff Auth and legacy-admin isolation

**Last completed source task:** harden canonical TAKATAK V1 staff bearer validation and replace legacy CO-WORK admin permissions with server-verified, tenant-scoped entitlement. Historical customer/user records remain untouched; no production schema or permission changes. Main commit immediately before this handoff: `91fd86d119ceaaed06a49b146f6ea165bfe625a4` (worklog closure). The commit recording this handoff is newer by definition; re-fetch its exact SHA.

**Current task and external blocker:** GitHub-hosted Actions execution on private repositories must be restored, tracked in [issue #7](https://github.com/takatakca/co-work.ca-montreal-launch/issues/7). Exact-previous-HEAD static CI run [38953048643](https://github.com/takatakca/co-work.ca-montreal-launch/actions/runs/38953048643) failed `verify-static`, `verify-api`, `verify-db-isolation`, each with `steps: []`. The dependent Coolify run skipped. **Do not retry without new runner/eligibility/billing evidence or bypass full CI.**

**Files changed this session:**
- `server/src/lib/cowork-auth.ts`: strict `redirect: manual`, no-store provider verification, provider redirect/429/5xx fail closed; no legacy Auth fallback.
- `server/src/routes/cowork.ts`: `GET /api/v1/cowork/me/access`, canonical user verification + isolated tenant `staff_memberships` check, `Cache-Control: no-store`.
- `server/test/cowork.integration.test.ts`: synthetic admin/staff entitlement 200, outside-tenant and unentitled 403, anonymous 401, unsafe provider redirect/429 503, never copy provider credentials.
- `src/lib/auth.ts`: staff navigation resolves through tenant role API with verified active session, never `public.user_roles`.
- `src/routes/admin.leads.tsx`: delete legacy public role/lead query and write fallback; fail closed when real CO-WORK tenant API and TAKATAK Auth are not authorized.
- `src/hooks/use-session.ts`, `src/components/site/AuthCallback.tsx`: no browser session bootstrap or OAuth callback exchange while Auth is disabled on preview.
- `scripts/verify-takatak-v1-boundary.mjs`: existing GitHub CI script now checks no legacy frontend role/lead usage, tenant access API and preview Auth gates.
- `WORKLOG.md`, `docs/PROJECT_STATUS.md`, `docs/TASK_QUEUE.md`, `docs/DEPLOYMENT.md`, `docs/DECISIONS.md` and this handoff updated.

**Verification executed:** GitHub connector re-fetched all changed source and verified **10/10 static source assertions** for forbidden legacy table queries, scoped role API, preview guards, integration test cases and provider redirect behavior. This was a read-only **source inspection**, not a transpilation, `npm ci`, Vite/TypeScript build, Node/Fastify/PostgreSQL RLS test, actual browser run or Docker health check. Repository checkout via container failed because external `github.com` DNS was unavailable. GitHub CI runner still fails before first step and logs are unavailable. Previously demonstrated three-job green commit remains `1d545bffa19098ee291a451b3c34e327913890f8` on 2026-10-14, run `38614632415`.

**Deployment truth:** Coolify tracking branch `ops/coolify-co-work-pilot-20261011` still points to **`1d545bffa19098ee291a451b3c34e327913890f8`**. No evidence that `preview.co-work.ca` or public apex/www serves this newest source or its schema-2 static+build-config digest; attempts to read `/__release.json` via web retrieval tool were inaccessible. Neither a job labeled `success` with skipped steps nor a legacy webhook success attests a release. No DNS/MX, old MochaHost account, real customers, Supabase tenant production schema, provider secrets or billable projects were changed.

**Needed authorized external evidence:** GitHub private Actions account billing/usage/permissions/support case for issue #7; recoverable independent legacy MochaHost file+SQL backup and restore, office claims/photo/price rights, safe MX routing and release approval for issue #3; old user/Auth provider reconciliation for issue #4; TAKATAK V1 tenant staff membership and restricted DB role for issue #5. Do not expose passwords/tokens, create paid Supabase projects, or declare customer data ready.

**Exact next action:** 1. Re-read `main` SHA and three required jobs; if all zero steps, investigate owner-controlled GitHub private Actions spending/eligibility or support rather than rerunning blindly. 2. After runners are restored, run three required CI jobs including new SQL/frontend boundary regressions and synthetic tenant/Auth E2E. Fix any real code failures without weakening gates. 3. Only after green exact-SHA CI, run existing gated Coolify branch sync/webhook and attest the preview's **schema-2 source and build-config fingerprints** and `previewSafe=true`. 4. Keep apex/www gated on independent old-site restore, mail/DNS, real inventory and owner approval; commercial Auth/lead use must pass independently. 5. Update `WORKLOG.md` + this handoff with each actual result.

---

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
