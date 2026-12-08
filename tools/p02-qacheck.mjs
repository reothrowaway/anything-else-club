// PERF-02 (7 Dec 2026, Claude): functional and look check of the QA page's fixes with real chat, outside the timing
// runs. Starts the club server on Claude's port 18779 (settings in a scratch copy), one headless Edge at the OBS source
// size (2560x1440), fills from real chat, then: the still-room pixel check, the split-layer geometry check, page
// errors, and close-up screenshots of the same shot with each fix off and on.
//   node tools/p02-qacheck.mjs [fill s=90]
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { guard } from './edgeguard.mjs';

const FILL = Number(process.argv[2] || 90) * 1000, PORT = 18779, CDP = 18775;   // Claude's Edge CDP port (the rig's, free between runs)
const out = 'logs/perf02/qa', state = path.resolve('logs/perf02/qa/state');
fs.mkdirSync(state, { recursive: true });
fs.copyFileSync('club/data/state/settings.json', state + '/settings.json');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
const server = spawn(process.execPath, ['club/server.mjs', String(PORT)], { env: { ...process.env, CLUB_STATE: state }, stdio: 'ignore', windowsHide: true });
const prof = path.resolve(out, 'edge-p02qa-' + CDP);
fs.mkdirSync(prof, { recursive: true });
const done = guard(prof, 20);
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', ['--headless=new', '--hide-scrollbars', '--enable-gpu-rasterization', '--ignore-gpu-blocklist',
  `--remote-debugging-port=${CDP}`, `--user-data-dir=${prof}`, '--window-size=2560,1440', 'about:blank'], { stdio: 'ignore' });
let ws, id = 0;
const pend = new Map(), errs = [];
try {
  let t; for (let i = 0; i < 80 && !t; i++) { await sleep(250); try { t = (await (await fetch(`http://127.0.0.1:${CDP}/json`)).json()).find((x) => x.type === 'page'); } catch { /* not up */ } }
  ws = new WebSocket(t.webSocketDebuggerUrl); await new Promise((r) => ws.addEventListener('open', r));
  ws.addEventListener('message', (e) => { const m = JSON.parse(e.data); if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    if (m.method === 'Runtime.exceptionThrown') errs.push(JSON.stringify(m.params.exceptionDetails).slice(0, 400));
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errs.push(m.params.args.map((a) => a.value ?? a.description).join(' ').slice(0, 300)); });
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pend.set(i, r); ws.send(JSON.stringify({ id: i, method, params })); });
  const js = async (expression) => { const r = (await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result; if (r.exceptionDetails) throw Error(JSON.stringify(r.exceptionDetails).slice(0, 300)); return r.result?.value; };
  await send('Page.enable'); await send('Runtime.enable');
  await send('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1440, deviceScaleFactor: 1, mobile: false });
  for (let i = 0; i < 40; i++) { try { await fetch(`http://127.0.0.1:${PORT}/version`); break; } catch { await sleep(250); } }
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/club/index-qa.html?hint=0&director=0` });
  for (let i = 0; i < 240; i++) { await sleep(250); if (await js('!!window.READY').catch(() => false)) break; }
  log('ready; filling', FILL / 1000, 's');
  await sleep(FILL);
  await js('clubDebug.events.enabled=false;true');
  log('crowd', JSON.stringify(await js('(()=>{const s=stats();return {walkers:s.walkers,dgg:s.dgg,kick:s.kick,seated:s.seated,dancers:s.dancers}})()')));
  const checks = { still: [], bob: [] };

  for (let i = 0; i < 6; i++) { checks.still.push(await js('clubDebug.stillCheck()')); checks.bob.push(await js('clubDebug.bobCheck()')); await sleep(3000); }
  log('still-room pixel check', JSON.stringify(checks.still));
  log('split-layer geometry check', JSON.stringify(checks.bob));

  const shot = async (file) => { const r = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: 2560, height: 1440, scale: 1 } }); fs.writeFileSync(path.join(out, file), Buffer.from(r.result.data, 'base64')); };
  // the real flow: the fix is in place before the camera moves; the close shot settles (re-raster) before the picture
  for (const [tag, on] of [['bob-off', false], ['bob-on', true], ['bob-off-2', false], ['bob-on-2', true]]) {
    await js(`clubDebug.wide();clubDebug.fix.bob=${on};clubDebug.fix.still=${on};clubDebug.fix.quiet=${on};true`); await sleep(3500);
    await js("clubDebug.peek('bar');clubDebug.director.spot.until=performance.now()+20000;true"); await sleep(800);
    for (let i = 0; i < 40 && !(await js('!clubDebug.cam.moving && clubDebug.cam.still>1.2')); i++) await sleep(250);
    await sleep(600);
    await shot(`close-${tag}.png`);
    log('shot', tag, JSON.stringify(await js('({z:clubDebug.cam.z,still:clubDebug.cam.still})')));
  }
  for (const [tag, on] of [['off', false], ['on', true]]) { await js(`clubDebug.wide();clubDebug.fix.bob=${on};clubDebug.fix.still=${on};clubDebug.fix.quiet=${on};true`); await sleep(3500); await shot(`wide-${tag}.png`); }
  await js('clubDebug.fix.bob=true;clubDebug.fix.still=true;clubDebug.fix.quiet=true;true');
  fs.writeFileSync(path.join(out, 'qacheck.json'), JSON.stringify({ checks, errors: errs }, null, 1));
  log('page errors:', errs.length ? errs.slice(0, 6) : 'none');
} finally {
  try { ws?.close(); } catch { /* gone */ }
  edge.kill(); server.kill();
  done();
}
process.exit(0);
