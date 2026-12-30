// Runs one show (or just watches) on a private test server with real chat and takes pictures (30 Dec 2026).
//   node tools/event-shot.mjs <port> <out dir> '<json options>'
// options: { place: 'club'|'beach', event: 'glorp', warm: 25, at: [1, 4, 8], watch: 0, query: 'hint=0', px: [1920, 1080],
//            settings: {…}, before: 'js run in the page after warm', say: [[seconds, nick, text, 'd'|'k'], …], eval: 'js read at the end', init: 'js before the page loads', log: true }
//   at = seconds after the event starts (after warm without an event); watch = seconds to log the camera (1 line per change).
// Serves THIS checkout, state in a temp folder. One headless Edge at a time on this PC: it waits for standby/cache/gpu.lock.
// Prints page errors, the event status and the log; saves t<seconds>.png and result.json. Keep a run under 4 minutes.
import { spawn } from 'node:child_process';
import { writeFileSync, readFileSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { guard } from './edgeguard.mjs';
const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const [PORT, out, optArg = '{}'] = process.argv.slice(2);
if (!PORT || !out) { console.error('usage: event-shot.mjs <port> <out dir> <json options>'); process.exit(1); }
const o = { place: 'club', warm: 25, at: [2], watch: 0, query: 'hint=0', px: [1920, 1080], say: [], ...JSON.parse(optArg) };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms)), MAIN = process.env.GPU_LOCK || 'C:/Users/maxsp/Desktop/Angelthump_H264_4K/standby/cache/gpu.lock';
let LOCK = MAIN;
// two of these runs fit side by side (about 40 % of the GPU each, 30 Dec 2026): the second slot opens only while the lock is held by another event-shot
const takeLock = () => { for (const l of [MAIN, MAIN + '-2']) { if (l !== MAIN) { try { if (!readFileSync(join(MAIN, 'who'), 'utf8').startsWith('event-shot')) return false; } catch { return false; } } try { mkdirSync(l); LOCK = l; return true; } catch (e) { if (e.code !== 'EEXIST') throw e; } } return false; };
mkdirSync(out, { recursive: true });
for (let i = 0; ; i++) { { if (takeLock()) break; if (i === 0) console.log('waiting for the GPU lock'); if (i > 400) { console.error('no GPU lock after 20 min'); process.exit(3); } await sleep(3000); } }
writeFileSync(join(LOCK, 'who'), `event-shot ${PORT} pid ${process.pid}`);
const freeLock = () => { try { rmSync(LOCK, { recursive: true, force: true }); } catch { /* gone */ } };
process.on('exit', freeLock);
const port = 9600 + (Number(PORT) % 100), prof = join(tmpdir(), `edge-mrmev-${port}`);
mkdirSync(prof, { recursive: true });
const done = guard(prof, 8);
const state = join(tmpdir(), `mrmev-state-${PORT}`); rmSync(state, { recursive: true, force: true }); mkdirSync(state, { recursive: true });
if (o.place === 'beach') writeFileSync(join(state, 'scene.json'), JSON.stringify({ want: 'beach', rev: 1, at: Date.now() }));   // the server says where the club is
const server = spawn(process.execPath, [join(ROOT, 'club/server.mjs'), PORT], { cwd: ROOT, env: { ...process.env, CLUB_STATE: state }, stdio: 'ignore' });
process.on('exit', () => { try { server.kill(); } catch { /* gone */ } });
const BASE = `http://127.0.0.1:${PORT}`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(`${BASE}/ctl/settings`)).ok) break; } catch { /* not up */ } await sleep(250); }
const post = (p, b) => fetch(BASE + p, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(b) }).then((r) => r.text());
if (o.settings) console.log('settings', (await post('/ctl/settings', o.settings)).slice(0, 80));
spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--mute-audio', '--hide-scrollbars', '--inprivate', '--no-first-run', '--disable-features=msImplicitSignin',
  `--remote-debugging-port=${port}`, `--user-data-dir=${prof}`, `--window-size=${o.px.join()}`, 'about:blank'], { stdio: 'ignore' });
let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
const ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
let id = 0; const pend = new Map(), errs = [];
ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
  if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 500));
  if (m.method === 'Runtime.consoleAPICalled' && ['error', 'warning'].includes(m.params.type)) errs.push(m.params.type + ': ' + m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 400)); });
const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
const js = async (x) => { const r = (await send('Runtime.evaluate', { expression: x, returnByValue: true, awaitPromise: true })).result; return r?.exceptionDetails ? 'EXC ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text) : r?.result?.value; };
await send('Page.enable'); await send('Runtime.enable');
await send('Emulation.setDeviceMetricsOverride', { width: o.px[0], height: o.px[1], deviceScaleFactor: 1, mobile: false });
await send('Page.addScriptToEvaluateOnNewDocument', { source: `try { localStorage.setItem('club.beach', JSON.stringify({ mode: '${o.place}', at: Date.now() })); } catch {}` });
if (o.init) await send('Page.addScriptToEvaluateOnNewDocument', { source: o.init });
await send('Page.navigate', { url: `${BASE}/?${o.query}` });
for (let i = 0; i < 240; i++) { await sleep(250); if (await js('!!(window.READY && window.__club && window.clubDebug)') === true) break; }
await sleep(o.warm * 1000);
console.log('place', await js('window.Beach?.mode'), 'walkers', await js('window.__club.walkers.size'));
if (o.before) console.log('before ->', JSON.stringify(await js(o.before)));
await js(`(() => { const D = window.__evlog = [], t0 = window.__evt0 = performance.now(); let was = ''; setInterval(() => { const C = window.__club, d = C.director, e = C.events.running;
  const k = (d.follow ? 'follow:' + d.follow.w.nick + (d.follow.why ? ' (' + d.follow.why + ')' : '') : d.spot ? 'spot:' + d.spot.name : C.events.camera ? 'show camera' : 'wide') + ' | show:' + (e ? e.kind + ' ' + (e.s?.phase ?? '') : '-');
  if (k !== was) { was = k; D.push(((performance.now() - t0) / 1000).toFixed(1) + 's ' + k + ' z' + C.cam.z.toFixed(2)); } }, 200); })()`);
let t0 = Date.now();
if (['yacht', 'cart', 'spill', 'fireworks'].includes(o.event)) { console.log('panel run', o.event, await post('/ctl/cmd', { cmd: 'runEvent', event: o.event })); t0 = Date.now(); }   // (the life picks and fireworks start through the panel's command)
else if (o.event) { await js(`clubDebug.run(${JSON.stringify(o.event)})`); for (let i = 0; i < 100; i++) { if (await js(`window.__club.events.running?.kind === ${JSON.stringify(o.event)}`) === true) break; await sleep(100); } console.log('event started after', ((Date.now() - t0) / 1000).toFixed(1), 's:', await js('window.__club.events.status')); t0 = Date.now(); }
const shot = async (n) => { const r = await send('Page.captureScreenshot', { format: 'png' }); writeFileSync(join(out, `t${n}.png`), Buffer.from(r.result.data, 'base64')); };
const plan = [...o.at.map((s) => [s, () => shot(String(s).padStart(3, '0'))]), ...o.say.map(([s, nick, text, src = 'd']) => [s, () => post('/ctl/cmd', { cmd: 'say', nick, text, src })])].sort((a, b) => a[0] - b[0]);
for (const [s, f] of plan) { await sleep(Math.max(0, s * 1000 - (Date.now() - t0))); await f(); }
await sleep(Math.max(0, o.watch * 1000 - (Date.now() - t0)));
const result = { errs, status: await js('window.__club.events.status'), log: await js('window.__evlog'), eval: o.eval ? await js(o.eval) : undefined };
writeFileSync(join(out, 'result.json'), JSON.stringify(result, null, 1));
console.log('status', result.status); if (o.log !== false) console.log((result.log || []).join('\n')); if (o.eval) console.log('eval', JSON.stringify(result.eval));
console.log('page errors:', errs.length ? '\n' + errs.join('\n') : 'none');
done(); server.kill(); freeLock(); process.exit(0);
