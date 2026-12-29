// Stops in the picture right after a page reload (29 Dec 2026), real chat only. One headless Edge, closed by edgeguard.
//   BASE=http://127.0.0.1:18777 node tools/load-gaps.mjs <out.json> [seconds=30] [extra query]
// Loads the page once (fills the caches), reloads it, then lists every gap between frames over 50 ms after the loading
// screen starts to leave, with the scripts that ran in them (Long Animation Frames).
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';
const [out = 'load-gaps.json', secs = '30', extra = ''] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://127.0.0.1:18777', sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const port = 9900 + Math.floor(Math.random() * 90), prof = join(tmpdir(), `edge-mrmload-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 5);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(), errs = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `(() => { const G = window.__g = { gaps: [], loaf: [], ready: 0, gone: 0 }; let last = 0;
  (function f(ts) { if (last && ts - last > 50) G.gaps.push([Math.round(last), Math.round(ts - last)]); last = ts;
    if (!G.ready && window.READY) G.ready = Math.round(ts); if (!G.gone && document.querySelector('#club-loading.done')) G.gone = Math.round(ts); requestAnimationFrame(f); })(0);
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (e.duration > 60) G.loaf.push([Math.round(e.startTime), Math.round(e.duration), e.scripts.map((s) => [Math.round(s.duration), s.sourceFunctionName, s.sourceURL.split('/').pop(), s.sourceCharPosition, s.invoker])]); }).observe({ type: 'long-animation-frame', buffered: true }); } catch {} })()` });
const wait = async () => { for (let i = 0; i < 240; i++) { await sleep(250); if (await js('!!(window.__g && __g.ready)').catch(() => 0)) return; } };
await send('Page.navigate', { url: `${BASE}/?hint=0${extra ? '&' + extra : ''}` }); await wait(); await sleep(9000);
await send('Page.reload'); await sleep(500); await wait(); await sleep(Number(secs) * 1000);
const g = await js('__g'); g.errors = errs; g.walkers = await js('clubDebug?.walkers?.size ?? null').catch(() => null);
console.log('settled after ready:', JSON.stringify(await js('window.settledAfter ?? null')));
const t0 = g.gone || g.ready;
console.log(`ready ${g.ready} ms, loading screen leaves ${g.gone} ms, errors ${errs.length}`);
const after = g.gaps.filter(([at, d]) => at + d > t0);
console.log(`after: ${after.length} gaps over 50 ms, sum ${after.reduce((a, x) => a + x[1], 0)} ms, worst ${Math.max(0, ...after.map((x) => x[1]))} ms`);
for (const [at, d] of after) console.log(`  +${((at - t0) / 1000).toFixed(2)} s  ${d} ms  ${g.loaf.filter((l) => l[0] < at + d && l[0] + l[1] > at).map((l) => l[2].map((s) => `${s[0]} ${s[1]}@${s[2]}:${s[3]} (${s[4]})`).join('; ')).join(' | ')}`);
writeFileSync(out, JSON.stringify(g, null, 1)); done(); process.exit(0);
