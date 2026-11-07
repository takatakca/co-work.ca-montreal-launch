# KLEAN — Déploiement 4/10 — co-work.ca — 2026-10-29

Mission déploiement KLEAN 4/10, 2026-10-29 vers 17:14 EDT. Signé KLEAN. Aucun secret, mot de passe ou code dans cette note. Aucun fix code : aucun fix code ne débloque #7.

## Carte de déploiement — co-work.ca

- Cible : Coolify, application co-work-web-production, PREVIEW GATED — pas de bascule publique.
- Main vérifié inchangé : c097ff1d02f2fc2dff040f962bd12a35c99b3ba6.
- Config présente en code : .github/workflows/cowork-preview-verify.yml (jobs verify-static, verify-api, verify-db-isolation, runners ubuntu-latest), Dockerfile.coolify, /healthz, attestation /__release.json, preview noindex.
- Auto-déploiement activé : NON, et il ne doit pas l être avant les étapes ci-dessous.
- PR #8 : OUVERTE, non mergée dans cette mission (état unstable dû au bloqueur CI #7 ; contenu vérifié docs seulement : docs/KLEAN-NOTE-COWORK-2026-10-29.md, 53 ajouts, tête ada3539, base c097ff1).
- Issues ouvertes re-vérifiées : #7 (bloqueur CI) et #5 (backend tenant Supabase TAKATAK V1) relues en direct ; #3 (GO-LIVE GATE) relue en direct, toujours ouverte ; #4 (sortie Lovable) ouverte selon la note de vague PR #8.
- Checklist propriétaire exacte, dans cet ordre : (1) repo Settings -> Actions -> General : permissions/activation. (2) account Settings -> Billing & Licensing -> Actions : minutes privées, spending limit, paiement. (3) Sinon ticket GitHub Support avec le run 40740091800, trois jobs sans aucune étape (avant même Set up job), logs 404 BlobNotFound. (4) Runners opérationnels : relancer le CI sur c097ff1, exiger 3/3 verts. (5) Seulement après 3/3 verts : preview Coolify gated avec /__release.json. (6) Indépendamment du CI, fermer la gate #3 avant toute bascule publique : backup MochaHost vérifié avec restauration testée, preview vérifié, contenu, DNS, MX, rollback ; #5 et #4 selon leur périmètre. (7) Interdits : ne pas rendre le repo public, ne pas retirer les jobs requis, ne pas forcer un déploiement.
- État en ligne réel : co-work.ca/faq/ répond avec un aperçu preview (listings illustratifs, formulaires non ouverts) — NON VÉRIFIÉ comme déploiement de c097ff1 (aucun SHA /__release.json sur cette page publique), bascule publique BLOQUÉE par #3.

## Alkao (rappel, repo distinct)

- Main 9e2a8382 après merges #103/#104 et fermeture #53 sans merge dans cette mission ; auto-déploiement en code oui, activation Coolify non vérifiable par KLEAN ; déploiement en ligne non confirmé (aucun SHA affiché).

Signé : KLEAN — 2026-10-29.
