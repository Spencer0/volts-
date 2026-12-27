/** What a dashboard knows and how it behaves over time, whatever it looks like. No drawing here, so it can be tested without a screen. */
import { Dial } from '../../core/dial'; import { clamp } from './draw';
export type Sea = 'land' | 'sea'; export type AuxKind = 'alt' | 'bearing' | 'depth';
/** one moment of the vehicle, from the game or from the Style Lab's test buttons. null = this vehicle has no such thing */
export interface Feed { key: unknown; v: number; cruise: number; metric: boolean; sea: boolean; gas: number | null; charge: number | null; check: number | null; tire: number | null; hurt: number; heat: number | null; nitro: number | null; boost: boolean; thr: number; night: number; /** sideways and forward push, m/s² */ lat: number; lon: number; /** a knock, 0 to 1 */ jolt: number; aux: { kind: AuxKind; v: number } | null }
export interface Lamp { id: 'check' | 'tire' | 'gas' | 'charge'; name: string; /** 0 off, 1 amber, 2 red */ lv: number; /** brightness now */ glow: number; /** seconds since it changed */ age: number }
export interface Mini { id: 'charge' | 'heat' | 'hurt' | 'nitro'; v: number; bad: boolean }
export type Ev = 'gas' | 'check' | 'tire' | 'start' | 'dead' | 'full' | 'cough';
export interface Moment { t: number; dur: number; elec: boolean; again: boolean; n: number }
const wire = () => ({ x: 0, d: 0 }); /** a damped spring */
const pull = (s: { x: number; d: number }, to: number, k: number, c: number, dt: number) => { for (let n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; n > 0; n--) { s.d += ((to - s.x) * k - s.d * c) * h; s.x += s.d * h; } };
export class Dash {
  dial = new Dial(20, 2.237); unit = 'mph'; /** the exact speed, rounded only for printing */ num = 0; t = 0; dt = 0; private key: unknown = null; private per = 0; private cr = -1; f!: Feed;
  /** main tank or battery: the needle, and the truth */ fuel = 1; tank = 1; elec = false; hasFuel = true; private fs = { x: 1, d: 0 };
  lamps: Lamp[] = []; minis: Mini[] = []; aux: { kind: AuxKind; v: number; n: number; age: number; out: number } | null = null; private auxS = wire(); private auxT = 0;
  /** electricity to each instrument, 0 to 1 */ pw = { spd: 1, fuel: 1, lamps: 1, mini: 1 }; private flick = 0; /** seconds since the ignition, or Infinity when settled */ ign = Infinity; private quick = false;
  /** 0 fine, 1 low, 2 nearly empty, 3 empty */ stage = 0; /** 0 to 1: how much the fuel gauge shouts */ near = 0; dryT = 0; dries = 0; moment: Moment | null = null; coughT = 2; /** just coughed, 1 to 0 */ cough = 0; /** refuelled: seconds since, or Infinity */ joy = Infinity;
  boost = 0; kick = 0; kx = 0; ky = 0; slosh = wire(); night = 0; calm = false; cb = 0; /** what the liquid, the lines and the lights are doing depends on this */ go = 0; private snd: Record<string, number> = {};
  constructor(public on: (e: Ev, first: boolean) => void = () => { }) { }
  ignite(quick = false) { this.ign = 0; this.quick = quick; this.on('start', !quick); }
  /** the starting sweep: 0 to 1 and back down to the truth */
  private sweep() { const T = this.quick ? .7 : 1.25, u = this.ign / T; return u >= 1 ? null : u < .12 ? 0 : u < .5 ? clamp((u - .12) / .3) : 1 - clamp((u - .5) / .3); }
  get testing() { return this.ign < (this.quick ? .45 : .85); }
  update(f: Feed, dt: number) {
    this.f = f; this.dt = dt; this.t += dt; const first = this.key !== f.key; const per = f.sea ? 1.944 : f.metric ? 3.6 : 2.237; if (first || per !== this.per || f.cruise !== this.cr) { const change = !first; this.dial = new Dial(f.cruise, per); this.unit = f.sea ? 'knots' : f.metric ? 'km/h' : 'mph'; this.per = per; this.cr = f.cruise; this.key = f.key; const m = f.gas ?? f.charge; if (first && m !== null) { this.fs.x = 0; } if (first) { this.stage = 0; this.dryT = 0; this.moment = null; this.joy = Infinity; this.lamps = []; this.near = 0; } this.ignite(change || this.t > 60 && this.dries > 0); }
    this.night = f.night; this.ign += dt; if (this.ign > 3) this.ign = Infinity; const sw = this.sweep(); const v = Math.abs(f.v) * per; this.num = Math.round(v); this.go = clamp(v / this.dial.top); this.dial.update(v, dt, sw ?? undefined); this.boost += ((f.boost ? 1 : 0) - this.boost) * (1 - Math.exp(-dt * (f.boost ? 14 : 3)));
    if (f.jolt > .05) this.kick = Math.max(this.kick, f.jolt); this.kick *= Math.exp(-dt * 3.6); const K = this.calm ? 0 : this.kick * 7 + this.dial.strain * 1.6 + this.boost * .7; this.kx = Math.sin(this.t * 61) * K; this.ky = Math.cos(this.t * 73) * K * .8; pull(this.slosh, clamp(f.lat / 12, -1.2, 1.2), 46, 2.6, dt); this.slosh.x = clamp(this.slosh.x, -1.6, 1.6);
    // ---- fuel
    this.hasFuel = f.gas !== null || f.charge !== null; this.elec = f.gas === null && f.charge !== null; const m = f.gas ?? f.charge ?? 1; this.tank = m; const was = this.stage, st = !this.hasFuel ? 0 : m <= .0005 ? 3 : was === 3 && m < .05 ? 3 : m < .1 || was === 2 && m < .12 ? 2 : m < .25 || was === 1 && m < .28 ? 1 : 0; if (st !== was) { this.stage = st; if (st === 3) { this.dryT = 0; this.dries++; const again = this.dries > 1; this.moment = { t: 0, dur: again ? 2 : 3.8, elec: this.elec, again, n: this.dries }; this.on('dead', !again); } else if (was === 3) { this.joy = 0; this.moment = null; this.ign = 0; this.quick = false; this.on('full', true); } }
    const twitch = this.stage === 1 || this.stage === 2 ? Math.max(0, Math.sin(this.t * 1.7)) ** 24 * .05 * Math.sin(this.t * 40) : 0; pull(this.fs, clamp((sw ?? m) + (this.calm ? 0 : twitch)), 120, 13, dt); this.fs.x = clamp(this.fs.x, -.02, 1.03); this.fuel = clamp(this.fs.x); this.near += ((this.stage >= 2 ? 1 : 0) - this.near) * (1 - Math.exp(-dt * 5)); this.joy += dt; this.cough *= Math.exp(-dt * 7);
    if (this.stage === 2 && f.thr > .1 && (this.coughT -= dt) < 0) { this.coughT = 1.6 + hashT(this.t) * 3 * (m / .1 + .35); this.cough = 1; this.flick = .34; this.kick = Math.max(this.kick, .3); this.on('cough', true); } this.flick -= dt;
    if (this.stage === 3) this.dryT += dt; if (this.moment && (this.moment.t += dt) > this.moment.dur) this.moment = null;
    // ---- power: a cough dips it, an empty tank takes it away one instrument after another
    const D = this.stage === 3 ? this.dryT : -1, out = (at: number) => D < 0 ? 1 : D > at ? .0 : D > at - .28 && !this.calm ? (Math.sin(D * 70) > 0 ? .9 : .25) : 1, dip = this.flick > 0 ? this.calm ? .7 : .35 + .65 * Math.abs(Math.sin(this.t * 38)) : 1, q = 1 - Math.exp(-dt * 30); const P = this.pw; P.lamps += (out(.3) * dip - P.lamps) * q; P.mini += (out(.5) * dip - P.mini) * q; P.fuel += (out(.75) * dip - P.fuel) * q; P.spd += (out(1.05) * dip - P.spd) * q;
    // ---- lights
    const want: [Lamp['id'], string, number | null][] = [['check', 'CHECK', f.check], ['tire', 'TIRE', f.tire], [this.elec ? 'charge' : 'gas', this.elec ? 'BATT' : 'GAS', this.hasFuel ? this.stage >= 2 ? 2 : this.stage : null]]; const L: Lamp[] = []; for (const [id, name, lv] of want) { if (lv === null) continue; const l = this.lamps.find(q => q.id === id) ?? { id, name, lv: 0, glow: 0, age: 9 }; if (lv !== l.lv) { if (lv && !l.lv && !(this.stage === 3 && (id === 'gas' || id === 'charge')) && this.t - (this.snd[id] ?? -9) > 4) { this.snd[id] = this.t; this.on(id === 'charge' ? 'gas' : id, true); } l.lv = lv; l.age = 0; } l.age += dt; const pulse = l.lv === 2 && (id === 'gas' || id === 'charge') && !this.calm ? .72 + .28 * Math.sin(this.t * 7) : 1; const g = this.testing ? 1 : l.lv ? pulse * Math.max(id === 'gas' || id === 'charge' ? .8 : .25, this.pw.lamps) : 0; l.glow += (g - l.glow) * (1 - Math.exp(-dt * 22)); L.push(l); } this.lamps = L;
    // ---- the small readings the old display had
    const M: Mini[] = []; if (f.gas !== null && f.charge !== null) M.push({ id: 'charge', v: f.charge, bad: f.charge < .25 }); if (f.heat !== null) M.push({ id: 'heat', v: f.heat, bad: f.heat > .7 }); if (f.nitro !== null) M.push({ id: 'nitro', v: f.nitro, bad: false }); M.push({ id: 'hurt', v: f.hurt, bad: f.hurt < .45 }); this.minis = M;
    // ---- height, heading or depth, whichever matters now
    const A = f.aux; if (A && (!this.aux || this.aux.kind !== A.kind || this.aux.out > 0)) { if (this.aux?.kind === A.kind) { this.aux.out = 0; } else { this.aux = { kind: A.kind, v: A.v, n: A.v, age: 0, out: 0 }; this.auxS.x = A.v; this.auxS.d = 0; } } if (this.aux) { this.aux.age += dt; if (A) { let to = A.v; if (A.kind === 'bearing') { while (to - this.auxS.x > 180) to -= 360; while (to - this.auxS.x < -180) to += 360; } pull(this.auxS, to, 60, 11, dt); this.aux.v = A.v; this.aux.n = this.auxS.x; } else if ((this.aux.out += dt) > .3) this.aux = null; } void this.auxT;
  }
  /** a needle's nervousness at speed, in turns of the dial */
  get shake() { return this.calm ? 0 : (Math.sin(this.t * 47) + Math.sin(this.t * 71.3)) * (.0012 * clamp((this.go - .5) * 3) + .0045 * this.dial.strain + .002 * this.boost); }
}
const hashT = (t: number) => { const s = Math.sin(t * 91.7) * 4375.5; return s - Math.floor(s); };
export const COLS = (cb: number) => cb ? { a: '#ffc21a', r: '#ff2d78' } : { a: '#ffb01f', r: '#ff2f1f' };
export const WORD = (e: boolean) => e ? ['OUT', 'OF', 'JUICE'] : ['OUT', 'OF', 'GAS'];
export const compass = (d: number) => ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'][Math.round((((d % 360) + 360) % 360) / 45) % 8];
/** what the extra instrument says: big figure, small unit, title */
export function auxText(a: { kind: AuxKind; v: number }, metric: boolean): [string, string, string] { return a.kind === 'bearing' ? [String(Math.round((a.v % 360 + 360) % 360) % 360).padStart(3, '0'), compass(a.v), 'BEARING'] : [String(Math.max(0, Math.round(a.v * (metric ? 1 : 3.281)))), metric ? 'm' : 'ft', a.kind === 'alt' ? 'ALTITUDE' : 'DEPTH']; }
