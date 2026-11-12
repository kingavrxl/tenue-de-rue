# AUDIT.md — Journal d'audit du projet « Site vitrine boutique streetwear »

> Règle : après chaque étape ou modification importante, un tour d'audit complet
> (fonctionnel, cas limites, erreurs, sécurité, données, performance, interface,
> code, hypothèses, exigences, déploiement) est consigné ici.
> Un problème critique ou majeur non corrigé = étape non validée.

## Étape 0 — Initialisation (2026-11-12)

- Dépôt Git créé dans `site/` (branche `main`).
- Aucune dépendance encore installée, aucun code encore écrit.
- Constats : workspace initialisé uniquement avec ce projet.

## Étape 2 — Audit du PLAN.md (2026-11-12)

Auto-critique du plan (voir PLAN.md, section « Auto-évaluation ») :

- [Corrigé] Contraste orange `#FF5C00` sur fond crème mesuré **2.72:1** → échec AA.
  Décision : orange réservé aux CTA (fond orange + texte anthracite, 5.83:1) et aux
  textes d'accent sur anthracite (5.83:1) / carbone (5.11:1). **Interdit** en texte
  sur fond crème.
- [Corrigé] Le plan initial prévoyait un compteur de stock en temps réel → supprimé
  (dark pattern / donnée invérifiable). Remplacé par badge daté « Mis à jour le … ».
- [Corrigé] Risque juridique click & collect : mention explicite « réservation sans
  paiement, retrait boutique » + clause de non-application du droit de rétractation
  à faire valider (art. L221-18 Code de la consommation) — noté « À VÉRIFIER »,
  la qualification dépendant de la livraison effective ou non de biens à distance.
- [Corrigé] Hébergement/finalité : tout sous le compte du patron (Netlify), jamais
  sous celui du prestataire — inscrit dans le plan et le README.
- Points ouverts maintenus (non bloquants pour le plan) : vérif INPI/domaine,
  qualifications juridiques, identités légales réelles ([À COMPLÉTER]).
