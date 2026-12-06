# Benchmark concurrent direct — LiquidSpace Montréal (6 décembre 2026)

**Un seul concurrent étudié : LiquidSpace.** Sources consultées en direct le 6 décembre 2026 :
- https://liquidspace.com/ca/qc/montreal
- https://liquidspace.com/s/montr%C3%A9al%20qc
- https://liquidspace.com/ca/qc/montreal/find-rent-startup-space
- https://em.liquidspace.com/faq

## Fonctions constatées sur le site concurrent

| Capacité | LiquidSpace (site officiel) | CO-WORK dans GitHub avant modification | Écart et traitement |
|---|---|---|---|
| Rechercher par quartier/localisation, type, nombre de personnes et commodités | Oui | Oui, `ListingFilters`, filtre déterministe `LocationCards` | Préserver et améliorer le parcours. |
| Comparaison des espaces | Listings détaillés par prix, capacité et caractéristiques | Oui, `CompareDialog` jusqu'à 3 espaces | Déjà présent dans le code, ne pas recréer. |
| Réserver par heure/jour, disponibilité réelle, tarification vérifiée | Oui | Non : inventaire, dates et offres commerciales encore non approuvés | **Interdit de simuler.** Un véritable API d'inventaire, calendrier réservé sans double-réservation, prix/offres contractuels et paiement conforme nécessitent propriétaires et données réelles. |
| Recherche sauvegardée et alertes pour les nouveaux espaces | Oui, recherches sauvegardées et alertes annoncées | État des filtres uniquement dans la mémoire React, perdu au rafraîchissement; aucune alerte | Ajout **réel dans le code** : lien URL bilingue de recherche sauvegardable comme favori et partageable, restauré après ouverture, sans compte ni envoi externe. Les alertes nécessitent une identité/consentement et un canal autorisé; pas de fausse fonction d'alerte. |
| Réservation et paiement confirmés | Oui, sur le réseau de partenaires LiquidSpace | Réservations volontairement bloquées et pas de données vérifiées | Ne pas activer avant approbation et contrôle direct. |

## Ajout implémenté (sans forfait, plugin payant, courriel ou dépendance supplémentaire)

- `src/lib/search-permalink.ts` : encode seulement les 7 filtres autorisés (texte, quartier, type, taille d'équipe, commodité, budget, tri), nettoie et borne les valeurs, n'inclut aucun jeton/callback URL existant et préserve le chemin FR ou EN.
- `src/components/site/LocationCards.tsx` : lit ces paramètres après hydratation; bouton « Copier le lien de recherche / Copy search link »; confirmation accessible et champ de copie manuel si le presse-papiers est indisponible.
- `src/i18n/listings.ts` : textes bilingues précisant que ce lien n'est **ni une réservation ni une disponibilité confirmée**.
- `scripts/verify-search-permalink.test.mjs` : vérifie la conversion aller-retour, les critères inconnus, le nettoyage de texte, le français, HTTPS et l'absence de propagation de paramètres sensibles; inclus dans la CI principale.
- Fonctionnalité **source uniquement** tant que la version exacte n'est pas servie en HTTPS et que les données physiques ne sont pas autorisées. Un composant de production ne vaut jamais un déploiement LIVE.

## Pas d'invention commerciale

Les trois bureaux et leurs prix actuels sont illustratifs, pas un inventaire commercial autorisé. `src/config/site.ts` laisse volontairement `VITE_COWORK_INVENTORY_VERIFIED=false`, les formulaires de leads/réservations, Auth, paiement et déclencheurs externes désactivés par défaut. Conserver ces garde-fous pendant l'intégration. Les gains concurrentiels sur le moteur transactionnel dépendent de l'inventaire physique, du consentement, du fournisseur d'identité TAKATAK V1, d'un backend relié à une tenancy validée et de l'autorisation du propriétaire, suivis dans l'issue #14.

## Blocage de publication indépendant du produit

Issue #13 : `preview.co-work.ca` NXDOMAIN sur les résolveurs publics et l'origine HTTPS identifiée renvoie HTTP 418. Le site principal sert une ancienne empreinte source. Aucune modification DNS, Coolify, courriel/MX, achat ou lancement commercial n'a été effectuée pour ce benchmark.

**Critère de finalisation :** seuls les rapports de builds et tests réels et les empreintes source/config servies directement par le domaine HTTPS permettent de déclarer une fonctionnalité LIVE. Tant que les issues #13 et #14 restent sans preuves de fermeture, « terminé à 100 % » serait inexact.
