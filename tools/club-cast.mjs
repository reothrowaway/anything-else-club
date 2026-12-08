// Records what the browser composites (Page.startScreencast), not fresh screenshots, so a frame drawn wrong (a tile
// not yet painted after a zoom, a dark flash) shows up (7 Dec 2026, owner: the bottom-right street curve "blacks out"
// now and then). node tools/club-cast.mjs <out dir> <seconds>   BASE, PAGE, QUERY, EVAL as club-shot.mjs; CAMERA=1
// zooms in and out every few seconds (peek / follow / wide). Frames are 960 px wide JPEGs, f00000.jpg ... + times.json.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:18776';
const [out, secArg] = process.argv.slice(2);
const SEC = Number(secArg || 60);
mkdirSync(out, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9700 + Math.floor(Math.random() * 100);
const prof = join(tmpdir(), `edge-mrmclub-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 25);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--hide-scrollbars',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); const errs = []; const times = []; let n = 0, rec = false;
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener('message', (e) => {
  const m = JSON.parse(e.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  if (m.method === 'Page.screencastFrame') {
    ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId: m.params.sessionId } }));
    if (rec) { writeFileSync(join(out, `f${String(n).padStart(5, '0')}.jpg`), Buffer.from(m.params.data, 'base64')); times.push(m.params.metadata.timestamp); n++; }
  }
});
const js = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; return r.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}${process.env.PAGE || '/'}?${process.env.QUERY || ''}` });
for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
await sleep(20000);   // chat fills the club a little
if (process.env.EVAL) console.log('eval', JSON.stringify(await js(process.env.EVAL)));
if (process.env.CAMERA === '1') await js(`(() => { const D = window.clubDebug; let k = 0; setInterval(() => { k++; try { if (k % 3 === 0) D.wide(); else if (k % 3 === 1) D.peek(); else D.followSomeone(); } catch (e) {} }, 4000); return 'camera'; })()`);
await send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: 960, maxHeight: 540, everyNthFrame: 1 });
rec = true;
await sleep(SEC * 1000);
rec = false;
await send('Page.stopScreencast');
writeFileSync(join(out, 'times.json'), JSON.stringify(times));
console.log('frames', n, 'over', SEC, 's');
console.log('page errors:', errs.length ? errs.slice(0, 6) : 'none');
done();
process.exit(0);
