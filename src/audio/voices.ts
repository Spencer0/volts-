/** Everybody in Standstill speaks the same language, and nobody knows what it is. Formant-synthesised gibberish that follows the real text: its syllables, commas, questions and shouting. */
import { Rng, clamp, lerp } from '../core/math';
import { Pad, sn, mtof } from './dsp';
export const VSR = 24000;
export interface Voice { /** base pitch Hz */ f: number; /** pitch range, semitones */ rg: number; /** syllables per second */ rate: number; /** vocal tract scale: >1 smaller head */ sc: number; br: number; /** roughness */ ro: number; /** 0 dark .. 1 bright */ ti: number; vib?: [number, number]; nas?: number; /** note length: 1 legato, .6 clipped */ leg?: number; q?: string }
export const VOICES: Record<string, Voice> = {
  odile: { f: 168, rg: 4.5, rate: 4.7, sc: .97, br: .16, ro: .3, ti: .4, q: 'savour' },
  constance: { f: 236, rg: 3.6, rate: 5.6, sc: 1.05, br: .03, ro: 0, ti: .8, leg: .62, q: 'click' },
  gerald: { f: 176, rg: 4, rate: 6, sc: 1.03, br: .12, ro: .05, ti: .55, vib: [7.4, .7], nas: .6, q: 'gulp' },
  lorna: { f: 172, rg: 9, rate: 4.3, sc: .9, br: .04, ro: .1, ti: .85, vib: [5.2, .5], q: 'swell' },
  desmond: { f: 116, rg: 6, rate: 5.7, sc: .92, br: .05, ro: .15, ti: .7, q: 'threat' },
  delia: { f: 214, rg: 6, rate: 5.7, sc: 1.1, br: .05, ro: .12, ti: .75, q: 'threat' },
  mab: { f: 262, rg: 5, rate: 3.9, sc: 1.17, br: .12, ro: .75, ti: .6, q: 'cackle' },
  reg: { f: 98, rg: 3.4, rate: 3.7, sc: .92, br: .24, ro: .2, ti: .3, q: 'sigh' },
  fern: { f: 138, rg: 8, rate: 4.4, sc: .87, br: .05, ro: 0, ti: .6, vib: [4.8, .6], q: 'swell' },
  whit: { f: 146, rg: 1.8, rate: 8.4, sc: .98, br: .05, ro: .05, ti: .6, nas: .3, leg: .8, q: 'smallprint' },
  ramona: { f: 122, rg: 4.5, rate: 3.6, sc: .83, br: .8, ro: .05, ti: .2, q: 'sigh' },
  nils: { f: 128, rg: 6, rate: 5, sc: .96, br: .08, ro: 0, ti: .65, nas: .5, q: 'radio' },
  bev: { f: 218, rg: 10, rate: 4.9, sc: 1, br: .05, ro: 0, ti: .7, vib: [5.6, .6], q: 'fanfare' },
  otis: { f: 156, rg: 7, rate: 6.4, sc: 1.02, br: .3, ro: .15, ti: .5, q: 'dart' },
  pip: { f: 318, rg: 3.2, rate: 5.5, sc: 1.3, br: .06, ro: 0, ti: .55, leg: .8 },
  dale: { f: 148, rg: 10, rate: 6.3, sc: 1.04, br: .04, ro: 0, ti: .95, q: 'smile' },
  goon: { f: 104, rg: 3, rate: 4.8, sc: .86, br: .08, ro: .45, ti: .45, nas: .3 },
  ped: { f: 180, rg: 6, rate: 5.4, sc: 1.03, br: .1, ro: .05, ti: .55 },
  dj: { f: 112, rg: 6, rate: 5.2, sc: .84, br: .18, ro: .1, ti: .5, q: 'swell' }, ad: { f: 190, rg: 9, rate: 6, sc: 1.05, br: .05, ro: 0, ti: .85, q: 'smile' }, traffic: { f: 152, rg: 2, rate: 5.6, sc: 1, br: .06, ro: 0, ti: .5, leg: .75 },
};
export type Vow = 'a' | 'e' | 'i' | 'o' | 'u' | 'y' | 'w';
const F: Record<Vow, [number, number, number]> = { a: [760, 1240, 2550], e: [540, 1830, 2520], i: [310, 2230, 2950], o: [500, 880, 2500], u: [340, 980, 2350], y: [480, 1420, 2450], w: [680, 1700, 2450] };
/** consonant classes: m nasal, l glide, b voiced stop, t stop, s hiss, h breath, - none */
export interface Syl { t: number; d: number; f0: number; f1: number; v: Vow; v2?: Vow; c: string; a: number; vib?: number; br?: number }
const CLS: Record<string, string> = { m: 'm', n: 'm', l: 'l', r: 'l', w: 'l', y: 'l', b: 'b', d: 'b', g: 'b', j: 'b', v: 'b', p: 't', t: 't', k: 't', c: 't', q: 't', x: 't', s: 's', z: 's', f: 's', h: 'h' };

/** Render syllables. About 35 ns a sample. */
export function speak(v: Voice, sy: Syl[], sec: number, r: Rng, sr = VSR): Float32Array {
  const n = Math.round(sec * sr), out = new Float32Array(n), B = 40; let si = 0, ph = 0, sub = 0, tl = 0, jit = 1, amp = 0, asp = 0, fr = 0, frf = 3000, s = (r.next() * 4294967296) | 1, x1 = 0, nz1 = 0;
  const Y = new Float32Array(8), A = new Float32Array(4), Bc = new Float32Array(4), C = new Float32Array(4), cf = [500, 1500, 2500, 3500 * v.sc], bw = [75, 100, 140, 240]; const tk = .34 + .6 * v.ti, oq = lerp(.72, .5, v.ti); let na = 0, nb = 0, ng = 0, n1 = 0, n2 = 0, nas = 0;
  let f0 = v.f, tamp = 0, px = 0; const em = .55 + .3 * v.ti;
  for (let i = 0; i < n; i++) {
    if (i % B === 0) {
      const t = i / sr; while (si < sy.length - 1 && t >= sy[si + 1].t) si++; const y = sy[si], u = (t - y.t) / y.d, ms = (t - y.t) * 1000; tamp = 0; asp = 0; fr = 0; nas = (v.nas ?? 0) * .35;
      if (y && u >= 0 && u < 1) {
        const a = F[y.v], b = F[y.v2 ?? y.v], g = clamp((u - .35) / .5); let on = 0; const cl = y.c; const cd = cl === 't' ? 62 : cl === 's' ? 85 : cl === 'b' ? 42 : cl === 'm' ? 62 : cl === 'l' ? 40 : 18; on = clamp((ms - cd) / (cl === 'l' ? 60 : 28));
        for (let k = 0; k < 3; k++) { let q = lerp(a[k], b[k], g); if (cl === 'l') q = lerp([330, 900, 2300][k], q, on); else if (cl === 'b') q = lerp([260, 1500, 2500][k], q, on); else if (cl === 'm' && ms < cd) q = [260, 1050, 2250][k]; cf[k] += (q * v.sc - cf[k]) * .3; }
        const end = clamp((1 - u) * y.d / .05); tamp = y.a * end;
        if (ms < cd) { if (cl === 't') { tamp = 0; if (ms > 34) { fr = .5 * y.a * Math.exp(-(ms - 34) / 7); frf = 2600; asp = .25 * y.a; } } else if (cl === 's') { tamp = 0; fr = .2 * y.a * Math.sin(Math.PI * clamp(ms / cd)); frf = 4300; } else if (cl === 'b') { tamp *= .16; if (ms > 34) fr = .1 * y.a; frf = 1800; } else if (cl === 'm') { tamp *= .55; nas = 1; } else if (cl === 'h') asp = .4 * y.a; else tamp *= .5; }
        f0 = y.f0 * Math.pow(y.f1 / y.f0, clamp(u)); const vb = v.vib && y.d > .16 ? v.vib : null; if (vb) f0 *= Math.pow(2, vb[1] / 12 * clamp(u * 2) * sn(t * vb[0])); if (y.vib) f0 *= Math.pow(2, y.vib / 12 * clamp((ms - 150) / 150) * sn(t * 5.6)); asp += tamp * Math.min(.85, (y.br ?? 0) * (1 - v.br) + v.br) * (.9 - .35 * v.br); if (y.br) tamp *= 1 - y.br * .7;
      }
      for (let k = 0; k < 4; k++) { const w = Math.exp(-Math.PI * bw[k] * (1 + v.br) / sr); C[k] = -w * w; Bc[k] = 2 * w * Math.cos(2 * Math.PI * Math.min(cf[k], sr * .45) / sr); A[k] = 1 - Bc[k] - C[k]; }
      const G = Math.tan(Math.PI * frf / sr), kq = .9; na = 1 / (1 + G * (G + kq)); nb = G * na; ng = G * nb; tamp *= 1 - .75 * v.br;
    }
    amp += (tamp - amp) * .006; ph += f0 * jit / sr;
    if (ph >= 1) { ph -= 1; sub ^= 1; jit = 1 + (r.next() - .5) * (.012 + v.ro * .07); x1 = v.ro ? 1 - v.ro * (sub ? .45 : 0) - v.ro * .2 * r.next() : 1; }
    const p = ph / oq; let g = ph < oq ? (2 * p - 3 * p * p) * x1 : 0; tl += tk * (g - tl); g = tl * amp * (1.6 - .7 * v.ti);
    s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const w = s * 4.656612873e-10; nz1 += .5 * (w - nz1); let x = g + nz1 * asp * (.35 + (ph < oq ? .5 : 0)) * .5;
    for (let k = 0, j = 0; k < 4; k++, j += 2) { const y = A[k] * x + Bc[k] * Y[j] + C[k] * Y[j + 1]; Y[j + 1] = Y[j]; Y[j] = y; x = y; }
    if (nas) x = x * (1 - nas * .45) + g * nas * .5;
    if (fr > .001) { const v3 = w - n2, v1 = na * n1 + nb * v3, v2 = n2 + nb * n1 + ng * v3; n1 = 2 * v1 - n1; n2 = 2 * v2 - n2; x += v1 * fr * .8; }
    out[i] = x - em * px; px = x; // lips
  }
  return out;
}
const VMAP = 'aeiouy'; const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; };
export interface Word { c: string; v: Vow; v2?: Vow; end: string; first: boolean; loud: boolean }
/** real text -> syllables of nonsense with the same shape */
export function syllables(text: string, id: string): Word[] {
  const out: Word[] = [], h = hash(id); for (const w of text.match(/[\p{L}\d']+[^\p{L}\d']*/gu) ?? []) {
    const core = w.replace(/[^\p{L}\d]/gu, ''), low = core.toLowerCase().replace(/\d/g, 'ne').replace(/([^aeiou])e$/, '$1'), tail = w.slice(core.length), end = /\?/.test(tail) ? '?' : /!/.test(tail) ? '!' : /(\.\.\.|…)/.test(tail) ? '~' : /[.]/.test(tail) ? '.' : /[,;:–-]/.test(tail) ? ',' : '';
    const gs = [...low.matchAll(/([^aeiouy]*)([aeiouy]+)/g)]; if (!gs.length) gs.push([low, low, 'e'] as any);
    gs.forEach((g, i) => { const cs = g[1], vs = g[2], sh = (h >>> 3) % 6; const c = CLS[cs[cs.length - 1]] ?? (i ? 'l' : '-'); const v = VMAP[(VMAP.indexOf(vs[0]) + sh) % 6] as Vow, v2 = vs.length > 1 ? VMAP[(VMAP.indexOf(vs[1]) + sh) % 6] as Vow : undefined; out.push({ c, v, v2, end: i === gs.length - 1 ? end : '', first: i === 0, loud: core.length > 2 && core === core.toUpperCase() && /[A-Z]/.test(core) }); });
  }
  return out;
}
const st = (x: number) => Math.pow(2, x / 12);
/** Build and render one line. max = longest allowed, seconds. */
export function say(id: string, text: string, mood = '', max = 2.15, seed = 0): Float32Array {
  const base = VOICES[id] ?? VOICES.ped, h = hash(id + '|' + text + seed), r = new Rng(h), v = { ...base }; if (id === 'ped' || !VOICES[id]) { const k = r.next(); v.f = 110 * Math.pow(2.3, k); v.sc = lerp(.88, 1.14, k); v.br = r.range(.03, .25); v.rate = r.range(4.6, 6.4); v.ro = r.chance(.2) ? .4 : 0; }
  let up = 0, sp = 1, ga = 1, rg = 1; const md = mood.toLowerCase();
  if (/ang|furi|cross|shout|rage/.test(md)) { up = 3; sp = 1.12; ga = 1.15; rg = 1.4; v.ti = Math.min(1, v.ti + .25); v.ro += .15; } else if (/happ|joy|excit|proud|cheer|glad/.test(md)) { up = 2.5; sp = 1.08; rg = 1.45; } else if (/sad|tired|upset|sorry|glum/.test(md)) { up = -2.5; sp = .78; rg = .6; ga = .85; v.br += .15; } else if (/scare|panic|alarm|shock/.test(md)) { up = 5; sp = 1.25; rg = 1.3; v.vib = [9, .5]; } else if (/whisper|quiet|secret|sly/.test(md)) { v.br = Math.min(.9, v.br + .55); sp = .92; ga = .8; } else if (/smug|dry|flat|deadpan/.test(md)) { rg = .6; sp = .92; up = -1; }
  let ws = syllables(text, id); const q = v.q; const rate = v.rate * sp, cap = Math.max(3, Math.floor((max - .15) * rate * .93)); if (ws.length > cap) ws = [...ws.slice(0, cap - 2), ...ws.slice(-2)]; if (!ws.length) ws = [{ c: 'm', v: 'y', end: '.', first: true, loud: false }];
  const sy: Syl[] = []; let t = .02, ph = 0; const rgS = v.rg * rg; if (q === 'savour' && ws.length > 5 && r.chance(.5)) { sy.push({ t, d: .3, f0: v.f * st(up - 1), f1: v.f * st(up + 2), v: 'u', c: 'm', a: .55 }); t += .36; }
  const last = ws[ws.length - 1].end || '.';
  ws.forEach((w, i) => {
    const left = ws.length - 1 - i, u = i / Math.max(1, ws.length - 1); let d = (1 / rate) * (w.first ? 1.12 : .9) * r.range(.85, 1.15) * (w.v2 ? 1.15 : 1); if (q === 'smallprint') d *= lerp(1.25, .8, u); if (q === 'dart') d *= r.chance(.25) ? 1.5 : .85; const fin = left === 0 || '.!?~'.includes(w.end) && w.end !== '';
    if (fin) d *= q === 'swell' || q === 'fanfare' ? 1.9 : 1.35; if (w.end === '~') d *= 1.4;
    // tune: declining line + accent on word starts + ending gesture
    let p = up + rgS * (.32 - .55 * ph) + (w.first ? rgS * .28 * r.range(.4, 1) : -rgS * .12) + (w.loud ? rgS * .5 : 0) + r.range(-.6, .6), e = p + rgS * (w.first ? r.range(-.45, .25) : r.range(-.4, .05)), a = (w.first ? 1 : .8) * (w.loud ? 1.25 : 1) * ga; ph += 1 / Math.min(12, ws.length);
    const end = left === 0 ? last : w.end; if (fin) { if (end === '?') { p += rgS * .1; e = p + Math.max(4, rgS * .75); } else if (end === '!') { p += rgS * .5; e = p - rgS * .6; } else if (end === '~') { e = p - 1; a *= .7; } else { p -= rgS * .2; e = p - Math.max(2.5, rgS * .5); } if (q === 'smile' || q === 'fanfare') e = p + rgS * .35; if (q === 'gulp' && end !== '!') e = p + 3; if (q === 'threat') e = p - 4; ph = 0; } else if (w.end === ',') { e = p + rgS * .25; }
    if (q === 'dart' && r.chance(.22)) { a *= .55; } let br = 0; if (q === 'dart' && a < .6) br = .6; if ((q === 'sigh') && left === 0) { br = .55; d *= 1.3; }
    sy.push({ t, d: d * (v.leg ?? .97), f0: v.f * st(p), f1: v.f * st(e), v: w.v, v2: w.v2, c: w.c, a, br }); t += d; if (fin && left) t += .13; else if (w.end === ',') t += .07;
  });
  if (q === 'cackle' && t < max - .4 && r.chance(.45)) for (let i = 0; i < 3; i++) { sy.push({ t: t + .03, d: .085, f0: v.f * st(9 - i * 2), f1: v.f * st(5 - i * 2), v: 'e', c: 'h', a: .7 }); t += .11; }
  if (t + .06 > max) { const k = (max - .06) / t; for (const s of sy) { s.t *= k; s.d *= k; } t *= k; }
  const sec = t + .06, d = speak(v, sy, sec, r), p = new Pad(VSR, .01, r); p.d = d; p.n = d.length;
  if (q === 'click') p.noise(sec - .035, .012, 1.2, { f: 2600, q: 2, d: .003 }); if (q === 'gulp' && r.chance(.5)) p.osc(sec - .06, .05, 180, 420, .12, { a: .01 });
  if (q === 'radio') { p.filt('hp', 420, .8).filt('lp', 3000, .9).drive(1.6); p.noise(0, sec, .012, { f: 1900, q: .7 }); p.noise(.0, .012, .4, { f: 1500, d: .003 }); p.noise(sec - .05, .04, .25, { f: 1700, d: .02 }); } if (q === 'smile') p.peak(2300, 1.4, .5);
  p.filt('lp', 7000, .6); return p.done(-14, .85, .02).d;
}
/** Sung nonsense: notes are [midi, start s, length s, consonant+vowel] */
export function sing(id: string, notes: [number, number, number, string][], lv = -17): Float32Array {
  const v = { ...(VOICES[id] ?? VOICES.dj), vib: undefined, ro: 0, q: undefined }, r = new Rng(hash(id) + notes.length), sec = Math.max(...notes.map(n => n[1] + n[2])) + .08;
  const sy = notes.map(([m, t, d, s]) => ({ t, d: d * .96, f0: mtof(m), f1: mtof(m), v: s[1] as Vow, v2: s[2] as Vow | undefined, c: s[0], a: 1, vib: .35 })); const p = new Pad(VSR, .01, r); p.d = speak(v, sy, sec, r); p.n = p.d.length; return p.filt('lp', 7000, .6).done(lv, .85, .03).d;
}
