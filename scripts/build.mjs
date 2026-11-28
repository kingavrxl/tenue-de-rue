#!/usr/bin/env node
/**
 * build.mjs — Génération du site statique « Tenue de Rue » dans _dist/
 * Sans dépendance npm. Node >= 18.
 *
 * Fait, dans l'ordre :
 *  1. Nettoie et recrée _dist/
 *  2. Lit data/boutique.json + data/produits.json (source de vérité)
 *  3. Génère _dist/assets/js/config.js, produits.js et les schémas JSON-LD
 *  4. Injecte les partials src/partials/*.html dans chaque page src/pages/*.html
 *     avec pré-rendu statique des nouveautés et du catalogue
 *  5. Génère une page article-<id>.html par produit actif (schema.org Product + Store)
 *  6. Génère sitemap.xml + robots.txt depuis boutique.json (domaine_public)
 *  7. Copie les assets statiques et /admin vers _dist/
 *
 * Tout fichier généré porte un avertissement « NE PAS ÉDITER À LA MAIN ».
 * Toute erreur → exit 1 (Netlify ne publie pas : l'ancienne version reste servie).
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync, cpSync, rmSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, '_dist');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, content) => {
  const dest = join(DIST, p);
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, content, 'utf8');
  console.log('  écrit:', p);
};
const fail = (msg) => { console.error('ERREUR build:', msg); process.exit(1); };

// ---------- 1. Nettoyage et dossiers de sortie ----------
rmSync(DIST, { recursive: true, force: true });
for (const d of ['assets/js/schema', 'assets/css', 'assets/img', 'assets/video', 'assets/fonts', 'admin']) {
  mkdirSync(join(DIST, d), { recursive: true });
}

// ---------- 2. Lecture des sources ----------
let BOUTIQUE, PRODUITS;
try { BOUTIQUE = JSON.parse(read('data/boutique.json')); } catch (e) { fail('data/boutique.json invalide : ' + e.message); }
try { PRODUITS = JSON.parse(read('data/produits.json')); } catch (e) { fail('data/produits.json invalide : ' + e.message); }
if (PRODUITS && Array.isArray(PRODUITS.produits)) PRODUITS = PRODUITS.produits;
if (!Array.isArray(PRODUITS)) fail('data/produits.json : racine { produits: [...] } attendue');
const produitsActifs = PRODUITS.filter((p) => p.actif !== false);

const DOMAIN = (BOUTIQUE.domaine_public || '').replace(/\/+$/, '');
if (!DOMAIN.startsWith('https://')) fail('domaine_public doit commencer par https:// (ex. https://www.tenue-de-rue.fr)');

const GEN = '/* GÉNÉRÉ par scripts/build.mjs — NE PAS ÉDITER. Source : data/boutique.json */\n';

// ---------- Helpers ----------
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const fcfa = (n) => String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' FCFA';

/** Lit largeur/hauteur d'un JPEG ou PNG local (fallback si format inconnu). */
function getImageDimensions(relPath, fallbackW = 480, fallbackH = 600) {
  const full = join(ROOT, relPath);
  if (!existsSync(full)) return { width: fallbackW, height: fallbackH };
  try {
    const buf = readFileSync(full);
    const ext = extname(relPath).toLowerCase();
    if (ext === '.png' && buf.length >= 24 && buf.readUInt32BE(0) === 0x89504e47) {
      return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
    }
    if ((ext === '.jpg' || ext === '.jpeg') && buf.length > 4 && buf[0] === 0xff && buf[1] === 0xd8) {
      let i = 2;
      while (i + 9 < buf.length) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
        const len = buf.readUInt16BE(i + 2);
        if ((marker >= 0xc0 && marker <= 0xc3) || (marker >= 0xc5 && marker <= 0xc7) || (marker >= 0xc9 && marker <= 0xcb) || (marker >= 0xcd && marker <= 0xcf)) {
          return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
        }
        if (len < 2) break;
        i += 2 + len;
      }
    }
  } catch { /* fallback */ }
  return { width: fallbackW, height: fallbackH };
}

const partialHead = read('src/partials/head.html');
const partialHeader = read('src/partials/header.html');
const partialFooter = read('src/partials/footer.html');

// ---------- 3. config.js + produits.js ----------
const configJs = GEN + 'window.BOUTIQUE = ' + JSON.stringify(BOUTIQUE, null, 2) + ';\n';
write('assets/js/config.js', configJs);

const produitsJs = GEN.replace('boutique.json', 'produits.json') + 'window.__PRODUITS__ = ' + JSON.stringify(PRODUITS, null, 2) + ';\n';
write('assets/js/produits.js', produitsJs);

// ---------- 4. Schémas JSON-LD externes (CSP script-src 'self') ----------
const externalSchema = (file, obj) => {
  const json = JSON.stringify(obj).replace(/</g, '\\u003c');
  const js = '/* GÉNÉRÉ — NE PAS ÉDITER */\n(function(){var s=document.createElement("script");s.type="application/ld+json";s.textContent=' + JSON.stringify(json) + ';document.head.appendChild(s);})();\n';
  write('assets/js/schema/' + file, js);
  return 'assets/js/schema/' + file;
};

function clothingStoreSchema(b, domain) {
  const days = { Lundi: 'Monday', Mardi: 'Tuesday', Mercredi: 'Wednesday', Jeudi: 'Thursday', Vendredi: 'Friday', Samedi: 'Saturday', Dimanche: 'Sunday' };
  const specs = [];
  for (const h of b.horaires || []) {
    if (h.ferme || /ferm/i.test(h.heures)) continue;
    const m = h.heures.match(/(\d{1,2})h(\d{2})?.*?[–-].*?(\d{1,2})h(\d{2})?/);
    if (!m) continue;
    const opens = m[1].padStart(2, '0') + ':' + (m[2] || '00');
    const closes = m[3].padStart(2, '0') + ':' + (m[4] || '00');
    specs.push({ '@type': 'OpeningHoursSpecification', dayOfWeek: days[h.jours] || h.jours, opens, closes });
  }
  return {
    '@context': 'https://schema.org',
    '@type': 'ClothingStore',
    name: b.nom,
    image: domain + '/assets/img/og-tenue-de-rue.jpg',
    url: domain,
    telephone: b.contact?.telephone_international || b.contact?.telephone_affiche || '',
    email: b.contact?.email || '',
    priceRange: '$$',
    address: {
      '@type': 'PostalAddress',
      streetAddress: [b.contact?.adresse_ligne1, b.contact?.adresse_ligne2].filter(Boolean).join(', '),
      postalCode: b.contact?.code_postal || '',
      addressLocality: b.contact?.adresse_ville || '',
      addressCountry: 'BJ'
    },
    openingHoursSpecification: specs,
    sameAs: [b.social?.instagram_url, b.contact?.google_business_url].filter((u) => u && /^https?:\/\//i.test(u))
  };
}

function productSchema(p, domain) {
  const prix = p.prix_fcfa ?? p.prix_cents ?? 0;
  const availability = p.stock === 'en_stock' ? 'https://schema.org/InStock'
    : p.stock === 'dernieres_tailles' ? 'https://schema.org/LimitedAvailability'
    : 'https://schema.org/OutOfStock';
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.nom,
    image: (p.photos || []).map((ph) => domain + '/' + ph),
    description: p.description,
    category: p.categorie,
    brand: { '@type': 'Brand', name: BOUTIQUE.nom },
    offers: {
      '@type': 'Offer',
      url: domain + '/article-' + p.id + '.html',
      price: String(Math.round(prix)),
      priceCurrency: 'XOF',
      availability,
      seller: { '@type': 'ClothingStore', name: BOUTIQUE.nom }
    }
  };
}

externalSchema('store.js', clothingStoreSchema(BOUTIQUE, DOMAIN));

// ---------- 5. Tokens de base ----------
const hasMaps = /^https?:\/\//i.test(BOUTIQUE.contact?.maps_url || '');
const hasInsta = /^https?:\/\//i.test(BOUTIQUE.social?.instagram_url || '');
const instaRaw = (BOUTIQUE.contact?.instagram || BOUTIQUE.nom || '').replace(/^@/, '');
const instaLabel = escHtml(instaRaw);
const instaUrlEsc = escAttr(BOUTIQUE.social?.instagram_url || '');
const mapsUrlEsc = escAttr(BOUTIQUE.contact?.maps_url || '');
const villeCp = [BOUTIQUE.contact?.code_postal, BOUTIQUE.contact?.adresse_ville].filter(Boolean).join(' ');
const adresseParts = [BOUTIQUE.contact?.adresse_ligne1, BOUTIQUE.contact?.adresse_ligne2, villeCp].filter(Boolean);
const adresseBloc = adresseParts.map((part, idx) => idx === 0 ? '<strong>' + escHtml(part) + '</strong>' : escHtml(part)).join('<br>');
const adresseLigne = adresseParts.map(escHtml).join(', ');
const reseauxFallback = [
  instaRaw ? 'Instagram : <strong>' + instaLabel + '</strong>' : '',
  BOUTIQUE.social?.facebook ? 'Facebook : <strong>' + escHtml(BOUTIQUE.social.facebook) + '</strong>' : '',
  BOUTIQUE.social?.tiktok ? 'TikTok : <strong>' + escHtml(BOUTIQUE.social.tiktok) + '</strong>' : ''
].filter(Boolean).join(' · ');

const baseTokens = {
  NOM: escHtml(BOUTIQUE.nom || 'Chic Trend'),
  BASELINE: escHtml(BOUTIQUE.baseline || ''),
  DOMAINE: DOMAIN,
  TEL_AFFICHE: escHtml(BOUTIQUE.contact?.telephone_affiche || ''),
  TEL_INT: escAttr(BOUTIQUE.contact?.telephone_international || ''),
  WHATSAPP: escAttr(BOUTIQUE.contact?.whatsapp || ''),
  EMAIL: escAttr(BOUTIQUE.contact?.email || ''),
  EMAIL_DISPLAY: escHtml(BOUTIQUE.contact?.email || ''),
  INSTAGRAM_URL: hasInsta ? instaUrlEsc : '',
  INSTAGRAM_HANDLE: instaLabel,
  ADRESSE_L1: escHtml(BOUTIQUE.contact?.adresse_ligne1 || ''),
  ADRESSE_L2: escHtml(BOUTIQUE.contact?.adresse_ligne2 || ''),
  CP: escHtml(BOUTIQUE.contact?.code_postal || ''),
  VILLE: escHtml(BOUTIQUE.contact?.adresse_ville || ''),
  ADRESSE_BLOC: adresseBloc,
  ADRESSE_LIGNE: adresseLigne,
  VILLE_H1: escHtml(BOUTIQUE.ville || BOUTIQUE.contact?.adresse_ville || ''),
  MAPS_URL: hasMaps ? mapsUrlEsc : '',
  GPS_URL: hasMaps ? mapsUrlEsc : '',
  GBP_URL: escAttr(BOUTIQUE.contact?.google_business_url || ''),
  MAPS_LINK_INDEX: hasMaps
    ? `<a class="section__link li-inline u-mt-4" href="${mapsUrlEsc}" target="_blank" rel="noopener">Ouvrir dans Google Maps →</a>`
    : `<p class="stock-ligne__date u-mt-4">${escHtml(BOUTIQUE.contact?.adresse_ligne1 || '')}${BOUTIQUE.contact?.adresse_ligne2 ? ' · ' + escHtml(BOUTIQUE.contact.adresse_ligne2) : ''}</p>`,
  MAPS_BTN_BOUTIQUE: hasMaps
    ? `<a class="btn btn--ghost btn--block u-mt-5" href="${mapsUrlEsc}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.1 7-11a7 7 0 1 0-14 0c0 5.9 7 11 7 11z"/><circle cx="12" cy="10" r="2.6"/></svg> Ouvrir dans Google Maps</a>`
    : '',
  MAPS_INLINE_CONTACT: hasMaps
    ? ` — <a href="${mapsUrlEsc}" target="_blank" rel="noopener">Google Maps</a>`
    : '',
  INSTA_LINK_VU: hasInsta
    ? `<a class="section__link" href="${instaUrlEsc}" target="_blank" rel="noopener">@${instaLabel} →</a>`
    : '',
  INSTA_CTA_INDEX: hasInsta
    ? `<a class="btn btn--ghost u-mt-5" href="${instaUrlEsc}" target="_blank" rel="noopener">Ouvrir @${instaLabel}<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.5" cy="6.5" r="1.3" fill="currentColor" stroke="none"/></svg></a>`
    : `<p class="stock-ligne__date u-mt-5">${reseauxFallback || 'Suivez nos arrivages sur nos réseaux et WhatsApp.'}</p>`,
  INSTA_LI_CONTACT: hasInsta
    ? `<li>Instagram : <a href="${instaUrlEsc}" target="_blank" rel="noopener">@${instaLabel}</a></li>`
    : `<li>Instagram : ${instaLabel}</li>`,
  INSTA_LI_FOOTER: hasInsta
    ? `<li><a href="${instaUrlEsc}" rel="me noopener" target="_blank">Instagram @${instaLabel}</a></li>`
    : `<li>Instagram : ${instaLabel}</li>`,
  INSTA_FAQ_TEXT: hasInsta
    ? `abonne-toi au compte Instagram <a href="${instaUrlEsc}" target="_blank" rel="noopener">@${instaLabel}</a>`
    : `suis notre page Instagram <strong>${instaLabel}</strong> ou écris-nous sur WhatsApp`,
  ANNONCE: escHtml(BOUTIQUE.annonce_drop || ''),
  STOCK_MAJ: escHtml(BOUTIQUE.stock_maj || ''),
  STOCK_MAJ_FR: BOUTIQUE.stock_maj ? new Date(BOUTIQUE.stock_maj + 'T00:00:00').toLocaleDateString('fr-FR') : '',
  DELAI: String(BOUTIQUE.delai_retrait_h || 48),
  DELAI_REPONSE: escHtml(BOUTIQUE.delai_reponse_whatsapp || ''),
  HORAIRES_LIGNES: (BOUTIQUE.horaires || []).map((h) =>
    `<li class="horaires__item"><span>${escHtml(h.jours)}</span><span>${escHtml(h.heures)}</span></li>`).join('\n        '),
  ANNEE: String(new Date().getFullYear()),
  EDITEUR_NOM: escHtml(BOUTIQUE.legal?.editeur_nom || ''),
  EDITEUR_STATUT: escHtml(BOUTIQUE.legal?.editeur_statut || ''),
  EDITEUR_SIRET: escHtml(BOUTIQUE.legal?.editeur_siret || ''),
  EDITEUR_RCS: escHtml(BOUTIQUE.legal?.editeur_rcs || 'Non applicable'),
  EDITEUR_APE: escHtml(BOUTIQUE.legal?.editeur_ape || 'Non renseigné'),
  EDITEUR_TVA: escHtml(BOUTIQUE.legal?.editeur_tva || 'Non applicable'),
  EDITEUR_ADRESSE: escHtml(BOUTIQUE.legal?.editeur_adresse || ''),
  DIRECTEUR_PUBLICATION: escHtml(BOUTIQUE.legal?.directeur_publication || ''),
  EMAIL_LEGAL: escHtml(BOUTIQUE.legal?.email_legal || ''),
  EMAIL_LEGAL_HREF: escAttr(BOUTIQUE.legal?.email_legal || ''),
  HEBERGEUR_NOM: escHtml(BOUTIQUE.legal?.hebergeur_nom || ''),
  HEBERGEUR_ADRESSE: escHtml(BOUTIQUE.legal?.hebergeur_adresse || ''),
  HEBERGEUR_SITE: escAttr(BOUTIQUE.legal?.hebergeur_site || ''),
  HEAD_EXTRA: ''
};

// ---------- 6. Helpers de pré-rendu HTML ----------
const STOCK_LABEL = {
  en_stock: { cls: 'badge--en_stock', label: 'En stock' },
  dernieres_tailles: { cls: 'badge--dernieres_tailles', label: 'Dernières tailles' },
  rupture: { cls: 'badge--rupture', label: 'Rupture' }
};

function renderCards(produits) {
  return produits.map((p) => {
    const photo = (p.photos && p.photos[0]) ? escAttr(p.photos[0]) : 'assets/img/og-tenue-de-rue.jpg';
    const dim = getImageDimensions(photo, 480, 600);
    const indispo = p.stock === 'rupture';
    const stock = STOCK_LABEL[p.stock] || STOCK_LABEL.en_stock;
    return (
      '<a class="produit-card' + (indispo ? ' produit-card--rupture' : '') + '" href="article-' + escAttr(p.id) + '.html">' +
        '<span class="produit-card__media"><img src="' + photo + '" alt="' + escAttr(p.nom) + '" width="' + dim.width + '" height="' + dim.height + '" loading="lazy" decoding="async"></span>' +
        '<span class="produit-card__body">' +
          '<span class="badge ' + stock.cls + '"><span class="dot" aria-hidden="true"></span>' + stock.label + '</span>' +
          '<span class="produit-card__nom">' + escHtml(p.nom) + '</span>' +
          '<span class="produit-card__prix">' + escHtml(fcfa(p.prix_fcfa ?? p.prix_cents ?? 0)) + '</span>' +
        '</span>' +
      '</a>'
    );
  }).join('\n');
}

function renderCatalogueCards(produits) {
  const tries = [...produits].sort((a, b) => (a.stock === 'rupture') - (b.stock === 'rupture'));
  return renderCards(tries);
}

function renderNouveautesCards(produits) {
  const drops = produits.filter((p) => p.drop).slice(0, 4);
  if (!drops.length) {
    return '<p class="u-text-2">Le prochain drop arrive mercredi. En attendant, <a class="section__link li-inline" href="catalogue.html">voir le stock complet</a>.</p>';
  }
  return renderCards(drops);
}

function inject(html, tokens) {
  let out = html.replace(/<!--\s*@meta[\s\S]*?-->\s*/g, '');
  out = out.replaceAll('{{> head}}', partialHead);
  out = out.replaceAll('{{> header}}', partialHeader);
  out = out.replaceAll('{{> footer}}', partialFooter);
  for (let pass = 0; pass < 2; pass++) {
    for (const [k, v] of Object.entries(tokens)) out = out.replaceAll('{{' + k + '}}', String(v));
  }
  const leftover = out.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (leftover) fail('Tokens non résolus : ' + [...new Set(leftover)].join(', '));
  return out;
}

function parseMeta(src, file) {
  const m = src.match(/<!--\s*@meta([\s\S]*?)-->/);
  if (!m) fail(file + ' : bloc @meta manquant en tête de fichier');
  const meta = {};
  const re = /([a-z_]+)="([^"]*)"/g;
  let mm;
  while ((mm = re.exec(m[1]))) meta[mm[1]] = mm[2];
  for (const req of ['title', 'description', 'canonical', 'page']) {
    if (!meta[req]) fail(file + ' : @meta ' + req + ' manquant');
  }
  return meta;
}

const defaultOgRel = 'assets/img/og-tenue-de-rue.jpg';
const defaultOgDim = getImageDimensions(defaultOgRel, 1200, 630);

// ---------- 7. Pages principales (src/pages/*.html sauf article.html) ----------
const pagesDir = 'src/pages';
if (!existsSync(join(ROOT, pagesDir))) fail(pagesDir + ' introuvable');
const pageFiles = readdirSync(join(ROOT, pagesDir)).filter((f) => f.endsWith('.html') && f !== 'article.html');
const pageUrls = [];

for (const file of pageFiles) {
  const src = read(pagesDir + '/' + file);
  const meta = parseMeta(src, file);
  const ogPath = (meta.og_image || '/' + defaultOgRel).replace(/^\/+/, '');
  const ogDim = ogPath === defaultOgRel ? defaultOgDim : getImageDimensions(ogPath, 1200, 630);

  const tokens = {
    ...baseTokens,
    TITLE: escAttr(meta.title),
    DESCRIPTION: escAttr(meta.description),
    CANONICAL: DOMAIN + meta.canonical,
    PAGE: escAttr(meta.page),
    OG_TITLE: escAttr(meta.og_title || meta.title),
    OG_DESCRIPTION: escAttr(meta.og_description || meta.description),
    OG_IMAGE: DOMAIN + '/' + ogPath,
    OG_IMAGE_WIDTH: String(ogDim.width),
    OG_IMAGE_HEIGHT: String(ogDim.height),
    SCHEMA_FILE: 'assets/js/schema/store.js',
    PAGE_SCRIPTS: meta.pagejs ? '<script src="assets/js/' + escAttr(meta.pagejs) + '" defer></script>\n' : '',
    ROBOTS: meta.robots ? `<meta name="robots" content="${escAttr(meta.robots)}">` : '<meta name="robots" content="index, follow">',
    HEAD_EXTRA: meta.page === 'accueil'
      ? '<link rel="preload" href="assets/img/hero-poster.jpg" as="image" fetchpriority="high">\n'
      : ''
  };

  let html = inject(src, tokens);

  if (file === 'catalogue.html') {
    html = html.replace('<strong id="catalogue-count">—</strong>', '<strong id="catalogue-count">' + produitsActifs.length + '</strong>');
    html = html.replace(
      '<div class="produits-grid" id="catalogue-grid" aria-live="polite"></div>',
      '<div class="produits-grid" id="catalogue-grid" aria-live="polite">\n' + renderCatalogueCards(produitsActifs) + '\n    </div>'
    );
  }
  if (file === 'index.html') {
    html = html.replace(
      '<div class="produits-grid" id="nouveautes-grid" aria-live="polite"></div>',
      '<div class="produits-grid" id="nouveautes-grid" aria-live="polite">\n' + renderNouveautesCards(produitsActifs) + '\n    </div>'
    );
    html = html.replace(/data-cat-count="([^"]+)">—<\/span>/g, (_, cat) => {
      const n = produitsActifs.filter((p) => p.categorie === cat).length;
      return 'data-cat-count="' + escAttr(cat) + '">' + n + ' référence' + (n > 1 ? 's' : '') + '</span>';
    });
  }

  write(file, html);
  if (!(meta.robots || '').startsWith('noindex') && meta.page !== '404') pageUrls.push(meta.canonical);
}

// ---------- 8. Pages article (une par produit actif) ----------
const articleTemplate = read('src/pages/article.html');
parseMeta(articleTemplate, 'article.html');
const articleUrls = [];
const UNIVERSE = ['XS', 'S', 'M', 'L', 'XL', 'XXL', 'TU'];

for (const p of produitsActifs) {
  const file = 'article-' + p.id + '.html';
  const photos = (p.photos && p.photos.length) ? p.photos : [defaultOgRel];
  const photo = photos[0];
  const photoDim = getImageDimensions(photo, 480, 600);
  const schemaArticleFile = externalSchema('article-' + p.id + '.js', [productSchema(p, DOMAIN), clothingStoreSchema(BOUTIQUE, DOMAIN)]);

  const stock = STOCK_LABEL[p.stock] || STOCK_LABEL.en_stock;
  const taillesDispo = UNIVERSE.filter((t) => (p.tailles_dispo || []).includes(t));
  const dispo = p.stock !== 'rupture';

  const vignettesHtml = photos.map((ph, i) => {
    const d = getImageDimensions(ph, 480, 600);
    return '<button type="button" class="vignette" aria-pressed="' + (i === 0 ? 'true' : 'false') + '" aria-label="Photo ' + (i + 1) + ' de ' + escAttr(p.nom) + '"><img src="' + escAttr(ph) + '" alt="" loading="lazy" width="' + d.width + '" height="' + d.height + '"></button>';
  }).join('');

  const taillesHtml = taillesDispo.length
    ? taillesDispo.map((t) => dispo
      ? '<button type="button" class="taille-btn" aria-pressed="false">' + escHtml(t) + '</button>'
      : '<button type="button" class="taille-btn taille-btn--indispo" disabled aria-label="Taille ' + escAttr(t) + ' — épuisée">' + escHtml(t) + '</button>').join('')
    : '<p class="u-text-2">Aucune taille en stock sur cette référence — reviens mercredi, ou demande-nous sur WhatsApp.</p>';

  const waMsg = dispo
    ? 'Bonjour ! Je veux réserver : ' + p.nom + ' — vu sur votre site.'
    : 'Bonjour ! Pouvez-vous me prévenir du retour de : ' + p.nom + ' — vu sur votre site.';
  const waHref = 'https://wa.me/' + (BOUTIQUE.contact?.whatsapp || '') + '?text=' + encodeURIComponent(waMsg);
  const waLabel = dispo ? 'Réserver cette pièce' : 'Être prévenu·e du retour';
  const collectHref = 'click-and-collect.html?article=' + encodeURIComponent(p.id);

  const tokens = {
    ...baseTokens,
    TITLE: escAttr(p.nom + ' — ' + BOUTIQUE.nom),
    DESCRIPTION: escAttr(p.nom + ' en boutique ' + (BOUTIQUE.ville || BOUTIQUE.contact?.adresse_ville || '') + '. ' + fcfa(p.prix_fcfa ?? p.prix_cents ?? 0) + '. Voir les tailles disponibles et réserver en click & collect.'),
    CANONICAL: DOMAIN + '/' + file,
    PAGE: 'article',
    OG_TITLE: escAttr(p.nom + ' — ' + BOUTIQUE.nom),
    OG_DESCRIPTION: escAttr('Voir les tailles disponibles en boutique et réserver en 1 tap. ' + fcfa(p.prix_fcfa ?? p.prix_cents ?? 0)),
    OG_IMAGE: DOMAIN + '/' + photo,
    OG_IMAGE_WIDTH: String(photoDim.width),
    OG_IMAGE_HEIGHT: String(photoDim.height),
    SCHEMA_FILE: schemaArticleFile,
    PAGE_SCRIPTS: '<script src="assets/js/article.js" defer></script>\n',
    ROBOTS: '<meta name="robots" content="index, follow">',
    ARTICLE_ID: escAttr(p.id),
    ARTICLE_NOM: escHtml(p.nom),
    ARTICLE_PHOTO: escAttr(photo),
    ARTICLE_PHOTO_ALT: escAttr(p.nom),
    ARTICLE_PHOTO_W: String(photoDim.width),
    ARTICLE_PHOTO_H: String(photoDim.height),
    ARTICLE_BADGE_CLS: stock.cls,
    ARTICLE_BADGE_LABEL: stock.label,
    ARTICLE_PRIX: escHtml(fcfa(p.prix_fcfa ?? p.prix_cents ?? 0)),
    ARTICLE_DESCRIPTION: escHtml(p.description || ''),
    ARTICLE_VIGNETTES_HTML: vignettesHtml,
    ARTICLE_TAILLES_HTML: taillesHtml,
    ARTICLE_WA_HREF: escAttr(waHref),
    ARTICLE_WA_LABEL: escHtml(waLabel),
    ARTICLE_COLLECT_HREF: escAttr(collectHref),
    ARTICLE_COLLECT_HIDDEN: dispo ? '' : ' hidden'
  };

  write(file, inject(articleTemplate, tokens));
  articleUrls.push('/' + file);
}

// ---------- 9. sitemap.xml + robots.txt ----------
const urls = [...pageUrls, ...articleUrls];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => '  <url><loc>' + DOMAIN + u + '</loc><lastmod>' + (BOUTIQUE.stock_maj || new Date().toISOString().slice(0, 10)) + '</lastmod></url>').join('\n') +
  '\n</urlset>\n';
write('sitemap.xml', sitemap);
const robots = 'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ' + DOMAIN + '/sitemap.xml\n';
write('robots.txt', robots);

// ---------- 10. Copie des assets statiques vers _dist/ ----------
console.log('\nCopie des assets statiques vers _dist/…');
const copyDir = (src, dest, skipNames = new Set()) => {
  if (!existsSync(src)) return;
  mkdirSync(dest, { recursive: true });
  for (const entry of readdirSync(src, { withFileTypes: true })) {
    if (skipNames.has(entry.name)) continue;
    const s = join(src, entry.name);
    const d = join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDir(s, d);
    } else {
      cpSync(s, d);
    }
  }
};

for (const d of ['assets/img', 'assets/video', 'assets/fonts', 'assets/css', 'admin', 'la-maison']) {
  copyDir(join(ROOT, d), join(DIST, d));
  console.log('  copié:', d + '/');
}
copyDir(join(ROOT, 'assets/js'), join(DIST, 'assets/js'), new Set(['config.js', 'produits.js', 'schema']));
console.log('  copié: assets/js/');

for (const f of ['favicon.svg']) {
  if (existsSync(join(ROOT, f))) {
    cpSync(join(ROOT, f), join(DIST, f));
    console.log('  copié:', f);
  }
}

console.log('\nBuild OK — ' + pageFiles.length + ' pages + ' + articleUrls.length + ' pages article dans _dist/');
