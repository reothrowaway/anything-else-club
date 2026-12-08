// PERF-02 (7 Dec 2026, Claude): club timing under the owner's stream load. Driven by tools/p02-rig.ps1, which starts
// the club server (18774), VLC and the owner's OBS on the QA collection copy (CEF CDP 18776). Built on M13/M13b
// (tools/m13-measure.mjs). Real chat only: the page fills from live DGG + Kick for 60 s before anything is timed.
// Modes (P02_MODE): smoke (rig check), base (live page: moments + look-01 and filter A/B in the page),
// diag (live page at the owner's 30: CPU profile and one trace per window), ab (live A vs QA B, ABBA).
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { spawn, execFileSync } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';

const mode = process.env.P02_MODE, legs = process.env.P02_LEGS.split(',');
const out = 'logs/perf02', runtime = process.env.P02_RUNTIME;
const PORT = 18774, OBS_CDP = 18776, EDGE_CDP = 18775;
const obsRoot = path.join(process.env.APPDATA, 'obs-studio');
const config = JSON.parse(fs.readFileSync(path.join(obsRoot, 'plugin_config/obs-websocket/config.json')));
const host = `http://127.0.0.1:${PORT}`;
const URLS = { A: host + '/?hint=0&director=0', B: host + '/club/index-qa.html?hint=0&director=0' };
const LOOK01 = ['reflections', 'ledScreen', 'mirrorBall', 'drinks', 'vipBottle', 'doorQueue', 'vendor'];
const sockets = new Set(), guardEvents = [];
const digest = (value) => createHash('sha256').update(value).digest('base64');
const sha = (bytes) => createHash('sha256').update(bytes).digest('hex');
const read = (file) => fs.readFileSync(file, 'utf8');
const save = (name, data) => fs.writeFileSync(out + '/' + name + '.json', JSON.stringify(data));
const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);
let recording = false, obs, edge, guardProcess, edgeProcess;
// Another job may start Blender mid-run (7 Dec: Astra M17g ran a CPU Blender script): poll every 3 s; a window that
// overlaps a blender.exe is marked, and its block is thrown away and redone once Blender has exited.
let blenderSeen = false, blenderNow = false;
const pollBlender = () => import('node:child_process').then(({ execFile }) => execFile('tasklist', ['/FI', 'IMAGENAME eq blender.exe', '/NH'], { windowsHide: true }, (e, so) => {
  blenderNow = /blender\.exe/i.test(so || ''); if (blenderNow) blenderSeen = true;
}));
pollBlender();
const blenderPoll = setInterval(pollBlender, 3000);
// CPU time of the browsers' own processes (OBS's CEF and the test Edge), by Chromium process type: the page's
// renderer main thread is only part of it; canvas drawing, raster and compositing run in the GPU process.
// One PowerShell stays open and answers each query in ~50 ms.
const ps = spawn('powershell', ['-NoProfile', '-Command', '-'], { stdio: ['pipe', 'pipe', 'ignore'], windowsHide: true });
let psBuf = '', psWait = null;
ps.stdout.on('data', (d) => { psBuf += d; const i = psBuf.indexOf('@@END'); if (i >= 0 && psWait) { const s = psBuf.slice(0, i); psBuf = psBuf.slice(i + 5); const r = psWait; psWait = null; r(s); } });
const psRun = (cmd) => new Promise((r) => { psWait = r; ps.stdin.write(cmd + "\nWrite-Output '@@END'\n"); });
let procMap = null;   // pid -> 'obs:gpu-process' | 'obs:renderer' | 'edge:gpu-process' | ...
async function mapProcs() {
  const s = await psRun(`Get-CimInstance Win32_Process -Filter "Name='obs-browser-page.exe' or Name='msedge.exe' or Name='obs64.exe'" | ForEach-Object { "$($_.ProcessId)|$($_.Name)|$($_.CommandLine)" }`);
  procMap = new Map();
  for (const line of s.split(/\r?\n/)) {
    const [pid, name, ...rest] = line.split('|'); const cmdl = rest.join('|');
    if (!pid || !/^\d+$/.test(pid.trim())) continue;
    let who = name.trim() === 'obs64.exe' ? 'obs' : name.trim() === 'obs-browser-page.exe' ? 'obs' : cmdl.includes(runtime) ? 'edge' : null;
    if (!who) continue;
    const type = name.trim() === 'obs64.exe' ? 'main' : (cmdl.match(/--type=([\w-]+)/)?.[1] || 'browser');
    procMap.set(pid.trim(), who + ':' + type);
  }
}
async function procCpu() {
  if (!procMap) await mapProcs();
  const ids = [...procMap.keys()].join(',');
  const s = await psRun(`Get-Process -Id ${ids} -ErrorAction SilentlyContinue | ForEach-Object { "$($_.Id) $($_.TotalProcessorTime.TotalMilliseconds)" }`);
  const out = {};
  for (const line of s.split(/\r?\n/)) { const [pid, ms] = line.trim().split(' '); const k = procMap.get(pid); if (k) out[k] = (out[k] || 0) + Number(ms); }
  return { t: performance.now(), ...out };
}
async function waitNoBlender() {
  if (!blenderNow) return;
  log('Blender running: waiting before the next block');
  while (blenderNow) await sleep(5000);
  await sleep(10000);
}

function journal(file) {
  if (!file) return;
  assert.equal(path.dirname(path.resolve(file)).toLowerCase(), process.env.P02_VIDEOS.toLowerCase());
  fs.appendFileSync(runtime + '/recordings.jsonl', JSON.stringify({ path: file }) + '\n');
}
async function connect(url, isObs = false) {
  const ws = new WebSocket(url), pending = new Map(), listeners = new Map();
  sockets.add(ws);
  let serial = 0;
  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => { ws.close(); reject(Error('WebSocket connection timeout')); }, 5000);
    const ready = () => { clearTimeout(timer); resolve(); };
    ws.onopen = () => { if (!isObs) ready(); };
    ws.onerror = () => { clearTimeout(timer); reject(Error('WebSocket unavailable')); };
    ws.onmessage = ({ data }) => {
      const m = JSON.parse(data);
      if (isObs && m.op === 0) {
        const d = { rpcVersion: 1, eventSubscriptions: 64 }, a = m.d.authentication;
        if (a) d.authentication = digest(digest(config.server_password + a.salt) + a.challenge);
        ws.send(JSON.stringify({ op: 1, d })); return;
      }
      if (isObs && m.op === 2) { ready(); return; }
      if (isObs && recording && m.op === 5 && m.d.eventType === 'RecordStateChanged') journal(m.d.eventData.outputPath);
      if (m.method === 'Runtime.exceptionThrown') guardEvents.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
      if (m.method && listeners.has(m.method)) for (const fn of listeners.get(m.method)) fn(m.params);
      const id = isObs ? m.d?.requestId : m.id, p = pending.get(id);
      if (!p) return;
      pending.delete(id); clearTimeout(p.timer);
      if (isObs ? !m.d.requestStatus.result : m.error) p.reject(Error(p.method + ' ' + (m.d?.requestStatus?.comment || m.error?.message)));
      else p.resolve((isObs ? m.d.responseData : m.result) ?? {});
    };
  });
  const call = (method, params = {}, ms = 12000) => new Promise((resolve, reject) => {
    const id = isObs ? String(++serial) : ++serial;
    const timer = setTimeout(() => { pending.delete(id); reject(Error(method + ' timeout')); }, ms);
    pending.set(id, { resolve, reject, timer, method });
    ws.send(JSON.stringify(isObs ? { op: 6, d: { requestType: method, requestData: params, requestId: id } } : { id, method, params }));
  });
  call.on = (method, fn) => { if (!listeners.has(method)) listeners.set(method, []); listeners.get(method).push(fn); };
  call.off = (method) => listeners.delete(method);
  call.close = () => { ws.close(); sockets.delete(ws); };
  return call;
}
async function until(fn, label, ms = 45000) {
  const end = Date.now() + ms;
  let last;
  do {
    try { const v = await fn(); if (v) return v; } catch (e) { last = e; }
    await sleep(350);
  } while (Date.now() < end);
  throw Error('Timed out waiting for ' + label + (last ? ' (' + last.message + ')' : ''));
}
const endpoint = (port, suffix) => fetch('http://127.0.0.1:' + port + suffix, { signal: AbortSignal.timeout(2500) }).then((r) => r.json());
async function attach(port, url) {
  const t = await until(async () => (await endpoint(port, '/json/list')).find((t) => t.url === url), 'club target');
  const call = await connect(t.webSocketDebuggerUrl);
  await call('Runtime.enable');
  await call('Performance.enable', { timeDomain: 'timeTicks' });
  const js = async (expression) => {
    const r = await call('Runtime.evaluate', { expression, returnByValue: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };
  return { call, js };
}
function checkLoad() {
  const lines = read(process.env.WORKING_ON || '../standby/WORKING-ON.md').split(/\r?\n/);
  const mine = /^Claude PERF-02 .*\| TIMING/;
  assert(lines.some((l) => mine.test(l)), 'PERF-02 claim missing');
  const other = lines.find((l) => !mine.test(l) && /TIMING|headless|local GPU|blender|render/i.test(l) && !/RunPod only/i.test(l));
  assert(!other, 'Contending GPU claim: ' + other);
  let codexExec = null;   // an Astra job running meanwhile (ImageGen/thinking, no local GPU): recorded, not blocking
  try { codexExec = execFileSync('powershell', ['-NoProfile', '-Command', "@(Get-CimInstance Win32_Process -Filter \"Name='codex.exe'\" | Where-Object {$_.CommandLine -match ' exec '}).Count"], { encoding: 'utf8', windowsHide: true }).trim() !== '0'; } catch { /* unknown */ }
  return { codexExec, at: new Date().toISOString() };
}
function hook() {
  const logs = path.join(obsRoot, 'logs');
  const file = fs.readdirSync(logs).filter((n) => /^\d{4}-\d\d-\d\d .*\.txt$/i.test(n)).sort().at(-1);
  const lines = read(path.join(logs, file)).split(/\r?\n/);
  const capture = lines.filter((l) => l.includes("[game-capture: 'Game Capture']"));
  const state = capture.findLast((l) => /texture capture successful|capture stopped/.test(l));
  return { active: !!state?.includes('texture capture successful'), vlc: capture.some((l) => /attempting to hook process: vlc.exe/i.test(l)), nvenc: lines.some((l) => /NVENC|jim-nvenc/i.test(l)) };
}
const memory = () => JSON.parse(execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', 'tools/m13-memory.ps1'], { encoding: 'utf8', windowsHide: true }));
// full state outside the timed windows; a light one inside them (no stats() walk over the crowd mid-window)
const stateExpr = `(()=>{const s=stats();return {walkers:s.walkers,dgg:s.dgg,kick:s.kick,bubbles:s.bubbles,seated:s.seated,dancers:s.dancers,queue:s.doorQueue,refl:s.refl,jannies:s.jannies.length,art:s.art,zoom:clubDebug.cam.z,spot:clubDebug.director.spot?.name,auto:clubDebug.director.on,look:ClubLook.current(),reflOn:document.getElementById('refl').style.display!=='none',event:clubDebug.events.running?.kind||null,holdouts:document.querySelectorAll('canvas.occ:not([style*="hidden"])').length,w:innerWidth,h:innerHeight}})()`;
const lightExpr = `({z:+clubDebug.cam.z.toFixed(3),spot:clubDebug.director.spot?.name||null,follow:!!clubDebug.director.follow,event:clubDebug.events.running?.kind||null})`;
const clocks = async (p) => Object.fromEntries((await p.call('Performance.getMetrics')).metrics.map((m) => [m.name, m.value]));
async function verifyIdle() {
  assert.equal((await obs('GetSceneCollectionList')).currentSceneCollectionName, 'QA club perf02');
  assert.equal((await obs('GetProfileList')).currentProfileName, 'Angelthump h264 1440p');
  assert.equal((await obs('GetStreamStatus')).outputActive, false);
  assert.equal((await obs('GetRecordStatus')).outputActive, false);
}
async function stopRecord() {
  if (recording && (await obs('GetRecordStatus')).outputActive) {
    journal((await obs('StopRecord')).outputPath);
    await until(async () => !(await obs('GetRecordStatus')).outputActive, 'NVENC output fully stopped', 20000);
  }
  recording = false;
}
async function setCtl(values) {
  const r = await fetch(host + '/ctl/settings', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(values) });
  assert(r.ok, 'settings POST ' + r.status);
  return r.json();
}
const look01 = (on) => setCtl(Object.fromEntries(LOOK01.map((k) => [k, on])));
async function cmd(c) {
  const r = await fetch(host + '/ctl/cmd', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ cmd: c }) });
  assert(r.ok, 'cmd POST ' + r.status);
}
const DEFAULTS = { ...Object.fromEntries(LOOK01.map((k) => [k, true])), cinemaFilter: 'off', filterDirector: false, showers: false };

async function measure(p, moment, action) {
  const startState = await p.js(stateExpr);
  const before = await obs('GetStats'), c = await clocks(p), pc0 = await procCpu();
  await p.js('window.__times=[]; window.__looks=[]; window.__pulses=[]; window.__lastLook=null; window.__active=true; true');
  blenderSeen = blenderNow;
  const detail = await action();
  const blender = blenderSeen;
  const sample = await p.js('(__active=false,{times:__times,looks:__looks,pulses:__pulses})');
  const d = await clocks(p), after = await obs('GetStats'), pc1 = await procCpu();
  const procs = Object.fromEntries(Object.keys(pc1).filter((k) => k !== 't' && k in pc0).map((k) => [k, +((pc1[k] - pc0[k]) / ((pc1.t - pc0.t) / 1000)).toFixed(1)]));   // CPU ms per second
  const state = await p.js(stateExpr);
  assert(sample.times.length > 5 && Number.isFinite(c.ThreadTime) && Number.isFinite(d.ThreadTime));
  const dm = (k) => (d[k] - c[k]) * 1000;
  return { moment, blender, procs, startState, state, detail, looks: sample.looks, pulses: sample.pulses, frames: sample.times.length,
    gaps: sample.times.slice(1).map((v, i) => +(v - sample.times[i]).toFixed(2)),
    cpuMs: dm('ThreadTime'), processMs: dm('ProcessTime'), taskMs: dm('TaskDuration'), layoutMs: dm('LayoutDuration'),
    styleMs: dm('RecalcStyleDuration'), scriptMs: dm('ScriptDuration'), layouts: d.LayoutCount - c.LayoutCount, styles: d.RecalcStyleCount - c.RecalcStyleCount,
    heapMB: +(d.JSHeapUsedSize / 1048576).toFixed(1), nodes: d.Nodes,
    skipped: after.renderSkippedFrames - before.renderSkippedFrames, total: after.renderTotalFrames - before.renderTotalFrames,
    encodeSkipped: after.outputSkippedFrames - before.outputSkippedFrames, obsCpu: after.cpuUsage, obsRenderMs: after.averageFrameRenderTime };
}

// ---------- the moments ----------
function moments(p, drive) {
  const visit = async (label, close, wide, holdMs, gapMs, list) => {
    const start = Date.now(), visits = [];
    for (const [j, item] of list.entries()) {
      await drive(close(item));
      await sleep(Math.max(0, start + j * (holdMs + gapMs) + holdMs - Date.now()));
      visits.push({ requested: item, close: await p.js(lightExpr) });
      await drive(wide);
      await sleep(Math.max(0, start + (j + 1) * (holdMs + gapMs) - Date.now()));
      visits.at(-1).wide = await p.js(lightExpr);
    }
    return visits;
  };
  return {
    settled: (ms = 16000) => () => sleep(ms),
    // six peeks, a new one every 4 s with a return to wide after 2 s (as M13)
    moves: () => () => visit('moves', (s) => 'clubDebug.peek(' + JSON.stringify(s) + ')', 'clubDebug.wide();true', 2000, 2000,
      ['dance', 'bar', 'dj', 'jukebox', 'screen', 'talk']),
    // wide -> director follow close-up (1.85) -> wide, three times: 3 s each way
    zoom: () => () => visit('zoom', () => 'clubDebug.followSomeone();true', 'clubDebug.wide();true', 3000, 3000, [1, 2, 3]),
    show: (kind) => async () => {
      await drive('clubDebug.run(' + JSON.stringify(kind) + ');true');
      await until(async () => (await drive('clubDebug.events.running?.kind')).every((k) => k === kind), kind + ' cast', 30000);
      let climax = false;
      await until(async () => {
        climax ||= await p.js(kind === 'fight' ? '!!clubDebug.events.running?.s.cloud' : '!!clubDebug.events.running?.s.c.dancers.length');
        return (await drive('clubDebug.events.running?.kind')).every((k) => !k);
      }, kind + ' completed', 85000);
      return { climax, finished: await p.js('clubDebug.events.last') };
    },
  };
}

async function openPage(leg, url) {
  await obs('SetInputSettings', { inputName: 'Browser', inputSettings: { url: 'about:blank' } });
  await sleep(450);
  await obs('SetInputSettings', { inputName: 'Browser', inputSettings: { url, fps_custom: leg === '30', fps: leg === '30' ? 30 : 60 } });
  const actual = (await obs('GetInputSettings', { inputName: 'Browser' })).inputSettings;
  assert(actual.width === 2560 && actual.height === 1440 && actual.url === url && !!actual.fps_custom === (leg === '30'));
  const pages = [await attach(OBS_CDP, url)];
  let target = null;
  if (leg === 'edge') {
    target = (await edge('Target.createTarget', { url })).targetId;
    const pe = await attach(EDGE_CDP, url); pages.push(pe);
    await pe.call('Emulation.setDeviceMetricsOverride', { width: 2560, height: 1440, deviceScaleFactor: 1, mobile: false });
    await pe.call('Page.bringToFront');
  }
  const p = pages.at(-1), drive = (expression) => Promise.all(pages.map((page) => page.js(expression)));
  await until(async () => (await drive('!!window.READY')).every(Boolean), 'club pack loaded', 90000);
  await drive(read('tools/m13-isolate.js'));
  await sleep(60000);
  await until(async () => (await drive(stateExpr)).every((s) => s.walkers > 2 && s.dgg + s.kick > 0 && !s.auto && s.w === 2560 && s.h === 1440 && s.art !== 'none'), 'real crowd', 120000);
  // a stream-like room: the page is open for hours on stream (max 120 chatters); fill to ~90 real chatters, 4 min at most
  const fillEnd = Date.now() + 240000;
  while (Date.now() < fillEnd && (await drive('stats().walkers')).some((n) => n < 90)) await sleep(5000);
  await drive('clubDebug.events.enabled=false;clubDebug.wide();true');
  await sleep(2500);
  await p.js(read('tools/m13b-clock.js'));
  procMap = null;   // new renderers: map the processes again
  return { pages, p, drive, close: async () => { if (target) await edge('Target.closeTarget', { targetId: target }).catch(() => {}); for (const pg of pages) pg.call.close(); } };
}
async function startRecording() {
  const capture = hook();
  assert(capture.active && capture.vlc, 'Missing VLC texture capture');
  assert(guardProcess.exitCode === null && read(runtime + '/guard.log').includes('connected to OBS') && !read(runtime + '/guard.log').includes('STOPPED RECORDING'), 'recguard');
  recording = true; await obs('StartRecord');
  await until(async () => (await obs('GetRecordStatus')).outputActive, 'active NVENC recording');
  return capture;
}

async function block(leg, label, url, plan) {
  for (let attempt = 1; attempt <= 3 && !fs.existsSync(out + '/' + label + '.json'); attempt++) {
    await waitNoBlender();
    await runBlock(leg, label, url, plan, attempt);
  }
  assert(fs.existsSync(out + '/' + label + '.json'), label + ': no clean attempt (Blender kept running)');
}
async function runBlock(leg, label, url, plan, attempt) {
  const load = checkLoad();
  await verifyIdle();
  await setCtl(DEFAULTS);
  const page = await openPage(leg, url);
  const { p, drive } = page, M = moments(p, drive);
  try {
    const capture = await startRecording();
    const isolated = (await drive('!!window.__m13Isolated')).every(Boolean);
    const initial = await drive(stateExpr), mem = memory(), rows = [];
    await sleep(1000);
    const errorIndex = guardEvents.length;
    for (const step of plan) {
      if (step.js) { await drive(step.js); await sleep(step.wait || 1500); continue; }
      if (step.cmd) {
        await cmd(step.cmd); await sleep(step.wait || 1500);
        if (step.check) await until(async () => (await drive(step.check)).every(Boolean), 'command reached the page ' + step.cmd, 10000);
        continue;
      }
      if (step.set) {
        await setCtl(step.set); await sleep(step.wait || 1500);
        if (step.check) await until(async () => (await drive(step.check)).every(Boolean), 'setting reached the page ' + JSON.stringify(step.set), 8000);
        continue;
      }
      rows.push(await measure(p, step.moment, step.action(M)));
      if (step.after) { await drive(step.after); await sleep(step.afterMs || 1500); }
      log(label, step.moment, rows.at(-1).frames, 'frames', (1000 * rows.at(-1).gaps.length / rows.at(-1).gaps.reduce((a, b) => a + b, 0)).toFixed(1), 'fps');
    }
    assert((await obs('GetRecordStatus')).outputActive && !(await obs('GetStreamStatus')).outputActive && hook().active, 'recording/capture state at block end');
    const endMem = memory();
    await stopRecord();
    await setCtl(DEFAULTS);
    const dirty = rows.filter((r) => r.blender).map((r) => r.moment);
    save(dirty.length ? label + '.blender-' + attempt : label, { label, leg, url, load, attempt, dirty, isolated, initial, rows, memory: [mem, endMem], capture, errors: guardEvents.slice(errorIndex) });
    log(dirty.length ? 'Blender ran during ' + dirty.join(',') + ': ' + label + ' will be redone' : 'Saved ' + label);
  } finally {
    await stopRecord();
    await page.close();
  }
}

// ---------- plans ----------
const ON = `document.getElementById('refl').style.display!=='none'`, OFF = `document.getElementById('refl').style.display==='none'`;
const lookIs = (v) => `ClubLook.current()===${JSON.stringify(v)}`;
const core = (shows) => [
  { moment: 'settled', action: (M) => M.settled(16000) },
  { moment: 'moves', action: (M) => M.moves() },
  { moment: 'zoom', action: (M) => M.zoom() },
  ...shows.map((k) => ({ moment: k, action: (M) => M.show(k), after: 'clubDebug.wide();true' })),
];
const pair = (tag) => [
  { moment: tag + '-settled', action: (M) => M.settled(10000) },
  { moment: tag + '-moves', action: (M) => M.moves() },
];
function basePlan(rep) {
  const lo = rep === 1 ? [false, true, true, false] : [true, false, false, true];
  const fo = rep === 1 ? ['off', '6', '6', 'off'] : ['6', 'off', 'off', '6'];
  return [
    ...core(['party', 'fight']),
    ...lo.flatMap((on) => [{ set: Object.fromEntries(LOOK01.map((k) => [k, on])), check: on ? ON : OFF }, ...pair('look01-' + (on ? 'on' : 'off'))]),
    { set: Object.fromEntries(LOOK01.map((k) => [k, true])), check: ON },
    ...fo.flatMap((f) => [{ set: { cinemaFilter: f, filterDirector: false }, wait: 2500, check: lookIs(f) }, ...pair('filter-' + f)]),
    { set: { cinemaFilter: 'off' }, check: lookIs('off') },
    // a rain shower (panel "Shower now"; showers are otherwise off in these runs so they can't land in a window at random)
    { cmd: 'shower', wait: 4000, check: 'stats().rain>0.9' }, ...pair('rain'), { cmd: 'dry', wait: 4000, check: 'stats().rain<0.05' },
  ];
}
const abPlan = () => core(['party']);
// fix: the QA page's PERF-02 fixes off/on in the same page (clubDebug.fix), ABBA twice, settled + moves + zoom each
const FIXES = (process.env.P02_FIXES || 'still,quiet').split(',');
function fixPlan() {
  const set = (on) => ({ js: FIXES.map((k) => `clubDebug.fix[${JSON.stringify(k)}]=${on}`).join(';') + ';true', wait: 2500 });
  return [...(process.env.P02_ORDER || 'ABBABAAB')].flatMap((x) => { const on = x === 'B'; const tag = 'fix-' + (on ? 'on' : 'off');
    return [set(on), { moment: tag + '|settled', action: (M) => M.settled(12000) }, { moment: tag + '|moves', action: (M) => M.moves() }, { moment: tag + '|zoom', action: (M) => M.zoom() }]; });
}
// feat: each look-01 switch off on its own, with all-on windows between them (settled + a zoom each)
const FEATS = ['reflections', 'ledScreen', 'mirrorBall', 'drinks', 'doorQueue', 'vendor'];
function featPlan(rep) {
  const order = rep === 1 ? FEATS : [...FEATS].reverse();
  const win = (tag) => [{ moment: tag + '|settled', action: (M) => M.settled(12000) }, { moment: tag + '|zoom', action: (M) => M.zoom() }];
  const allOn = Object.fromEntries(LOOK01.map((k) => [k, true]));
  return [...win('all-on'), ...order.flatMap((f) => [
    { set: { ...allOn, [f]: false }, wait: 2000, check: f === 'reflections' ? OFF : 'true' }, ...win(f + '-off'),
    { set: allOn, wait: 2000, check: ON }, ...win('all-on'),
  ])];
}
const smokePlan = () => [{ moment: 'settled', action: (M) => M.settled(6000) }, { moment: 'moves', action: (M) => M.moves() }];

// diag: one page at the owner's 30, CPU profile per window (and a trace of one moves window)
async function profiled(p, fn) {
  await p.call('Profiler.enable'); await p.call('Profiler.setSamplingInterval', { interval: 1000 });
  await p.call('Profiler.start');
  const row = await fn();
  const { profile } = await p.call('Profiler.stop');
  const idx = new Map(profile.nodes.map((n) => [n.id, n]));
  const parent = new Map(profile.nodes.flatMap((n) => (n.children || []).map((id) => [id, n.id])));
  const self = new Map(), incl = new Map();
  for (const [k, id] of (profile.samples || []).entries()) {
    const weight = profile.timeDeltas[k] / 1000, stack = [];
    for (let c = id; c !== undefined; c = parent.get(c)) {
      const f = idx.get(c).callFrame;
      const file = f.url ? (() => { try { return new URL(f.url).pathname; } catch { return f.url; } })() : '';
      stack.push((f.functionName || '(anonymous)') + (file ? ' ' + file + ':' + (f.lineNumber + 1) : ''));
    }
    const own = stack[0] || '(other)';
    self.set(own, (self.get(own) || 0) + weight);
    for (const key of new Set(stack)) incl.set(key, (incl.get(key) || 0) + weight);
  }
  const top = (m) => [...m].sort((a, b) => b[1] - a[1]).slice(0, 45).map(([k, v]) => [k, +v.toFixed(1)]);
  return { ...row, selfMs: top(self), inclusiveMs: top(incl), samples: profile.samples.length };
}
async function traced(p, fn) {
  try { await p.call('Tracing.getCategories'); } catch (e) { log('no Tracing on this target:', e.message); return { ...(await fn()), trace: null }; }
  // aggregated as it arrives (pid:tid | name -> ms, count); thread and process names from the metadata events
  const sums = new Map(), threads = new Map(), procs = new Map();
  let n = 0;
  p.call.on('Tracing.dataCollected', (m) => {
    for (const e of m.value) {
      n++;
      if (e.ph === 'M') { if (e.name === 'thread_name') threads.set(e.pid + ':' + e.tid, e.args.name); if (e.name === 'process_name') procs.set(e.pid, e.args.name); continue; }
      if (e.ph !== 'X' || !e.dur) continue;
      const k = e.pid + ':' + e.tid + '|' + e.name, v = sums.get(k);
      if (v) { v.ms += e.dur / 1000; v.n++; } else sums.set(k, { ms: e.dur / 1000, n: 1 });
    }
  });
  const done = new Promise((r) => p.call.on('Tracing.tracingComplete', r));
  await p.call('Tracing.start', { transferMode: 'ReportEvents', traceConfig: { recordMode: 'recordContinuously',
    includedCategories: ['toplevel', 'devtools.timeline', 'disabled-by-default-devtools.timeline', 'gpu', 'viz', 'disabled-by-default-devtools.timeline.frame'] } });
  const t0 = performance.now();
  const row = await fn();
  const secs = (performance.now() - t0) / 1000;
  await p.call('Tracing.end'); await done;
  p.call.off('Tracing.dataCollected'); p.call.off('Tracing.tracingComplete');
  const agg = new Map(), busy = new Map();
  for (const [k, v] of sums) {
    const [pt, name] = [k.slice(0, k.indexOf('|')), k.slice(k.indexOf('|') + 1)];
    const pid = Number(pt.split(':')[0]);
    const th = (procs.get(pid) || 'pid') + '/' + (threads.get(pt) || 'tid').replace(/d+$/, '');
    const key = th + ' | ' + name, a = agg.get(key) || { ms: 0, n: 0 };
    a.ms += v.ms; a.n += v.n; agg.set(key, a);
    if (/RunTask|ThreadPool_RunTask|ThreadControllerImpl::RunTask/.test(name)) busy.set(th, (busy.get(th) || 0) + v.ms);
  }
  return { ...row, traceSeconds: +secs.toFixed(1), traceEvents: n,
    busyMsPerSecond: Object.fromEntries([...busy].sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, +(v / secs).toFixed(1)])),
    trace: [...agg].sort((a, b) => b[1].ms - a[1].ms).slice(0, 90).map(([k, v]) => [k, +(v.ms / secs).toFixed(2), v.n]) };
}
async function diagnose() {
  const label = 'diag-30';
  if (fs.existsSync(out + '/' + label + '.json')) return;
  const load = checkLoad();
  await verifyIdle();
  await setCtl(DEFAULTS);
  const page = await openPage('30', URLS.A);
  const { p, drive } = page, M = moments(p, drive), rows = [];
  try {
    await startRecording();
    const mem = memory();
    const run = async (moment, action, how = profiled) => { rows.push(await how(p, () => measure(p, moment, action))); log(label, moment, 'done'); save(label, { label, load, rows, memory: [mem] }); };
    await run('settled', M.settled(16000));
    await run('moves', M.moves());
    await run('zoom', M.zoom());
    await run('party', M.show('party')); await drive('clubDebug.wide();true'); await sleep(1500);
    await run('settled-traced', M.settled(8000), traced);
    await run('zoom-traced', M.zoom(), traced);
    await look01(false); await until(async () => (await drive(OFF)).every(Boolean), 'look01 off', 8000);
    await run('look01-off-settled', M.settled(16000));
    await run('look01-off-moves', M.moves());
    await look01(true); await until(async () => (await drive(ON)).every(Boolean), 'look01 on', 8000);
    const endMem = memory();
    await stopRecord();
    save(label, { label, load, rows, memory: [mem, endMem], errors: guardEvents.slice() });
  } finally { await stopRecord(); await page.close(); }
}

async function servedPages() {
  const hashes = {};
  for (const [file, route] of [['club/index.html', '/'], ['club/index-qa.html', '/club/index-qa.html']]) {
    const response = await fetch(host + route);
    assert(response.ok, 'Page not served: ' + route);
    hashes[file] = sha(Buffer.from(await response.arrayBuffer()));
    assert.equal(hashes[file], sha(fs.readFileSync(file)), 'Served page revision changed');
  }
  return hashes;
}

try {
  await sleep(1500); await waitNoBlender();
  checkLoad();
  obs = await until(() => connect('ws://127.0.0.1:' + config.server_port, true), 'QA OBS websocket', 60000);
  await until(() => obs('GetSceneCollectionList'), 'OBS frontend ready');
  await verifyIdle();
  const video = await obs('GetVideoSettings');
  assert(video.baseWidth === 2560 && video.baseHeight === 1440 && video.outputWidth === 1920 && video.outputHeight === 1080 && video.fpsNumerator / video.fpsDenominator === 60);
  const game = (await obs('GetInputSettings', { inputName: 'Game Capture' })).inputSettings;
  assert(game.capture_mode === 'window' && /vlc.exe/i.test(game.window));
  await obs('SetCurrentProgramScene', { sceneName: 'DinkDonk Lobby' });
  if (!(await obs('GetStudioModeEnabled')).studioModeEnabled) await obs('SetStudioModeEnabled', { studioModeEnabled: true });
  await obs('SetCurrentPreviewScene', { sceneName: 'Film fullscreen' });
  await until(() => hook().active && hook().vlc, 'VLC game capture in studio preview', 45000);
  const handle = fs.openSync(runtime + '/guard.log', 'w');
  guardProcess = spawn(process.execPath, ['tools/recguard.mjs', runtime + '/shots', '10', '3', '25'], { stdio: ['ignore', handle, handle], windowsHide: true });
  fs.closeSync(handle);
  const exe = path.join(process.env['ProgramFiles(x86)'], 'Microsoft/Edge/Application/msedge.exe');
  edgeProcess = spawn(exe, ['--headless=new', '--enable-gpu-rasterization', '--ignore-gpu-blocklist', '--disable-gpu-vsync', '--disable-frame-rate-limit', '--disable-renderer-backgrounding', '--no-first-run', '--disable-background-networking', '--remote-debugging-port=' + EDGE_CDP, '--user-data-dir=' + path.resolve(runtime, 'edge'), 'https://www.destiny.gg/embed/chat'], { stdio: 'ignore', windowsHide: true });
  process.env.M13_EDGE_PID = String(edgeProcess.pid);
  const version = await until(() => endpoint(EDGE_CDP, '/json/version'), 'Edge CDP');
  edge = await connect(version.webSocketDebuggerUrl);
  const gpu = (await edge('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer;
  assert(gpu && !/swiftshader|basic render/i.test(gpu), 'Edge software rendering');
  const status = await until(() => endpoint(PORT, '/kick/status'), 'club server');
  const pages = await servedPages();
  if (!fs.existsSync(out + '/rig-' + mode + '.json')) save('rig-' + mode, { video, gpu, program: (await obs('GetCurrentProgramScene')).currentProgramSceneName, preview: (await obs('GetCurrentPreviewScene')).currentPreviewSceneName, hook: hook(), dggUp: status.dgg, kickLive: status.live, pages });
  log('rig ready', mode, legs.join(','), JSON.stringify(status));
  if (mode === 'smoke') await block('30', 'smoke-30', URLS.A, smokePlan());
  if (mode === 'diag') await diagnose();
  if (mode === 'fix') for (const leg of legs) await block(leg, `fix-${leg}-${FIXES.join('+')}`, URLS.B, fixPlan());
  if (mode === 'feat') for (const leg of legs) for (const rep of [1, 2]) await block(leg, `feat-${leg}-${rep}`, URLS.A, featPlan(rep));
  if (mode === 'base') for (const leg of legs) for (const rep of [1, 2]) await block(leg, `base-${leg}-${rep}`, URLS.A, basePlan(rep));
  if (mode === 'ab') {
    if (fs.existsSync(out + '/ab-pages.json')) assert.deepEqual(JSON.parse(read(out + '/ab-pages.json')).pages, pages, 'pages changed since the first ab run');
    else save('ab-pages', { pages });
    for (const leg of legs) for (const [i, arm] of [...'ABBA'].entries()) await block(leg, `ab-${leg}-${i + 1}-${arm}`, URLS[arm], abPlan());
    assert.deepEqual(await servedPages(), pages, 'pages changed during the ab run');
  }
} finally {
  clearInterval(blenderPoll);
  try { ps.stdin.end(); ps.kill(); } catch { /* gone */ }
  if (recording) await stopRecord().catch(() => {});
  if (edge) { await edge('Browser.close').catch(() => {}); await sleep(1200); }
  if (edgeProcess && edgeProcess.exitCode === null) edgeProcess.kill();
  if (guardProcess && guardProcess.exitCode === null) guardProcess.kill();
  for (const s of sockets) s.close();
}
