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

## Étape 2 — Vérifications externes (2026-11-12, round 2)

Recherche de preuves réelles AVANT validation du plan :

- **Domaines (RDAP officiel nic.fr / verisign.com)** : district.fr PRIS (2007, parké forsale) · district.com PRIS (2002, Afternic) · mouvement.fr PRIS (Les Éditions Secondes) · mouvement.com PRIS (OVH 1998) · **tenue-de-rue.fr LIBRE** · **tenue-de-rue.com LIBRE**.
  → Recommandation branding révisée : A ne tient pas ses domaines ; **B TENUE DE RUE devient la reco** (SEO FR fort en bonus). PLAN.md mis à jour. INPI (classe 25) reste à faire vérifier par le patron — aucune affirmation de disponibilité INPI n'est faite ici.
- **Mixkit** : licence confirmée lisible — chaque item a sa propre licence (Free vs Restricted License) ; CGU à re-vérifier item par item au téléchargement, capture archivée. Pexels et Pixabay : pages de licence inaccessibles via notre connexion (403 anti-bot) → signalé « À RE-LIRE au téléchargement », URLs consignées dans le README à venir.
- **Droit de rétractation (art. L221-3 / L221-18 Code de la consommation)** : Légifrance inaccessible depuis cet environnement (403) ; qualification juridique click & collect renvoyée à « À VALIDER avec avocat/expert-comptable » — non tranchée par nous, conformément au brief.
- **web_search** : endpoint en échec (401, configuration côté utilisateur) — les vérifications ont été faites par web_fetch sur sources primaires (RDAP officielles) uniquement.
- Aucun code écrit : le plan attend ta validation ; ces vérifications réduisent le risque n°1 (le nom) avant que tu valides.
