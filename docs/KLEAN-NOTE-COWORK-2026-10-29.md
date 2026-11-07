# KLEAN — co-work — note de travail — 2026-10-29

Projet 6/10 : co-work.ca-montreal-launch — client co-work.ca — repo takatakca/co-work.ca-montreal-launch.
Agent : KLEAN. Lecture seule pour toute la vérification. Aucun code poussé, aucun merge, aucun déploiement, aucun secret touché.
Aucun mot de passe, code ou secret dans cette note.

## Entrepris

- Vérification en lecture seule de l'état GitHub du repo (main, issues ouvertes, cause du blocage CI de l'issue #7, workflows, PR ouvertes).
- Préparation d'une proposition exacte de déblocage (voir ci-dessous) — sans pousser de code.
- Dépôt de cette note dans Google Drive (dossier « 00 — Opérations TAKATAK ») et dans GitHub (docs, via branche + PR, jamais de push direct sur main, jamais de merge).

## Vérifié (faits GitHub, 2026-10-29)

- **Main actuel : `c097ff1d02f2fc2dff040f962bd12a35c99b3ba6`** — commit « docs(co-work): preserve 2026-10-28 GitHub Drive continuity, commit chain and blocked release evidence », 2026-10-28 17:57:52Z, auteur TAKATAK MARKETING.
- **0 PR ouverte** dans le repo.
- **4 issues ouvertes :**
  - **#7 — CI blocked: all GitHub-hosted Actions jobs fail before setup, logs BlobNotFound** — OPEN, mise à jour 2026-10-28 17:55:38Z, 3 commentaires. C'est le bloqueur CI.
  - **#5 — CO-WORK backend: connect isolated cowork tenant schema to existing TAKATAK V1 Supabase safely** — OPEN, mise à jour 2026-10-12.
  - **#4 — Vendor exit: replace remaining Lovable auth/build dependencies only after verified identity migration** — OPEN, mise à jour 2026-10-16, 1 commentaire.
  - **#3 — GO-LIVE GATE: backup old co-work.ca and verify office preview, content, DNS and rollback** — OPEN, mise à jour 2026-10-29 17:08:44Z, 7 commentaires. Reste bloquante pour la bascule publique (backup, MX, inventaire réel).
- **Cause réelle du blocage CI (#7), vérifiée dans le corps et les commentaires de l'issue :**
  - Les trois jobs `verify-static`, `verify-api`, `verify-db-isolation` échouent **sans aucune étape exécutée, avant même « Set up job »** ; la récupération des journaux retourne HTTP 404 `BlobNotFound`. Ce n'est **pas** une défaillance de code (compilation/test).
  - Diagnostic croisé du 2026-10-15 : les repos privés (co-work, pppmtl, on2goca, promohavanaca) échouaient tous avec `steps: []`, alors que les repos publics (takatak-v1, Alkao.ca) tournaient normalement — piste niveau compte : éligibilité/billing/politique des runners Actions pour repos privés, pas le code CO-WORK.
  - Correctif du 2026-10-28 : un run CI privé pppmtl a **réussi** (run 40660324160, 11 étapes exécutées), ce qui réfute l'hypothèse générale « tous les privés sont bloqués ». Mais le run CO-WORK 40740091800 a de nouveau échoué sur les trois jobs sans aucune étape. La cause se resserre donc sur **la politique Actions / l'éligibilité des runners propre au repo CO-WORK, ou une restriction d'usage/dépense du compte** — toujours côté opérateur, pas côté code.
  - Reproduction locale Node 22 (15/15, commentaire du 2026-10-16) : ne remplace pas le pipeline CI et ne prouve pas un déploiement.
  - Workflow vérifié sur main (`.github/workflows/cowork-preview-verify.yml`) : runners GitHub-hosted `ubuntu-latest`, étapes normales — aucune anomalie de définition trouvée dans le workflow.
  - Runs cités dans l'issue : 38774672513, 38774805014, 38775129336, 38775608128 (2026-10-15), 38844225209 (2026-10-16), 40740091800 (2026-10-28, dernier connu).

## Poussé

- **Aucun code.** Aucun merge, aucun déploiement, aucun secret touché.
- Cette note : déposée dans Google Drive (dossier « 00 — Opérations TAKATAK ») et dans GitHub en `docs/` via branche + PR (numéro de PR indiqué dans le rapport final de l'agent et ajouté ci-dessous après création).

## Proposition exacte (aucune correction de code)

Il n'y a **aucune correction de code à pousser** pour débloquer le CI : le workflow est valide, c'est l'exécution des runners qui ne démarre pas. Déblocage côté propriétaire, dans cet ordre :

1. Dans GitHub UI : vérifier repo Settings → Actions → General permissions, puis account Settings → Billing & Licensing → Actions (minutes privées incluses, spending limit, moyen de paiement).
2. Si non résolu : ouvrir un ticket GitHub Support avec le run 40740091800, les trois jobs sans étapes, et `BlobNotFound` sur les journaux.
3. Une fois les runners opérationnels : relancer le CI sur le SHA exact `c097ff1d02f2fc2dff040f962bd12a35c99b3ba6` et exiger les trois jobs verts.
4. Seulement après 3/3 verts, le déploiement preview Coolify gated peut publier (attestation `/__release.json`).
5. Interdits maintenus : ne pas rendre le repo public, ne pas retirer les jobs requis, ne pas forcer un déploiement pour contourner le CI.

## Blocages

- Issue #7 toujours OPEN : la cause exacte côté compte/repo n'est pas vérifiable sans accès aux paramètres du compte et de l'organisation (réservé au propriétaire).
- État CI exact sur le main `c097ff1` non vérifiable par outil (aucun outil de lecture des runs GitHub disponible) ; les avis courriel du 2026-10-28 sur le preview statique co-work n'ont pas été vérifiés depuis GitHub.
- Issue #3 (go-live gate) reste bloquante pour toute bascule publique de co-work.ca, indépendamment du CI.
- Issues #5 (backend Supabase) et #4 (sortie Lovable) toujours ouvertes.
- Le dépôt GitHub de cette note se fait par PR : merge réservé au propriétaire après revue.

Signé : KLEAN — 2026-10-29
