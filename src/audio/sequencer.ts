/** Turns themes into timed events and plays them, bar by bar, against the audio clock. */
import { Rng, clamp } from '../core/math';
import { db } from './dsp';
import { INST, DRUM, zone } from './instruments';
import type { Theme, Lane } from './themes';
export interface Ev { /** steps from bar start */ s: number; key: string; /** playback rate */ rate: number; /** seconds, 0 = let it ring */ dur: number; v: number; lane: number; hold: boolean; m: number }
export interface Bar { ev: Ev[]; len: number; ch: string }
const PC: Record<string, number> = { c: 0, d: 2, e: 4, f: 5, g: 7, a: 9, b: 11 };
export const pitch = (s: string) => { const m = /^([a-g])([#b]?)(-?\d)$/.exec(s); if (!m) throw new Error('bad note ' + s); return PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (+m[3] + 1) * 12; };
const Q: Record<string, number[]> = { '': [0, 4, 7], m: [0, 3, 7], '7': [0, 4, 7, 10], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], '6': [0, 4, 7, 9], m6: [0, 3, 7, 9], '9': [0, 4, 7, 10, 14], '69': [0, 4, 7, 9, 14], '7b9': [0, 4, 7, 10, 13], dim7: [0, 3, 6, 9], m7b5: [0, 3, 6, 10], sus4: [0, 5, 7] };
export interface Chord { root: number; t: number[]; bass: number; name: string }
export function chord(s: string): Chord { const m = /^([A-G])([#b]?)([^/]*)(?:\/([A-G])([#b]?))?$/.exec(s.trim()); if (!m || !Q[m[3]]) throw new Error('bad chord ' + s); const pc = (a: string, b: string) => (PC[a.toLowerCase()] + (b === '#' ? 1 : b === 'b' ? 11 : 0)) % 12, root = pc(m[1], m[2]); return { root, t: Q[m[3]], bass: m[4] ? pc(m[4], m[5]) : root, name: s.trim() }; }
/** the voicing: colour notes first, packed round a centre, smoothest move from the last one */
function voicing(c: Chord, n: number, ctr: number, prev: number[]) {
  let t = c.t.slice(); if (t.length > n) t = t.filter(x => x !== 7); if (t.length > n) t = t.filter(x => x !== 0); if (t.length > n) t = t.slice(0, n); const mid = prev.length ? (prev.reduce((a, b) => a + b, 0) / prev.length * .5 + ctr * .5) : ctr;
  const out = t.map(x => { const pc = (c.root + x) % 12; let m = Math.round((mid - pc) / 12) * 12 + pc; if (Math.abs(m - ctr) > 9) m -= Math.sign(m - ctr) * 12; return m; }).sort((a, b) => a - b); while (out.length < n) out.push(out[out.length - t.length] + 12); for (let i = 1; i < out.length; i++) if (out[i] - out[i - 1] < 2 && out[i - 1] - 12 > ctr - 14) out[i - 1] -= 12; return out.sort((a, b) => a - b);
}
const near = (pc: number, lo: number) => { let m = lo + ((pc - lo) % 12 + 12) % 12; return m; };
/** compile a theme to a list of bars */
export function compile(th: Theme, seed = 1): { bars: Bar[]; keys: Set<string>; lanes: [string, Lane][]; /** first bar of each section */ starts: number[] } {
  const lanes = Object.entries(th.lanes), bars: Bar[] = [], keys = new Set<string>(), r = new Rng(seed), spb = 60 / th.bpm / th.u, steps = th.u * th.n; const rr: Record<string, number> = {}, starts: number[] = [];
  const note = (ev: Ev[], li: number, ln: Lane, m: number, s: number, st: number, v: number) => {
    const q = INST[ln.i!], z = zone(q, m), k = q.rr ? (rr[ln.i!] = ((rr[ln.i!] ?? 0) + 1) % q.rr) : 0, key = `n:${ln.i}:${z}:${k}`; keys.add(key); const g = ln.gate ?? .95;
    ev.push({ s, key, rate: Math.pow(2, (m - q.lo - z * q.st) / 12) * (1 + (r.next() - .5) * .0035), dur: st * spb * g, v: v * (1 + (r.next() - .5) * .12), lane: li, hold: !!q.ring && !ln.gate, m });
  };
  let absBar = 0;
  for (const f of th.form) {
    starts.push(bars.length); const [name, trs] = f.split('@'), [sn, sw] = name.split(':'), sec = th.sec[sn], tr = trs ? +trs : 0, swap = sw?.split('='), chs = sec.ch.split('|').map(b => b.trim().split(/\s+/).map(chord)), N = chs.length, prev: number[][] = lanes.map(() => []);
    const cell = (li: number) => { const nm = lanes[li][0]; if (swap && nm === swap[1]) return sec[swap[0]]; if (swap && nm === swap[0]) return undefined; return sec[nm]; };
    const mel = lanes.map(([, l], i) => (l.k ?? 'mel') === 'mel' && cell(i) ? cell(i)!.split('|').map(x => x.trim().split(/\s+/)) : null);
    for (let b = 0; b < N; b++, absBar++) {
      const ev: Ev[] = [], cs = chs[b], at = (s: number) => cs[Math.min(cs.length - 1, Math.floor(s / steps * cs.length))], nextC = chs[(b + 1) % N][0];
      lanes.forEach(([nm, l], li) => {
        const k = l.k ?? 'mel'; const own = sec[nm]; const pat = own ?? l.p;
        if (k === 'mel') { const bar = mel[li]?.[b]; if (!bar) return; let s = 0; for (const tk of bar) { const m = /^([a-g][#b]?\d|r)(?:\*(\d+))?([!~]*)$/.exec(tk); if (!m) throw new Error('bad token ' + tk); const len = m[2] ? +m[2] : 1; if (m[1] !== 'r') { const base = pitch(m[1]) + tr + (l.oct ?? 0), v = (m[3].includes('!') ? 1.18 : s % th.u === 0 ? 1 : .86); if (m[3].includes('~')) note(ev, li, l, base - 1, Math.max(0, s - .0), .3, v * .6), note(ev, li, l, base, s + .22, len - .22, v); else note(ev, li, l, base, s, len, v); if (l.dbl) note(ev, li, l, base + l.dbl, s, len, v * .5); if (l.harm && len > (th.u > 2 ? 1 : 0)) { const c = at(s); let h = base - 3; while (h > base - 10 && !c.t.some(x => (x + c.root + tr + 120) % 12 === h % 12)) h--; if (h > base - 10) note(ev, li, l, h, s, len, v * .55); } } s += len; } if (s !== steps) throw new Error(`${sn}.${nm} bar ${b + 1}: ${s} steps, wanted ${steps}`); return; }
        if (!pat) return; const ps = pat.split('/');
        if (k === 'bass') { const p = ps[b % ps.length]; for (let s = 0; s < p.length; s++) { const c = p[s]; if (c === '.' || c === '-') continue; let len = 1; while (p[s + len] === '-') len++; if (p[s + len] === '.' && INST[l.i!].ring) len++; const cd = at(s), rt = near(cd.bass, 28 + (cd.bass === 4 ? 0 : 0)), t3 = cd.t[1], t5 = cd.t[2] ?? 7; let m = rt; if (c === '3') m = rt + t3; else if (c === '5') m = rt + t5; else if (c === '6') m = rt + (cd.t[3] === 9 ? 9 : cd.t[3] === 10 ? 9 : 9); else if (c === '7') m = rt + 10; else if (c === '8') m = rt + 12; else if (c === '0') m = rt + t5 - 12 < 28 ? rt + t5 : rt + t5 - 12; else if (c === 'b') { const nx = near(nextC.bass, 28); m = nx > rt ? nx - 1 : nx + 1; if (nx === rt) m = rt + t5; } note(ev, li, l, m + tr + (l.oct ?? 0), s, len, s === 0 ? 1.05 : .9); } return; }
        if (k === 'comp') { const p = ps[b % ps.length]; for (let s = 0; s < p.length; s++) { const c = p[s]; if (c === '.' || c === '-') continue; let len = 1; while (p[s + len] === '-') len++; if (p[s + len] === '.' && INST[l.i!].ring) len++; const vo = prev[li] = voicing(at(s), l.n ?? 3, l.c ?? 64, prev[li]), v = (c === 'X' ? 1.2 : c === 'o' ? .6 : .9) / Math.sqrt(vo.length) * 1.5; vo.forEach((m, i) => note(ev, li, l, m + tr, s + (l.strum ? (s % 2 ? vo.length - 1 - i : i) * l.strum / spb : 0), len, v)); } return; }
        if (k === 'arp') { const p = ps[b % ps.length]; for (let s = 0; s < p.length; s++) { const c = p[s]; if (c < '0' || c > '9') continue; const vo = prev[li] = voicing(at(s), l.n ?? 4, l.c ?? 67, prev[li]); note(ev, li, l, vo[+c % vo.length] + tr, s, 2, s % 4 ? .85 : 1); } return; }
        for (const part of pat.split(' ')) { const [d, body] = part.split(':'); if (!DRUM[d]) throw new Error('bad drum ' + d); const bs = body.split('/'), p = bs[b % bs.length]; for (let s = 0; s < p.length; s++) { const c = p[s]; if (c === '.') continue; const n = DRUM[d][2], j = rr[d] = ((rr[d] ?? 0) + 1) % n; for (let q = 0; q < n; q++) keys.add(`d:${d}:${q}`); ev.push({ s, key: `d:${d}:${d === 'T' ? s % n : j}`, rate: 1 + (r.next() - .5) * .02, dur: 0, v: (c === 'X' ? 1.25 : c === 'o' ? .45 : .9) * (1 + (r.next() - .5) * .14), lane: li, hold: true, m: 0 }); } }
        // turnaround fill at the end of each section
        if (nm === 'dr' && b === N - 1 && !th.once && N > 3) { const d = /S:/.test(pat) ? 'S' : /s:/.test(pat) ? 's' : /m:/.test(pat) ? 'm' : /b:/.test(pat) ? 'b' : 'x'; for (let q = 0; q < DRUM[d][2]; q++) keys.add(`d:${d}:${q}`); for (let q = 0; q < 3; q++) ev.push({ s: steps - th.u + q * th.u / (th.u === 3 ? 3 : 4) * (th.u === 3 ? 1 : 1.33), key: `d:${d}:${q % DRUM[d][2]}`, rate: 1 + q * .03, dur: 0, v: .45 + q * .2, lane: li, hold: true, m: 0 }); }
      });
      ev.sort((a, c) => a.s - c.s); bars.push({ ev, len: steps, ch: cs.map(c => c.name).join(' ') });
    }
  }
  return { bars, keys, lanes, starts };
}
const cache = new Map<Theme, ReturnType<typeof compile>>();
export const compiled = (t: Theme) => { let c = cache.get(t); if (!c) cache.set(t, c = compile(t)); return c; };

export class Player {
  out: GainNode; stems: { g: GainNode; tgt: number }[] = []; bar = 0; i = 0; barT: number; step: number; intensity: number; stopAt = Infinity; done = false; r = new Rng(9); lfo?: OscillatorNode; endT = Infinity; private c; private live: { s: AudioBufferSourceNode; e: number }[] = [];
  constructor(public ctx: BaseAudioContext, public th: Theme, dest: AudioNode, rev: AudioNode | null, public get: (k: string) => AudioBuffer | null, start: number, intensity: number, fade: number, private cents = 0, startBar = 0) {
    this.c = compiled(th); this.out = ctx.createGain(); this.out.gain.setValueAtTime(fade ? 0 : db(th.gain), start); if (fade) this.out.gain.linearRampToValueAtTime(db(th.gain), start + fade); this.out.connect(dest); this.barT = start; this.step = 60 / th.bpm / th.u; this.intensity = intensity; this.bar = startBar % this.c.bars.length;
    for (const [, l] of this.c.lanes) { const g = ctx.createGain(), t = this.lvl(l); g.gain.value = t; let n: AudioNode = g; if (l.pan) { const p = ctx.createStereoPanner(); p.pan.value = l.pan; g.connect(p); n = p; } n.connect(this.out); if (rev && (l.rv ?? .1)) { const s = ctx.createGain(); s.gain.value = (l.rv ?? .1) * .8; n.connect(s); const rg = this.rvg ??= (() => { const x = ctx.createGain(); x.gain.setValueAtTime(fade ? 0 : db(th.gain), start); if (fade) x.gain.linearRampToValueAtTime(db(th.gain), start + fade); x.connect(rev); return x; })(); s.connect(rg); } this.stems.push({ g, tgt: t }); }
    if (th.wow) { this.lfo = ctx.createOscillator(); this.lfo.frequency.value = th.wow[0]; this.lg = ctx.createGain(); this.lg.gain.value = th.wow[1]; this.lfo.connect(this.lg); this.lfo.start(); }
  }
  rvg?: GainNode; lg?: GainNode;
  private lvl(l: Lane) { const a = l.at; return db(l.g) * .5 * (a ? clamp((this.intensity - a[0] + .06) / .12) * (a[1] ? 1 - clamp((this.intensity - a[1]) / .1) : 1) : 1); }
  /** time of the next bar line after t */
  nextBar(t: number) { let b = this.barT; const L = this.c.bars[this.bar].len * this.step; while (b - L > t + .03) b -= L; while (b < t + .03) b += L; return b; }
  stop(t: number, fade: number) { if (this.stopAt < Infinity) return; this.stopAt = t; for (const g of [this.out, this.rvg]) if (g) { const p = g.gain; p.cancelScheduledValues(t); p.setTargetAtTime(0, t, fade / 3.2); } this.endT = t + fade * 1.3; }
  tick(now: number, ahead: number) {
    if (this.done) return; if (now > this.endT + .2) { this.kill(); return; }
    while (this.live.length && this.live[0].e < now) this.live.shift();
    { const B = this.c.bars[this.bar], e = B.ev[this.i], due = this.barT + (e ? e.s : B.len) * this.step; if (due < now - 1) this.barT += now + .05 - due; } // came back from a long sleep: do not machine-gun the backlog
    for (;;) {
      const B = this.c.bars[this.bar]; if (this.i === 0) { if (this.barT > now + ahead || this.barT > this.endT) return; this.c.lanes.forEach(([, l], k) => { const s = this.stems[k], v = this.lvl(l); if (Math.abs(v - s.tgt) > .002) { s.tgt = v; s.g.gain.setTargetAtTime(v, Math.max(now, this.barT), .18); } }); }
      while (this.i < B.ev.length) { const e = B.ev[this.i]; let s = e.s; const w = this.th.sw; if (w && Math.floor(s) % 2 === 1) s += w; const t = this.barT + s * this.step; if (t > now + ahead) return; this.i++; if (t < this.stopAt + .8 && this.stems[e.lane].tgt > .003 && t > now - .1) this.play(e, Math.max(now, t + (e.key[0] === 'd' ? 0 : (this.r.next() - .5) * .008))); }
      this.barT += B.len * this.step; this.i = 0; if (++this.bar >= this.c.bars.length) { if (this.th.once) { this.endT = this.barT + 2.5; this.stopAt = this.barT; this.bar = 0; this.barT = Infinity; return; } this.bar = 0; }
    }
  }
  private play(e: Ev, t: number) {
    const b = this.get(e.key); if (!b) return; const ctx = this.ctx, s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; s.playbackRate.value = e.rate; if (this.cents) s.detune.value = this.cents; if (this.lg && e.m) this.lg.connect(s.detune);
    const full = b.duration / e.rate; let end = t + full; g.gain.setValueAtTime(e.v, t); if (e.dur) { const rel = e.key[0] === 'n' ? INST[e.key.split(':')[1]].rel : .05, off = t + e.dur * (e.hold ? 1.6 : 1); if (off < end - .02) { g.gain.setValueAtTime(e.v, off); g.gain.setTargetAtTime(0, off, rel * .5); end = Math.min(end, off + rel * 2.3); } }
    s.connect(g); g.connect(this.stems[e.lane].g); s.start(t); s.stop(end + .01); s.onended = () => { g.disconnect(); if (this.lg && e.m) try { this.lg.disconnect(s.detune); } catch { /* gone */ } }; this.live.push({ s, e: end });
  }
  /** bend everything that is sounding, and everything to come */
  bend(cents: number) { this.cents = cents; const t = this.ctx.currentTime; for (const l of this.live) l.s.detune.setTargetAtTime(cents, t, .08); }
  get voices() { return this.live.length; }
  kill() { if (this.done) return; this.done = true; for (const l of this.live) try { l.s.stop(); } catch { /* finished */ } this.live = []; this.out.disconnect(); this.rvg?.disconnect(); try { this.lfo?.stop(); } catch { /* fine */ } }
}
