# Tenue de Rue — Site vitrine de la boutique

Site vitrine statique de la boutique physique **Tenue de Rue** (streetwear — joggers, baggies,
survêtements, bodys, accessoires) — réservation **sans paiement** via click & collect / WhatsApp,
photos optimisées, mise à jour 100 % pilotée par le patron (sans savoir coder) via une console /admin.

> **État actuel : site complet, déployable, mais NON publiable en l'état.**
> Toutes les identités réelles (adresse, téléphone, SIRET…) sont marquées `[À COMPLÉTER]` et les
> visuels produits sont des **exemples sur fond carbone marqués « EXEMPLE — photo à remplacer »**.
> La mise en ligne est volontairement bloquée par l'étape de validation (voir plus bas).

---

## 1. Prérequis

| Outil | Rôle |
|-------|------|
| [Node.js](https://nodejs.org) ≥ 18 (LTS) | Build, validation, serveur de preview. **Aucune autre dépendance npm.** |
| Un compte [Netlify](https://www.netlify.com) (gratuit) + un domaine | Hébergement final — **au patron, pas au prestataire** |

## 2. Lancer le site en local

```bash
git clone <url-du-dépôt> tenue-de-rue
cd tenue-de-rue
npm run serve          # compile dans _dist/ puis sert → http://localhost:4173
```

Aucune installation de dépendance n'est nécessaire au runtime (`node_modules/` contient uniquement les outils d'audit dev : Lighthouse, axe-core, puppeteer-core). Les pages sont générées dans `_dist/` à partir de `src/pages/*.html` et des données `/data`.

## 3. Structure du dépôt

```
├── _dist/                 (généré par npm run build — ignoré par Git, publié par Netlify / Pages)
├── .github/workflows/     (ci-pages.yml — build/validation auto + déploiement GitHub Pages)
├── src/
│   ├── partials/          (head, header, footer — gabarits communs)
│   └── pages/             (sources des pages — c'est ICI qu'on modifie les textes)
├── la-maison/             (variante éditoriale « La Maison », autonome + GUIDE-AJOUT-PIECE.md)
├── admin/                 (console /admin — Decap CMS embarqué, LICENSE MIT incluse)
├── assets/
│   ├── css/  js/  fonts/  img/  video/    (design system, JS modulaire, polices, médias)
│   ├── fonts/             Anton + Inter en .woff2 (OFL — licences incluses)
│   └── img/  video/       Visuels EXEMPLE (à remplacer), hero.mp4 + hero.webm (muets, 10 s)
├── data/
│   ├── boutique.json      ★ Fichier maître de la boutique (nom, adresse, horaires, SIRET…)
│   └── produits.json      ★ Catalogue (prix en centimes, tailles disponibles = stock réel)
├── scripts/
│   ├── build.mjs          Génère le site statique dans _dist/ (déterministe, zéro dépendance)
│   ├── validate.mjs       Validation stricte sur _dist/ : JSON, slugs, liens, fraîcheur, [À COMPLÉTER]
│   ├── serve.mjs          Preview statique local de _dist/ (port 4173)
│   ├── generate-media.ps1 Regénère les visuels EXEMPLE (voir § 9)
│   └── generate-video.ps1 Regénère la vidéo hero (voir § 9)
├── AUDIT.md               Journal complet des audits menés (à jour)
├── netlify.toml           Configuration Netlify : build + publish = "_dist" + en-têtes (CSP)
└── package.json           Scripts npm
```

**Mode de fonctionnement** : la seule source de vérité sont `data/boutique.json` et
`data/produits.json`. Éditer ces fichiers (à la main ou via /admin) puis relancer le build
répercute les changements partout (pages, horaires du footer, filtres du catalogue, sitemap…).

## 4. Déploiement pas à pas (Netlify)

1. **Créer un compte Netlify sous l'adresse du patron** (jamais sous celle d'un tiers).
2. `New site from Git` → connecter le dépôt GitHub/GitLab → Netlify lit `netlify.toml` :
   - Build command : `node scripts/build.mjs && node scripts/validate.mjs`
   - Publish directory : `_dist`
   - **Si la validation échoue, Netlify ne publie PAS** et l'ancienne version reste en ligne. C'est voulu.
3. **HTTPS** : automatique pour les domaines `*.netlify.app` ; pour un domaine déjà possédé :
   `Domain management` → ajouter le domaine → pointer les DNS (racine : `A` vers l'IP fournie par
   Netlify ou apex ALIAS ; `www` : CNAME vers le domaine `*.netlify.app`). HTTPS est provisionné
   automatiquement (Let's Encrypt, renouvelé seul).
4. **Première mise en ligne** : remplir `data/boutique.json` (voir § 5), relancer
   `npm run check:dev` jusqu'à « VALIDATION OK », pousser sur `main` → Netlify déploie.
5. **Afficher la boutique aux clients** : ajouter l'URL définitive dans `domaine_public`
   (`boutique.json`), refaire un commit (les URLs canonical, OG et sitemap doivent être définitives
   avant la mise en ligne réelle), puis mettre les réseaux du patron à jour (bio Instagram, Google
   Business Profile — voir § 10).

> **Aperçu en ligne via GitHub Pages (dépôt `kingavrxl/tenue-de-rue`) :** le workflow
> `.github/workflows/ci-pages.yml` valide chaque push et prépare `_dist/` pour GitHub Pages.
> Pour l'activer en prévisualisation sur GitHub : *Settings → Pages → Source : GitHub Actions*.
> Les deux versions seront alors consultables en ligne (`/` et `/la-maison/`), tandis que la mise
> en production finale reste recommandée sur **Netlify** (formulaires natifs, CSP stricte et `/admin`).

## 5. Modifier le site sans savoir coder — la console /admin

La console est intégrée sur cette page : **https://www.tenue-de-rue.fr/admin/**
(hébergée en local dans `/admin`, aucune dépendance externe). Elle demande une identification
Netlify (voir activation ci-dessous). Tout ce qu'on enregistre est commité automatiquement sur `main`
et déclenche un nouveau build Netlify ; si une donnée est invalide, le build échoue et la boutique
continue d'afficher l'ancienne version.

**Activation (une fois, par le patron)** — depuis le dashboard Netlify du site :
1. `Site configuration` → `Identity` → `Enable Identity` → onglet `Registration` → choisir
   **Invite only** (personne ne peut s'inscrire seul).
2. `Identity` → `Services` → `Git Gateway` → `Enable Git Gateway`.
3. `Identity` → `Invite users` → entrer l'e-mail du patron → **cliquer le lien du mail** →
   choisir un mot de passe.

**Logique d'édition** : se connecter sur `/admin/` → menu de gauche « Réglages boutique » ou
« Catalogue » → modifier → **Enregistrer** (un commit est créé, Netlify redéploie en ~1 minute).

### Les 5 opérations courantes

| # | Opération | Dans /admin |
|---|-----------|-------------|
| 1 | **Changer un prix** | Catalogue → l'article → `Prix (en centimes)` — `4900` = 49,00 € → Enregistrer |
| 2 | **Déclarer un stock / une rupture par taille** | Catalogue → l'article → `Tailles disponibles` — supprimer le `+` la taille vide → choisir `Disponibilité` (`En stock` / `Dernières tailles` / `Rupture`) → Enregistrer. (La règle tailles = stock réel est affichée dans le formulaire.) |
| 3 | **Ajouter un article** | Catalogue → `Articles en boutique` → `Add Article` (haut de la liste) → remplir ID en minuscules/slug — `EXEMPLE-…` —, prix en centimes, tailles, photos → Enregistrer. *Un nouvel article = une nouvelle fiche créée automatiquement au prochain build.* |
| 4 | **Retirer un article sans supprimer ses données** | Catalogue → l'article → décocher `Actif (visible sur le site)` → Enregistrer. La fiche disparaît du site mais la ligne et les photos restent dans le dépôt. |
| 5 | **Mettre à jour les horaires / le bandeau drop** | Réglages boutique → `Horaires (7 jours)` ou `Bandeau d'annonce` → Enregistrer. L'heure de fermeture exceptionnelle se saisit directement dans le champ `Heures` (ex. « Fermé pour travaux »). |

**Modifier une photo produit** : Catalogue → l'article → `Photos` → `Add Photo` → glisser-déposer
le JPG. Il atterrit dans `assets/img/`. **Format imposé par les performances : JPG ~480×600,
< 220 Ko** (voir § 8 — chaque ko ignoré = chargement plus lent).

> Le fichier `data/boutique.json` porte la mention d'un champ `stock_maj` (`Stock mis à jour le`) —
> pensez à le mettre à jour quand vous modifiez les tailles ; le catalogue affiche
> « Mis à jour le … » en bas de page catalogue.

## 6. Fichiers à compléter AVANT la mise en ligne (par le patron)

Remplir chaque champ `[À COMPLÉTER …]` dans `data/boutique.json` (à la main ou via `/admin` → Réglages boutique ; les pages `mentions-legales.html` et `politique-confidentialite.html` sont automatiquement alimentées par ce fichier), et faire relire les 3 pages légales (`src/pages/mentions-legales.html`, `politique-confidentialite.html`, `politique-echanges.html`) :

- [ ] Nom légal (raison sociale / EI), statut, **SIRET (14 chiffres)**, TVA intra si applicable ;
- [ ] Nom et adresse de l'éditeur, directeur de la publication, e-mail légal ;
- [ ] Adresse réelle (ligne, CP, ville) + lien Google Maps officiel (règle d'or : le lien doit
      ouvrir le pin exact, jamais une recherche) ;
- [ ] Téléphone affiché **et** lien `tel:` international, **numéro WhatsApp** (uniquement les
      chiffres, ex. `33612345678` — sans `+`, sans espaces) ;
- [ ] E-mail public, **URL Instagram complète** (`https://www.instagram.com/…`) ;
- [ ] SIRET et mentions légales — **à faire valider par un expert-comptable si incertain**.

**Blocage technique volontaire** : `scripts/validate.mjs` (déclenché par Netlify) **échoue** si un
seul `[À COMPLÉTER]` subsiste. La mise en ligne avec des identités fictives est impossible sans
désactiver la vérification — ne le faites pas.

## 7. Contenu légal et confidentialité

- **LCEN** (mentions obligatoires) → page `Mentions légales` ;
- **RGPD** : aucun compte client, aucun paiement, aucun cookie publicitaire n'est déposé ; le seul
  traitement est le formulaire click & collect / contact (Netlify Forms), dont la case de
  consentement explicite est obligatoire à l'envoi, avec renvoi vers la politique de confidentialité ;
  - base légale : **mesures précontractuelles** (art. 6.1.b RGPD) ;
  - droits : demande d'accès / rectification / suppression par simple mail à l'adresse légale ;
  - le patron doit noter **qui** répond aux demandes RGPD et sous quel délai (< 1 mois, art. 12).
- **Politique d'échanges** : page dédiée, 14 jours selon les conditions qui y sont écrites —
  **l'articulation avec le droit de rétractation (art. L221-18 Code de la conso.) doit être validée
  par un professionnel** avant mise en ligne (click & collect = qualification juridique à trancher :
  la vente est-elle « à distance » ?).
- **Mentions légales et pages RGPD fournies sont un point de départ réel, PAS une consultation
  juridique** — les faire relire par un professionnel du droit.

> **Pas de bandeau cookies** : le site ne dépose aucun cookie non exempt. Si Umami est activé
> (`mesure` dans `boutique.json`), le suivi est sans cookies — mais la notice doit dans ce cas
> mentionner la mesure d'audience ; si au contraire Umami reste vide, mentionnez-le dans la
> politique de confidentialité (« aucune mesure d'audience déposée »).

## 8. Données d'exemple et visuels EXEMPLE (à remplacer)

Tout le contenu textuel/marchand est préfixé `EXEMPLE` (12 articles fictifs) ou porte un libellé
`[À COMPLÉTER]`. Les visuels (`assets/img/exemple-*.jpg`, catégories, `vu-*.jpg`, OG image, hero
poster) sont **générés** par `scripts/generate-media.ps1` (fond carbone + monogramme, mention
« EXEMPLE — photo à remplacer » intégrée dans l'image) — ils ne sont pas de vraies photos produits
et **ne doivent jamais être mis en ligne tels quels**. Le sticker « EXEMPLE » peint dans l'image est
la preuve visuelle : remplacez les fichiers plutôt que de les renommer.

**Photos produits — checklist shooting maison (10 min par article)** :
1. Fond neutre (draps carbone/anthracite ou mur sombre), lumière du jour latérale, même heure.
2. Cadre vertical **3:4 (480×600)** — le site rogne dessus.
3. Même angle et même hauteur pour tous les articles (série cohérente).
4. Retouche minimale : luminosité/contraste uniquement (pas de recadrage asymétrique).
5. Export JPG qualité 80, **< 220 Ko** (Squoosh.app gratuit en ligne, ou photoshop « Enregistrer
   pour le web »). Tester localement avec `npm run check:dev` (valide le poids ? non — le poids est
   garanti par vous : toute photo > 220 Ko doit être refusée par le patron à l'étape d'upload).
6. Mise au point nette sur le logo/clouure du produit ; arrière-plan propre (pas de tags, pas de
   concurrents dans le cadre).

**Vidéo hero** (`assets/video/hero.mp4` + `hero.webm`, muets, 10 s, boucle) : à remplacer par une
séquence réelle de la boutique qui respecte les mêmes contraintes (muette, `muted playsinline loop
autoplay`, ≤ 8 Mo ; la version actuelle pèse ~60/100 Ko).

## 9. Régénérer les visuels EXEMPLE (développeur)

Windows-only (GDI+ / System.Drawing), Impact comme silhouette d'Anton, aucun asset téléchargé :

```powershell
./scripts/generate-media.ps1    # images (requiert Windows)
./scripts/generate-video.ps1    # frames + encode via ffmpeg hors dépôt (../.tooling/ffmpeg.exe)
```

La régénération **écrase** les visuels EXEMPLE — ne pas relancer si vos photos réelles sont déjà en
place. Le dépôt ne contient pas `ffmpeg.exe` (binaire tiers, licence gyan.dev à consulter) ;
installez-le de votre côté si vous devez réencoder (`npm pack @ffmpeg-installer/win32-x64`).

## 10. Mise en ligne — checklist complète (patron + prestataire)

**Avant tout déploiement** :
- [ ] Les 3 identités légales remplies, `[À COMPLÉTER]` épuisés (sinon Netlify refuse de publier) ;
- [ ] Validation locale : `npm run check:dev` → « ✓ VALIDATION OK » ;
- [ ] Domaine acheté + HTTPS actif (voir § 4) avec le domaine définitif dans `domaine_public` ;
- [ ] **INPI** : recherche de l'antériorité « Tenue de Rue » (classe 25) — **à la charge du patron**,
      le prestataire ne certifie aucune disponibilité ;
- [ ] **EUIPO** si vente aussi hors France (tenue-de-rue.com était libre au 2026-11-12, à re-vérifier) ;
- [ ] Photos produits remplacées (celles du site) + hero ;
- [ ] Textes légaux relus par un professionnel ;
- [ ] Formulaire click & collect testé en conditions réelles (Netlify Forms → onglet Forms du site,
      notification e-mail configurée).

**Après la mise en ligne** :
- [ ] **Google Business Profile** : créer/réclamer la fiche, photo de façade + intérieur (≥ 10 photos),
      horaires identiques à `boutique.json`, catégories (« Boutique de streetwear »), posts hebdo ;
- [ ] **Instagram** : bio + lien linktree/site, highlights (Stock / Drop / Click & collect) ;
- [ ] Recherche « Tenue de Rue + ville » → vérifier l'indexation (2–4 semaines), soumettre le sitemap
      dans la Search Console (voir `sitemap.xml`) ;
- [ ] Smoke tests en production : page d'accueil, catalogue, fiche, formulaire C&C (réception mail),
      WhatsApp (clic ouvre bien la conversation), 404.

## 11. Commandes

| Commande | Effet |
|----------|-------|
| `npm run serve` | Preview locale sur http://localhost:4173 (PORT=… pour changer) |
| `npm run build` | Régénère toutes les pages depuis `src/` + `data/` (déterministe) |
| `npm run check` | build + validation **stricte** (ce que fait Netlify) |
| `npm run check:dev` | build + validation **dev** : `[À COMPLÉTER]` = avertissement |
| `npm run assets` | Regénère visuels EXEMPLE + vidéo (écrase !) |

## 12. Dépannage

| Symptôme | Cause probable | Solution |
|----------|----------------|----------|
| Netlify échoue, page « Validation du site » rouge | `[À COMPLÉTER]` ou JSON invalide | Ouvrir la log → corriger dans `data/boutique.json` (ou /admin) → committer |
| `/admin` affiche « Decap error » / écran blanc | Identity/Git Gateway non activés | Voir § 5 — Activation (dans cet ordre : Identity puis Git Gateway) |
| `/admin` se connecte mais l'enregistrement échoue | Compte pas invité ou invite expirée | `Identity` → `Invite users` à nouveau, accepter sous 7 jours |
| Le patron voit « 0 articles » sur le catalogue | Les tailles ont toutes été retirées | Re-ajouter la taille unique `TU` ou réparer dans /admin |
| `wa.me` ouvre une page vide/erreur | Numéro encodé avec `+` ou espaces | Dans /admin, `WhatsApp` doit être `33612345678`, jamais `+33 6…` |
| Erreur Netlify après renommage d'un article | ID immuable modifié | Revenir à l'ID d'origine ; l'URL de la fiche dépend de l'ID |

## 13. Limites connues et hypothèses ouvertes

- **Visuels** : entièrement fictifs (banques libres de droits non utilisées — aucune image téléchargée
  à ce jour ; génération synthétique locale). À remplacer intégralement avant mise en ligne.
- **Qualification click & collect** (droit de rétractation) : non tranchée ; page
  politique-echanges.html à valider par un professionnel (§ 6-7 du brief).
- **Branding** : « TENUE DE RUE » recommandée par l'audit (domaines tenue-de-rue.fr/.com libres au
  2026-11-12 via RDAP) mais **INPI/EUIPO non vérifiés par ce chantier** — vérifications à la charge du patron.
- **Mesure d'audience** : stub `assets/js/analytics.js` prêt et inclus ; rien n'est chargé tant que `mesure.umami_script_url` et `mesure.umami_site_id` restent vides dans `boutique.json`. Si Umami est hébergé sur un domaine externe, autoriser ce domaine dans `script-src` / `connect-src` de `netlify.toml`.
- **Lighthouse (mobile, aperçu local)** : exécuté le 2026-11-26 sur les 4 pages clés (`index.html` : Perf 91 / A11y 100 / BP 100 / SEO 100 ; `catalogue.html` : 98/100/100/100 ; `article-EXEMPLE-jogger-cargo-noir.html` : 99/100/100/100 ; `click-and-collect.html` : 98/100/100/100) + `axe-core` 0 violation sur l'ensemble des 12 gabarits. À re-mesurer en prod après remplacement des visuels réels.
- **Netlify Forms** (click & collect) : flux non prouvé en production — seul test réalisable après
  déploiement réel sous le compte du patron.
- **Stocks** : aucune synchronisation taille↔rupture automatisée en dehors de `tailles_dispo` —
  c'est au patron de tenir le champ à jour (validation de cohérence, pas d'ERP).

## 14. Contacts / propriété

- Code : dépôt Git **du patron** (URL selon votre compte), licence UNLICENSED (usage privé).
- Hébergement : compte **Netlify du patron**. Les formulaires C&C sont traités par Netlify (plan gratuit,
  100 soumissions/mois) — si plus, passer au plan supérieur ou basculer vers Formspree/Basin (à valider).
- Police : Anton (OFL) + Inter (OFL) — licences dans `assets/fonts/`.
- Console CMS : Decap CMS 3.17.3, MIT — `admin/` (LICENSE incluse).
- Nom « Tenue de Rue », logo et monogramme « TDR » : propriété du patron **sous réserve des
  vérifications d'antériorité (§ 10)**.
