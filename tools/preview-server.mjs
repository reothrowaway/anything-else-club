// Preview server for the mrmouton drafts (5 Dec 2026). Binds 127.0.0.1 only.
//   node tools/preview-server.mjs [port]      default 18772 (Claude's test range 18771-18779)
// Serves: /            -> preview/index.html
//         /mm/...       -> files in this project folder (drafts, floors)
//         /shared/...   -> shared/ (the club's copy of DinkDonk's: core.js, base.css; chat, emotes, tokens like the lobby)
//         /dgg/emotes.json, /dgg/emotes.css, /dgg/flairs.json -> DGG's CDN (cached 10 min), as standby-server.js does
// Chat itself comes from a DGG relay (the page's ?relay=, e.g. a private copy on 18771).
import http from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJECT = path.resolve(HERE, '..');
const SHARED = path.resolve(PROJECT, 'shared');
const PORT = Number(process.argv[2] || 18772);
const CDN = 'https://r2cdn.destiny.gg';
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.gif': 'image/gif', '.svg': 'image/svg+xml' };
const cache = new Map();
const EMOTE_IMG = /^https:\/\/(?:r2cdn\.destiny\.gg|cdn\.destiny\.gg\/[0-9.]+)\/emotes\/[A-Za-z0-9_-]+\.(png|gif|webp|avif)$/;
const imgs = new Map();

async function cdnAsset(key) {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 600_000) return hit;
  const upstream = { 'emotes.json': '/emotes/emotes.json', 'emotes.css': '/emotes/emotes.css', 'flairs.json': '/flairs/flairs.json' }[key];
  const res = await fetch(CDN + upstream, { signal: AbortSignal.timeout(15_000) });
  if (!res.ok) throw new Error(`DGG CDN answered ${res.status}`);
  let body = await res.text();
  if (key === 'emotes.css') body = body.replace(/url\(\s*["']?(?!https?:|data:)([^"')]+)["']?\s*\)/g, (_, f) => `url("${CDN}/emotes/${f}")`);
  const entry = { at: Date.now(), type: TYPES[path.extname(key)], body };
  cache.set(key, entry);
  return entry;
}

function send(res, status, type, body) {
  res.writeHead(status, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(body);
}

async function fileFrom(root, rel) {
  const file = path.resolve(root, rel);
  if (!file.startsWith(root + path.sep)) return null;
  try { if ((await stat(file)).isFile()) return file; } catch { /* missing */ }
  return null;
}

http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://127.0.0.1:${PORT}`);
    const p = decodeURIComponent(url.pathname);
    if (p === '/dgg/emote-img') {   // same-origin copy of an emote image, so the page can read its pixels (square-emote check)
      const u = url.searchParams.get('u') || '';
      if (!EMOTE_IMG.test(u)) { send(res, 400, 'text/plain', 'Not an emote image'); return; }
      if (!imgs.has(u)) {
        const job = fetch(u, { signal: AbortSignal.timeout(15_000) }).then(async (r) => {
          if (!r.ok) throw new Error(`DGG CDN answered ${r.status}`);
          return { type: TYPES[path.extname(u)], body: Buffer.from(await r.arrayBuffer()) };
        });
        job.catch(() => imgs.delete(u));
        imgs.set(u, job);
      }
      const img = await imgs.get(u);
      send(res, 200, img.type, img.body);
      return;
    }
    if (['/dgg/emotes.json', '/dgg/emotes.css', '/dgg/flairs.json'].includes(p)) {
      const a = await cdnAsset(path.basename(p));
      send(res, 200, a.type, a.body);
      return;
    }
    let file = null;
    if (p === '/' || p === '/index.html') file = path.join(PROJECT, 'preview', 'index.html');
    else if (p.startsWith('/mm/')) file = await fileFrom(PROJECT, p.slice(4));
    else if (p.startsWith('/shared/')) file = await fileFrom(SHARED, p.slice(8));
    const type = file && TYPES[path.extname(file).toLowerCase()];
    if (!file || !type) { send(res, 404, 'text/plain', 'Not found'); return; }
    send(res, 200, type, await readFile(file));
  } catch (error) {
    send(res, 502, 'text/plain', String(error.message || error));
  }
}).listen(PORT, '127.0.0.1', () => console.log(`mrmouton preview on http://127.0.0.1:${PORT}/`));
