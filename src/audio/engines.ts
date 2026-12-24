/** Seamless loops for everything that keeps making a noise: engines at three speeds, jets, propellers, tyres on nine surfaces, weather. */
import { Rng, lerp } from '../core/math';
import { Pad, loopPad, level, ringLoop, sn } from './dsp';
export interface Loop { d: Float32Array; sr: number }
/** engine families: cycle rate (Hz) at the three recorded speeds, and how rpm 0..1 maps on to them */
export interface EngDef { hz: [number, number, number]; gain: number; up: number; dn: number }
export const ENG: Record<string, EngDef> = {
  mower: { hz: [8.5, 17, 31], gain: .95, up: 7, dn: 4 }, four: { hz: [7, 21, 47], gain: .85, up: 6, dn: 3.5 }, v8: { hz: [5.6, 16, 42], gain: 1.1, up: 8, dn: 3.5 }, diesel: { hz: [5, 11, 22], gain: 1.05, up: 2.6, dn: 2.2 },
  elec: { hz: [90, 330, 900], gain: .95, up: 12, dn: 9 }, pedal: { hz: [.7, 1.4, 2.6], gain: 1.1, up: 5, dn: 3 }, wind: { hz: [3, 7, 15], gain: 1.1, up: 6, dn: 3 }, reactor: { hz: [100, 125, 170], gain: .8, up: 3, dn: 2 }, steam: { hz: [1.6, 4.2, 9.5], gain: .95, up: 2, dn: 1.5 },
};
/** Piston engines: draw one pressure pulse per firing on to a loop, then ring the exhaust pipe with it. */
function pistons(sr: number, hz: number, sec: number, r: Rng, fires: [ph: number, amp: number, bank: number][], o: { w: number; tm: number; am: number; miss?: number; noise: number; res: [number, number, number][]; knock?: number; tap?: number; drive: number; hum?: number; lp?: number; mid?: number }) {
  const cyc = Math.max(4, Math.round(hz * sec)), n = Math.round(cyc / hz * sr), L = n / cyc, ex = new Float32Array(n), kn = new Float32Array(n);
  const pulse = (at: number, a: number) => { const w = Math.max(6, o.w * sr), s = Math.round(at); let e = 1; const k = Math.exp(-1 / (w * 1.3)); for (let i = 0; i < w * 6; i++) { const j = ((s + i) % n + n) % n, u = i / w; ex[j] += a * (u < 1 ? Math.sin(Math.PI * u) : u < 2.6 ? -.42 * Math.sin(Math.PI * (u - 1) / 1.6) : 0) + a * o.noise * e * (r.next() * 2 - 1); e *= k; } };
  for (let c = 0; c < cyc; c++) for (const [ph, amp, bank] of fires) { const ms = o.miss && r.chance(o.miss) ? .25 : 1, at = (c + ph + (r.next() - .5) * o.tm) * L + bank * .0021 * sr, a = amp * ms * (1 + (r.next() - .5) * o.am); pulse(at, a);
    if (o.knock) { const s = Math.round(at), f1 = 2 * Math.PI * r.range(1500, 2100) / sr, f2 = 2 * Math.PI * r.range(2600, 3400) / sr, k = Math.exp(-1 / (.0022 * sr)); let e = o.knock * r.range(.5, 1); for (let i = 0; i < sr * .014; i++) { const j = ((s + i) % n + n) % n; kn[j] += e * (Math.sin(f1 * i) + .6 * Math.sin(f2 * i)); e *= k; } }
    if (o.tap) { const s = Math.round(at + L * .37 / fires.length), k = Math.exp(-1 / (.0011 * sr)); let e = o.tap * r.range(.5, 1); for (let i = 0; i < sr * .006; i++) { kn[((s + i) % n + n) % n] += e * (r.next() * 2 - 1); e *= k; } } }
  const out = ringLoop(ex, sr, o.res, .55); if (o.hum) for (let i = 0; i < n; i++) out[i] += o.hum * sn(i / n * Math.round(hz * fires.length * sec)); let pk = 1e-6; for (let i = 0; i < n; i++) pk = Math.max(pk, Math.abs(out[i])); for (let i = 0; i < n; i++) out[i] = Math.tanh(out[i] / pk * o.drive) + kn[i];
  // lean on the mids, or it only exists on expensive speakers
  const k = 1 - Math.exp(-2 * Math.PI * 420 / sr), T = o.mid ?? 2; let l = 0; for (let ps = 0; ps < 2; ps++) for (let i = 0; i < n; i++) { l += k * (out[i] - l); if (ps) ex[i] = out[i] * .6 + T * (out[i] - l); } return { d: level(ringLoop(ex, sr, [[o.lp ?? 2600, .5, .4]], .7), sr, -20), sr };
}
const even = (n: number, u: number, r: Rng): [number, number, number][] => Array.from({ length: n }, (_, i) => [i / n, 1 + (r.next() - .5) * u, 0]);
/** whole-number partials over the loop so that it closes */
const partials = (sr: number, sec: number, list: [f: number, a: number][], am = (_u: number) => 1) => { const n = Math.round(sr * sec), d = new Float32Array(n); for (const [f, a] of list) { if (f > sr * .45) continue; const k = Math.round(f * sec), p0 = f * .37 % 1; for (let i = 0; i < n; i++) d[i] += a * sn(i / n * k + p0); } for (let i = 0; i < n; i++) d[i] *= am(i / n); return d; };
export function engineLoop(kind: string, z: number): Loop {
  const r = new Rng(kind.length * 131 + z * 17 + 5), hz = ENG[kind]?.hz[z] ?? 10, sr = 24000;
  switch (kind) {
    case 'mower': return pistons(sr, hz, 1.9, r, [[0, 1, 0]], { w: .0036 - z * .0006, tm: .1 - z * .025, am: .5 - z * .1, miss: .05, noise: .5, res: [[92, 2.5, .8], [215, 4, .9], [510, 5, .7], [1180, 5, .4]], tap: .3, drive: 1.8, lp: 2300 });
    case 'four': return pistons(sr, hz, 1.6, r, even(4, .16, r), { w: .0034 - z * .0009, tm: .02, am: .14, noise: .22, res: [[118, 2, .8], [265, 3, .8], [640, 4, .45], [1450, 4, .2]], tap: .07, drive: 1.4, lp: 2200 });
    case 'v8': return pistons(sr, hz, 1.7, r, [[0, 1, 0], [1 / 8, .42, 1], [2 / 8, .5, 1], [3 / 8, .95, 0], [4 / 8, .46, 1], [5 / 8, 1, 0], [6 / 8, .9, 0], [7 / 8, .4, 1]], { w: .005 - z * .0016, tm: .016 - z * .004, am: .22 - z * .05, noise: .26, res: [[64, 2, 1], [132, 2.5, 1], [290, 3, .6], [720, 3, .35], [1500, 3, .16]], drive: 2.6, lp: 1500, mid: 2.6 });
    case 'diesel': return pistons(sr, hz, 1.6, r, even(6, .3, r), { w: .0042 - z * .0008, tm: .012, am: .24, noise: .3, res: [[56, 2, 1], [112, 2.5, .9], [245, 3, .6], [560, 3, .3]], knock: .2 - z * .035, tap: .12, drive: 2.2, lp: 1700, mid: 2.2 });
    case 'elec': { const h = hz; return { d: level(partials(sr, 1, [[h, .6], [h * 2, .4], [h * 3, .16], [h * 6, .11], [h * 6 + 9, .07], [h * .5, .3], [h * 8, .05]], u => 1 + .1 * sn(u * 9) + .06 * sn(u * 23)), sr, -23), sr }; }
    case 'pedal': { // chain, crank, one bearing nobody has oiled
      const T = 1 / hz; return { d: loopPad(sr, 3 * T, .3, r, q => { for (let c = 0; c < 4; c++) { for (let i = 0; i < 16; i++) { const t = (c + i / 16) * T; q.noise(t, .02, .32 * r.range(.6, 1), { f: 3000 + 500 * (i % 2), q: 2, d: .0024 }); q.modes(t, .05, [[2100 + 130 * (i % 3), 1, .007]]); } const u = c * T; q.osc(u + .1 * T, .24 * T, 820 + z * 60, 1010 + z * 60, .1, { a: .05 * T, r: .1 * T, w: 'tri', vib: [31, .5] }); q.osc(u + .6 * T, .2 * T, 640 + z * 60, 560 + z * 50, .08, { a: .05 * T, r: .08 * T, w: 'tri', vib: [27, .5] }); q.osc(u + .02 * T, .08, 130, 85, .3, { d: .025 }); q.osc(u + .52 * T, .08, 120, 80, .24, { d: .025 }); } q.noise(0, 3.4 * T, .03, { f: 900, a: .02, r: .02 }); }, -24), sr }; }
    case 'wind': { const T = 1 / hz, k = Math.max(4, Math.round(hz * 1.3)); return { d: loopPad(sr, k * T, .2, r, q => { for (let c = 0; c < k + 2; c++) { const t = c * T; q.modes(t, .5, [[1520, 1, .009], [2710, .6, .006], [680, .5, .014]]); q.modes(t + .46 * T, .34, [[1130, 1, .009], [2280, .5, .006]]); q.noise(t, .01, .3, { f: 3100, d: .0016 }); q.osc(t, Math.min(.12, T), 270, 250, .1, { d: .03, fm: [3, 1, .02] }); } q.osc(0, k * T + .2, 58, 58, .05, { w: 'saw' }); q.noise(0, k * T + .2, .05, { f: 520, q: 2 }); }, -23), sr }; }
    case 'reactor': { const d = partials(sr, 2, [[hz / 2, .3], [hz, .8], [hz * 2, .5], [hz * 3, .3], [hz * 4, .18], [hz * 6, .1], [hz * 1.005, .4], [1380 + z * 190, .035], [2755, .02]], u => 1 + .16 * sn(u * 2) + .05 * sn(u * 12)); const p = loopPad(sr, 2, .2, r, q => q.noise(0, 2.2, 1, { f: 620 + z * 260, q: .7 }), -30); for (let i = 0; i < d.length; i++) d[i] = Math.tanh(d[i] * 1.2) * .16 + p[i] * .9; return { d: level(d, sr, -21), sr }; }
    default: { // steam: chuff, hiss, a boiler with something to say
      const T = 1 / hz, k = 6; return { d: loopPad(sr, k * T, .25, r, q => { q.noise(0, k * T + .25, .16, { f: 3000, q: .6 }); for (let c = 0; c < k + 1; c++) { const a = c % 2 ? .75 : 1; q.noise(c * T, Math.min(T * .8, .3), a, { f: 720, f1: 380, a: .008, d: Math.min(.07, T * .24), q: .7 }); q.osc(c * T, .12, 105, 66, a * .7, { d: .03 }); } const b = Math.round(k * T * 9); for (let i = 0; i < b; i++) { const f = r.range(210, 560); q.osc(r.range(0, k * T), .08, f, f * 1.8, .16, { d: .025, a: .005 }); } }, -21), sr };
    }
  }
}
const SR = 24000, BR = 32000;
/** everything else that loops: name -> recipe */
export const LOOPS: Record<string, () => Loop> = {};
const L = (name: string, sr: number, len: number, lv: number, fn: (p: Pad, r: Rng) => void) => { LOOPS[name] = () => { const r = new Rng(name.length * 71 + name.charCodeAt(name.length - 1)); return { d: loopPad(sr, len, .35, r, p => fn(p, r), lv), sr }; }; };
const all = (p: Pad) => p.n / p.sr;
// thrust
L('j_blower', SR, 1.2, -21, (p) => { const T = all(p); p.noise(0, T, .8, { f: 1150, q: .6 }); for (let t = 0; t < T; t += 1 / 95) p.noise(t, .008, .5 * p.r.range(.7, 1), { f: 480, d: .002, q: 1.5 }); p.osc(0, T, 1235, 1235, .1, { w: 'tri' }); p.osc(0, T, 285, 285, .2, { w: 'saw' }); });
L('j_jet', SR, 2.2, -19, p => { const T = all(p); p.noise(0, T, 1.5, { t: 'lp', f: 620, q: .6 }); p.noise(0, T, .5, { f: 1500, q: .5 }); p.osc(0, T, 1840, 1840, .055); p.osc(0, T, 2765, 2765, .03); p.osc(0, T, 97, 97, .15, { w: 'saw' }); });
L('j_rocket', SR, 1.8, -18, (p, r) => { const T = all(p); p.noise(0, T, 1.8, { t: 'lp', f: 480, q: .7 }); p.noise(0, T, .5, { f: 1700, q: .5 }); p.grains(0, T - .05, 110, t => p.noise(t, .03, r.range(.2, 1), { f: r.range(700, 2600), d: .005 })); p.drive(1.4); });
L('j_ext', SR, 1.2, -21, p => { p.noise(0, all(p), 1, { f: 2300, q: .5 }); p.noise(0, all(p), .4, { f: 700, q: .8 }); });
// propellers
L('p_air', SR, 1, -22, (p, r) => { for (let i = 0; i < 40; i++) { const t = i / 36; p.osc(t, .022, 175, 120, .8 * r.range(.85, 1), { d: .007, w: 'tri' }); p.noise(t, .02, .5, { f: 800, d: .006, q: .8 }); } p.osc(0, all(p), 144, 144, .16, { w: 'saw' }); });
L('p_rotor', SR, 1.6, -20, (p, r) => { for (let i = 0; i < 16; i++) { const t = i / 8; p.osc(t, .11, 120, 62, 1, { d: .035, a: .006 }); p.noise(t, .1, .7 * r.range(.8, 1), { f: 520, d: .028, a: .012, q: .7 }); } p.noise(0, all(p), .12, { f: 1400, q: .5 }); });
L('p_water', SR, 2, -23, (p, r) => { const T = all(p); p.noise(0, T, .5, { f: 330, q: .8, am: [11, .7] }); p.grains(0, T - .15, 44, t => { const f = r.range(150, 520); p.osc(t, .1, f, f * 1.7, .4, { d: .028, a: .006 }); }); });
// tyres on: Asphalt Concrete Grass Mud Sand Ice Wax Gravel Steel
L('s0', SR, 1.7, -24, p => { p.noise(0, all(p), 1, { f: 760, q: .55 }); p.noise(0, all(p), .8, { t: 'lp', f: 190 }); });
L('s1', SR, 1.6, -24, p => { p.noise(0, all(p), 1, { f: 960, q: .6 }); p.noise(0, all(p), .6, { t: 'lp', f: 210 }); for (const t of [.1, .19, .9, .99, 1.7, 1.79]) p.osc(t, .06, 125, 70, 1.1, { d: .016 }); });
L('s2', SR, 1.7, -26, (p, r) => { p.noise(0, all(p), .7, { f: 520, q: .5 }); p.grains(0, 1.95, 60, t => p.noise(t, .06, r.range(.2, .7), { f: r.range(1500, 3200), a: .012, d: .014 })); });
L('s3', SR, 1.8, -24, (p, r) => { p.noise(0, all(p), .7, { t: 'lp', f: 360 }); p.grains(0, 2, 34, t => { const f = r.range(170, 420); p.osc(t, .1, f, f * r.range(1.4, 2.1), .4, { d: .03, a: .01 }); p.noise(t, .07, .5, { f: r.range(500, 1200), d: .016, q: 1.6 }); }); });
L('s4', SR, 1.7, -26, p => { p.noise(0, all(p), .9, { f: 1500, q: .45 }); p.noise(0, all(p), .8, { t: 'lp', f: 260 }); });
L('s5', SR, 1.7, -27, (p, r) => { p.noise(0, all(p), .7, { f: 2500, q: 1.2 }); p.noise(0, all(p), .3, { f: 640, q: 3 }); p.grains(0, 1.9, 16, t => p.modes(t, .1, [[r.range(1900, 3300), 1, .03]])); });
L('s6', SR, 1.7, -28, (p, r) => { p.noise(0, all(p), .5, { f: 1300, q: .8 }); p.grains(0, 1.8, 6, t => { const f = r.range(900, 1400); p.osc(t, .11, f, f * 1.2, .16, { w: 'tri', a: .03, r: .04, vib: [29, .5] }); }); });
L('s7', SR, 1.8, -23, (p, r) => { p.noise(0, all(p), .5, { f: 600, q: .5 }); p.grains(0, 2.05, 170, t => p.noise(t, .025, r.range(.2, 1.1), { f: r.range(900, 3600), q: 1.6, d: .004 })); });
L('s8', SR, 1.6, -24, (p, r) => { p.noise(0, all(p), .6, { f: 420, q: 4 }); p.noise(0, all(p), .5, { f: 1170, q: 9 }); p.noise(0, all(p), .3, { f: 2030, q: 11 }); p.grains(0, 1.7, 9, t => p.modes(t, .3, [[415, 1, .07], [1165, .6, .05], [2040, .3, .03]])); void r; });
// misbehaviour
L('skid', SR, 1.3, -21, p => { const T = all(p); p.osc(0, T, 905, 905, .5, { w: 'tri', vib: [43, .55] }); p.osc(0, T, 1290, 1290, .32, { w: 'tri', vib: [51, .6] }); p.osc(0, T, 1830, 1830, .13, { vib: [37, .5] }); p.noise(0, T, .45, { f: 1500, q: .7 }); });
L('scrub', SR, 1.4, -23, (p, r) => { p.noise(0, all(p), 1, { f: 900, q: .5 }); p.grains(0, 1.65, 90, t => p.noise(t, .03, r.range(.2, .8), { f: r.range(600, 2400), d: .006 })); });
L('rattle', SR, 2.3, -26, (p, r) => p.grains(0, 2.5, 40, t => { const f = r.range(500, 1700); p.modes(t, r.range(.1, .5), [[f, 1, .018], [f * 1.53, .6, .013], [f * 2.4, .4, .009]]); p.noise(t, .01, .3, { f: 2600, d: .002 }); }));
L('wind', SR, 3.3, -23, p => { p.noise(0, all(p), 1, { f: 430, q: .7, am: [.6, .35] }); p.noise(0, all(p), .35, { f: 1150, q: 1.6, am: [1.2, .5] }); });
L('wake', SR, 2.6, -23, (p, r) => { p.noise(0, all(p), .9, { f: 560, q: .5, am: [1.2, .4] }); p.noise(0, all(p), .3, { f: 2000, q: .5, am: [2, .4] }); p.grains(0, 2.7, 26, t => { const f = r.range(240, 700); p.osc(t, .09, f, f * 1.6, .2, { d: .024, a: .005 }); }); });
// weather and places
L('a_wind', 16000, 5, -26, p => { p.noise(0, all(p), 1, { f: 260, q: .7, am: [.4, .5] }); p.noise(0, all(p), .28, { f: 720, q: 2.2, am: [.6, .7] }); });
L('a_leaves', SR, 4, -31, p => { p.noise(0, all(p), 1, { f: 2500, q: .5, am: [.5, .75] }); p.noise(0, all(p), .5, { f: 1300, q: .6, am: [.75, .6] }); });
L('a_traffic', 16000, 5, -28, p => { p.noise(0, all(p), 1, { t: 'lp', f: 330, am: [.4, .3] }); p.noise(0, all(p), .3, { f: 800, q: .5, am: [.6, .6] }); });
L('a_highway', 16000, 5, -26, p => { p.noise(0, all(p), 1, { t: 'lp', f: 420, am: [.4, .35] }); p.noise(0, all(p), .55, { f: 1000, q: .5, am: [.8, .6] }); });
L('a_crickets', SR, 2.8, -34, p => { for (let k = 0; k < 3; k++) for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) p.osc(i * .35 + k * .11 + j * .024, .018, 3850 + k * 260, 3850 + k * 260, .3 - k * .07, { a: .005, r: .006 }); });
L('a_lap', SR, 4.4, -28, (p, r) => { for (let i = 0; i < 5; i++) p.noise(i * .95, 1.5, .8, { f: 520, f1: 900, a: .5, r: .8, q: .6 }); p.grains(0, 4.5, 20, t => { const f = r.range(240, 620); p.osc(t, .1, f, f * 1.7, .16, { d: .025, a: .006 }); }); });
L('a_store', 16000, 4, -31, p => { const T = all(p); p.osc(0, T, 100, 100, .5); p.osc(0, T, 200, 200, .4); p.osc(0, T, 300.5, 300.5, .2); p.osc(0, T, 600, 600, .08); p.noise(0, T, .5, { f: 480, q: .5 }); });
L('a_neon', SR, 2, -33, p => { const T = all(p); p.osc(0, T, 120, 120, .4, { w: 'saw' }); p.filt('bp', 1400, .8); p.osc(0, T, 60, 60, .06); });
L('a_room', 16000, 4, -34, p => { p.noise(0, all(p), 1, { t: 'lp', f: 260 }); p.osc(0, all(p), 100, 100, .06); p.osc(0, all(p), 50, 50, .1); });
L('a_rain', BR, 3, -25, (p, r) => { p.noise(0, all(p), .8, { f: 2600, q: .4 }); p.grains(0, 3.25, 260, t => p.noise(t, .012, r.range(.1, .7), { f: r.range(1500, 4500), q: 1.4, d: .0022 })); });
L('a_roof', SR, 2.6, -25, (p, r) => { p.noise(0, all(p), .3, { f: 800, q: .5 }); p.grains(0, 2.9, 190, t => { p.modes(t, r.range(.1, .6), [[r.range(320, 950), 1, .009]]); }); });
L('a_under', 16000, 4, -25, (p, r) => { p.noise(0, all(p), 1, { t: 'lp', f: 240, am: [.5, .4] }); p.grains(0, 4.1, 16, t => { const f = r.range(150, 420); p.osc(t, .13, f, f * 1.8, .35, { d: .04, a: .008 }); }); });
export const rpmHz = (k: string, rpm: number) => { const h = ENG[k].hz; return h[0] * Math.pow(h[2] / h[0], lerp(0, 1.06, Math.pow(rpm, .8))); };
