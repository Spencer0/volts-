/** Tiny offline synthesis kit. Every sound in the game is drawn on to a Pad (mono samples) by ordinary code, once, then played as a buffer. Runs in Node too. */
import { Rng } from '../core/math';
const TN = 8192; export const SINE = new Float32Array(TN + 1); for (let i = 0; i <= TN; i++) SINE[i] = Math.sin(i / TN * Math.PI * 2);
/** sine of a phase in cycles */
export const sn = (ph: number) => SINE[((ph - Math.floor(ph)) * TN) | 0];
export const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
export const db = (x: number) => Math.pow(10, x / 20);
export type Filt = 'lp' | 'bp' | 'hp';
export interface OscOpt { w?: 'sin' | 'tri' | 'saw' | 'sq'; /** attack s */ a?: number; /** exponential decay time constant s; omit for flat with release */ d?: number; /** release s when flat */ r?: number; /** [ratio, index, index decay s] */ fm?: [number, number, number]; /** sweep curve: <1 fast then slow */ c?: number; /** [hz, depth in semitones, delay s] */ vib?: [number, number, number?]; /** pulse width */ pw?: number; ph?: number }
export interface NoiseOpt { t?: Filt; f?: number; f1?: number; q?: number; a?: number; d?: number; r?: number; c?: number; /** amplitude flutter [hz, depth] */ am?: [number, number] }
export type Mode = [freq: number, amp: number, decay: number];
const blep = (t: number, dt: number) => { if (t < dt) { t /= dt; return t + t - t * t - 1; } if (t > 1 - dt) { t = (t - 1) / dt; return t * t + t + t + 1; } return 0; };

export class Pad {
  d: Float32Array; n: number;
  constructor(public sr: number, sec: number, public r: Rng) { this.n = Math.max(8, Math.round(sr * sec)); this.d = new Float32Array(this.n); }
  /** oscillator with pitch sweep, simple FM, vibrato */
  osc(t: number, dur: number, f0: number, f1: number, amp: number, o: OscOpt = {}) {
    const { d, sr } = this, s0 = Math.max(0, Math.round(t * sr)), n = Math.min(this.n - s0, Math.round(dur * sr)); if (n <= 0) return this;
    const w = o.w ?? 'sin', at = Math.max(1, (o.a ?? .002) * sr), rel = Math.max(1, (o.r ?? .012) * sr), dk = o.d ? Math.exp(-1 / (o.d * sr)) : 1, lr = Math.log(f1 / f0), c = o.c ?? 1;
    let ph = o.ph ?? 0, mp = 0, e = 1, f = f0; const fm = o.fm, ik = fm ? Math.exp(-1 / (Math.max(.001, fm[2]) * sr)) : 1; let ix = fm ? fm[1] / (Math.PI * 2) : 0; const v = o.vib, pw = o.pw ?? .5;
    for (let i = 0; i < n; i++) {
      if ((i & 15) === 0) { const u = i / n; f = f0 * Math.exp(lr * (c === 1 ? u : Math.pow(u, c))); if (v) { const vt = i / sr - (v[2] ?? 0); if (vt > 0) f *= Math.pow(2, v[1] / 12 * Math.min(1, vt * 6) * sn(vt * v[0])); } f = Math.min(f, sr * .45); }
      const inc = f / sr; ph += inc; if (ph >= 1) ph -= 1; let y: number;
      if (fm) { mp += inc * fm[0]; if (mp >= 1) mp -= Math.floor(mp); y = sn(ph + ix * SINE[(mp * TN) | 0]); ix *= ik; }
      else if (w === 'sin') y = SINE[(ph * TN) | 0];
      else if (w === 'tri') y = 4 * Math.abs(ph - .5) - 1;
      else if (w === 'saw') y = 2 * ph - 1 - blep(ph, inc);
      else { let p2 = ph + 1 - pw; if (p2 >= 1) p2 -= 1; y = (ph < pw ? 1 : -1) + blep(ph, inc) - blep(p2, inc); }
      const g = (i < at ? i / at : 1) * Math.min(1, (n - i) / rel); d[s0 + i] += y * amp * e * g; e *= dk;
    }
    return this;
  }
  /** filtered noise burst with cutoff sweep */
  noise(t: number, dur: number, amp: number, o: NoiseOpt = {}) {
    const { d, sr, r } = this, s0 = Math.max(0, Math.round(t * sr)), n = Math.min(this.n - s0, Math.round(dur * sr)); if (n <= 0) return this;
    const ty = o.t ?? 'bp', f0 = o.f ?? 1000, lr = Math.log((o.f1 ?? f0) / f0), k = 1 / (o.q ?? .8), at = Math.max(1, (o.a ?? .001) * sr), rel = Math.max(1, (o.r ?? .01) * sr), dk = o.d ? Math.exp(-1 / (o.d * sr)) : 1, c = o.c ?? 1, am = o.am;
    let e = 1, a = 0, b = 0, g = 0, a1 = 0, a2 = 0, a3 = 0, m = 1, s = (r.next() * 4294967296) | 1; const nm = ty === 'bp' ? k : 1;
    for (let i = 0; i < n; i++) {
      if ((i & 31) === 0) { const u = i / n; g = Math.tan(Math.PI * Math.min(.45, f0 * Math.exp(lr * (c === 1 ? u : Math.pow(u, c))) / sr)); a1 = 1 / (1 + g * (g + k)); a2 = g * a1; a3 = g * a2; if (am) m = 1 - am[1] * (.5 + .5 * sn(i / sr * am[0])); }
      s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const x = s * 4.656612873e-10, v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b;
      const y = ty === 'lp' ? v2 : ty === 'bp' ? v1 * nm : x - k * v1 - v2;
      d[s0 + i] += y * amp * e * m * (i < at ? i / at : 1) * Math.min(1, (n - i) / rel); e *= dk;
    }
    return this;
  }
  /** struck object: a bank of decaying sines */
  modes(t: number, amp: number, list: Mode[]) {
    const { d, sr } = this, s0 = Math.max(0, Math.round(t * sr));
    for (const [f, a, dc] of list) {
      if (f > sr * .46 || f < 15) continue; const n = Math.min(this.n - s0, Math.round(dc * 7 * sr)), w = Math.PI * 2 * f / sr, R = Math.exp(-1 / (dc * sr)), k = 2 * R * Math.cos(w), q = R * R; let y1 = 0, y2 = -Math.sin(w) * a * amp / R;
      for (let i = 0; i < n; i++) { const y = k * y1 - q * y2; y2 = y1; y1 = y; d[s0 + i] += y; }
    }
    return this;
  }
  /** plucked string (Karplus-Strong). t60 = ring time, br 0..1 brightness, pos pick position */
  pluck(t: number, f: number, amp: number, t60: number, br = .5, pos = .18, dur = 9) {
    const { d, sr, r } = this, s0 = Math.max(0, Math.round(t * sr)), n = Math.min(this.n - s0, Math.round(dur * sr)); if (n <= 0) return this;
    const s = .5 - .42 * br, P = sr / f - s, N = Math.floor(P - .3), fr = P - N, ap = (1 - fr) / (1 + fr), g = Math.pow(10, -3 / (f * t60)), L = new Float32Array(N); let lp = 0; const k = .18 + .8 * br;
    const ex = new Float32Array(N); let m = 0; for (let i = 0; i < N; i++) { lp += k * (r.next() * 2 - 1 - lp); ex[i] = lp; m += lp; } m /= N; const pp = Math.max(1, Math.round(N * pos)); let e2 = 1e-6;
    for (let i = 0; i < N; i++) { L[i] = ex[i] - m - (ex[(i + N - pp) % N] - m); e2 += L[i] * L[i]; } const nr = amp * .5 / Math.sqrt(e2 / N); for (let i = 0; i < N; i++) L[i] *= nr;
    let j = 0, x1 = 0, ax = 0, ay = 0;
    for (let i = 0; i < n; i++) { const x = L[j], y = (1 - s) * x + s * x1; x1 = x; const z = ap * (y - ay) + ax; ax = y; ay = z; d[s0 + i] += x * Math.min(1, (n - i) / 200); L[j] = z * g; if (++j >= N) j = 0; }
    return this;
  }
  /** filter everything so far */
  filt(ty: Filt, f: number, q = .7, mix = 1) {
    const { d, n, sr } = this, g = Math.tan(Math.PI * Math.min(.45, f / sr)), k = 1 / q, a1 = 1 / (1 + g * (g + k)), a2 = g * a1, a3 = g * a2; let a = 0, b = 0;
    for (let i = 0; i < n; i++) { const x = d[i], v3 = x - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; const y = ty === 'lp' ? v2 : ty === 'bp' ? v1 * k : x - k * v1 - v2; d[i] = x + (y - x) * mix; }
    return this;
  }
  /** add resonant peak (formant) on top */
  peak(f: number, q: number, gain: number) { const c = this.d.slice(); this.filt('bp', f, q); for (let i = 0; i < this.n; i++) this.d[i] = c[i] + this.d[i] * gain; return this; }
  drive(k: number) { const { d, n } = this, z = 1 / Math.tanh(k); for (let i = 0; i < n; i++) d[i] = Math.tanh(d[i] * k) * z; return this; }
  mul(fn: (t: number) => number) { const { d, n, sr } = this; let g = fn(0); for (let i = 0; i < n; i += 32) { const g1 = fn((i + 32) / sr), e = Math.min(32, n - i); for (let j = 0; j < e; j++) d[i + j] *= g + (g1 - g) * j / 32; g = g1; } return this; }
  /** small box reflections, to stop things sounding like they were made in a vacuum */
  room(size = .03, amt = .25, fb = .35, lp = .5) {
    const { d, n, sr } = this; for (const k of [1, 1.37, 1.73]) { const D = Math.round(size * k * sr), B = new Float32Array(D); let j = 0, z = 0; for (let i = 0; i < n; i++) { const y = B[j]; z += lp * (y - z); B[j] = d[i] * .5 + z * fb; d[i] += y * amt; if (++j >= D) j = 0; } }
    return this;
  }
  /** re-read with a varying speed: fn gives semitones at time t */
  warp(fn: (t: number) => number) { const s = this.d.slice(), { d, n, sr } = this; let p = 0, k = 1; for (let i = 0; i < n; i++) { if ((i & 31) === 0) k = Math.pow(2, fn(i / sr) / 12); const j = p | 0, u = p - j; d[i] = j + 1 < n ? s[j] + (s[j + 1] - s[j]) * u : 0; p += k; } return this; }
  /** random little events */
  grains(t: number, dur: number, count: number, fn: (t: number, u: number) => void, c = 1) { for (let i = 0; i < count; i++) { const u = Math.pow((i + this.r.next() * .9) / count, c); fn(t + u * dur, u); } return this; }
  mix(o: Pad | Float32Array, t = 0, g = 1) { const x = o instanceof Pad ? o.d : o, s0 = Math.round(t * this.sr), m = Math.min(x.length, this.n - s0); for (let i = 0; i < m; i++) this.d[s0 + i] += x[i] * g; return this; }
  /** remove DC, set perceived loudness (dB), round off peaks, fade the end */
  done(lv: number, peak = .9, fade = .008) {
    const { d, n, sr } = this; let x1 = 0, y1 = 0; const R = 1 - 140 / sr; for (let i = 0; i < n; i++) { const y = d[i] - x1 + R * y1; x1 = d[i]; y1 = y; d[i] = y; }
    const l = loud(d, sr); if (l > 1e-7) { const g = db(lv) / l, kn = peak * .6; for (let i = 0; i < n; i++) { let y = d[i] * g; const a = Math.abs(y); if (a > kn) y = Math.sign(y) * (kn + (peak - kn) * Math.tanh((a - kn) / (peak - kn))); d[i] = y; } }
    const f = Math.min(n, Math.round(fade * sr)); for (let i = 0; i < f; i++) d[n - 1 - i] *= i / f; return this;
  }
}
/** loudest 60 ms, with a rough ear weighting (less bass, a bit more presence) */
export function loud(d: Float32Array, sr: number, mean = false) {
  let l = 0, m = 0, s = 0, best = 0, tot = 0, cnt = 0; const kl = 1 - Math.exp(-2 * Math.PI * 160 / sr), km = 1 - Math.exp(-2 * Math.PI * 1600 / sr), W = Math.round(sr * .06); let k = 0;
  for (let i = 0; i < d.length; i++) { const x = d[i]; l += kl * (x - l); const h = x - l * .8; m += km * (h - m); const y = h + .5 * (h - m); s += y * y; if (++k >= W || i === d.length - 1) { const v = s / W; if (v > best) best = v; tot += v; cnt++; s = 0; k = 0; } }
  return Math.sqrt(mean ? tot / Math.max(1, cnt) : best);
}
/** draw len+x seconds, fold the extra tail into the head: seamless loop */
export function loopPad(sr: number, len: number, x: number, r: Rng, fn: (p: Pad) => void, lv: number) {
  const p = new Pad(sr, len + x, r); fn(p); const n = Math.round(len * sr), m = Math.min(p.n - n, Math.round(x * sr)), d = p.d;
  for (let i = 0; i < m; i++) { const u = i / m; d[i] = d[i] * Math.sin(u * Math.PI / 2) + d[n + i] * Math.cos(u * Math.PI / 2); }
  return level(d.slice(0, n), sr, lv);
}
/** loops: remove mean, set average loudness, never touch the ends */
export function level(d: Float32Array, sr: number, lv: number, peak = .9) {
  let m = 0; for (let i = 0; i < d.length; i++) m += d[i]; m /= d.length; for (let i = 0; i < d.length; i++) d[i] -= m; const g = db(lv) / Math.max(1e-7, loud(d, sr, true)), kn = peak * .6;
  for (let i = 0; i < d.length; i++) { let y = d[i] * g; const a = Math.abs(y); if (a > kn) y = Math.sign(y) * (kn + (peak - kn) * Math.tanh((a - kn) / (peak - kn))); d[i] = y; } return d;
}
/** resonator bank run twice round a loop so that it joins up */
export function ringLoop(ex: Float32Array, sr: number, res: [f: number, q: number, g: number][], dry = 0) {
  const n = ex.length, out = new Float32Array(n); if (dry) for (let i = 0; i < n; i++) out[i] = ex[i] * dry;
  for (const [f, q, g] of res) { const G = Math.tan(Math.PI * Math.min(.45, f / sr)), k = 1 / q, a1 = 1 / (1 + G * (G + k)), a2 = G * a1, a3 = G * a2; let a = 0, b = 0; for (let ps = 0; ps < 2; ps++) for (let i = 0; i < n; i++) { const v3 = ex[i] - b, v1 = a1 * a + a2 * v3, v2 = b + a2 * a + a3 * v3; a = 2 * v1 - a; b = 2 * v2 - b; if (ps) out[i] += v1 * k * g; } }
  return out;
}
