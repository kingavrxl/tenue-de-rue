#!/usr/bin/env node
/**
 * validate.mjs — Garde-fous avant publication Netlify.
 * Vérifie les sources (data/) ET le build généré dans _dist/.
 * Zéro dépendance. Échouer ici = le site ne part pas en prod.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, '_dist');
const readRoot = (p) => readFileSync(join(ROOT, p), 'utf8');
const readDist = (p) => readFileSync(join(DIST, p), 'utf8');
const errors = [];
const warnings = [];
const ok = (msg) => console.log('  ✓', msg);
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const DEV = process.argv.includes('--dev'); // local : placeholders = avertissement ; CI/Netlify : bloquant

console.log('\nValidation du site Chic Trend\n==============================');

if (!existsSync(DIST)) {
  err('_dist/ absent — lancez npm run build');
}

// ---------- 1. produits.json ----------
let P;
try {
  P = JSON.parse(readRoot('data/produits.json'));
  if (P && Array.isArray(P.produits)) P = P.produits;
  ok('data/produits.json : JSON valide');
} catch (e) {
  err('produits.json invalide : ' + e.message);
  P = [];
}
const CATS = ['Joggers', 'Baggies', 'Survêtements', 'Bodys', 'Accessoires'];
const STOCKS = ['en_stock', 'dernieres_tailles', 'rupture'];
const ids = new Set();
for (const [i, p] of P.entries()) {
  const at = 'produits[' + i + '] (' + (p.id || 'sans id') + ')';
  if (!p.id || !/^[A-Za-z0-9-]+$/.test(p.id)) err(at + ' : id manquant ou non slug (a-z A-Z 0-9 -)');
  if (ids.has(p.id)) err(at + ' : id DUPLIQUÉ');
  ids.add(p.id);
  if (!p.nom || p.nom.length < 3) err(at + ' : nom manquant');
  if (!CATS.includes(p.categorie)) err(at + ' : categorie inconnue « ' + p.categorie + ' » (attendu : ' + CATS.join(', ') + ')');
  const prix = p.prix_fcfa ?? p.prix_cents;
  if (!Number.isInteger(prix) || prix <= 0) err(at + ' : prix_fcfa doit être un entier > 0 (ex. 15000 = 15 000 FCFA)');
  if (!Array.isArray(p.tailles_dispo) || p.tailles_dispo.length === 0) err(at + ' : tailles_dispo vide');
  if (!Array.isArray(p.couleurs) || p.couleurs.length === 0) err(at + ' : couleurs vide');
  if (!STOCKS.includes(p.stock)) err(at + ' : stock inconnu « ' + p.stock + ' »');
  if (!Array.isArray(p.photos) || p.photos.length === 0) err(at + ' : au moins une photo requise');
  else for (const ph of p.photos) {
    if (!existsSync(join(ROOT, ph))) err(at + ' : photo introuvable → ' + ph);
    else if (statSync(join(ROOT, ph)).size > 220 * 1024) warn(at + ' : photo > 220 Ko (à optimiser) → ' + ph);
    if (existsSync(DIST) && !existsSync(join(DIST, ph))) err(at + ' : photo absente de _dist/ → ' + ph);
  }
  if (typeof p.actif !== 'boolean') err(at + ' : actif doit être true/false');
}
const actifs = P.filter((p) => p.actif !== false);
if (actifs.length === 0) err('aucun produit actif : le catalogue serait vide');
ok('produits.json : ' + P.length + ' articles (' + actifs.length + ' actifs)');

// ---------- 2. boutique.json ----------
let B;
try { B = JSON.parse(readRoot('data/boutique.json')); ok('data/boutique.json : JSON valide'); } catch (e) { err('boutique.json invalide : ' + e.message); B = {}; }
for (const k of ['nom', 'baseline', 'domaine_public', 'contact', 'horaires', 'legal']) {
  if (!B[k]) err('boutique.json : clé « ' + k + ' » manquante');
}
if (Array.isArray(B.horaires) && B.horaires.length !== 7) warn('horaires : ' + B.horaires.length + ' jours (attendu 7)');
if (B.stock_maj && isNaN(Date.parse(B.stock_maj))) err('stock_maj non parseable : ' + B.stock_maj);
if (B.contact && B.contact.whatsapp && !B.contact.whatsapp.includes('[À') && !/^\d{10,15}$/.test(B.contact.whatsapp)) {
  err('whatsapp doit être le numéro wa.me SANS + ni espaces, ex. 33612345678 (reçu : ' + B.contact.whatsapp + ')');
}

// ---------- 3. Fraîcheur des fichiers générés dans _dist/ ----------
const GEN_BON = '/* GÉNÉRÉ par scripts/build.mjs — NE PAS ÉDITER. Source : data/boutique.json */\n';
if (existsSync(DIST)) {
  for (const f of ['assets/js/config.js', 'assets/js/produits.js', 'sitemap.xml', 'robots.txt', 'admin/index.html', 'admin/config.yml']) {
    if (!existsSync(join(DIST, f))) err('_dist/' + f + ' absent — lancez npm run build');
  }
  if (existsSync(join(DIST, 'assets/js/config.js'))) {
    const expected = GEN_BON + 'window.BOUTIQUE = ' + JSON.stringify(B, null, 2) + ';\n';
    if (readDist('assets/js/config.js') !== expected) err('_dist/assets/js/config.js différent de data/boutique.json — lancez npm run build');
    else ok('config.js en phase avec boutique.json');
  }
  if (existsSync(join(DIST, 'assets/js/produits.js'))) {
    const expected = GEN_BON.replace('boutique.json', 'produits.json') + 'window.__PRODUITS__ = ' + JSON.stringify(P, null, 2) + ';\n';
    if (readDist('assets/js/produits.js') !== expected) err('_dist/assets/js/produits.js différent de produits.json — lancez npm run build');
    else ok('produits.js en phase avec produits.json');
  }
  for (const p of actifs) {
    const af = 'article-' + p.id + '.html';
    if (!existsSync(join(DIST, af))) err('_dist/' + af + ' absent — lancez npm run build');
  }
  if (existsSync(join(DIST, 'sitemap.xml'))) {
    const sm = readDist('sitemap.xml');
    for (const excluded of ['404.html', 'mentions-legales.html', 'politique-confidentialite.html', 'politique-echanges.html']) {
      if (sm.includes(excluded)) err('sitemap.xml contient une page exclue (noindex/404) : ' + excluded);
    }
  }
}

// ---------- 4. HTML générés dans _dist/ : liens relatifs + pas de fuite ----------
const htmlFiles = existsSync(DIST) ? readdirSync(DIST).filter((f) => f.endsWith('.html')) : [];
const attrRe = /(?:src|href|poster)="([^"#?]+)[^"]*"/g;
for (const f of htmlFiles) {
  const html = readDist(f);
  if (!html.startsWith('<!DOCTYPE html>')) err(f + ' : ne commence pas par <!DOCTYPE html>');
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url)) continue;
    if (url.startsWith('[')) continue; // placeholder [À COMPLÉTER], compté à l'étape 5
    if (url.startsWith('/')) {
      const clean = url.slice(1);
      if (clean === '' && existsSync(join(DIST, 'index.html'))) continue;
      if (!existsSync(join(DIST, clean)) && !existsSync(join(DIST, clean, 'index.html'))) {
        err(f + ' → lien absolu cassé : ' + url);
      }
      continue;
    }
    const target = join(DIST, url);
    if (!existsSync(target)) err(f + ' → fichier référencé introuvable dans _dist/ : ' + url);
  }
  if (/\{\{[> ]*[A-Z0-9_a-z]+\}\}/.test(html)) err(f + ' : token {{…}} non résolu laissé dans la page');
  if (html.includes('@meta')) err(f + ' : commentaire @meta resté dans la sortie HTML');
}
ok('HTML (_dist/) : ' + htmlFiles.length + ' pages, liens internes vérifiés');

// ---------- 5. Contenu interdit ----------
const built = htmlFiles.map(readDist).join('\n');
for (const bad of ['lorem ipsum', 'Lorem Ipsum', 'TODO', 'FIXME']) {
  if (built.includes(bad)) err('motif interdit trouvé : ' + bad);
}
const placeholders = (built.match(/\[À COMPLÉTER[^\]]*\]/g) || []).length;
if (placeholders > 0) {
  const msg = placeholders + ' occurrences « [À COMPLÉTER] » — la mise en ligne est BLOQUÉE tant que les identités ne sont pas réelles';
  if (DEV) warn(msg); else err(msg);
}
const exemples = (built.match(/EXEMPLE/g) || []).length;
ok('Contenu : ' + exemples + ' occurrences « EXEMPLE » (données fictives marquées)');

// ---------- 6. Fichiers > 8 Mo dans _dist/ ----------
const walk = (dir) => {
  if (!existsSync(dir)) return;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, name.name);
    if (name.isDirectory()) { walk(full); continue; }
    const size = statSync(full).size;
    if (size > 8 * 1024 * 1024) err('fichier > 8 Mo : ' + full);
  }
};
walk(DIST);

// ---------- Résultat ----------
console.log('\n==============================');
for (const w of warnings) console.log('⚠  ' + w);
if (errors.length) {
  console.error('\n✗ VALIDATION ÉCHOUÉE — ' + errors.length + ' erreur(s) :');
  for (const e of errors) console.error('   - ' + e);
  process.exit(1);
}
console.log('\n✓ VALIDATION OK' + (warnings.length ? ' (' + warnings.length + ' avertissement(s))' : ''));
