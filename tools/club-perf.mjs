// Frame-time pass for the club page (6 Dec 2026), real chat only. One headless Edge per leg (closed by edgeguard).
//   node tools/club-perf.mjs <out dir> [legs=60,uncapped] [page=/club/index-qa.html] [extra query]
// Per leg: fill 60 s, then three 25 s segments: settled wide, camera moves (a peek every 4 s, wide between), a show
// (the dance party). Reports fps, p50/p95/p99 and worst frame (ms) per segment, and long frames > 50 ms.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';
const [out = 'logs/perf', legsArg = '60,uncapped', page = '/club/index-qa.html', extra = ''] = process.argv.slice(2);
const BASE = process.env.BASE || 'http://127.0.0.1:18772';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });
const results = {};
for (const leg of legsArg.split(',')) {
  const port = 9800 + Math.floor(Math.random() * 100);
  const prof = join(tmpdir(), `edge-mrmperf-${port}`);
  mkdirSync(prof, { recursive: true });
  const done = guard(prof, 25);
  const flags = ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', '--enable-gpu-rasterization', '--ignore-gpu-blocklist'];
  if (leg === 'uncapped') flags.push('--disable-frame-rate-limit', '--disable-gpu-vsync');
  spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [...flags, 'about:blank'], { stdio: 'ignore' });
  let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
  const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  let id = 0; const pend = new Map(); const errs = [];
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300)); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
  await send('Page.navigate', { url: `${BASE}${page}?hint=0&director=0${extra ? '&' + extra : ''}` });
  for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
  await sleep(60_000);
  const seg = async (name, drive) => {
    await js(`window.__ft = []; window.__go = true; (function f(ts) { if (!window.__go) return; if (window.__lt) window.__ft.push(ts - window.__lt); window.__lt = ts; requestAnimationFrame(f); })(performance.now()); 1`);
    await drive();
    const ft = await js('window.__go = false; window.__lt = 0; window.__ft');
    const s = [...ft].sort((a, b) => a - b), q = (p) => +s[Math.min(s.length - 1, Math.floor(p * s.length))].toFixed(1);
    return { name, frames: ft.length, fps: +(1000 * ft.length / ft.reduce((a, b) => a + b, 0)).toFixed(1), p50: q(0.5), p95: q(0.95), p99: q(0.99), worst: +s[s.length - 1].toFixed(1), over50: ft.filter((x) => x > 50).length };
  };
  const r = [];
  r.push(await seg('settled wide', () => sleep(25_000)));
  r.push(await seg('camera moves', async () => { for (const sp of ['dance', 'bar', 'dj', 'jukebox', 'screen', 'talk']) { await js(`clubDebug.peek('${sp}')`); await sleep(2500); await js('clubDebug.wide()'); await sleep(1700); } }));
  r.push(await seg('dance party', async () => { await js("clubDebug.run('party')"); await sleep(25_000); }));
  const st = await js('stats()');
  results[leg] = { segments: r, walkers: st?.walkers, errors: errs.length };
  console.log(leg, JSON.stringify(results[leg]));
  done();
  await sleep(1500);
}
writeFileSync(join(out, 'perf.json'), JSON.stringify(results, null, 1));
process.exit(0);
