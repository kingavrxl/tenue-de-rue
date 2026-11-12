# PLAN.md — Site vitrine « Boutique streetwear »

**Statut : PROPOSITION — en attente de ta validation avant toute ligne de code.**
Date : 2026-11-12 · Marché : France · Langue : FR · Public : mobile-first.

---

## 1. Ce que ce site doit faire (et ne fait pas)

**Objectif réel** : amener des gens en boutique et conclure via WhatsApp / téléphone.
Le site est un hub d'entonnoir : Google Business Profile + Instagram → site (preuve, sélection, stock) → `wa.me` / appel → boutique.

**V1 inclut** : présentation de la sélection (25–60 articles curatés), disponibilité en boutique, réservation retrait (click & collect sans paiement), contact WhatsApp/tel/Instagram, pages légales, SEO local, avis Google.

**V1 exclut (refus de scope creep)** : paiement en ligne, compte client, livraison, catalogue exhaustif, blog, multi-langue, dark patterns.

**KPI 90 jours** (baselines à poser à J0, mesures GBP + Umami/Plausible sans cookies) :
clics `wa.me`/semaine · réservations/semaine · vues GBP · abonnés IG · délai de réponse WhatsApp (< 15 min cible) · +25 % de trafic GBP vs pré-lancement = seuil minimal de succès.

---

## 2. Hypothèses (faites ou à confirmer)

| # | Hypothèse | Statut |
|---|-----------|--------|
| 1 | Boutique unique, stock physique réel, vente en boutique | FAIT (brief) |
| 2 | Identité réelle (nom, adresse, tel, horaires, éditeur légal) **non fournie** → tout le site fonctionne avec des champs marqués `[À COMPLÉTER]` | FAIT — choix client 2026-11-12 |
| 3 | Déploiement Netlify gratuit + domaine au nom du patron | FAIT — choix client |
| 4 | Édition patron via Decap CMS sur `/admin` (commits GitHub) + fallback édition guidée `config.js` / `produits.json` | FAIT — choix client |
| 5 | Aucun visuel fourni → images/vidéo de banque en fallback **+ checklist shooting maison obligatoire** | FAIT — choix client |
| 6 | Aucun cookie non exempt → pas de bandeau CNIL | FAIT (à revérifier si mesure ajoutée) |
| 7 | Click & collect = réservation **sans paiement**, retrait boutique sous 48 h. Qualification juridique (vente à distance vs retrait) **à faire valider** — voir §11 | À VÉRIFIER |
| 8 | Budget : domaine (~10–15 €/an) + hébergement Netlify gratuit ; aucun SaaS | HYPOTHÈSE (forte) |
| 9 | 25–60 articles au catalogue en V1 | HYPOTHÈSE |
| 10 | Mesure d'audience sans cookies : Umami/Plausible self-hosted ou stats GBP natives — **pas de GA4** | FAIT (brief) |

---

## 3. Branding proposé (3 options — décision avant finalisation)

> ⚠️ Règle absolue : **aucune mise en page finale ni impression avant vérification INPI + EUIPO + domaines (.fr / .com)**. Si le nom est pris → bascule sur l'option validée suivante ou nouveau nom. Jamais de « tiret ajouté ».

### Option A — **DISTRICT** (reco initiale du brief — domaines indisponibles, voir tableau)
- Wordmark **Anton** (Google Fonts, `display=swap`), baseline « La rue en stock. »
- Monogramme carré « **D.** » (favicon, og:image, enseigne, sacs).
- Sobre, brandable, non dépendant de la ville, tient sur enseigne et avatar IG.
- Risque : nom générique → INPI/domaines à vérifier en priorité.

### Option B — **TENUE DE RUE**
- Descriptif, SEO local FR fort (« boutique streetwear Lyon »…), ton direct.
- Moins premium, plus long, moins iconique pour l'og:image.

### Option C — **MOUVEMENT**
- Éditorial, fort en édito et drops.
- Usage générique très élevé (risque confusions INPI + domaines pris probables).

**Ma recommandation (révisée le 2026-11-12 suite à vérification RDAP — voir ci-dessous) : Option B « TENUE DE RUE »**, seule option dont les domaines exacts `.fr` ET `.com` sont libres. Option A écartée à ce stade (domaines exacts pris) ; Option C écartée (domaines pris + usage générique). **INPI reste à vérifier par toi avant tout achat/impression.**

### Vérification domaines — résultats RDAP réels (2026-11-12, sources : rdap.nic.fr / rdap.verisign.com)
| Nom | .fr | .com |
|---|---|---|
| **DISTRICT** (option A) | ❌ PRIS — enregistré 2007-06-28, parqué « thisdomain.forsale » (expiration 2027-07-15) | ❌ PRIS — enregistré 2002-09-13, parqué Afternic/GoDaddy (expiration 2034-09-13) |
| **TENUE DE RUE** (option B) | ✅ **LIBRE** (RDAP NOT_FOUND) | ✅ **LIBRE** (RDAP 404) |
| **MOUVEMENT** (option C) | ❌ PRIS — Les Éditions Secondes (expiration 2027-02-13) | ❌ PRIS — OVH (renouvelé depuis 1998, expire 2026-12-13) |

Règle appliquée : pas de tiret ajouté / variante bidouillée pour forcer un nom pris. Si tu tiens malgré tout à DISTRICT : la seule voie est l'achat des domaines au parkér (prix inconnus, possiblement à 4–5 chiffres) — décision tien, budget tien. Sinon : **B**.

### Palette (mesurée, pas estimée)
| Token | Hex | Usage | Ratio mesuré |
|---|---|---|---|
| Anthracite `fond` | `#16161A` | fond principal | — |
| Carbone `surface` | `#222228` | cartes, surfaces | 1.14 vs fond (non-texte, OK) |
| Crème `texte` | `#F4F0E8` | texte principal | **15.88** / 13.92 sur fond/cartes (AAA) |
| Gris doux `texte-2` | `#B8B4A9` | texte secondaire | **8.71** ✅ |
| Gris `texte-3` | `#8F8B81` | mentions discrètes | **5.31** ✅ AA |
| Orange safety `accent` | `#FF5C00` | **CTA uniquement** (fond orange + texte anthracite, texte orange sur fond/cartes) | **5.83** / **5.11** / anthracite-sur-orange **5.83** ✅ AA |
| ~~Orange sur crème~~ | — | **INTERDIT** | 2.72 ❌ mesuré |

Aucun dégradé, aucune ombre portée, aucun clip-art. Deux polices max : **Anton** (titres/wordmark) + **Inter** (texte courant).

### Logo
- Wordmark SVG + monogramme carré SVG, favicon (SVG + ICO/PNG), `og:image` 1200×630, og sans texte inventé (nom + baseline + monogramme).
- Livrables SVG propres, cohérents, réutilisables en broderie/enseigne.

---

## 4. Arborescence du dépôt (cible)

```
site/                          ← dépôt Git (racine déployable Netlify)
├── index.html                 ← Accueil
├── catalogue.html             ← Catalogue + filtres
├── article.html               ← Fiche article (?id=...)
├── click-and-collect.html     ← Formulaire de réservation
├── boutique.html              ← Adresse, horaires réels, tél, Maps, photos
├── contact.html               ← WhatsApp / tel / Instagram / formulaire
├── faq.html                   ← Tailles, échanges, délais, retours
├── mentions-legales.html      ← LCEN (éditeur, directeur, hébergeur)
├── politique-confidentialite.html
├── politique-echanges.html    ← Échanges/retours EN BOUTIQUE
├── 404.html
├── assets/
│   ├── css/style.css          ← écrit à la main, commenté, design system
│   ├── js/config.js           ← ★ réglages boutique (nom, tel, IG, horaires…)
│   ├── js/produits.js         ← charge produits.json (fallback si fetch échoue)
│   ├── js/catalogue.js        ← filtres + recherche instantanée + badges
│   ├── js/article.js          ← fiche article (galerie, tailles, CTA wa.me)
│   ├── js/click-and-collect.js← validation, consentement, honeypot, wa.me
│   ├── js/analytics.js        ← stub Umami/Plausible (aucun cookie)
│   ├── img/ …                 ← WebP/AVIF ≤ 200 Ko, alt FR, dimensions fixes
│   ├── video/hero.mp4|webm    ← H.264/VP9 ≤ 8 Mo + poster.jpg
│   └── fonts/                 ← Anton + Inter, subset, display=swap
├── data/produits.json         ← ★ catalogue (25–60 articles)
├── admin/                     ← Decap CMS (config.yml) — /admin/
├── netlify.toml               ← headers sécurité, redirects 404, build
├── sitemap.xml · robots.txt · favicon.svg · og-image.jpg
├── README.md                  ← FR : déploiement + 5 opérations en 5 min
├── AUDIT.md                   ← journal d'audit (créé, tenu à chaque étape)
├── PLAN.md                    ← ce document
└── .gitignore (.env, node_modules, .DS_Store…)
```

**Pourquoi statique sans framework** : Lighthouse ≥ 90, maintenance 15 min/semaine, zéro build fragile. `produits.json` + `config.js` = toute la vérité commerciale. Decap CMS commit via GitHub → Netlify rebuild (~30 s).

---

## 5. Données — `config.js` et `produits.json` (conçus AVANT le design)

### `config.js` (extrait — commentés FR, modifiables sans toucher au code)
```js
window.BOUTIQUE = {
  nom: "[À COMPLÉTER — raison sociale / enseigne]",
  ville: "[À COMPLÉTER]",
  baseline: "La rue en stock.",
  telephone: "[À COMPLÉTER — format international +33...]",
  whatsapp: "[À COMPLÉTER — numéro wa.me sans le + ni espaces]",
  instagram: "[À COMPLÉTER — @handle]",
  email: "[À COMPLÉTER]",
  adresse: { ligne1: "[À COMPLÉTER]", ligne2: "", cp: "", ville: "", maps_url: "[À COMPLÉTER]" },
  horaires: [ { jours: "Mar. – Sam.", heures: "11h00 – 19h30", ferme: false }, /* … */ ],
  annonce_drop: "Drop chaque mercredi — restock limité en boutique", // annonce haut de page
  delai_retrait_h: 48,          // délai click & collect affiché
  stock_maj: "2026-11-12",      // date d'affichage « Stock mis à jour le … »
};
```

### `produits.json` — schéma d'un article
```json
{
  "id": "jogger-cargo-noir",
  "nom": "Jogger cargo — noir",
  "categorie": "Joggers",            // Joggers | Baggies | Survêtements | Bodys | Accessoires
  "prix_cents": 4900,                // entier, jamais float (4900 = 49,00 €)
  "couleurs": ["noir"],
  "tailles_dispo": ["S", "M", "L", "XL"],
  "stock": "en_stock",               // en_stock | dernieres_tailles | rupture
  "photos": ["assets/img/jogger-cargo-noir-face.webp", "..."],
  "description": "EXEMPLE — Coupe cargo…",
  "drop": false,                     // true = mis en avant « Nouveautés »
  "actif": true                      // false = masqué sans supprimer
}
```
- Prix en **centimes entiers** : zéro bug d'arrondi.
- `stock` en 3 états : `en_stock` / `dernieres_tailles` / `rupture` + badge **daté** (« Stock mis à jour le 12/11 »). Pas de pseudo-urgence inventée.
- Toute modification via CMS = commit → rebuild Netlify. Test : modifier un prix → vérifier en local + prod.

---

## 6. Pages & parcours (≤ 3 clics vers wa.me)

| Page | Contenu clé | Conversion |
|---|---|---|
| **Accueil** `index.html` | Hero **vidéo HD muette** 8–12 s en boucle (`muted playsinline loop autoplay`) + poster JPEG prioritaire · H1 unique avec la ville · CTA « Voir le catalogue » + « Réserver en boutique » · bandeau nouveautés · cartes catégories · « Vu à la boutique » · drops du mercredi · bloc Instagram · lien Maps | CTA sticky bas d'écran mobile ≥ 48 px |
| **Catalogue** `catalogue.html` | Filtres Catégorie / Taille / Couleur · recherche instantanée · badges En stock / Dernières tailles / Rupture · grille responsive · compteur résultats · état vide | 1 clic → fiche |
| **Fiche article** `article.html` | Galerie 4–6 photos WebP · prix · guide des tailles · tailles en boutons · stock daté · **CTA primaire** `wa.me` pré-rempli « Bonjour ! Je veux réserver : [Article] taille [X] — vu sur votre site » · CTA secondaire Click & Collect | 1 clic → wa.me |
| **Click & Collect** `click-and-collect.html` | Formulaire : nom, tel, article (sélecteur alimenté par produits.json), taille, quantité, créneau · **case RGPD obligatoire** · honeypot · confirmation écran + **wa.me pré-rempli** vers la boutique | Conversion directe |
| **La Boutique** `boutique.html` | Adresse, horaires réels, tél `tel:`, lien Google Maps, 3–4 photos intérieur | Trafic boutique |
| **Contact** `contact.html` | Gros bouton WhatsApp, `tel:`, Instagram, email, formulaire (même gabarit que C&C) | Appel direct |
| **FAQ** `faq.html` | Tailles, échanges boutique, délai 48 h C&C, annulation, retrait pièce d'identité | Lève les freins |
| **Légal** `mentions-legales.html` · `politique-confidentialite.html` · `politique-echanges.html` | LCEN · RGPD (finalités, base légale, durée, droits) · échanges/retours **en boutique** | Conformité |
| **404** `404.html` | Stylée, lien retour accueil + WhatsApp | Rattrapage |

**CTA sticky mobile** (Accueil + Fiche + Catalogue) : bouton pleine largeur ≥ 48 px `💬 WhatsApp — Réserver` (sans emoji : icône SVG) — visible sans scroller sur 360×640.

---

## 7. Visuels (réels > banques, budget respecté)

- **Hero** : 1 vidéo 8–12 s, 1920×1080 (ou 1280×720 si poids), MP4 H.264 + WebM VP9, ≤ 8 Mo, poster JPEG extrait, `object-fit: cover`, chargée après le poster, `prefers-reduced-motion` → **image statique**. Lecture autoplay muette uniquement.
- **Sources secours (licences à RE-LIRE à chaque téléchargement, capture archivée)** : Pexels, Pixabay, Mixkit — mots-clés « streetwear », « urban fashion », « skateboard city », « sneakers street ».
- **Priorité absolue** : 1 vraie vidéo boutique filmée au téléphone (30 s, lumière naturelle) — authentique, 0 risque droits, sert aussi Reels/TikTok.
- **Images** : WebP/AVIF ≤ 200 Ko/image, `width`/`height` fixes, lazy-loading (`loading="lazy"` + `decoding="async"`), `alt` FR descriptifs, hero/lcp en eager.
- **Un shoot = trois usages** : site + GBP + Instagram.
- Checklist shooting fournie dans le README (fond uni, lumière naturelle, porté + cintre, grille cohérente, nommage `article-couleur-face.webp`).

---

## 8. Performance & accessibilité (budgets chiffrés)

- Page d'accueil ≤ **1,5 Mo hors vidéo** · LCP < 2,5 s · TTI < 3,5 s · Lighthouse mobile ≥ 90 (Perf / SEO / Accessibilité)
- Polices : subset + `font-display: swap` · préchargement du poster `hero` uniquement
- Grille espacements 4/8/16/24/32/64 · radius 12–16 px · transitions 150–200 ms
- WCAG AA vérifié sur **tous** les couples texte/fond (tableau §3 mesuré) · focus visible · navigation clavier · labels `<label>` · contrastes · `prefers-reduced-motion`
- Test 3G simulée, 360 px, mobile réel avant livraison ; 0 erreur console

## 9. SEO local & Google Business Profile

- Titles/meta FR uniques, H1 unique avec la ville ([À COMPLÉTER]), URLs propres, `sitemap.xml`, `robots.txt`, canonical, `og:*` + `og:image`
- **Schema.org `ClothingStore`** (LocalBusiness) : adresse, horaires `openingHoursSpecification`, tel, `sameAs` IG, geo · **`Product`** sur les fiches (nom, prix en EUR, `availability` InStock/LimitedAvailability/OutOfStock)
- **GBP** (premier levier, second = le site) : catégorie « Magasin de vêtements », NAP cohérent avec le site, horaires identiques, 10+ photos, posts hebdo « Drops ». À compléter par le patron — checklist fournie ; je ne peux pas créer/modifier GBP à sa place sans ses accès.
- Cohérence NAP stricte (site = GBP = Instagram = annuaires)

## 10. Mesure sans cookies

- **Défaut** : stats natives GBP + Instagram (0 risque, 0 config).
- **Option** : Umami self-hosted (gratuit, vie privée OK) ou Plausible (~9 $/mois) — uniquement si le patron veut des stats site. GA4 interdit en V1 (bandeau CNIL obligatoire sinon).
- Implémentation : `analytics.js` stub isolé, activable par une ligne dans `config.js` ; rien n'est chargé tant que la mesure n'est pas choisie.

---

## 11. Légal (FR — non négociable, livré avec le site)

- **Mentions légales LCEN** : éditeur (raison sociale/nom, statut, SIRET, adresse, tel, email `[À COMPLÉTER]`) · directeur de publication · **hébergeur** (Netlify Inc. + coordonnées — à confirmer selon contrat) · propriété intellectuelle.
- **Politique de confidentialité RGPD** : finalités (réponse réservations/contacts), base légale (consentement/mesures précontractuelles), données collectées minimales (nom, tel, message), durée de conservation (purge 24 mois), droits (accès, rectification, suppression, portabilité, opposition) + contact, hébergement des données.
- **Cases de consentement** obligatoires sur formulaires + lien politique de confidentialité. Aucun cookie non exempt → **pas de bandeau CNIL** (à revérifier si on ajoute Umami/Plausible — leurs modes sans cookie restent généralement exempts, mais la politique doit le documenter).
- **Click & Collect — qualification juridique à faire valider** : réservation sans paiement + retrait boutique en principe hors champ de l'art. L221-18 Code de la conso (droit de rétractation 14 j) ; **si expédition un jour** → infos précontractuelles + rétractation obligatoires. Textes livrés marqués « À VALIDER par un conseil » — je ne suis pas avocat, je ne donne pas de conseil juridique. Noté **ou** connexion TVA/caisse retrait à valider avec l'expert-comptable du patron.
- **Politique échanges/retours en boutique** écrite noir sur blanc (délai, état pièce, ticket/preuve d'achat).
- **Click & Collect en doublon** : 1re réservation confirmée emporte ; la boutique appelle le second avec alternative ; délai 48 h + disclaimer affiché ; annulation automatique après 48 h non retiré (précisé dans la politique).
- Aucune donnée bancaire n'est collectée — aucun moyen de paiement sur le site.

---

## 12. Modification par le patron (exigence n°1 après la légalité/conversion)

- **Decap CMS** sur `/admin/` : contenu français, champs guidés (article, prix, stock, photos glisser-déposer, horaires, annonce drop). Auth GitHub OAuth via Netlify (gratuit). Tout passe par Git → l'historique est lisible, retour arrière possible.
- **Fallback sans CMS** : README « 5 opérations en 5 minutes » : changer un prix · changer un stock · ajouter une photo · créer un drop · changer les horaires.
- **Test de modifiabilité** (obligatoire avant livraison) : modifier 1 prix + 1 photo via le CMS de test → rebuild → visible sur le site sans toucher au CSS/JS.
- Comptes **au nom du patron** (Netlify, GitHub, domaine, GBP, Instagram) — jamais au prestataire. Révocation = une ligne dans le README.

## 13. Déploiement

- **Cible recommandée : Netlify gratuit** (HTTPS auto, formulaires natifs Netlify Forms pour contact/C&C avec honeypot, déploiement Git, webhook GitHub, analytics serveur optionnels). Domaine acheté chez OVH/Gandi au nom du patron (~10–15 €/an), DNS → Netlify.
- `netlify.toml` : headers de sécurité (HSTS, X-Content-Type-Options, Referrer-Policy, CSP restrictive sans unsafe-inline hors styles), redirect 404 → `404.html`, `NODE_VERSION` fixée.
- **Alternatives + coûts** : (1) GitHub Pages gratuit — sans formulaires natifs (→ FormSubmit, moins fiable) ni redirects custom ; (2) OVH mutualisé ~3–5 €/mois — FTP, PHP dispo, mais pas de build ni forms natifs, HTTPS via Let's Encrypt manuel ; (3) Netlify = **recommandé** : gratuit, HTTPS, forms, deploy previews, rollback en 1 clic.
- Je **n'effectuerai aucun déploiement réel ni création de compte externe sans ton accord explicite** — je livre tout le nécessaire + checklist « mise en ligne en 15 min ».

## 14. Ordre de réalisation (chaque étape = audit complet + commit)

1. **Fondations** : structure, `.gitignore`, `netlify.toml`, design system CSS, `config.js`, `produits.json` (données d'exemple `EXEMPLE —`), lint JSON (validation `Get-Content | ConvertFrom-Json`)
2. **Design system** : palette mesurée, 2 polices, boutons/champs/cartes, focus visible
3. **Accueil** (hero vidéo fallback + poster + sticky CTA) → audit
4. **Catalogue** (filtres/recherche) → audit
5. **Fiche article** (galerie, tailles, wa.me) → audit
6. **Click & Collect** (formulaire + validation + honeypot + RGPD + Netlify Forms) → audit
7. **Boutique / Contact / FAQ** → audit
8. **Légal** (mentions, confidentialité, échanges) → audit
9. **SEO** : meta, schema.org, sitemap, robots, og:image → audit
10. **CMS Decap** `/admin/` + `admin/config.yml` → audit
11. **README FR** (déploiement + 5 opérations + checklist shooting + mise en ligne) → audit
12. **Audit global final** : Lighthouse, 3G 360 px, smoke-tests exhaustifs (chaque CTA cliqué, wa.me testé, formulaire testé réel, 404, pages légales), audit dépendances (`npm audit` si deps), **sous-agent auditeur externe en lecture seule**, corrections, tour propre

## 15. Risques & parades (les 5 principaux)

| Risque | Signal | Parade |
|---|---|---|
| Vidéo trop lourde | LCP > 2,5 s / Lighthouse < 90 | poster first, vidéo ≤ 8 Mo, sinon 1280×720, sinon image |
| Catalogue obsolète → client se déplace pour une pièce partie | Stock affiché faux | badge **daté** + MAJ hebdo 15 min ; si non tenu 2 semaines → basculer badges en « Voir en boutique » |
| Nom indisponible (INPI/domaine) | vérif avant finalisation | bascule option B/C **avant** maquettage final |
| Licence image/vidéo douteuse | CGU Pexels/Pixabay/Mixkit | remplacement systématique par le shoot maison ; captures CGU archivées |
| Click & collect en doublon (dernière pièce) | 2 réservations 1 article | 1re confirmée emporte, appel du second, délai 48 h + disclaimer, annulation auto |

## 16. Auto-évaluation de ce plan (consignée dans AUDIT.md)

- [Corrigé] Orange sur crème mesuré 2.72 → **interdit** hors CTA sombres.
- [Corrigé] Pseudo-compteur de stock temps réel → supprimé (dark pattern), badge daté à la place.
- [Corrigé] Qualification juridique C&C renvoyée en « À VALIDER » explicite, pas présentée comme un fait.
- [Corrigé] Zéro dépendance à un compte prestataire (Netlify/GitHub/GBP/IG = patron).
- [Corrigé] « Stock réel » : aucune affirmation non vérifiable ; `stock_maj` affichée ; politique d'annulation 48 h.
- À 10× la fréquentation : site 100 % statique + CDN Netlify → aucune migration nécessaire ; le seul goulot est la maintenance hebdo du stock (process 15 min, sinon badges « Voir en boutique »).
- Pire panne possible : fuite/mentions erronées → pages légales auditées + « [À COMPLÉTER] » visibles, jamais de données inventées publiables.

## 17. Ce qu'il me faut de toi pour finaliser (liste ouverte)

1. **Branding** : recommandation révisée → **TENUE DE RUE** (domaines `.fr` et `.com` **vérifiés libres** le 2026-11-12 via RDAP ; DISTRICT et MOUVEMENT ont les domaines exacts pris). Valides-tu B, ou tu veux acheter les domaines DISTRICT au parkér (décision à ton budget) ? Dans tous les cas, **INPI (classe 25) + EUIPO restent à vérifier avant achat** — je ne peux pas faire cette vérification à ta place.
2. **Domaine cible** : `tenue-de-rue.fr` **libre** (vérifié) — confirmes-tu `.fr` (+ `.com` conseillé en défensive, ~10–15 €/an chacun, chez OVH/Gandi au nom du patron) ?
3. Les **identités légales** (éditeur, SIRET, directeur de publication, email, tel, adresse, horaires réels) — tu as choisi « [À COMPLÉTER] » dans le code ; je te rappellerai ces champs à la mise en ligne (checklist GBP).
4. **Photos/vidéo** : checklist shooting fournie — les vrais visuels remplaceront les placeholders banque progressivement (le site marche déjà sans).
5. Confirmation : **formulaires via Netlify Forms** (nécessite compte Netlify + dépôt GitHub au nom du patron lors de la mise en ligne — je ne peux pas créer ces comptes pour toi).

---

**Validation attendue** : ton feu vert sur ce plan (et la réponse aux 5 points §17, ou « pars avec tes hypothèses listées »). Ensuite seulement je code, étape par étape, avec audit à chaque tranche.
