// The beach scroll (look-02, 7 Dec 2026): real chat fills the club, then a script of panel commands runs while the
// page is captured. node tools/beach-qa.mjs <out dir> [fill s=60] ; STEPS env = JSON [[seconds, "cmd" | null, shots], ...]
//   node tools/club-shot.mjs <out dir> [fill s=120] [frames=0] [fps=10]
// BASE (default http://127.0.0.1:18772), QUERY (extra URL query, e.g. "label=0").
// One headless Edge (closed by ../standby/tools/edgeguard.mjs). Saves shot.png, and with frames>0 f0000.jpg... for ffmpeg.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:18772';
const [out, fillArg, framesArg, fpsArg] = process.argv.slice(2);
if (!out) { console.error('usage: club-shot.mjs <out dir> [fill s] [frames] [fps]'); process.exit(1); }
const FILL = Number(fillArg || 120) * 1000, FRAMES = Number(framesArg || 0), FPS = Number(fpsArg || 10);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });
const port = 9700 + Math.floor(Math.random() * 100);
const prof = join(tmpdir(), `edge-mrmclub-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 25);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); const errs = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; return r.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}${process.env.PAGE || '/'}?${process.env.QUERY || ''}` });
for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
if (process.env.EVAL) console.log('eval', JSON.stringify(await js(process.env.EVAL)));
const t0 = Date.now();
while (Date.now() - t0 < FILL) { await sleep(Math.min(15000, FILL)); console.log(Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(await js('(() => { try { const s = stats(); return { walkers: s.walkers }; } catch (e) { return String(e); } })()'))); }
const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } }); writeFileSync(join(out, file), Buffer.from(r.result.data, 'base64')); };
const steps = JSON.parse(process.env.STEPS || '[[0,"beach",0],[0,null,24],[2,"club",0],[0,null,24]]');
let n = 0;
for (const [wait, cmd, shots] of steps) {
  if (wait) await sleep(wait * 1000);
  if (cmd) console.log('cmd', cmd, JSON.stringify(await js(`(() => { Beach.onCmd({ cmd: '${cmd}', at: Date.now() }); return Beach.debug(); })()`)));
  if (process.env.MEASURE && shots === 0) console.log('frames', JSON.stringify(await js(`new Promise((ok) => { const d = []; let l = performance.now(); const f = (t) => { d.push(t - l); l = t; if (d.length < 240) requestAnimationFrame(f); else { d.sort((a, b) => a - b); ok({ n: d.length, p50: +d[120].toFixed(1), p95: +d[228].toFixed(1), max: +d[239].toFixed(1), over50: d.filter((x) => x > 50).length }); } }; requestAnimationFrame(f); })`)));
  for (let i = 0; i < shots; i++) { const a = Date.now(); await shot(`s${String(n++).padStart(3, '0')}.jpg`); await sleep(Math.max(0, 1000 - (Date.now() - a))); }
  console.log('state', JSON.stringify(await js('Beach.debug()')));
}
console.log('page errors:', errs.length ? errs.slice(0, 8) : 'none');
done();
process.exit(0);
