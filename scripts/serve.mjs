#!/usr/bin/env node
/** serve.mjs — serveur statique local pour _dist/ (preview + Lighthouse). Zéro dépendance. */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, extname, normalize, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DIST = join(ROOT, '_dist');
const PORT = Number(process.env.PORT || 4173);
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.yml': 'text/yaml; charset=utf-8',
  '.woff2': 'font/woff2',
  '.pdf': 'application/pdf',
  '.wasm': 'application/wasm'
};

if (!existsSync(join(DIST, 'index.html'))) {
  console.error('ERREUR : _dist/ absent — lancez d’abord `npm run build`.');
  process.exit(1);
}

createServer(async (req, res) => {
  try {
    if (req.method !== 'GET' && req.method !== 'HEAD') {
      res.writeHead(405, { 'Content-Type': 'text/plain; charset=utf-8', 'Allow': 'GET, HEAD' });
      return res.end('Method Not Allowed (preview statique local — Netlify Forms actif en prod)');
    }
    let urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
    if (urlPath === '/admin') {
      res.writeHead(301, { Location: '/admin/' });
      return res.end();
    }
    if (urlPath.endsWith('/')) urlPath += 'index.html';
    const filePath = normalize(join(DIST, urlPath));
    if (!filePath.startsWith(normalize(DIST))) { res.writeHead(403); return res.end('Forbidden'); }
    const st = await stat(filePath).catch(() => null);
    if (st && st.isFile()) {
      const body = await readFile(filePath);
      res.writeHead(200, { 'Content-Type': MIME[extname(filePath).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      return res.end(req.method === 'HEAD' ? undefined : body);
    }
    const notFound = await readFile(join(DIST, '404.html'));
    res.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(req.method === 'HEAD' ? undefined : notFound);
  } catch {
    res.writeHead(500);
    res.end('Erreur serveur');
  }
}).listen(PORT, () => console.log('Preview (_dist/) → http://localhost:' + PORT));
