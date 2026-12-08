// Records the club page as a video (look-02 beach, 7 Dec 2026): real chat fills the club, then a script of panel
// commands runs while every painted frame is captured (CDP screencast, with timestamps for ffmpeg's concat list).
// node tools/beach-record.mjs <out dir> [fill s=60] ; STEPS env = JSON [[seconds before, "cmd" | null, record s], ...]
// BASE (default http://127.0.0.1:18777), QUERY (extra URL query). One headless Edge (closed by edgeguard).
// Then: ffmpeg -f concat -safe 0 -i <out>/frames.txt -vf fps=30,scale=1280:720 -c:v libx264 -pix_fmt yuv420p out.mp4
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { guard } from './edgeguard.mjs';

const BASE = process.env.BASE || 'http://127.0.0.1:18777';
const [out, fillArg] = process.argv.slice(2);
if (!out) { console.error('usage: beach-record.mjs <out dir> [fill s]'); process.exit(1); }
const FILL = Number(fillArg || 60) * 1000;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(out, { recursive: true });
const port = 9700 + Math.floor(Math.random() * 100);
const prof = join(tmpdir(), `edge-mrmrec-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 25);
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--hide-scrollbars', '--autoplay-policy=no-user-gesture-required',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, '--window-size=1920,1080', 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(); const errs = [];
const frames = []; let recording = false;
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Page.screencastFrame') {
    const { data, metadata, sessionId } = m.params;
    if (recording) { const f = `f${String(frames.length).padStart(5, '0')}.jpg`; writeFileSync(join(out, f), Buffer.from(data, 'base64')); frames.push([f, metadata.timestamp]); }
    ws.send(JSON.stringify({ id: ++id, method: 'Page.screencastFrameAck', params: { sessionId } }));
  }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 300));
  if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); });
const js = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; return r.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url: `${BASE}${process.env.PAGE || '/'}?${process.env.QUERY || ''}` });
for (let i = 0; i < 200; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
const t0 = Date.now();
while (Date.now() - t0 < FILL) { await sleep(Math.min(15000, FILL)); console.log(Math.round((Date.now() - t0) / 1000), 's', JSON.stringify(await js('(() => { try { const s = stats(); return { walkers: s.walkers }; } catch (e) { return String(e); } })()'))); }
await send('Page.startScreencast', { format: 'jpeg', quality: 85, maxWidth: 1920, maxHeight: 1080, everyNthFrame: 1 });
recording = true;
const steps = JSON.parse(process.env.STEPS || '[[0,null,3],[0,"beach",24],[0,"ending",30]]');
for (const [wait, cmd, secs] of steps) {
  if (wait) await sleep(wait * 1000);
  if (cmd) console.log('cmd', cmd, JSON.stringify(await js(`(() => { Beach.onCmd({ cmd: '${cmd}', at: Date.now() }); return Beach.debug(); })()`)));
  await sleep(secs * 1000);
  console.log('state', JSON.stringify(await js('Beach.debug()')));
}
recording = false;
await send('Page.stopScreencast');
// concat list: each frame lasts until the next one
const lines = ['ffconcat version 1.0'];
for (let i = 0; i < frames.length; i++) {
  const d = i + 1 < frames.length ? frames[i + 1][1] - frames[i][1] : 1 / 30;
  lines.push(`file '${frames[i][0]}'`, `duration ${d.toFixed(4)}`);
}
lines.push(`file '${frames.at(-1)[0]}'`);
writeFileSync(join(out, 'frames.txt'), lines.join('\n') + '\n');
const span = frames.at(-1)[1] - frames[0][1];
console.log('frames', frames.length, 'over', span.toFixed(1), 's =', (frames.length / span).toFixed(1), 'fps');
console.log('page errors:', errs.length ? errs.slice(0, 8) : 'none');
done();
process.exit(0);
