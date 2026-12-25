/** The picture controller against made-up computers. Each has a cost curve, a screen, noise and hitches; none is real, but the controller cannot tell. */
import { Governor, knobs } from '../src/render/governor'; import { Rng } from '../src/core/math';
interface PC { name: string; hz: number; /** GPU ms at level 0 and at level 1 in an average scene */ a: number; b: number; cpu: number; timer: boolean; want: [number, number] }
const PCS: PC[] = [
  { name: 'Weak laptop, 60 Hz', hz: 60, a: 7, b: 90, cpu: 5, timer: true, want: [.02, .35] }, { name: 'Weak laptop, no GPU timer', hz: 60, a: 7, b: 90, cpu: 5, timer: false, want: [.02, .35] },
  { name: 'Office PC, 60 Hz', hz: 60, a: 4, b: 34, cpu: 4, timer: true, want: [.25, .7] }, { name: 'Office PC, no GPU timer', hz: 60, a: 4, b: 34, cpu: 4, timer: false, want: [.25, .8] },
  { name: 'Gaming PC, 60 Hz', hz: 60, a: 1, b: 8, cpu: 1.5, timer: true, want: [.95, 1] }, { name: 'Gaming PC, no GPU timer', hz: 60, a: 1, b: 8, cpu: 1.5, timer: false, want: [.95, 1] },
  { name: 'Gaming PC, 144 Hz', hz: 144, a: 1, b: 8, cpu: 1.5, timer: false, want: [.95, 1] }, { name: 'Laptop, 120 Hz', hz: 120, a: 3, b: 26, cpu: 3, timer: true, want: [.25, .8] }, { name: 'Slow processor', hz: 60, a: 2, b: 9, cpu: 13, timer: true, want: [.0, 1] } ];
let bad = 0; const ok = (c: boolean, m: string) => { if (!c) { bad++; console.log('FAIL', m); } };
const cost = (p: PC, l: number, scene: number) => (p.a + (p.b - p.a) * Math.pow(l, 1.5)) * scene;
function run(p: PC, sec: number, scene: (t: number) => number, hitch: (t: number, i: number) => number, start = .4) {
  const g = new Governor(), r = new Rng(7); g.level = start; const R = 1 / p.hz; let t = 0, i = 0, late = 0, n = 0, lateT = 0, nT = 0; const at: number[] = []; let last10 = 0, c10 = 0, minL = 1;
  while (t < sec) { const gpu = cost(p, g.level, scene(t)) * r.range(.94, 1.06), cpu = p.cpu * r.range(.9, 1.1); const work = Math.max(gpu, cpu) / 1000 + hitch(t, i); const raw = Math.ceil(work / R - 1e-6) * R; t += raw; i++; g.frame(raw, cpu, p.timer ? gpu : -1); n++; const L = raw > 1 / 59 + .001; if (L) late++; if (t > 15) { nT++; if (L) lateT++; minL = Math.min(minL, g.level); } if (t > sec - 10) { last10 += g.level; c10++; } if (i % p.hz === 0) at.push(g.level); }
  return { g, avg: last10 / c10, late: lateT / nT, at, minL };
}
const calm = () => 1, none = () => 0; console.log('computer                       settles at  full models  res    late frames');
for (const p of PCS) { const r = run(p, 120, calm, none), k = knobs(r.avg); console.log(p.name.padEnd(30), r.avg.toFixed(2).padStart(6), (k.near + ' m').padStart(12), k.res.toFixed(1).padStart(6), (r.late * 100).toFixed(1).padStart(9) + '%'); ok(r.avg >= p.want[0] && r.avg <= p.want[1], `${p.name} settles at ${r.avg.toFixed(2)}`); ok(r.late < .03, `${p.name} late ${r.late}`); }
// the old bug: five 100 ms hitches, then smooth driving on a 60 Hz screen
{ const p = PCS[5]; const r = run(p, 90, calm, (t, i) => i > 600 && i < 1100 && i % 100 === 0 ? .1 : 0, 1); ok(r.g.level > .95, 'five hitches must not cost the picture: ' + r.g.level); ok(r.minL > .8, 'hitches dragged it to ' + r.minL); console.log('five hitches on a gaming PC: lowest', r.minL.toFixed(2), 'after', r.g.level.toFixed(2)); }
// a heavy scene for 30 s: must ease off, then come back
{ const p = PCS[2], sc = (t: number) => t > 60 && t < 90 ? 1.7 : 1; const r = run(p, 200, sc, none); const b = r.at[55], m = Math.min(...r.at.slice(63, 90)), e = r.at[r.at.length - 1]; console.log(`heavy scene on the office PC: ${b.toFixed(2)} -> ${m.toFixed(2)} -> ${e.toFixed(2)}`); ok(m < b - .05, 'eases off'); ok(e > b - .07, 'comes back'); }
// starts far too high on the weak machine: how long is it slow for?
for (const p of PCS.slice(0, 2)) { const g = run(p, 6, calm, none, 1); console.log(p.name, 'from flat out, after 6 s:', g.g.level.toFixed(2)); ok(g.g.level < .4, p.name + ' gets out of trouble: ' + g.g.level); }
// steady: no pumping once settled
for (const p of PCS) { const r = run(p, 400, calm, none); const s = r.at.slice(200), d = Math.max(...s) - Math.min(...s); ok(d < .13, `${p.name} pumps by ${d.toFixed(2)}`); }
console.log(bad ? `governor: ${bad} FAILED` : 'governor: all passed'); if (bad) process.exitCode = 1;
