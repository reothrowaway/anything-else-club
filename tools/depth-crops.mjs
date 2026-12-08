// Test only (7 Dec 2026): close-ups of chatters a walk-behind piece covers while their feet are well inside it.
//   node tools/depth-crops.mjs <out dir> [fill s] [rounds]   BASE, PAGE, QUERY as club-shot.mjs
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';
const BASE = process.env.BASE || 'http://127.0.0.1:18776';
const [out, fillArg, roundsArg] = process.argv.slice(2);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });
const port = 9700 + Math.floor(Math.random() * 100), prof = join(tmpdir(), `edge-mrmdepth-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 25);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map();
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); } });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (expression) => (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}${process.env.PAGE || '/club/index-qa.html'}?${process.env.QUERY || 'hint=0&director=0&look=off'}` });
for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
await sleep(Number(fillArg || 90) * 1000);
const seen = new Map();
for (let r = 0; r < Number(roundsArg || 20); r++) {
  const cases = (await js('clubDebug.coverCases()')) || [];
  for (const c of cases) {
    if ((seen.get(c.id) || 0) >= 2) continue;
    seen.set(c.id, (seen.get(c.id) || 0) + 1);
    const x = Math.max(0, c.x - 90), y = Math.max(0, c.top - 40);
    const shot = await send('Page.captureScreenshot', { format: 'png', clip: { x, y, width: 180, height: Math.min(1080 - y, c.y - c.top + 80), scale: 2 } });
    const f = `${c.id.replace(/[^\w.-]/g, '_')}-${seen.get(c.id)}.png`;
    writeFileSync(join(out, f), Buffer.from(shot.result.data, 'base64'));
    console.log(f, JSON.stringify(c));
  }
  await sleep(4000);
}
done(); process.exit(0);
