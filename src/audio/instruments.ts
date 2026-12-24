/** The band. Each instrument is a recipe rendered every few semitones, then replayed at the right speed. */
import { Rng, clamp } from '../core/math';
import { Pad, mtof, sn, type Mode } from './dsp';
import { speak, VOICES, type Vow } from './voices';
export interface Inst { /** sampled range and spacing */ lo: number; hi: number; st: number; len: number; lv: number; /** release after note-off */ rel: number; /** plucked things ring on past their written length */ ring?: boolean; rr?: number; sr?: number; fn: (p: Pad, f: number, m: number, rr: number) => void }
const SR = 24000;
/** sustained reed/brass/string: sawtooth with a filter that opens as the player leans in */
function blown(p: Pad, f: number, o: { v?: number; det?: number; a?: number; cut: number; q?: number; bite?: number; vib?: number; vd?: number; scoop?: number; w?: 'saw' | 'sq'; pw?: number; breath?: number; growl?: number; dec?: number }) {
  const { d, n, sr, r } = p, V = o.v ?? 1, ph = Array.from({ length: V }, () => r.next()), dt = Array.from({ length: V }, (_, i) => Math.pow(2, (V > 1 ? (i / (V - 1) - .5) * 2 * (o.det ?? .1) : 0) / 12)); let a = 0, b = 0, g = 0, a1 = 0, a2 = 0, a3 = 0; const k = 1 / (o.q ?? .8), at = o.a ?? .03, sq = o.w === 'sq', pw = o.pw ?? .5; let fr = f, amp = 0, s = 12345 + V * 7;
  for (let i = 0; i < n; i++) {
    if ((i & 15) === 0) { const t = i / sr, e = 1 - Math.exp(-t / at), vb = clamp((t - .22) * 4) * (o.vd ?? .18) * sn(t * (o.vib ?? 5.4)); fr = f * Math.pow(2, (vb - (o.scoop ?? 0) * Math.exp(-t / .035)) / 12); const c = Math.min(sr * .42, o.cut * (.35 + .65 * e) * (1 + (o.bite ?? 0) * Math.exp(-t / .07)) * (1 + vb * .5)); g = Math.tan(Math.PI * c / sr); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; amp = e * (o.dec ? .55 + .45 * Math.exp(-t / o.dec) : 1) * (o.growl ? 1 - o.growl * (.5 + .5 * sn(t * 31)) : 1); }
    let x = 0; for (let v = 0; v < V; v++) { const inc = fr * dt[v] / sr; let q = ph[v] + inc; if (q >= 1) q -= 1; ph[v] = q; const bl = (z: number) => z < inc ? (z /= inc, z + z - z * z - 1) : z > 1 - inc ? (z = (z - 1) / inc, z * z + z + z + 1) : 0; if (sq) { let q2 = q + 1 - pw; if (q2 >= 1) q2 -= 1; x += (q < pw ? 1 : -1) + bl(q) - bl(q2); } else x += 2 * q - 1 - bl(q); }
    if (o.breath) { s = Math.imul(s, 1103515245) + 12345 | 0; x += o.breath * s * 4.656612873e-10; }
    x *= amp / V; const v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; d[i] += v2;
  }
}
const strike = (p: Pad, f: number, m: Mode[], click = 0, cf = 2600) => { p.modes(.001, 1, m.map(([k, a, d]) => [f * k, a, d])); if (click) p.noise(0, .02, click, { f: cf, d: .003, a: .0005 }); };
const flute = (p: Pad, f: number, br: number, vd: number) => { const L = p.n / p.sr, v: [number, number, number] = [5.1, vd, .28]; p.osc(0, L, f, f, .8, { a: .045, vib: v }); p.osc(0, L, f * 2, f * 2, .3, { a: .06, vib: v }); p.osc(0, L, f * 3, f * 3, .1, { a: .07, vib: v }); p.osc(0, L, f * 4, f * 4, .035, { a: .08, vib: v }); p.noise(0, L, br, { f: Math.min(5000, f * 2), q: 1.6, a: .03 }); p.noise(0, .07, br * 3, { f: Math.min(6000, f * 3), q: 1.5, a: .008, d: .018 }); };
export const INST: Record<string, Inst> = {
  // --- strings you hit
  nylon: { lo: 40, hi: 84, st: 4, len: 1.7, lv: -17, rel: .16, ring: true, fn: (p, f) => { p.pluck(0, f, 1, clamp(2.6 - f / 420, .7, 2.4), .34, .24).peak(210, 1.6, .5).peak(108, 2, .35); p.noise(0, .02, .12, { f: 1300, d: .003 }); p.filt('lp', 4200); } },
  uke: { lo: 55, hi: 84, st: 4, len: 1, lv: -17, rel: .1, ring: true, fn: (p, f) => { p.pluck(0, f, 1, .75, .52, .3).peak(420, 1.8, .7); p.noise(0, .02, .2, { f: 2000, d: .003 }); p.filt('lp', 5200); } },
  twang: { lo: 38, hi: 84, st: 4, len: 2, lv: -17, rel: .12, ring: true, fn: (p, f) => { p.pluck(0, f, 1, 2.4, .8, .11); p.drive(1.6).peak(1700, 1, .55).filt('lp', 5200); p.warp(t => .22 * Math.exp(-t * 26) + .13 * sn(t * 5.6) * clamp(t * 3)); p.mul(t => 1 - .26 * clamp(t * 5) * (.5 + .5 * sn(t * 7.2))); p.room(.047, .22, .55, .4); } },
  slide: { lo: 45, hi: 84, st: 4, len: 2.2, lv: -17, rel: .14, ring: true, fn: (p, f) => { p.pluck(0, f * 1.09, 1, 2.9, .72, .14); p.warp(t => -1.5 + (t < .13 ? -1.7 * (1 - t / .13) : .24 * sn((t - .13) * 5.4) * clamp((t - .13) * 5))); p.drive(2.2).peak(1100, 1, .6).filt('lp', 4200).room(.019, .14); } },
  banjo: { lo: 48, hi: 86, st: 4, len: .8, lv: -18, rel: .09, ring: true, fn: (p, f) => { p.pluck(0, f, 1, .6, .86, .1).peak(780, 2, .9).peak(2300, 1.6, .5).filt('hp', 190).filt('lp', 6500); p.noise(0, .015, .3, { f: 3200, d: .002 }); } },
  harpsi: { lo: 40, hi: 88, st: 4, len: 1.5, lv: -19, rel: .07, ring: true, fn: (p, f) => { p.pluck(0, f, .8, 2, .97, .13); p.pluck(.003, f * 2.002, .45, 1.4, .97, .13); p.noise(0, .012, .25, { f: 3000, d: .002 }); p.filt('hp', 160).filt('lp', 6800); } },
  pizz: { lo: 40, hi: 88, st: 4, len: .6, lv: -17, rel: .12, ring: true, fn: (p, f) => { p.pluck(0, f, 1, clamp(110 / f + .16, .2, .7), .5, .3); p.pluck(.002, f * 1.004, .6, clamp(110 / f + .14, .2, .7), .45, .3); p.peak(480, 1.3, .6).filt('lp', 3600); p.noise(0, .02, .16, { f: 900, d: .004 }); } },
  bass: { lo: 26, hi: 60, st: 4, len: 1.5, lv: -18, rel: .09, ring: true, fn: (p, f) => { p.pluck(0, f, .8, 1.5, .38, .3); p.osc(0, 1.5, f * .97, f, .36, { d: .42, a: .008, c: .06 }); p.osc(0, 1, f * 2, f * 2, .3, { d: .24, a: .006 }); p.osc(0, .7, f * 3, f * 3, .12, { d: .14, a: .006 }); p.noise(0, .03, .24, { f: 800, d: .006 }); p.filt('lp', 2300).drive(1.3); } },
  ebass: { lo: 26, hi: 60, st: 4, len: 1.3, lv: -18, rel: .05, ring: true, fn: (p, f) => { p.pluck(0, f, .8, 1.8, .62, .15); p.osc(0, 1.3, f, f, .22, { d: .5, a: .004 }); p.noise(0, .012, .25, { f: 2200, d: .002 }); p.drive(1.7).filt('lp', 2600); } },
  // --- things you strike
  vibes: { lo: 53, hi: 91, st: 5, len: 2.4, lv: -18.5, rel: .3, ring: true, fn: (p, f) => { strike(p, f, [[1, 1, .95], [3.99, .2, .22], [9.8, .05, .04]], .05, 1800); p.mul(t => 1 - .3 * (.5 + .5 * sn(t * 5.3 + .25))); } },
  glock: { lo: 72, hi: 100, st: 5, len: 1.4, lv: -22, rel: .3, ring: true, fn: (p, f) => strike(p, f, [[1, 1, .42], [2.76, .3, .16], [5.4, .1, .05]], .07, 4000) },
  marimba: { lo: 48, hi: 88, st: 5, len: .7, lv: -18, rel: .2, ring: true, fn: (p, f) => strike(p, f, [[1, 1, clamp(60 / f, .07, .22)], [3.93, .28, .045], [9.2, .08, .015]], .08, 1500) },
  pan: { lo: 55, hi: 91, st: 4, len: 1.3, lv: -18, rel: .18, ring: true, fn: (p, f) => { p.osc(0, 1.3, f * 1.012, f, .9, { d: .3, a: .004, c: .1 }); p.osc(.004, 1.2, f * 2.008, f * 2, .55, { d: .2, a: .012 }); p.osc(.008, .8, f * 3.01, f * 3, .22, { d: .1, a: .02 }); p.osc(.004, .4, f * 4.13, f * 4.1, .14, { d: .05 }); p.modes(0, .12, [[f * 5.7, 1, .02]]); p.noise(0, .015, .12, { f: 1700, d: .003 }); p.mul(t => 1 - .12 * (.5 + .5 * sn(t * 6.4))); } },
  ep: { lo: 40, hi: 88, st: 5, len: 2.2, lv: -18.5, rel: .14, ring: true, fn: (p, f) => { p.osc(0, 2.2, f, f, .8, { d: .75, a: .003, fm: [1, 1.7, .35] }); p.osc(0, .7, f, f, .16, { d: .1, fm: [14, .8, .04] }); p.osc(0, 2.2, f * 1.003, f * 1.003, .3, { d: .7, a: .004 }); p.mul(t => 1 - .14 * (.5 + .5 * sn(t * 4.6))); p.filt('lp', 5000); } },
  timp: { lo: 36, hi: 55, st: 5, len: 1.6, lv: -14, rel: .3, ring: true, fn: (p, f) => { strike(p, f, [[1, 1, .34], [1.5, .6, .26], [1.99, .4, .18], [2.44, .25, .12]], .5, 420); p.osc(0, .1, f * 1.6, f, .5, { d: .03 }); } },
  tuba: { lo: 26, hi: 60, st: 4, len: 1.1, lv: -17.5, rel: .07, fn: (p, f) => { blown(p, f, { cut: f * 7, bite: .6, a: .018, scoop: .5, vd: .06, dec: .2 }); p.peak(240, 1.2, .5); } },
  // --- things you blow
  flute: { lo: 60, hi: 98, st: 5, len: 2.4, lv: -19.5, rel: .08, fn: (p, f) => flute(p, f, .07, .24) },
  whistle: { lo: 67, hi: 98, st: 5, len: 2.2, lv: -21, rel: .07, fn: (p, f) => { p.osc(0, 2.2, f * .955, f, .9, { a: .035, c: .035, vib: [5.8, .32, .2] }); p.osc(0, 2.2, f * 1.91, f * 2, .05, { a: .05, c: .035, vib: [5.8, .32, .2] }); p.noise(0, 2.2, .05, { f, q: 3, a: .03 }); } },
  clar: { lo: 48, hi: 88, st: 5, len: 2, lv: -18.5, rel: .06, fn: (p, f) => { blown(p, f, { w: 'sq', cut: Math.min(3800, f * 5.5), a: .02, vd: .1, breath: .03 }); p.peak(1500, 1.4, .25); } },
  sax: { lo: 46, hi: 84, st: 4, len: 2, lv: -17.5, rel: .06, fn: (p, f) => { blown(p, f, { cut: Math.min(4200, 900 + f * 4.2), bite: .5, a: .016, scoop: 1, vd: .24, vib: 5.6, breath: .09, growl: .12 }); p.peak(620, 1.8, .7).peak(1350, 2, .7).filt('hp', 130); } },
  trumpet: { lo: 53, hi: 86, st: 4, len: 2, lv: -17.5, rel: .055, fn: (p, f) => { blown(p, f, { cut: Math.min(5200, 700 + f * 5), bite: .7, a: .02, scoop: .7, vd: .16, dec: .3 }); p.peak(1250, 1.1, .5); } },
  bone: { lo: 36, hi: 72, st: 4, len: 2, lv: -16.5, rel: .07, fn: (p, f) => { blown(p, f, { cut: Math.min(3600, 380 + f * 6), bite: .6, a: .028, scoop: .9, vd: .1, dec: .35 }); p.peak(560, 1.2, .5); } },
  brass: { lo: 43, hi: 86, st: 4, len: 1.8, lv: -16.5, rel: .07, fn: (p, f) => { blown(p, f, { v: 4, det: .1, cut: Math.min(4800, 700 + f * 5), bite: .9, a: .018, scoop: .5, vd: .08, dec: .28 }); p.peak(900, .9, .4); } },
  horn: { lo: 40, hi: 80, st: 5, len: 2.4, lv: -17.5, rel: .12, fn: (p, f) => { blown(p, f, { v: 2, det: .05, cut: 450 + f * 2.4, bite: .3, a: .05, scoop: .3, vd: .08 }); } },
  harmonica: { lo: 52, hi: 86, st: 4, len: 1.9, lv: -18.5, rel: .06, fn: (p, f) => { blown(p, f, { v: 2, det: .07, w: 'sq', pw: .3, cut: Math.min(4200, f * 7), a: .03, scoop: 1.3, vd: .2, vib: 5.2, breath: .05 }); p.peak(1700, 1.2, .8).filt('hp', 260); p.mul(t => 1 - .22 * clamp(t * 4) * (.5 + .5 * sn(t * 5.4))); } },
  kazoo: { lo: 50, hi: 84, st: 5, len: 1.6, lv: -19, rel: .05, fn: (p, f) => { blown(p, f, { w: 'sq', pw: .16, cut: 3400, a: .02, scoop: .8, vd: .3, vib: 5.8 }); p.peak(850, 1.6, .9).peak(2300, 2, .4).filt('hp', 300); } },
  // --- cushions
  organ: { lo: 40, hi: 88, st: 5, len: 2.4, lv: -20.5, rel: .05, fn: (p, f) => { const v: [number, number, number] = [6.3, .09, .1]; for (const [k, a] of [[.5, .5], [1, .8], [1.5, .4], [2, .5], [3, .22], [4, .16]]) if (f * k < 5000) p.osc(0, 2.4, f * k, f * k, a, { a: .008, vib: v }); p.noise(0, .012, .4, { f: 2300, d: .003 }); p.drive(.5).mul(t => 1 - .16 * (.5 + .5 * sn(t * 6.3))); } },
  strings: { lo: 40, hi: 91, st: 5, len: 2.8, lv: -21, rel: .22, fn: (p, f) => { blown(p, f, { v: 5, det: .13, cut: Math.min(3400, 900 + f * 2.6), a: .11, vd: .16, vib: 5.2 }); p.peak(420, .9, .3).filt('hp', 120); } },
  choir: { lo: 48, hi: 84, st: 5, len: 2.8, lv: -20, rel: .2, fn: (p, f) => { blown(p, f, { v: 4, det: .16, cut: 2400, a: .09, vd: .22, vib: 5, breath: .03 }); const c = p.d.slice(); p.filt('bp', 430, 3.4); const a = p.d.slice(); p.d.set(c); p.filt('bp', 880, 5); for (let i = 0; i < p.n; i++) p.d[i] = a[i] + p.d[i] * .55 + c[i] * .09; } },
  aah: { lo: 48, hi: 84, st: 5, len: 2.4, lv: -19, rel: .16, fn: (p, f) => { blown(p, f, { v: 4, det: .17, cut: 4200, a: .05, vd: .22, vib: 5.2, breath: .03 }); const c = p.d.slice(), o = new Float32Array(p.n); for (const [q, w, g] of [[750, 4, 1], [1180, 6, .7], [2700, 8, .3]]) { p.d.set(c); p.filt('bp', q, w); for (let i = 0; i < p.n; i++) o[i] += p.d[i] * g; } for (let i = 0; i < p.n; i++) p.d[i] = o[i] + c[i] * .05; } },
  /** somebody singing with great feeling and no words */
  lala: { lo: 48, hi: 81, st: 5, len: 1.7, lv: -17.5, rel: .08, rr: 3, fn: (p, f, m, rr) => { const w = ['la', 'bo', 'mi'][rr]; p.mix(speak({ ...VOICES[m < 62 ? 'dj' : 'bev'], br: .06, vib: undefined, ro: 0 }, [{ t: 0, d: 1.68, f0: f, f1: f, v: w[1] as Vow, v2: (['w', 'u', 'e'] as Vow[])[rr], c: w[0], a: 1, vib: .3 }], 1.7, p.r, p.sr)); } },
  // --- plugged in
  arp: { lo: 45, hi: 88, st: 5, len: .7, lv: -20, rel: .06, ring: true, fn: (p, f) => { p.osc(0, .7, f, f, .5, { w: 'saw', d: .17, a: .003 }); p.osc(0, .7, f * 1.006, f * 1.006, .4, { w: 'sq', pw: .3, d: .15, a: .003 }); p.filt('lp', Math.min(3000, 700 + f * 2.2), 1.6); } },
  lead: { lo: 52, hi: 91, st: 5, len: 2, lv: -19, rel: .09, fn: (p, f) => { blown(p, f, { v: 3, det: .08, w: 'saw', cut: Math.min(3800, 600 + f * 3.4), q: 1.3, bite: .8, a: .012, vd: .14, dec: .5 }); } },
};
export type DrumRec = [len: number, lv: number, vars: number, fn: (p: Pad, v: number) => void];
export const DRUM: Record<string, DrumRec> = {
  k: [.35, -17, 2, p => { p.osc(0, .33, 118, 47, 1, { d: .075, c: .3, a: .001 }); p.noise(0, .02, .3, { f: 1800, d: .003 }); }],
  K: [.5, -14, 2, p => { p.osc(0, .5, 150, 43, 1, { d: .13, c: .26, a: .001 }); p.noise(0, .03, .5, { f: 2200, d: .004 }); p.drive(1.5); }],
  /** marching bass drum */ B: [.9, -14, 2, p => { p.osc(0, .9, 92, 46, 1, { d: .21, c: .3, a: .003 }); p.noise(0, .2, .5, { t: 'lp', f: 520, d: .035 }); p.room(.045, .2); }],
  s: [.3, -15, 3, p => { p.modes(0, .5, [[192, 1, .04], [331, .6, .028]]); p.noise(0, .28, .8, { f: 2700, d: .052, q: .5 }); p.noise(0, .02, .5, { f: 4200, d: .003 }); }],
  S: [.42, -13, 3, p => { p.modes(0, .7, [[178, 1, .055], [296, .7, .035]]); p.noise(0, .4, 1, { f: 2500, d: .075, q: .5 }); p.noise(0, .02, .7, { f: 4200, d: .003 }); p.drive(1.3).room(.027, .2); }],
  /** marching snare */ m: [.24, -16, 3, p => { p.modes(0, .4, [[255, 1, .025], [420, .6, .018]]); p.noise(0, .22, .8, { f: 3300, d: .035, q: .6 }); p.noise(0, .02, .5, { f: 4600, d: .002 }); }],
  R: [.52, -17, 2, p => { for (let i = 0; i < 15; i++) p.noise(i * .032, .05, .35 + i * .035, { f: 3000, d: .015, q: .6 }); p.modes(.48, .3, [[255, 1, .02]]); }],
  /** brush: tap and swirl */ b: [.2, -19.5, 3, p => { p.noise(0, .18, .8, { f: 2600, d: .028, a: .003, q: .5 }); p.modes(0, .16, [[205, 1, .03]]); }],
  w: [.46, -25, 3, p => p.noise(0, .44, .8, { f: 2900, f1: 3500, a: .15, r: .22, q: .6 })],
  /** cross-stick */ x: [.12, -20, 2, p => { p.modes(0, .8, [[820, 1, .012], [1740, .6, .009], [2700, .3, .005]]); p.noise(0, .01, .3, { f: 3000, d: .002 }); }],
  h: [.09, -24, 4, p => { p.noise(0, .08, .8, { t: 'hp', f: 6200, d: .014 }); p.modes(0, .03, [[4200, 1, .01], [5900, 1, .01]]); }],
  o: [.4, -23, 2, p => { p.noise(0, .38, .8, { t: 'hp', f: 5600, d: .1 }); p.modes(0, .03, [[4300, 1, .06], [6100, 1, .05]]); }],
  r: [.8, -24, 3, p => { p.modes(0, .16, [[3120, 1, .13], [4370, .8, .1], [5470, .7, .08], [2210, .3, .06]]); p.noise(0, .6, .35, { t: 'hp', f: 6000, d: .12 }); p.noise(0, .02, .2, { f: 3400, d: .002 }); }],
  C: [2.1, -18, 1, p => { p.noise(0, 2, 1, { t: 'hp', f: 3600, d: .42, a: .002 }); p.noise(0, .8, .5, { f: 2800, d: .13, q: .5 }); p.modes(0, .05, [[3270, 1, .4], [4510, 1, .3], [5890, .8, .3]]); }],
  a: [.13, -23.5, 4, p => p.noise(0, .12, .8, { f: 5200, a: .022, d: .024, q: .7 })],
  t: [.2, -22.5, 3, p => { p.noise(0, .19, .4, { t: 'hp', f: 5200, d: .035 }); p.modes(0, .13, [[5200, 1, .035], [6400, .9, .03], [7600, .6, .025]]); }],
  c: [.34, -15.5, 3, p => { for (const t of [0, .011, .021, .034]) p.noise(t, .05, .6, { f: 1500 + p.r.range(-150, 200), d: t > .03 ? .038 : .005, q: 1 }); p.room(.031, .2); }],
  /** boot on a plank */ g: [.4, -15, 3, p => { p.osc(0, .35, 115, 52, 1, { d: .06, c: .4 }); p.modes(0, .5, [[163, 1, .045], [341, .4, .03], [610, .2, .015]]); p.noise(0, .1, .3, { f: 700, d: .013 }); p.room(.029, .16); }],
  i: [.26, -19, 2, p => p.osc(0, .24, 455, 415, .8, { d: .05, c: .3 })], j: [.32, -18, 2, p => p.osc(0, .3, 325, 296, .8, { d: .07, c: .3 })],
  d: [.4, -18, 2, p => { p.osc(0, .38, 236, 205, .8, { d: .09, c: .3 }); p.noise(0, .02, .2, { f: 1200, d: .004 }); }],
  p: [.13, -21, 2, p => p.modes(0, .7, [[1020, 1, .018], [2380, .4, .01], [640, .3, .02]])], P: [.13, -21, 2, p => p.modes(0, .7, [[770, 1, .02], [1810, .4, .012], [500, .3, .02]])],
  e: [.3, -21, 2, p => { p.modes(0, .5, [[562, 1, .05], [846, .9, .045], [1510, .3, .02]]); p.filt('hp', 400); }],
  T: [.5, -15, 3, (p, v) => { const f = [150, 118, 96][v]; p.osc(0, .48, f * 1.3, f, .9, { d: .11, c: .3 }); p.noise(0, .05, .3, { f: 900, d: .009 }); }],
  z: [1.3, -27, 1, p => p.modes(0, .4, [[3180, 1, .32], [4720, .6, .25], [6310, .4, .2]])],
  Q: [.35, -20, 2, p => p.osc(0, .33, 620, 980, .6, { d: .12, a: .006, vib: [15, 1.2], c: .7 })],
};
/** nearest rendered zone for a note */
export const zone = (q: Inst, m: number) => Math.max(0, Math.min(Math.ceil((q.hi - q.lo) / q.st), Math.round((m - q.lo) / q.st)));
export function renderNote(name: string, z: number, rr = 0) { const q = INST[name], m = q.lo + z * q.st, sr = q.sr ?? SR, p = new Pad(sr, q.len, new Rng(m * 31 + name.length * 7 + rr * 97)); q.fn(p, mtof(m), m, rr); return { d: p.done(q.lv, .9, .02).d, sr }; }
export function renderDrum(k: string, v: number) { const q = DRUM[k], sr = 32000, p = new Pad(sr, q[0], new Rng(k.charCodeAt(0) * 53 + v * 11)); q[3](p, v); return { d: p.done(q[1]).d, sr }; }
