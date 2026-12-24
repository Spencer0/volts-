/** The end. Six looks at the town, one line, and a car park of your own. Any button moves it along. */
import * as T from 'three';
import type { Game } from './game';
import { el, html, esc } from './ui';
import { PRIZE } from '../sim/prize';
import { PART } from '../sim/parts';
type P3 = [number, number, number];
interface Shot { a: P3; b: P3; la: P3; lb: P3; t: number; f: number; h: number; big: string; small: string }
const clone = <X,>(x: X): X => JSON.parse(JSON.stringify(x));
export class Ending {
  on = false; readonly at = new T.Vector3(); private look = new T.Vector3(); private i = -1; private t = 0; private L: Shot[] = []; private e: HTMLElement | null = null; private cap: HTMLElement | null = null; private cov: HTMLElement | null = null; private done: (() => void) | null = null; private cut = false; private bays = false;
  constructor(private g: Game) { }
  play(V: { x: number; y: number; z: number; yaw: number } | null, done: () => void) {
    const g = this.g, H = (x: number, z: number) => g.ph.height(x, z), S = (a: P3, b: P3, la: P3, lb: P3, t: number, f: number, h: number, big: string, small: string): Shot => ({ a, b, la, lb, t, f, h, big, small }); this.L = [];
    const up = (x: number, y: number, z: number): P3 => [x, H(x, z) + y, z];
    if (V) { const at = (r: number, a: number, y: number): P3 => [V.x + Math.sin(V.yaw + a) * r, H(V.x, V.z) + y, V.z + Math.cos(V.yaw + a) * r]; const gy = H(V.x, V.z), T: P3[] = [[0, 2, 0], [8, 2, 8], [-8, 2, 8], [8, 2, -10], [-8, 2, -10], [0, 5, -14]]; const clear = (a: number, r: number, y: number) => { const p = at(r, a, y); let n = 0; for (const t of T) { const dx = V.x + t[0] - p[0], dy = gy + t[1] + 3 - p[1], dz = V.z + t[2] - p[2], d = Math.hypot(dx, dy, dz); if (!g.ph.cast(p[0], p[1], p[2], dx / d, dy / d, dz / d, d - 1, 1)) n++; } return n; }; let A = 2.7, R = 46, Y = 26, best = -1; for (const [r, y] of [[46, 26], [42, 36], [34, 46]]) for (let i = 0; i < 24; i++) { const a = 2.7 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .26, n = clear(a, r, y) + clear(a - .15, r - 2, y - 1) + clear(a - .3, r - 4, y - 2) - y * .03; if (n > best) { best = n; A = a; R = r; Y = y; } }
      this.L.push(S(at(R, A, Y), at(R - 4, A - .3, Y - 2), [V.x, gy + 1, V.z], [V.x, gy + 2, V.z], 7.5, 55, 18.3, 'The Variance is parked.', 'Eleven levels of cars, full since 1987, and one empty space. It fits.')); }
    this.L.push(
      S(up(-905, 9, 120), up(-880, 7, 96), up(-800, 3, 20), up(-800, 3, 20), 6, 55, 8.6, 'The lawns went back to being lawns.', 'One of them is four centimetres too long. Nobody has written in.'),
      S(up(-170, 14, -610), up(-120, 22, -596), up(20, 20, -740), up(30, 16, -740), 6, 58, 10.2, 'The Interstate opened at both ends.', 'It turned out that had been the problem.'),
      S(up(836, 7, 66), up(812, 10, 52), up(930, 14, 2), up(930, 12, 2), 6, 55, 13, 'Two hundred spaces came free at Too Much.', 'People drove round and round them. For pleasure, this time.'),
      S(up(-190, 5, 14), up(-160, 6.5, 12), up(-60, 8, 4), up(-20, 7, 10), 6, 55, 17.4, 'At twenty to nine, there was traffic.', 'It was going somewhere. Everyone stood on the kerb and cheered. Then everyone hooted.'),
      S([-256, 8.4, 137], [-250, 7.2, 143.5], [-250, 6.4, 157], [-250, 6.2, 157], 8, 52, 19.2, 'Fifteenth test: pass.', '“Vehicle still not recognised. Driver is.”'));
    this.done = done; this.on = true; this.i = -1; this.bays = false; this.e = el('div', 'ending'); this.cap = el('div', 'endcap'); this.cov = el('div', 'endcov'); this.e.append(el('div', 'bar'), el('div', 'bar b'), this.cap, this.cov, g.ui.btn('Next', () => this.next(), { cls: 'plain', first: true })); (g.ui as any).sayQ.length = 0; g.ui.closeAll(); g.ui.open(this.e, () => this.next()); g.audio.music('title', .7); this.next();
  }
  private next() { if (!this.on || this.cut) return; if (this.i + 1 >= this.L.length) { this.end(); return; } this.cut = true; this.cov!.classList.add('in'); setTimeout(() => { if (!this.on) return; this.i++; this.t = 0; const s = this.L[this.i], g = this.g; g.gfx.hour = s.h; (g.gfx as any).weather = 'clear'; if (this.i === this.L.length - 1) { this.bays = true; g.showBays(false); } this.place(0); const t0 = performance.now(); while (!g.world.warm(14, this.at) && performance.now() - t0 < 420); this.cap!.replaceChildren(html('', esc(s.big), 'h2'), html('', esc(s.small), 'p')); this.cap!.classList.remove('in'); if (this.i === this.L.length - 1) { g.audio.sting('win'); g.audio.voice('odile', s.small, 'happy'); } requestAnimationFrame(() => { this.cov?.classList.remove('in'); this.cap?.classList.add('in'); }); this.cut = false; }, this.i < 0 ? 60 : 420); }
  private place(k: number) { const s = this.L[this.i], e = k * k * (3 - 2 * k), m = (a: P3, b: P3, o: T.Vector3) => o.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e); m(s.a, s.b, this.at); m(s.la, s.lb, this.look); }
  /** true while the camera belongs to the ending */
  camera(dt: number) { if (!this.on || this.i < 0) return false; const s = this.L[this.i]; this.t += dt; this.place(Math.min(1, this.t / (s.t + 1))); this.g.cam.shot(this.at, this.look, s.f, dt); if (this.t > s.t) this.next(); return true; }
  private end() {
    const g = this.g, S = g.s, st = S.st; const mm = (m: number) => m > 1500 ? `${(m / 1000).toFixed(0)} km` : `${Math.round(m)} m`; const had = !!S.flags.prize;
    if (!had) { S.flags.prize = 1; for (const id of new Set(PRIZE.parts.map(p => p.id))) g.give(id); for (const m of new Set(PRIZE.parts.map(p => p.m))) if (m && !S.mats.includes(m)) S.mats.push(m); S.bps.unshift(clone(PRIZE)); g.store.mark(); g.store.flush(); }
    const e = el('div', 'screen dim'), c = html('card fin', `<h2>Roadunworthy</h2><p>${esc(S.st.time > 3600 ? `It took you ${(st.time / 3600).toFixed(1)} hours` : `It took you ${Math.max(1, Math.round(st.time / 60))} minutes`)}, ${st.built} vehicles and ${st.lost} parts you did not get back. You drove ${mm(st.dist)} and went backwards, forwards or down ${st.crashes} flights of consequences.</p>`); if (!had) { const p = el('div', 'prize'); p.append(g.icons.part('track'), html('', `<b>${esc(PRIZE.name)}</b><small>${PRIZE.parts.length} parts, three storeys, four V8s. It is in your blueprints. ${esc(PART.dish.name)} included.</small>`, 'span')); c.append(html('', 'Yours now', 'h3'), p); }
    c.append(html('snote', 'The town stays open. Odile has one more job for you, and there is cake. If you would like it all to be harder, the re-test is in the menu.')); const off = (d: boolean) => { g.ui.closeAll(); this.stop(); this.done?.(); if (d) this.drive(); };
    c.append(el('div', 'row end', g.ui.btn('Credits', () => g.scr.credits(), { cls: 'plain' }), g.ui.btn(`Drive ${PRIZE.name.replace('The ', 'the ')}`, () => off(true), { cls: 'plain' }), g.ui.btn('Carry on', () => off(false), { cls: 'red', first: true }))); e.append(c); this.cut = true; g.ui.closeAll(); g.ui.open(e, () => off(false));
  }
  private stop() { this.on = false; this.cut = false; if (this.bays) this.g.clearBays(); this.e = this.cap = this.cov = null; }
  /** the prize takes an empty bay, or the current one after a copy of what was there has gone to the blueprints */
  private drive() { const g = this.g, S = g.s; let k = S.bays.findIndex(b => !b?.parts.length); if (k < 0) { k = S.cur; S.bps.unshift(clone(S.bays[k]!)); } S.cur = k; S.bays[k] = clone(PRIZE); g.store.mark(); const s = g.L.spots.find(q => q.id === 'yard')!; g.gfx.hour = 9; g.enter(g.design, s.x, s.y + 1, s.z, s.yaw ?? 0); }
}
