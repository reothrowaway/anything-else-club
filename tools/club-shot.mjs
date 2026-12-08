// Screenshots (and optionally a short frame sequence) of the club prototype with real chat (6 Dec 2026).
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
while (Date.now() - t0 < FILL) { await sleep(Math.min(15000, FILL)); console.log(Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(await js('(() => { try { return stats(); } catch (e) { return String(e.stack || e); } })()'))); }
const shot = async (file, fmt) => { const r = await send('Page.captureScreenshot', { format: fmt, quality: 88, clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } }); writeFileSync(join(out, file), Buffer.from(r.result.data, 'base64')); };
await shot('shot.png', 'png');
for (let f = 0; f < FRAMES; f++) { const a = Date.now(); await shot(`f${String(f).padStart(4, '0')}.jpg`, 'jpeg'); await sleep(Math.max(0, 1000 / FPS - (Date.now() - a))); }
console.log('final', JSON.stringify(await js('(() => { try { return stats(); } catch (e) { return String(e.stack || e); } })()')));
console.log('page errors:', errs.length ? errs.slice(0, 6) : 'none');
done();
process.exit(0);
