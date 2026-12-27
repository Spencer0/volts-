/** Mission runtime: one MissionRun owns everything a mission puts into the world and takes it all away again. Kernels (kernels.ts) do the rules, data/missions*.ts does the jokes. */
import { Vector3, Quaternion } from 'three';
import { Phys, Thing, Ev, Info, DT, CG, RAPIER } from './phys';
import { Vehicle, PartRt } from './vehicle';
import { Design, Stats, stats, GRAV, clone } from './design';
import { CELL } from './parts';
import { Driver } from './driver';
import { Rng, clamp } from '../core/math';
import { Layout, Spot } from '../world/types';
import { ITEMS } from '../data/items';
import { FOES } from '../data/foes';
import type { Variance } from './variance';
import type { Rider } from './riders';
export type Medal = 0 | 1 | 2 | 3;
export interface Brief { goal: string; terrain: string; conditions: string; opposition: string }
export interface Line { who: string; text: string }
/** how a run is graded. time: lower is better (b = optional time limit). score: higher is better, unit e.g. 'burgers', '%', 'm' */
export interface Par { k: 'time' | 'score'; b?: number; s: number; g: number; unit?: string }
export interface MissionDef { id: string; n: number; name: string; kind: 'main' | 'boss' | 'finale' | 'side'; act: 1 | 2 | 3 | 4 | 5; stage: number; giver: string; spot: string; district: string; after: string[]; afterAny?: string[]; afterCount?: number; hour?: number; weather?: 'clear' | 'cloudy' | 'rain' | 'storm' | 'fog' | 'heat' | 'snow' | 'blizzard'; /** on the far side of the portal: hidden until it is paid for, and not counted as town progress */ snow?: boolean; brief: Brief; intro: Line[]; win: Line[]; fail: string[]; others: string[]; medals: [string, string, string]; par: Par; volts: [number, number, number]; parts: string[]; lend?: Design; rule?: { text: string; check(d: Design, s: Stats): string | null }; tag: string; /** finale only: the movements in play order, for the line-up screen */ legs?: { name: string; needs: string; hint: string }[]; setup(m: MissionRun): void }
export interface Marker { id: number; kind: 'gate' | 'ring' | 'zone' | 'arrow' | 'drop' | 'path'; x: number; y: number; z: number; r: number; yaw?: number; h?: number; active: boolean; done?: boolean; col?: 'go' | 'warn' | 'goal' | 'foe'; label?: string }
export interface Actor { v: Vehicle; name: string; char?: string; driver?: Driver; foe: boolean; out?: boolean; still?: number }
export interface Target { x: number; y: number; z: number; kind: 'go' | 'push' | 'grab' | 'shoot' | 'flee' | 'hold' | 'land'; thing?: Thing; v?: Vehicle; /** hints for the bots; the HUD can ignore them */ r?: number; speed?: number; range?: number; road?: boolean; careful?: boolean; grip?: boolean; /** go there in reverse */ back?: boolean }
export interface MEv { t: 'say' | 'gate' | 'score' | 'warn' | 'phase' | 'break' | 'won' | 'lost' | 'count'; who?: string; text?: string; x?: number; y?: number; z?: number; v?: number }
/** the finale line-up: five garage vehicles and which one goes into which movement */
export interface Carry { designs: Design[]; /** order[k] = which design drives movement k */ order: number[]; /** first movement to play, 0..4: for coming back after a rebuild */ from?: number }
/** something the view may want to draw besides markers and items: mown grass, chalk paths, vision cones, ropes */
export interface Decal { k: 'grass' | 'path' | 'cone' | 'rope' | 'line'; /** x,z,state triples (grass, path) or x,y,z points (rope, line) */ a: Float32Array; n: number; r?: number; yaw?: number; dirty?: number }
export interface Contact { a: Info; b: Info; J: number }
const tq = new Quaternion(), tv = new Vector3(), up0 = new Vector3(0, 1, 0);
const WX: Record<string, [number, number, number]> = { clear: [0, 3, 1.5], cloudy: [0, 4, 2], rain: [.7, 5, 3], storm: [1, 8, 4], fog: [0, 1, .5], heat: [0, 1, 1], snow: [0, 3, 1], blizzard: [0, 9, 4] };
/** what jobs pay, by act: bronze. Silver x1.6, gold x2.4. Sides a little less, bosses more. The one table to tune. */
export const VOLTS = { act: [80, 160, 270, 410, 520], side: .8, boss: 1.4, finale: 1.35, silver: 1.6, gold: 2.4 };
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.round(t % 60)).padStart(2, '0')}`;
type Def0 = Omit<MissionDef, 'n' | 'kind' | 'volts' | 'medals' | 'after' | 'parts' | 'stage'> & Partial<Pick<MissionDef, 'kind' | 'volts' | 'medals' | 'after' | 'parts' | 'stage'>> & { /** pays more or less than its act */ pay?: number };
/** fills in the boring half of a mission */
export function mission(o: Def0): MissionDef { const kind = o.kind ?? 'main', V = VOLTS, b = V.act[o.act - 1] * (kind === 'side' ? V.side : kind === 'boss' ? V.boss : kind === 'finale' ? V.finale : 1) * (o.pay ?? 1), r = (n: number) => Math.round(n / 5) * 5; const p = o.par; const medals: [string, string, string] = o.medals ?? (p.k === 'time' ? [p.b ? `Inside ${mmss(p.b)}` : 'Get it done', `Under ${mmss(p.s)}`, `Under ${mmss(p.g)}`] : [`${p.b} ${p.unit}`, `${p.s} ${p.unit}`, `${p.g} ${p.unit}`]); return { ...o, kind, medals, volts: o.volts ?? [r(b), r(b * V.silver), r(b * V.gold)], after: o.after ?? [], parts: o.parts ?? [], stage: o.stage ?? o.act, n: 0 }; }
export class MissionRun {
  L: Layout; player!: Vehicle; state: 'count' | 'run' | 'won' | 'lost' = 'count'; t = 0; medal: Medal = 0; why = ''; rng = new Rng(1); design: Design; assist: number; bot: boolean; carry: Carry | null;
  hud: { goal: string; timer?: { t: number; down?: boolean; par?: number }; count?: { n: number; of: number; what: string }; bars: { name: string; v: number; foe?: boolean }[]; place?: [number, number]; note?: string } = { goal: '', bars: [] };
  markers: Marker[] = []; actors: Actor[] = []; riders: Rider[] = []; items: Thing[] = []; ev: MEv[] = []; decals: Decal[] = []; /** the finale machine, when there is one: the view copies its state */ variance: Variance | null = null;
  /** things that happened during the last ph.step(): kernels read these */ hits: Ev[] = []; touch: Contact[] = []; /** survives restarts: finale checkpoint and vehicle damage */ save: any = {}; attempts = 0; /** final score for score missions */ score = 0; /** finale: the movement reached, 0..4. Kept across restart() */ leg = 0;
  private ticks: (() => void)[] = []; private aimFn: (() => Target | null) | null = null; private wait = 0; private mid = 1; private keepT: Set<Thing>; private keepZ: Set<any>; private oldHit: any; private old: { rain: number; wx: number; wy: number; wz: number }; private hidden: number[] = []; private wreckT = -1; private limitT = 0; private onLimit: (() => void) | null = null; private endFns: (() => void)[] = []; private said = new Set<string>(); wreckOk = false; private spawnAt = { x: 0, y: 0, z: 0, yaw: 0 };
  constructor(public ph: Phys, public def: MissionDef, design: Design, opt: { bot?: boolean; assist?: number; carry?: Carry | Design[] | null } = {}) {
    this.L = ph.L; this.design = def.lend ?? design; this.assist = clamp(opt.assist ?? 1, .5, 1.5); this.bot = !!opt.bot; const c = opt.carry; this.carry = !c ? null : Array.isArray(c) ? { designs: c, order: c.map((_, i) => i) } : c; this.leg = this.carry?.from ?? 0; this.keepT = new Set(ph.things.filter(t => t.prop < 0)); this.keepZ = new Set(ph.zones); this.old = { rain: ph.rain, wx: ph.wind.x, wy: ph.wind.y, wz: ph.wind.z }; this.oldHit = ph.onHit; ph.onHit = (a, b, J) => { this.oldHit?.(a, b, J); if ((a.thing || b.thing || a.tag || b.tag) && this.touch.length < 200) this.touch.push({ a, b, J }); }; this.begin();
  }
  private begin() {
    const ph = this.ph, d = this.def; this.rng = new Rng(d.n * 7919 + 17); ph.rng = new Rng(7 + d.n); this.state = 'count'; this.t = 0; this.medal = 0; this.why = ''; this.score = 0; this.wait = 2.2; this.wreckT = -1; this.limitT = 0; this.onLimit = null; this.wreckOk = false; this.said.clear(); this.attempts++; const w = WX[d.weather ?? 'clear']; ph.rain = w[0]; ph.wind.set(w[1], 0, w[2]); this.hud = { goal: d.brief.goal, bars: [] }; if (d.par.k === 'time' && d.par.b) this.limit(d.par.b); d.setup(this); if (!this.player) { const s = this.spot(d.spot); this.start(s.x, s.z, s.yaw); } this.ev.push({ t: 'count', v: Math.ceil(this.wait) });
  }
  // ---------- set-up helpers ----------
  spot(id: string): Spot { const s = this.L.spots.find(s => s.id === id); if (!s) throw new Error('no spot ' + id); return s; }
  /** ground height; with `near` it finds decks, roofs and bridges around that height */
  gy(x: number, z: number, near?: number) { let h = this.ph.height(x, z); const top = near === undefined ? h + 3 : near + 3; const c = this.ph.cast(x, top, z, 0, -1, 0, near === undefined ? 3.2 : 60, CG.WORLD); if (c) h = Math.max(near === undefined ? h : -1e9, top - c.t); return h; }
  /** put the player here. wet = start afloat */
  start(x: number, z: number, yaw = 0, o: { y?: number; wet?: boolean; design?: Design } = {}) { const ph = this.ph; const g = this.gy(x, z, o.y), y = o.wet ? Math.max(g, ph.water(x, z) - .5) : g; this.clear(x, z, 7); if (this.player && !this.player.dead) this.player.remove(); this.spawnAt = { x, y, z, yaw }; const v = this.player = new Vehicle(ph, o.design ?? this.design, x, y, z, yaw, { team: 0 }); v.invuln = 3; return v; }
  /** hide loose street furniture here for the length of the mission */
  clear(x: number, z: number, r: number, keep?: (id: string) => boolean) { const P = this.ph.propPos, T = this.L.propTypes; this.L.props.forEach((p, i) => { const dx = P[i * 7] - x, dz = P[i * 7 + 2] - z; if (dx * dx + dz * dz > r * r || this.ph.propGone.has(i) || keep?.(T[p.t].id)) return; const t = this.ph.propLive.get(i); if (t) this.ph.kill(t); else { this.ph.propGone.add(i); this.ph.onPropMove?.(i, null); } this.hidden.push(i); }); }
  /** keep a lane free of parked cars and lamp-posts: along a polyline */
  sweep(pts: number[][], w: number, keep?: (id: string) => boolean) { for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[Math.min(i + 1, pts.length - 1)], n = Math.max(1, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / w)); for (let k = 0; k < n; k++) this.clear(p[0] + (q[0] - p[0]) * k / n, p[1] + (q[1] - p[1]) * k / n, w, keep); } }
  item(id: string, x: number, z: number, o: { y?: number; yaw?: number; near?: number; mass?: number; tag?: string; anchored?: boolean; fragile?: number; round?: string; fric?: number; bounce?: number; float?: number; steel?: boolean; data?: any; q?: any; ccd?: boolean } = {}): Thing { const D = ITEMS[id]; if (!D) throw new Error('no item ' + id); const y = o.y ?? this.gy(x, z, o.near) + D.hy + .02; const t = this.ph.thing({ id, x, y, z, hx: D.hx, hy: D.hy, hz: D.hz, mass: o.mass ?? D.mass, yaw: o.yaw, q: o.q, round: o.round ?? D.round, steel: o.steel ?? D.steel, float: o.float ?? D.float, bounce: o.bounce ?? D.bounce, fric: o.fric ?? D.fric, fragile: o.fragile ?? D.fragile, anchored: o.anchored, sound: D.sound, tag: o.tag ?? 'mission', data: o.data, ccd: o.ccd }); this.items.push(t); return t; }
  drop(t: Thing) { const i = this.items.indexOf(t); if (i >= 0) this.items.splice(i, 1); if (!t.dead) { if (t.held?.hook) { const v = this.ph.vehicles.find(v => v.parts.includes(t.held)); v?.unhook(t.held); } this.ph.kill(t); } }
  foe(id: string, x: number, z: number, yaw = 0, o: { name?: string; char?: string; skill?: number; foe?: boolean; tough?: number; y?: number; style?: 'clean' | 'rough' | 'sniper' | 'coward'; wet?: boolean; pace?: number; team?: number; driver?: boolean } = {}): Actor { const d = FOES[id]; if (!d) throw new Error('no foe ' + id); const g = this.gy(x, z, o.y); this.clear(x, z, 5); const v = new Vehicle(this.ph, clone(d), x, o.wet ? Math.max(g, this.ph.water(x, z) - .5) : g, z, yaw, { team: o.team ?? 1, bot: true, tough: (o.tough ?? 1) * (.6 + .4 * this.assist) }); v.driver = o.char ?? 'goon'; const drv = o.driver === false ? undefined : new Driver(v, { skill: clamp((o.skill ?? .6) * (.75 + .25 * this.assist)), style: o.style }); if (drv) drv.pace = o.pace ?? 1; const a: Actor = { v, name: o.name ?? d.name, char: o.char, driver: drv, foe: o.foe !== false }; this.actors.push(a); return a; }
  mark(kind: Marker['kind'], x: number, z: number, r: number, o: Partial<Marker> & { near?: number } = {}): Marker { const { near, ...q } = o; const m: Marker = { id: this.mid++, kind, x, z, r, y: q.y ?? this.gy(x, z, near), active: true, col: 'go', ...q }; this.markers.push(m); return m; }
  unmark(m: Marker) { const i = this.markers.indexOf(m); if (i >= 0) this.markers.splice(i, 1); }
  tick(f: () => void) { this.ticks.push(f); } atEnd(f: () => void) { this.endFns.push(f); }
  /** the advice in force, so a mission can wrap a kernel's */
  get advice() { return this.aimFn; }
  /** what the player should do next */
  aim(f: () => Target | null) { this.aimFn = f; }
  /** time limit in seconds (already adjusted for difficulty); when it runs out `f` decides, or the mission is lost */
  limit(sec: number, f?: () => void) { this.limitT = sec / (.5 + .5 * this.assist); this.onLimit = f ?? null; }
  get left() { return Math.max(0, this.limitT - this.t); }
  say(who: string, text: string, once = true) { if (once && this.said.has(text)) return; this.said.add(text); this.ev.push({ t: 'say', who, text }); }
  push(t: MEv['t'], x: number, y: number, z: number, v?: number, text?: string) { if (this.ev.length < 200) this.ev.push({ t, x, y, z, v, text }); }
  target(): Target | null { return this.state === 'run' || this.state === 'count' ? this.aimFn?.() ?? null : null; }
  at(t: Thing) { return t.body.translation(); }
  /** is this thing travelling with a vehicle: in a tray, on the roof, or in a claw? */
  carried(t: Thing, v = this.player) { if (t.dead || v.dead) return false; if (t.held) return v.parts.includes(t.held); const p = this.at(t), dx = p.x - v.pos.x, dy = p.y - v.pos.y, dz = p.z - v.pos.z; const l = tv.set(dx, dy, dz).applyQuaternion(tq.copy(v.grp[v.root.g].q).invert()); const e = v.extent; if (Math.abs(l.x) > e.x + t.hx * .5 || Math.abs(l.z) > e.z + t.hz * .5 || l.y < e.y0 + .1 || l.y > e.y1 + 2.5 + t.hy * 2) return false; const u = t.body.linvel(); return Math.hypot(u.x - v.vel.x, u.z - v.vel.z) < 3.5 + v.speed * .3 && dy > -v.radius && p.y - t.hy > this.ph.height(p.x, p.z) + .12; }
  /** the loader crane: packs things into the biggest containers on the vehicle; whatever has no box waits politely in front (or behind) */
  load(L: Thing[], o: { behind?: boolean } = {}) {
    const v = this.player; const box = v.parts.filter(p => p.alive && v.att(p) && ['tray', 'cage', 'padded', 'hopper'].includes(p.d.util?.kind ?? '') && p.U.y > .5).sort((a, b) => b.hs.x * b.hs.z * b.hs.y - a.hs.x * a.hs.z * a.hs.y); let out = 0; const fill = box.map(() => 0), lay = box.map(() => ({ n: 0, h: 0 }));
    for (const t of L) { let done = false; for (let bi = 0; bi < box.length && !done; bi++) { const p = box[bi], W = p.hs.x - .06, Z = p.hs.z - .06, fit = (hx: number, hz: number) => Math.max(0, Math.floor(W / hx + .001)) * Math.max(0, Math.floor(Z / hz + .001)); const a = fit(t.hx, t.hz), b = fit(t.hz, t.hx), turn = b > a, hx = turn ? t.hz : t.hx, hz = turn ? t.hx : t.hz; let per = Math.max(a, b); const deep = p.d.id !== 'tray'; if (!per) { if (hx > W + .5 || hz > Z + .5 || fill[bi]) continue; per = 1; } const nx = Math.max(1, Math.floor(W / hx + .001)), nz = Math.max(1, Math.floor(Z / hz + .001)), q = lay[bi]; const maxH = deep ? p.hs.y * 2 + .5 : 2.4; if (q.n >= per) { q.n = 0; q.h += t.hy * 2 + .02; } if (q.h + t.hy * 2 > maxH && fill[bi]) continue; const i = q.n % nx, k = Math.floor(q.n / nx); tv.set(p.c.x + (nx > 1 ? (i - (nx - 1) / 2) * hx * 2.03 : 0), p.c.y - p.hs.y + .14 + q.h + t.hy, p.c.z + (nz > 1 ? (k - (nz - 1) / 2) * hz * 2.03 : 0)); const g = v.grp[p.g]; const w = tv.clone().applyQuaternion(g.q).add(g.p); const Q = g.q.clone(); if (turn) Q.multiply(tq.setFromAxisAngle(up0, Math.PI / 2)); t.body.setTranslation(w, true); t.body.setRotation(Q, true); t.body.setLinvel(g.v, true); t.body.setAngvel({ x: 0, y: 0, z: 0 }, true); q.n++; fill[bi]++; done = true; }
      if (!done) { const s = o.behind ? -1 : 1, col = out % 3, row = Math.floor(out / 3), dist = v.radius + 1.8 + Math.max(t.hx, t.hz) + row * (t.hz * 2 + .5), side = (col ? col === 1 ? -1 : 1 : 0) * (t.hx * 2 + .4); const x = v.pos.x + v.fwd.x * s * dist + v.right.x * side, z = v.pos.z + v.fwd.z * s * dist + v.right.z * side; const y = this.gy(x, z, v.pos.y) + t.hy + .05; t.body.setTranslation({ x, y, z }, true); t.body.setLinvel({ x: 0, y: 0, z: 0 }, true); t.body.setAngvel({ x: 0, y: 0, z: 0 }, true); t.body.setRotation(tq.setFromAxisAngle(up0, Math.atan2(-v.fwd.x, -v.fwd.z)), true); out++; } }
    return out;
  }
  // ---------- judging ----------
  /** medal for a number against the mission's par */
  rank(n: number): Medal { const p = this.def.par; if (p.k === 'time') return n <= p.g / this.ease ? 3 : n <= p.s / this.ease ? 2 : 1; return n >= p.g * this.ease ? 3 : n >= p.s * this.ease ? 2 : n >= (p.b ?? 0) * this.ease ? 1 : 0; }
  private get ease() { return this.assist < 1 ? .7 + .3 * this.assist : this.assist > 1 ? .8 + .2 * this.assist : 1; }
  /** done: grade by time or by score */
  finish(n = this.def.par.k === 'time' ? this.t : this.score, why = '') { this.score = n; const m = this.rank(n); if (m) this.win(m); else this.lose(why || this.rng.pick(this.def.fail)); }
  win(m: Medal) { if (this.state !== 'run') return; this.state = 'won'; this.medal = m; this.ev.push({ t: 'won', v: m }); this.over(); }
  lose(why = '') { if (this.state !== 'run') return; this.state = 'lost'; this.medal = 0; this.why = why ||= this.def.fail[0]; this.ev.push({ t: 'lost', text: why }); this.over(); }
  private over() { for (const a of this.actors) if (a.driver) a.driver.goal = { k: 'idle' }; for (const m of this.markers) m.active = false; }
  /** out of the fight: wrecked, stripped, on its back or unable to move */
  beaten(a: Actor) { const v = a.v; if (a.out) return true; if (v.dead || v.wrecked) return a.out = true; const move = v.parts.some(p => p.alive && v.att(p) && (p.d.engine || p.d.jet)) && v.parts.some(p => p.alive && v.att(p) && (p.d.wheel && p.d.wheel.tq > 0 || p.d.prop || p.d.jet || p.d.water?.kind === 'hover')); a.still = !move || v.health < .3 || v.up.y < .1 && v.speed < 1.5 ? (a.still ?? 0) + DT : Math.max(0, (a.still ?? 0) - DT); if (a.still > 2.5) { a.out = true; v.empty = true; } return !!a.out; }
  // ---------- running ----------
  step() {
    const ph = this.ph, dt = DT; this.hits.length = 0; for (const e of ph.ev) if (!(e as any)._m) { (e as any)._m = 1; if (e.t !== 'foam' && e.t !== 'crash' && e.t !== 'trail') this.hits.push(e); }
    if (this.state === 'count') { const w0 = Math.ceil(this.wait); this.wait -= dt; for (const v of [this.player, ...this.actors.map(a => a.v)]) { for (const g of v.grp) if (!g.dead) { const u = g.body.linvel(); g.body.setLinvel({ x: 0, y: this.wait > 1.7 ? u.y : Math.min(u.y, .2), z: 0 }, true); g.body.setAngvel({ x: 0, y: 0, z: 0 }, true); } v.ctl.thr = 0; v.ctl.act.fill(false); } const w1 = Math.ceil(this.wait); if (w1 !== w0) this.ev.push({ t: 'count', v: w1 }); if (this.wait <= 0) { this.state = 'run'; for (const f of this.startFns) f(); } this.touch.length = 0; return; }
    if (this.state === 'run') {
      this.t += dt; if (ph.tick % 180 === 0 && this.items.some(t => t.dead)) { const L = this.items.filter(t => !t.dead); this.items.length = 0; this.items.push(...L); } if (this.limitT) this.hud.timer = { t: this.left, down: true }; else this.hud.timer = { t: this.t, par: this.def.par.k === 'time' ? this.def.par.g : undefined }; for (const a of this.actors) if (a.driver && !a.out) a.driver.update(dt); for (const f of this.ticks) { f(); if (this.state !== 'run' || this.go) break; }
      if (this.go) { const g = this.go; this.go = null; this.sweepUp(); this.begin(); this.attempts--; this.push('phase', this.player.pos.x, this.player.pos.y, this.player.pos.z, this.leg, g); return; }
      const v = this.player; if (this.state === 'run' && !v.root.d.seat?.sealed) { const air = 14 - v.uwT; if (v.uwT > 3) this.hud.note = `Breath: ${Math.max(0, Math.ceil(air))}`; else if (this.hud.note?.startsWith('Breath')) this.hud.note = undefined; if (air < 0) this.lose('You ran out of breath. A sealed cockpit has some.'); }
      if (this.state === 'run' && v.wrecked && !this.wreckOk) { if (this.wreckT < 0) this.wreckT = 1.6; else if ((this.wreckT -= dt) < 0) this.lose(this.rng.pick(this.def.fail)); } if (this.state === 'run' && this.limitT && this.t >= this.limitT) { if (this.onLimit) this.onLimit(); if (this.state === 'run') this.lose('Out of time. ' + this.rng.pick(this.def.fail)); }
    } else for (const a of this.actors) if (a.driver && !a.out) a.driver.update(dt); this.touch.length = 0;
  }
  private startFns: (() => void)[] = [];
  /** run f when the countdown ends */
  onStart(f: () => void) { this.startFns.push(f); }
  private sweepUp() {
    const ph = this.ph; for (const f of this.endFns) f(); this.endFns = []; for (const a of this.actors) a.v.remove(); if (this.player && !this.player.dead) this.player.remove(); this.player = null as any; for (const t of [...ph.things]) if (t.prop < 0 && !this.keepT.has(t)) ph.kill(t); const S = (ph as any).shots; if (S) S.length = 0; for (const z of [...ph.zones]) if (!this.keepZ.has(z)) ph.dropZone(z); this.actors = []; this.riders = []; this.items = []; this.markers = []; this.decals = []; this.ticks = []; this.startFns = []; this.aimFn = null; this.variance = null; this.touch.length = 0; this.hidden = []; ph.resetProps();
  }
  private go: string | null = null;
  /** finale: clear the stage and set up the next movement at the end of this step. The attempt goes on; `save` and `leg` stay. */
  next(text: string) { this.go = text; }
  restart(design?: Design) { this.go = null; this.sweepUp(); if (design && !this.def.lend) this.design = design; this.ev = []; this.begin(); }
  dispose() { this.sweepUp(); const ph = this.ph; ph.onHit = this.oldHit; ph.rain = this.old.rain; ph.wind.set(this.old.wx, this.old.wy, this.old.wz); this.state = this.state === 'run' || this.state === 'count' ? 'lost' : this.state; }
  /** may this design take part? null = yes, otherwise the reason */
  static refuse(def: MissionDef, d: Design): string | null { return def.lend ? null : def.rule?.check(d, stats(d)) ?? null; }
}
void RAPIER; void GRAV; void CELL; void (0 as unknown as PartRt);
