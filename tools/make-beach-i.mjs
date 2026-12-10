// beach-i = beach-h + the swaying sea oats from Astra M29 (pack life-a, folder oats/): the four still dune clumps the
// camera sees at the monument stop (depth dune-05/06/10/12, both looks) become animated walk-behind pieces, and their
// eight sway loops (sea-oats-02..05, sunset + night) are added. Every other file is copied byte for byte.
// node tools/make-beach-i.mjs   (writes club/art/beach-i/; refuses to overwrite an existing folder)
import { readFileSync, writeFileSync, existsSync, mkdirSync, cpSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ART = join(dirname(fileURLToPath(import.meta.url)), '..', 'club', 'art');
const H = join(ART, 'beach-h'), LIFE = join(ART, 'life-a'), OUT = join(ART, 'beach-i');
if (existsSync(OUT)) { console.error(`${OUT} exists: remove it first`); process.exit(1); }
const sha = (f) => createHash('sha256').update(readFileSync(f)).digest('hex');

// the life pack's own checksums must hold before anything is copied
const lifeSums = JSON.parse(readFileSync(join(LIFE, 'checksums.json'), 'utf8'));
const lifeFiles = lifeSums.files || lifeSums;
for (const [f, h] of Object.entries(lifeFiles)) if (typeof h === 'string' && sha(join(LIFE, f)) !== h) { console.error(`life-a checksum mismatch: ${f}`); process.exit(1); }

cpSync(H, OUT, { recursive: true });
mkdirSync(join(OUT, 'oats'), { recursive: true });
const life = JSON.parse(readFileSync(join(LIFE, 'manifest.json'), 'utf8'));
const oats = life.assets.filter((a) => /^oats\//.test(a.file));
for (const a of oats) {
  for (const f of [a.file, a.rest_file].filter(Boolean)) cpSync(join(LIFE, f), join(OUT, f));
}
const m = JSON.parse(readFileSync(join(H, 'manifest.json'), 'utf8'));
const clean = (a) => { const { room, replaces_beach_h_id, ...rest } = a; return rest; };
let replaced = 0;
m.assets = m.assets.map((a) => {
  const n = oats.find((o) => o.replaces_beach_h_id === a.id);
  if (!n) return a;
  replaced++;
  return clean(n);
});
const loops = oats.filter((a) => a.kind === 'loop').map(clean);
const lastLoop = m.assets.map((a) => a.kind).lastIndexOf('loop');
m.assets.splice(lastLoop + 1, 0, ...loops);
m.part = 'beach-i';
m.revision = `beach-i: beach-h + sea oats sway (Astra M29, life-a ${life.revision || ''})`.trim();
if (replaced !== 8 || loops.length !== 8) { console.error(`expected 8 holdouts and 8 loops, got ${replaced} and ${loops.length}`); process.exit(1); }
writeFileSync(join(OUT, 'manifest.json'), JSON.stringify(m, null, 2) + '\n');

// checksums for every file (the same flat form as beach-h)
const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const sums = {};
for (const p of walk(OUT).sort()) { const r = relative(OUT, p).replace(/\\/g, '/'); if (r !== 'checksums.json') sums[r] = sha(p); }
writeFileSync(join(OUT, 'checksums.json'), JSON.stringify(sums, null, 2) + '\n');
console.log(`beach-i: ${m.assets.length} assets (${replaced} holdouts replaced, ${loops.length} loops added), ${Object.keys(sums).length} files`);
