#!/usr/bin/env node
/**
 * validate.mjs — Garde-fous avant publication Netlify.
 * Zéro dépendance. Échouer ici = le site ne part pas en prod.
 */
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, dirname, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => readFileSync(join(ROOT, p), 'utf8');
const errors = [];
const warnings = [];
const ok = (msg) => console.log('  ✓', msg);
const err = (msg) => errors.push(msg);
const warn = (msg) => warnings.push(msg);
const DEV = process.argv.includes('--dev'); // local : placeholders = avertissement ; CI/Netlify : bloquant

console.log('\nValidation du site Tenue de Rue\n==============================');

// ---------- 1. produits.json ----------
let P;
try { P = JSON.parse(read('data/produits.json')); if (P && Array.isArray(P.produits)) P = P.produits; ok('data/produits.json : JSON valide'); } catch (e) { err('produits.json invalide : ' + e.message); P = []; }
const CATS = ['Joggers', 'Baggies', 'Survêtements', 'Bodys', 'Accessoires'];
const STOCKS = ['en_stock', 'dernieres_tailles', 'rupture'];
const ids = new Set();
for (const [i, p] of P.entries()) {
  const at = 'produits[' + i + '] (' + (p.id || 'sans id') + ')';
  if (!p.id || !/^[A-Za-z0-9-]+$/.test(p.id)) err(at + ' : id manquant ou non slug (a-z 0-9 -)');
  if (ids.has(p.id)) err(at + ' : id DUPLIQUÉ');
  ids.add(p.id);
  if (!p.nom || p.nom.length < 3) err(at + ' : nom manquant');
  if (!CATS.includes(p.categorie)) err(at + ' : categorie inconnue « ' + p.categorie + ' » (attendu : ' + CATS.join(', ') + ')');
  if (!Number.isInteger(p.prix_cents) || p.prix_cents <= 0) err(at + ' : prix_cents doit être un entier > 0 (4900 = 49,00 €)');
  if (!Array.isArray(p.tailles_dispo) || p.tailles_dispo.length === 0) err(at + ' : tailles_dispo vide');
  if (!Array.isArray(p.couleurs) || p.couleurs.length === 0) err(at + ' : couleurs vide');
  if (!STOCKS.includes(p.stock)) err(at + ' : stock inconnu « ' + p.stock + ' »');
  if (!Array.isArray(p.photos) || p.photos.length === 0) err(at + ' : au moins une photo requise');
  else for (const ph of p.photos) {
    if (!existsSync(join(ROOT, ph))) err(at + ' : photo introuvable → ' + ph);
    else if (statSync(join(ROOT, ph)).size > 220 * 1024) warn(at + ' : photo > 220 Ko (à optimiser) → ' + ph);
  }
  if (typeof p.actif !== 'boolean') err(at + ' : actif doit être true/false');
}
const actifs = P.filter((p) => p.actif !== false).length;
if (actifs === 0) err('aucun produit actif : le catalogue serait vide');
ok('produits.json : ' + P.length + ' articles (' + actifs + ' actifs)');

// ---------- 2. boutique.json ----------
let B;
try { B = JSON.parse(read('data/boutique.json')); ok('data/boutique.json : JSON valide'); } catch (e) { err('boutique.json invalide : ' + e.message); B = {}; }
for (const k of ['nom', 'baseline', 'domaine_public', 'contact', 'horaires', 'legal']) {
  if (!B[k]) err('boutique.json : clé « ' + k + ' » manquante');
}
if (Array.isArray(B.horaires) && B.horaires.length !== 7) warn('horaires : ' + B.horaires.length + ' jours (attendu 7)');
if (B.stock_maj && isNaN(Date.parse(B.stock_maj))) err('stock_maj non parseable : ' + B.stock_maj);
if (B.contact && B.contact.whatsapp && !B.contact.whatsapp.includes('[À') && !/^\d{10,15}$/.test(B.contact.whatsapp)) {
  err('whatsapp doit être le numéro wa.me SANS + ni espaces, ex. 33612345678 (reçu : ' + B.contact.whatsapp + ')');
}

// ---------- 3. Fraîcheur des fichiers générés ----------
// Les fichiers générés sont déterministes (aucune date) : comparaison exacte.
const GEN_BON = '/* GÉNÉRÉ par scripts/build.mjs — NE PAS ÉDITER. Source : data/boutique.json */\n';
for (const f of ['assets/js/config.js', 'assets/js/produits.js', 'sitemap.xml']) {
  if (!existsSync(join(ROOT, f))) err(f + ' absent — lancez npm run build');
}
if (existsSync(join(ROOT, 'assets/js/config.js'))) {
  const expected = GEN_BON + 'window.BOUTIQUE = ' + JSON.stringify(B, null, 2) + ';\n';
  if (read('assets/js/config.js') !== expected) err('assets/js/config.js différent de data/boutique.json — lancez npm run build');
  else ok('config.js en phase avec boutique.json');
}
if (existsSync(join(ROOT, 'assets/js/produits.js'))) {
  const expected = GEN_BON.replace('boutique.json', 'produits.json') + 'window.__PRODUITS__ = ' + JSON.stringify(P, null, 2) + ';\n';
  if (read('assets/js/produits.js') !== expected) err('assets/js/produits.js différent de produits.json — lancez npm run build');
  else ok('produits.js en phase avec produits.json');
}

// ---------- 4. HTML générés : liens relatifs + pas de fuite ----------
const htmlFiles = readdirSync(ROOT).filter((f) => f.endsWith('.html'));
const attrRe = /(?:src|href)="([^"#?]+)[^"]*"/g;
for (const f of htmlFiles) {
  const html = read(f);
  let m;
  while ((m = attrRe.exec(html))) {
    const url = m[1];
    if (/^(https?:|mailto:|tel:|data:|javascript:)/.test(url)) continue;
    if (url.startsWith('[')) continue; // placeholder [À COMPLÉTER], compté à l'étape 5
    if (url.startsWith('/')) { if (!existsSync(join(ROOT, url.slice(1))) && !url.includes('admin')) err(f + ' → lien absolu cassé : ' + url); continue; }
    const target = join(ROOT, url);
    if (!existsSync(target)) err(f + ' → fichier référencé introuvable : ' + url);
  }
  if (/\{\{[A-Z0-9_]+\}\}/.test(html)) err(f + ' : token {{…}} non résolu laissé dans la page');
}
ok('HTML : ' + htmlFiles.length + ' pages, liens internes vérifiés');

// ---------- 5. Contenu interdit ----------
const built = htmlFiles.map(read).join('\n');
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

// ---------- 6. Fichiers > 8 Mo (hors vidéo) ----------
const walk = (dir) => {
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    if (name.name.startsWith('.') || name.name === 'node_modules' || name.name === 'src') continue;
    const full = join(dir, name.name);
    if (name.isDirectory()) { walk(full); continue; }
    const size = statSync(full).size;
    if (size > 8 * 1024 * 1024) err('fichier > 8 Mo : ' + full);
  }
};
walk(ROOT);

// ---------- Résultat ----------
console.log('\n==============================');
for (const w of warnings) console.log('⚠  ' + w);
if (errors.length) {
  console.error('\n✗ VALIDATION ÉCHOUÉE — ' + errors.length + ' erreur(s) :');
  for (const e of errors) console.error('   - ' + e);
  process.exit(1);
}
console.log('\n✓ VALIDATION OK' + (warnings.length ? ' (' + warnings.length + ' avertissement(s))' : ''));
