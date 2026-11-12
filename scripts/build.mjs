#!/usr/bin/env node
/**
 * build.mjs — Génération du site statique « Tenue de Rue »
 * Sans dépendance npm. Node >= 18.
 *
 * Fait, dans l'ordre :
 *  1. Lit data/boutique.json + data/produits.json (source de vérité)
 *  2. Génère assets/js/config.js   (window.BOUTIQUE)
 *  3. Génère assets/js/produits.js (window.__PRODUITS__, fallback anti-fetch)
 *  4. Injecte les partials src/partials/*.html dans chaque page src/pages/*.html
 *  5. Génère une page article-<id>.html par produit actif (schema.org Product)
 *  6. Génère sitemap.xml + robots.txt depuis boutique.json (domaine_public)
 *
 * Tout fichier généré porte un avertissement « NE PAS ÉDITER À LA MAIN ».
 * Toute erreur → exit 1 (Netlify ne publie pas : l'ancienne version reste servie).
 */
import { readFileSync, writeFileSync, readdirSync, existsSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const write = (p, content) => { writeFileSync(join(ROOT, p), content, 'utf8'); console.log('  écrit:', p); };
const fail = (msg) => { console.error('ERREUR build:', msg); process.exit(1); };

// ---------- 1. Lecture des sources ----------
let BOUTIQUE, PRODUITS;
try { BOUTIQUE = JSON.parse(read('data/boutique.json')); } catch (e) { fail('data/boutique.json invalide : ' + e.message); }
try { PRODUITS = JSON.parse(read('data/produits.json')); } catch (e) { fail('data/produits.json invalide : ' + e.message); }
if (PRODUITS && Array.isArray(PRODUITS.produits)) PRODUITS = PRODUITS.produits;
if (!Array.isArray(PRODUITS)) fail('data/produits.json : racine { produits: [...] } attendue');
const produitsActifs = PRODUITS.filter((p) => p.actif !== false);

const DOMAIN = (BOUTIQUE.domaine_public || '').replace(/\/+$/, '');
if (!DOMAIN.startsWith('https://')) fail('domaine_public doit commencer par https:// (ex. https://www.tenue-de-rue.fr)');

const GEN = '/* GÉNÉRÉ par scripts/build.mjs — NE PAS ÉDITER. Source : data/boutique.json */\n';

// ---------- 2. config.js ----------
const configJs = GEN + 'window.BOUTIQUE = ' + JSON.stringify(BOUTIQUE, null, 2) + ';\n';
write('assets/js/config.js', configJs);

// ---------- 3. produits.js (fallback file:// / anti-fetch) ----------
const produitsJs = GEN.replace('boutique.json', 'produits.json') + 'window.__PRODUITS__ = ' + JSON.stringify(PRODUITS, null, 2) + ';\n';
write('assets/js/produits.js', produitsJs);

// ---------- Helpers ----------
const escAttr = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const escHtml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const eur = (cents) => (cents / 100).toFixed(2).replace('.', ',') + ' €';

const partialHead = read('src/partials/head.html');
const partialHeader = read('src/partials/header.html');
const partialFooter = read('src/partials/footer.html');

// Tokens {{TOKEN}} disponibles dans les partials
// CSP stricte (script-src 'self') : le JSON-LD est donc livré via des fichiers
// JS externes générés ici (injectés dans le DOM à l'exécution). Google exécute
// le JS et lit le JSON-LD injecté ; Facebook/Instagram utilisent les og: statiques.
mkdirSync(join(ROOT, 'assets/js/schema'), { recursive: true });
const externalSchema = (file, obj) => {
  const json = JSON.stringify(obj).replace(/</g, '\\u003c');
  const js = '/* GÉNÉRÉ — NE PAS ÉDITER */\n(function(){var s=document.createElement("script");s.type="application/ld+json";s.textContent=' + JSON.stringify(json) + ';document.head.appendChild(s);})();\n';
  write('assets/js/schema/' + file, js);
  return 'assets/js/schema/' + file;
};
const schemaStoreFile = externalSchema('store.js', clothingStoreSchema(BOUTIQUE, DOMAIN));

const baseTokens = {
  NOM: escHtml(BOUTIQUE.nom),
  BASELINE: escHtml(BOUTIQUE.baseline || ''),
  DOMAINE: DOMAIN,
  TEL_AFFICHE: escHtml(BOUTIQUE.contact.telephone_affiche || ''),
  TEL_INT: escAttr(BOUTIQUE.contact.telephone_international || ''),
  WHATSAPP: escAttr(BOUTIQUE.contact.whatsapp || ''),
  EMAIL: escAttr(BOUTIQUE.contact.email || ''),
  EMAIL_DISPLAY: escHtml(BOUTIQUE.contact.email || ''),
  INSTAGRAM_URL: escAttr(BOUTIQUE.social.instagram_url || ''),
  INSTAGRAM_HANDLE: escHtml((BOUTIQUE.contact.instagram || '').replace(/^@/, '')),
  ADRESSE_L1: escHtml(BOUTIQUE.contact.adresse_ligne1 || ''),
  ADRESSE_L2: escHtml(BOUTIQUE.contact.adresse_ligne2 || ''),
  CP: escHtml(BOUTIQUE.contact.code_postal || ''),
  VILLE: escHtml(BOUTIQUE.contact.adresse_ville || ''),
  VILLE_H1: escHtml(BOUTIQUE.ville || BOUTIQUE.contact.adresse_ville || ''),
  MAPS_URL: escAttr(BOUTIQUE.contact.maps_url || ''),
  GPS_URL: escAttr(BOUTIQUE.contact.maps_url || ''),
  GBP_URL: escAttr(BOUTIQUE.contact.google_business_url || ''),
  ANNONCE: escHtml(BOUTIQUE.annonce_drop || ''),
  STOCK_MAJ: escHtml(BOUTIQUE.stock_maj || ''),
  STOCK_MAJ_FR: BOUTIQUE.stock_maj ? new Date(BOUTIQUE.stock_maj + 'T00:00:00').toLocaleDateString('fr-FR') : '',
  DELAI: String(BOUTIQUE.delai_retrait_h || 48),
  DELAI_REPONSE: escHtml(BOUTIQUE.delai_reponse_whatsapp || ''),
  HORAIRES_LIGNES: (BOUTIQUE.horaires || []).map((h) =>
    `<li class="horaires__item"><span>${escHtml(h.jours)}</span><span>${escHtml(h.heures)}</span></li>`).join('\n        '),
  ANNEE: String(new Date().getFullYear()),
};

function clothingStoreSchema(b, domain, esc) {
  const days = { 'Lundi':'Monday','Mardi':'Tuesday','Mercredi':'Wednesday','Jeudi':'Thursday','Vendredi':'Friday','Samedi':'Saturday','Dimanche':'Sunday' };
  const specs = [];
  for (const h of b.horaires || []) {
    if (h.ferme || /ferm/i.test(h.heures)) continue;
    const m = h.heures.match(/(\d{1,2})h(\d{2})?.*?–?.*?(\d{1,2})h(\d{2})?/);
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
    telephone: b.contact.telephone_international || b.contact.telephone_affiche,
    email: b.contact.email,
    priceRange: '€€',
    address: {
      '@type': 'PostalAddress',
      streetAddress: [b.contact.adresse_ligne1, b.contact.adresse_ligne2].filter(Boolean).join(', '),
      postalCode: b.contact.code_postal,
      addressLocality: b.contact.adresse_ville,
      addressCountry: 'FR'
    },
    openingHoursSpecification: specs,
    sameAs: [b.social.instagram_url, b.contact.google_business_url].filter((u) => u && !u.includes('[À'))
  };
}

function productSchema(p, domain) {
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
    offers: {
      '@type': 'Offer',
      url: domain + '/article-' + p.id + '.html',
      price: (p.prix_cents / 100).toFixed(2),
      priceCurrency: 'EUR',
      availability,
      seller: { '@type': 'ClothingStore', name: BOUTIQUE.nom }
    }
  };
}

function inject(html, tokens) {
  let out = html;
  out = out.replaceAll('{{> head}}', partialHead);
  out = out.replaceAll('{{> header}}', partialHeader);
  out = out.replaceAll('{{> footer}}', partialFooter);
  for (const [k, v] of Object.entries(tokens)) out = out.replaceAll('{{' + k + '}}', String(v));
  const leftover = out.match(/\{\{[A-Z0-9_]+\}\}/g);
  if (leftover) fail('Tokens non résolus : ' + [...new Set(leftover)].join(', '));
  return out;
}

// Parse du bloc @meta en tête de page : <!-- @meta clé="valeur" ... -->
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

// ---------- 4. Pages ----------
const pagesDir = 'src/pages';
if (!existsSync(join(ROOT, pagesDir))) fail(pagesDir + ' introuvable');
const pageFiles = readdirSync(join(ROOT, pagesDir)).filter((f) => f.endsWith('.html') && f !== 'article.html');
const pageUrls = [];
for (const file of pageFiles) {
  const src = read(pagesDir + '/' + file);
  const meta = parseMeta(src, file);
  const tokens = {
    ...baseTokens,
    TITLE: escAttr(meta.title),
    DESCRIPTION: escAttr(meta.description),
    CANONICAL: DOMAIN + meta.canonical,
    PAGE: escAttr(meta.page),
    OG_TITLE: escAttr(meta.og_title || meta.title),
    OG_DESCRIPTION: escAttr(meta.og_description || meta.description),
    OG_IMAGE: DOMAIN + (meta.og_image || '/assets/img/og-tenue-de-rue.jpg'),
    SCHEMA_FILE: 'assets/js/schema/store.js',
    PAGE_SCRIPTS: meta.pagejs ? '<script src="assets/js/' + escAttr(meta.pagejs) + '" defer></script>\n' : '',
    ROBOTS: meta.robots ? `<meta name="robots" content="${escAttr(meta.robots)}">` : '<meta name="robots" content="index, follow">',
  };
  write(file, inject(src, tokens));
  if (!(meta.robots || '').startsWith('noindex') && meta.page !== '404') pageUrls.push(meta.canonical);
}

// ---------- 5. Pages articles (une par produit actif) ----------
const articleTemplate = read('src/pages/article.html');
const articleMeta = parseMeta(articleTemplate, 'article.html');
const articleUrls = [];
for (const p of produitsActifs) {
  const file = 'article-' + p.id + '.html';
  const schemaArticleFile = externalSchema('article-' + p.id + '.js', [productSchema(p, DOMAIN), clothingStoreSchema(BOUTIQUE, DOMAIN)]);
  const tokens = {
    ...baseTokens,
    TITLE: escAttr(p.nom + ' — ' + BOUTIQUE.nom),
    DESCRIPTION: escAttr(p.nom + ' en boutique ' + (BOUTIQUE.ville || BOUTIQUE.contact.adresse_ville || '') + '. ' + eur(p.prix_cents) + '. Voir les tailles disponibles et réserver en click & collect.'),
    CANONICAL: DOMAIN + '/' + file,
    PAGE: 'article',
    OG_TITLE: escAttr(p.nom + ' — ' + BOUTIQUE.nom),
    OG_DESCRIPTION: escAttr('Voir les tailles disponibles en boutique et réserver en 1 tap. ' + eur(p.prix_cents)),
    OG_IMAGE: DOMAIN + '/' + (p.photos && p.photos[0] ? p.photos[0] : 'assets/img/og-tenue-de-rue.jpg'),
    SCHEMA_FILE: schemaArticleFile,
    PAGE_SCRIPTS: '<script src="assets/js/article.js" defer></script>\n',
    ROBOTS: '<meta name="robots" content="index, follow">',
    ARTICLE_ID: escAttr(p.id),
    ARTICLE_NOM: escHtml(p.nom),
  };
  write(file, inject(articleTemplate, tokens));
  articleUrls.push('/' + file);
}

// ---------- 6. sitemap.xml + robots.txt ----------
const urls = [...pageUrls, ...articleUrls];
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map((u) => '  <url><loc>' + DOMAIN + u + '</loc><lastmod>' + (BOUTIQUE.stock_maj || new Date().toISOString().slice(0, 10)) + '</lastmod></url>').join('\n') +
  '\n</urlset>\n';
write('sitemap.xml', sitemap);
const robots = 'User-agent: *\nAllow: /\nDisallow: /admin/\nSitemap: ' + DOMAIN + '/sitemap.xml\n';
write('robots.txt', robots);

console.log('\nBuild OK — ' + (pageFiles.length) + ' pages + ' + articleUrls.length + ' pages article.');
