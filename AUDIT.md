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

## Étape 3 — Fondations + Étape 4 — Design system (2026-11-12, round 4)

**Livrables cette ronde** : génération complète des médias placeholders, premier build/validation exécutés, correctifs.

- Assets générés et vérifiés : 19 JPG EXEMPLE (produits/catégories/vu-à-la-boutique/og/hero-poster, 10–86 Ko) + apple-touch-icon.png 180×180 + hero.mp4 (10,00 s H.264 High yuv420p 720p, 61 Ko) + hero.webm (VP9, 100 Ko). Palette unique (anthracite/carbone/crème/orange). Mention « EXEMPLE — photo à remplacer » sur chaque visuel. Générateurs commités (`scripts/generate-media.ps1`, `scripts/generate-video.ps1`, 100 % natif Windows + ffmpeg hors dépôt).
- Bug trouvé & corrigé : produits.json contenait des IDs et chemins accentués (`EXEMPLE-survetement-noir-crème`, `exemple-survetement-gris-chiné`) violant la règle slug `^[A-Za-z0-9-]+$` → renommés ; chemins photos alignés (`exemple-body-poitrine-reve.jpg`, `exemple-chaussettes-crew-3paires.jpg`, `exemple-bandeau-headband-noir.jpg`).
- Bug trouvé & corrigé : `hero-poster.jpg` et `og-tenue-de-rue.jpg` générés mais jamais écrits (fonctions définies, jamais appelées) → appels ajoutés.
- Bug trouvé & corrigé : références `.webp` → toutes les pages en `.jpg` (un seul format, cohérent avec le générateur).
- Bug trouvé & corrigé : `validate.mjs` comparait config.js avec un préfixe GEN tronqué → toujours faux ; alignement exact (build déterministe). Ajout `--dev` : placeholders `[À COMPLÉTER]` = avertissement local ; **strict par défaut (Netlify) = échec** → impossible de publier avec des identités fictives.
- Bug trouvé & corrigé : apple-touch-icon référencé sans chemin (`apple-touch-icon.png` → 404) → corrigé en `assets/img/apple-touch-icon.png`.
- Bug trouvé & corrigé (sécu/process) : BOM UTF-8 ajouté par `Set-Content` PowerShell → cassait `JSON.parse` ; BOM retiré de tous les fichiers du dépôt ; écrire désormais avec `[System.IO.File]::WriteAllText`.
- Bug trouvé & corrigé : `<meta description>` catalogue imbriquait `{{STOCK_MAJ}}` → tokens non (doublement) résolus → description réécrite sans token ; titre mentionnait un fragment « à [À COMPLÉTER ville] » → corrigé en « Catalogue streetwear en stock, réservation WhatsApp ».
- Bug trouvé & corrigé (SEO) : sitemap.xml incluait des pages `noindex` et 404.html → build.mjs exclut désormais `robots=noindex` et page 404.
- Vérifié EN EXÉCUTANT : build OK (10 pages + 11 fiches article) · validation --dev OK · 12/12 pages répondent 200 (404 propre avec statut 404 et page personnalisée) · tous les assets clés 200 · aucune balise `{{TOKEN}}` résiduelle · sitemap/robots corrects.
- Limites connues : 400 occurrences `[À COMPLÉTER]` bloquantes en mode strict (par design — identités réelles requises avant mise en ligne) · INPI/EUIPO et Qualif C&C à valider · visuels EXEMPLE à remplacer.
- **Le serveur de prévisualisation (serve.mjs, port 4173) tourne encore dans le terminal** ; arrêté en fin de session si besoin.

## Étape 5 — Tranche /admin (Decap CMS) + migration JSON (2026-11-12)

- Décision d'architecture vérifiée auprès de la doc officielle Decap (collection `files`, formats YAML/JSON — le format montre que la racine doit être un objet) : **data/produits.json enveloppé sous la racine `{"produits": [...]}`** pour que le patron puisse éditer la liste en entier depuis /admin (le widget `list` impose un champ racine nommé). Propagation : build.mjs, validate.mjs, generate-media.ps1 déballent `.produits`. produits.js inchangé (array inline).
- Vérifié EN EXÉCUTANT : build OK, validation --dev OK après migration (12 articles, 11 actifs).
- `/admin` servi **en local** (Decap 3.17.3 épinglé, MIT, LICENSE incluse) — aucune dépendance CDN ni npm au runtime ; `admin/decap-cms.js` (4,86 Mo) + chunks, `.map` sources supprimés (51 Mo → 11 Mo sur disque). YAML de configuration vérifié par parseur (backend git-gateway, locale fr, collections boutique+catalogue).
- Serveur de preview : `/admin/` → 200, `decap-cms.js` → 200 (4 858 826 o), `config.yml` → 200.
- Nettoyage : `.venv-assets-lib`/`.pip-tmp` pip échoués (permission denied dans l'environnement sandbox) — génération d'images faite en GDI+ natif Windows, ffmpeg statique hors dépôt (workspace `.tooling/`, 64 Mo, jamais commité).
- Reste à faire pour activer /admin : activer Netlify Identity + Git Gateway, inviter le patron (voir README, section « Modifier le site »). **Non cliqué** : aucun service externe activé — en attente de ton accord.
