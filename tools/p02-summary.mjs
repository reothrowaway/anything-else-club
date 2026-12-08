// PERF-02 summary (7 Dec 2026, Claude): node tools/p02-summary.mjs base|ab|diag  -> logs/perf02/summary-<mode>.json
// Pools callback intervals over the windows of one leg/arm/moment, as M13/M13b (nearest-rank p95).
import fs from 'node:fs';

const dir = 'logs/perf02', mode = process.argv[2] || 'base';
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const q = (xs, f) => xs.toSorted((a, b) => a - b)[Math.max(0, Math.ceil(xs.length * f) - 1)];
const files = fs.readdirSync(dir).filter((f) => f.startsWith(mode + '-') && f.endsWith('.json') && !f.startsWith(mode + '-pages') && !f.includes('.blender-'));
const blocks = files.map((f) => JSON.parse(fs.readFileSync(dir + '/' + f)));
function pool(rows) {
  const gaps = rows.flatMap((r) => r.gaps), frames = sum(rows.map((r) => r.frames)), tot = (k) => sum(rows.map((r) => r[k] || 0));
  return { windows: rows.length, fps: +(1000 * gaps.length / sum(gaps)).toFixed(1), p95: +q(gaps, 0.95).toFixed(1), longest: +Math.max(...gaps).toFixed(1),
    over50: gaps.filter((v) => v > 50).length, cpu: +(tot('cpuMs') / frames).toFixed(2), proc: +(tot('processMs') / frames).toFixed(2),
    script: +(tot('scriptMs') / frames).toFixed(2), style: +(tot('styleMs') / frames).toFixed(2), layout: +(tot('layoutMs') / frames).toFixed(2),
    procs: (() => { const ks = [...new Set(rows.flatMap((r) => Object.keys(r.procs || {})))]; return Object.fromEntries(ks.map((k) => [k, +(sum(rows.map((r) => r.procs?.[k] || 0)) / rows.filter((r) => r.procs && k in r.procs).length).toFixed(0)])); })(),
    skips: tot('skipped'), obsFrames: tot('total'), encodeSkips: tot('encodeSkipped'), callbacks: frames,
    walkers: rows.map((r) => r.startState.walkers), repeats: rows.map((r) => ({ fps: +(1000 * r.gaps.length / sum(r.gaps)).toFixed(1), p95: +q(r.gaps, 0.95).toFixed(1), max: +Math.max(...r.gaps).toFixed(1) })) };
}
const out = { mode, blocks: blocks.map((b) => b.label), rows: [], memory: [], coverage: [] };
if (mode === 'base' || mode === 'ab' || mode === 'feat' || mode === 'fix') {
  const SEP = '';
  const key = (b) => b.leg + SEP + (mode === 'ab' ? b.label.split('-').at(-1) : mode === 'fix' ? b.label.split('-').slice(2).join('-') : '');
  const groups = new Map();
  for (const b of blocks) {
    for (const r of b.rows) {
      const k = key(b) + SEP + r.moment;
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(r);
    }
    out.memory.push({ block: b.label, leg: b.leg, memory: b.memory, codexExec: b.load?.codexExec, errors: b.errors?.length || 0 });
    const moves = b.rows.filter((r) => /moves/.test(r.moment));
    out.coverage.push({ block: b.label, spotsReached: moves.flatMap((r) => r.detail.map((v) => v.close.spot === v.requested)).filter(Boolean).length + '/' + moves.flatMap((r) => r.detail).length,
      shows: b.rows.filter((r) => ['party', 'fight'].includes(r.moment)).map((r) => r.moment + ':' + r.detail.finished + (r.detail.climax ? '+climax' : '')),
      zoomPeak: b.rows.filter((r) => r.moment === 'zoom').flatMap((r) => r.detail.map((v) => v.close.z)), kick: b.rows.map((r) => r.state.kick).at(-1), dgg: b.rows.map((r) => r.state.dgg).at(-1) });
  }
  for (const [k, rows] of groups) { const [leg, arm, moment] = k.split(SEP); out.rows.push({ leg, arm: arm || null, moment, ...pool(rows) }); }
  const order = ['30', '60', 'edge'];
  out.rows.sort((a, b) => order.indexOf(a.leg) - order.indexOf(b.leg) || String(a.arm).localeCompare(String(b.arm)));
}
if (mode === 'diag') {
  for (const b of blocks) for (const r of b.rows) {
    out.rows.push({ moment: r.moment, ...pool([r]), busy: r.busyMsPerSecond, self: r.selfMs?.slice(0, 25), inclusive: r.inclusiveMs?.slice(0, 40), trace: r.trace?.slice(0, 60) });
  }
}
fs.writeFileSync(dir + '/summary-' + mode + '.json', JSON.stringify(out, null, 1) + '\n');
console.table(out.rows.map((r) => ({ leg: r.leg, arm: r.arm, moment: r.moment, n: r.windows, fps: r.fps, p95: r.p95, max: r.longest, over50: r.over50, cpu: r.cpu, proc: r.proc, script: r.script, style: r.style, skips: r.skips + '/' + r.obsFrames, gpuProc: r.procs?.['obs:gpu-process'] ?? '', edgeGpu: r.procs?.['edge:gpu-process'] ?? '', walkers: r.walkers.join(',') })));
