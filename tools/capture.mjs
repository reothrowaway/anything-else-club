// Screenshots of the preview page with real DGG chat (5 Dec 2026).
//   node tools/capture.mjs <out dir> [drafts, default 01..10] [fill seconds, default 150] [settle seconds, default 12]
// SET=m03 shoots drafts/m03 (default m01).
// Needs tools/preview-server.mjs on BASE (default http://127.0.0.1:18772) and a DGG relay (RELAY, default 127.0.0.1:18771).
// Opens one headless Edge (closed by ../standby/tools/edgeguard.mjs), lets real chat fill the crowd, then shows each
// draft with the same crowd and saves <out>/live-NN.png (1920x1080).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:18772';
const RELAY = process.env.RELAY || '127.0.0.1:18771';
const [out, list, fillArg, settleArg] = process.argv.slice(2);
if (!out) { console.error('usage: capture.mjs <out dir> [01,02,...] [fill s] [settle s]'); process.exit(1); }
const drafts = (list || '01,02,03,04,05,06,07,08,09,10').split(',');
const FILL = Number(fillArg || 150) * 1000, SETTLE = Number(settleArg || 12) * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });

const port = 9700 + Math.floor(Math.random() * 100);
const prof = join(tmpdir(), `edge-mrmouton-${port}`);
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
const js = async (expression) => {
  const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result;
  if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400));
  return r.result?.value;
};
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}/?d=${drafts[0]}&relay=${RELAY}&label=${process.env.LABEL || '0'}&set=${process.env.SET || 'm01'}` });
for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }

const t0 = Date.now();
while (Date.now() - t0 < FILL) {
  await sleep(15000);
  console.log(Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(await js('stats()')));
}
for (const d of drafts) {
  await js(`setDraft('${d}')`);
  await sleep(SETTLE);
  const s = await js('stats()');
  const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 1920, height: 1080, scale: 1 } });
  writeFileSync(join(out, `live-${d}.png`), Buffer.from(r.result.data, 'base64'));
  console.log('shot', d, JSON.stringify(s));
}
console.log('page errors:', errs.length ? errs.slice(0, 5) : 'none');
done();
process.exit(0);
