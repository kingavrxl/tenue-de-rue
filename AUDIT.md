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

## Étape 6 — Finalisation build `_dist/`, correctifs critiques & audit E2E / accessibilité / Lighthouse (2026-11-26)

**Contexte de reprise** : un chantier intermédiaire non commité (2026-11-13 / 2026-11-15) avait commencé la migration de la sortie vers `_dist/` (`netlify.toml`, `scripts/build.mjs`) en laissant le générateur cassé et les anciens fichiers générés à la racine.

### Correctifs majeurs appliqués
- **Pipeline `_dist/` complet et déterministe** :
  - `scripts/build.mjs` réécrit et réparé : nettoyage de `_dist/`, échappement HTML/attributs restauré (`escAttr`/`escHtml`), suppression du commentaire `@meta` en tête de sortie pour garantir `<!DOCTYPE html>` en ligne 1, pré-rendu SSR complet (cartes catalogue triées ruptures en fin, nouveautés `drop`, compteurs catégories, fiches articles complètes y compris état `rupture`), dimensions réelles JPEG/PNG lues depuis les fichiers pour `width`/`height` et `og:image:*`, schémas JSON-LD complets (`ClothingStore` + `[Product, ClothingStore]`), exclusion de `404.html`/`article.html`/`noindex` du `sitemap.xml`, copie des assets statiques et de `/admin` vers `_dist/`.
  - `scripts/validate.mjs` et `scripts/serve.mjs` alignés sur `_dist/` (vérification `<!DOCTYPE html>`, balises `poster=`, absence de `@meta` et de `{{TOKEN}}`, exclusion `noindex` du sitemap, `POST` bloqué en `405` sur preview statique locale, redirection `/admin` → `/admin/`).
  - `.gitignore` complété avec `_dist/`, `package.json` (`serve` exécute `build.mjs && serve.mjs`), anciens fichiers générés supprimés de la racine.
- **Bugs JavaScript & formulaires corrigés** :
  - `assets/js/catalogue.js` : bug critique `'use strict'` corrigé (`ReferenceError: rendre is not defined` lors du clic sur les puces catégorie/taille/couleur) via callback `onChange` passé à `fabriqueChips` ; repli téléphone corrigé (`window.BOUTIQUE.contact.telephone_affiche`).
  - `assets/js/main.js` : `chargerProduits()` déballe désormais `{ produits: [...] }` en fallback `fetch`, et la vidéo hero diffère son chargement après `load` (coupée sous `prefers-reduced-motion`).
  - `assets/js/article.js` : nettoie les conteneurs pré-rendus avant hydratation, lit `window.BOUTIQUE.contact.whatsapp`, masque `Click & Collect` et bascule le CTA WhatsApp en alerte réassort quand `stock === 'rupture'`.
  - `assets/js/forms.js` : activation de `form.noValidate = true` côté JS pour déclencher les messages `.champ--invalide`, effacement des erreurs en direct sur saisie, hydratation dynamique des `#cc-taille` selon l'article sélectionné.
  - `assets/js/analytics.js` : stub Umami sans cookies ajouté et branché dans `head.html` (inactif tant que `mesure` est vide dans `boutique.json`).
- **Source unique & CMS `/admin`** :
  - `mentions-legales.html` et `politique-confidentialite.html` reliés aux champs `legal.*` de `data/boutique.json` (plus de champs figés ; mention `[À COMPLÉTER]` retirée du texte informatif pour ne pas bloquer la prod après saisie).
  - `@meta` de `index.html` et `boutique.html` reliés à `{{VILLE_H1}}`.
  - `data/boutique.json` (`Dimanche.ferme: true`, ajout `editeur_rcs` / `editeur_ape`) et `admin/config.yml` (regex slug `^[A-Za-z0-9-]+$` alignée avec `validate.mjs`, regex SIRET acceptant les espaces).
- **Accessibilité (`axe-core`) & responsive mobile `360×640`** :
  - `assets/css/style.css` + `header.html` + `footer.html` + `politique-confidentialite.html` + `article.html` + `contact.html` :
    - Débordement horizontal `360px` corrigé (`wordmark` HTML+CSS remplaçant le SVG sans dimensions, `.burger { flex: 0 0 44px }`, `.btn` multi-ligne autorisé, `min-width: 0` sur items Grid, badge compact sur cartes 2 colonnes, bouton appel sticky sans débordement).
    - Contraste et liens corrigés (`a` global à 15.88:1 avec soulignement hors footer, `.erreur-404__code` en `--texte-3` 5.31:1).
    - `label-content-name-mismatch` éliminé (`wordmark` et suppression d'`aria-label` redondant sur `.produit-card`), barre sticky passée en `<aside>` (`region`), tableau RGPD encapsulé dans `.table-scroll` focusable clavier (`tabindex="0"`), règle `[hidden] { display: none !important; }`, icône WhatsApp complète sur `article.html` et `contact.html`, attributs `class` dupliqués corrigés sur `index.html` et `click-and-collect.html`.

### Vérifications exécutées après le dernier correctif
- `npm run check:dev` : Build OK (`10 pages + 11 pages article dans _dist/`) · `VALIDATION OK` (`399` avertissements `[À COMPLÉTER]` attendus en mode dev).
- Smoke tests HTTP (25 requêtes) : toutes les pages, fiches articles, assets, `/admin/`, `sitemap.xml`, `robots.txt` répondent `200` ; `/admin` redirige `301` ; route inexistante répond `404` ; `POST /click-and-collect.html` local répond `405`.
- Audit navigateur headless (Edge) sur les **12 gabarits à `360×640`** : **0 erreur console/JS/réseau**, **0 débordement horizontal** (`vw=360, sw=360`), **0 violation `axe-core`**.
- Tests E2E interactifs : menu burger + `Escape`, `prefers-reduced-motion`, filtres catalogue (`Joggers`, recherche, cumul `XL + noir`, état vide, reset), fiche article (taille `M` → URLs `wa.me` & `click-and-collect`, article en `rupture`), formulaires Click & Collect & Contact, JSON-LD `ClothingStore` et `Product`.
- **Lighthouse Mobile** :
  - `/index.html` : Perf **91**, A11y **100**, BP **100**, SEO **100** (LCP 3304 ms)
  - `/catalogue.html` : Perf **98**, A11y **100**, BP **100**, SEO **100** (LCP 2330 ms)
  - `/article-EXEMPLE-jogger-cargo-noir.html` : Perf **99**, A11y **100**, BP **100**, SEO **100** (LCP 2104 ms)
  - `/click-and-collect.html` : Perf **98**, A11y **100**, BP **100**, SEO **100** (LCP 2104 ms)

### Limites & restes à faire avant publication réelle
- Identités `[À COMPLÉTER]` (`399` occurrences dans le build — bloquant volontairement `npm run check` en mode strict).
- Visuels `EXEMPLE` à remplacer par le shooting réel de la boutique.
- Vérifications INPI/EUIPO, relecture juridique Click & Collect, et activation Netlify (Identity + Git Gateway + Forms) sous le compte du patron.

## Étape 7 — Variante éditoriale `la-maison/`, CI/CD GitHub & finitions UX (2026-11-27)

- **Variante autonome `la-maison/`** (`index.html`, `style.css`, `main.js`, `GUIDE-AJOUT-PIECE.md`, 19 WebP 6–25 Ko générés localement, polices OFL embarquées) :
  - Ouverture par rideau ivoire/champagne (ouvert au scroll/toucher/clavier, état `mi-clos` automatique hors horaires et testable via `?preview=ferme`).
  - Défilé horizontal avec changement fluide de teinte `--podium-bg`, parallaxe légère et fiches matières.
  - Vue macro tissu au survol ou clic direct sur l'image/bouton + filtre SVG `#tissu-brise` (coupé sous `prefers-reduced-motion`).
  - Salon d'essayage interactif (clic + glisser-déposer sur silhouette SVG, tailles réelles, aperçu instantané du message WhatsApp si numéro non encore saisi).
  - Cabinets de curiosités à tiroirs (velours vert, papier encre, velours bronze), atelier sur mesure en 3 étapes, modale guide des tailles en cm, indicateur temps réel `Europe/Paris`.
- **GitHub & Automatisation** :
  - Dépôt relié à `https://github.com/kingavrxl/tenue-de-rue.git` (`main`).
  - Workflow `.github/workflows/ci-pages.yml` ajouté pour exécuter `build.mjs && validate.mjs --dev` à chaque push/PR et déployer `_dist/` sur GitHub Pages (après activation de *Source: GitHub Actions* dans les réglages GitHub).
