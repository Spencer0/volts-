/** What a vehicle sounds like, worked out from what is bolted to it. */
import { clamp, lerp, smooth } from '../core/math';
import { ENG, rpmHz } from './engines';
import type { Bank } from './bank';
export interface VehicleSoundState { engines: { kind: string; n: number }[]; jets: { kind: string; on: number; n: number }[]; props: { kind: 'air' | 'water' | 'rotor'; n: number; spin: number }[]; load: number; rpm: number; speed: number; surface: number; slip: number; grounded: number; damage: number; inWater: number; fuelLow: boolean }
/** one looping sample that only exists while it can be heard */
export class LoopV {
  src: AudioBufferSourceNode | null = null; g: GainNode; private lv = -1; private rt = -1; private quiet = 0;
  constructor(private ctx: BaseAudioContext, private bank: Bank, public key: string, dest: AudioNode, private off = Math.random()) { this.g = ctx.createGain(); this.g.gain.value = 0; this.g.connect(dest); }
  set(gain: number, rate = 1, dt = .016, tc = .05) {
    const now = this.ctx.currentTime; if (!(gain >= 0)) gain = 0; if (!(rate > 0 && rate < 9)) rate = 1;
    if (!this.src) { if (gain < .003) return; const b = this.bank.get(this.key); if (!b) return; const s = this.src = this.ctx.createBufferSource(); s.buffer = b; s.loop = true; s.playbackRate.value = this.rt = rate; s.connect(this.g); s.start(now, this.off * b.duration); this.lv = 0; this.g.gain.setValueAtTime(0, now); }
    if (gain < .002) { this.quiet += dt; if (this.quiet > 1.2) { this.src.stop(); this.src.disconnect(); this.src = null; this.lv = -1; this.quiet = 0; return; } } else this.quiet = 0;
    if (Math.abs(gain - this.lv) > .004 + this.lv * .015 || gain === 0 && this.lv > 0) { this.lv = gain; this.g.gain.setTargetAtTime(gain, now, tc); }
    if (Math.abs(rate - this.rt) > this.rt * .002) { this.rt = rate; this.src.playbackRate.setTargetAtTime(rate, now, .03); }
  }
  kill(fade = .12) { const s = this.src, g = this.g; if (s) { const t = this.ctx.currentTime; g.gain.setTargetAtTime(0, t, fade / 3); s.stop(t + fade * 1.5); s.onended = () => g.disconnect(); this.src = null; } else g.disconnect(); }
}
interface EngV { kind: string; n: number; clones: { det: number; ph: number; z: LoopV[] }[]; r: number }
export class VehicleVoice {
  out: GainNode; pan: StereoPannerNode; lp: BiquadFilterNode; engLp: BiquadFilterNode; eng: EngV[] = []; extra = new Map<string, LoopV>(); sig = ''; roll: LoopV | null = null; rollS = -1; oldRoll: { l: LoopV; t: number }[] = []; private pl = 0; private gap = 0; private ding = 4; private wound = 0; private keyT = 0; private popT = 0; private pops = 0; private t = Math.random() * 9; dop = 1; private spool = new Map<string, number>(); private cut = 0;
  constructor(private ctx: BaseAudioContext, private bank: Bank, dest: AudioNode, public me: boolean, private shot: (n: string, g: number, p: number) => void) {
    this.out = ctx.createGain(); this.out.gain.value = me ? 1 : 0; this.lp = ctx.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 18000; this.pan = ctx.createStereoPanner(); this.engLp = ctx.createBiquadFilter(); this.engLp.type = 'lowpass'; this.engLp.Q.value = .5; this.engLp.frequency.value = 2500; this.engLp.connect(this.out); this.out.connect(this.lp); this.lp.connect(this.pan); this.pan.connect(dest);
  }
  private build(st: VehicleSoundState) {
    for (const e of this.eng) for (const c of e.clones) for (const l of c.z) l.kill(); const es = st.engines.filter(e => ENG[e.kind] && e.n > 0).sort((a, b) => b.n - a.n).slice(0, this.me ? 3 : 1), most = [3, 3, 2, 1][es.length];
    this.eng = es.map(e => ({ kind: e.kind, n: e.n, r: .0, clones: Array.from({ length: this.me ? Math.min(most, e.n) : 1 }, (_, i) => ({ det: [0, .031, -.024][i], ph: i * 2.1, z: (this.me ? [0, 1, 2] : [1]).map(z => new LoopV(this.ctx, this.bank, `e:${e.kind}:${z}`, this.engLp, (i * .37 + z * .13) % 1)) })) }));
  }
  private ex(k: string, gain: number, rate: number, dt: number) { let l = this.extra.get(k); if (!l) { if (gain < .003) return; this.extra.set(k, l = new LoopV(this.ctx, this.bank, 'l:' + k, this.out)); } l.set(gain, rate, dt); }
  /** pm = global pitch multiplier (slow motion) */
  update(st: VehicleSoundState, dt: number, pm: number) {
    const sig = st.engines.map(e => e.kind + e.n).join(); if (sig !== this.sig) { this.sig = sig; this.build(st); } this.t += dt; const P = pm * this.dop, sp = Math.abs(st.speed) || 0, load = clamp(st.load || 0), rpm = clamp(st.rpm || 0, 0, 1.15), now = this.ctx.currentTime, me = this.me;
    // sputtering on fumes
    let sput = 1; if (st.fuelLow && this.eng.some(e => !['elec', 'pedal', 'wind', 'reactor'].includes(e.kind))) { this.gap -= dt; if (this.gap < 0) { this.gap = .18 + Math.random() * .7; this.cut = .07 + Math.random() * .1; if (Math.random() < .5) this.shot('_cough', .7, 1); } if (this.cut > 0) { this.cut -= dt; sput = .12; } }
    const tot = this.eng.reduce((a, e) => a + ENG[e.kind].gain ** 2 * Math.min(4, Math.sqrt(e.n)), 0), norm = tot > 0 ? Math.min(1, 1.35 / Math.sqrt(tot)) : 1; let bright = 700;
    for (const e of this.eng) {
      const D = ENG[e.kind]; e.r += (rpm - e.r) * (1 - Math.exp(-dt * (rpm > e.r ? D.up : D.dn))); const r = e.r, hz = rpmHz(e.kind, r); let g = D.gain * norm * (.5 + .3 * r + .42 * load) * sput; bright = Math.max(bright, 850 + 2300 * r + 4200 * load * (.45 + .55 * r));
      if (e.kind === 'elec') g *= smooth(.005, .12, r) * (.55 + .45 * load); else if (e.kind === 'pedal' || e.kind === 'wind') g *= smooth(.01, .07, r); else if (e.kind === 'reactor' || e.kind === 'steam') g *= .75 + .4 * load;
      const x = Math.log(hz / D.hz[0]) / Math.log(D.hz[2] / D.hz[0]), m = Math.log(D.hz[1] / D.hz[0]) / Math.log(D.hz[2] / D.hz[0]);
      e.clones.forEach((c, i) => { const wob = 1 + c.det + .006 * Math.sin(this.t * (1.3 + i * .4) + c.ph) + (e.kind === 'mower' ? .012 * Math.sin(this.t * 5.1 + c.ph) * (1 - r) : 0), cg = g / Math.sqrt(e.clones.length) * (1 + .12 * (Math.min(e.n, 8) - e.clones.length)); if (!me) { c.z[0].set(cg, clamp(hz / D.hz[1] * wob * P, .15, 4), dt); return; }
        const a = smooth(m * .35, m * .95, x), b = smooth(m + (1 - m) * .3, m + (1 - m) * .95, x), w = [Math.sqrt(1 - a), Math.sqrt(a * (1 - b)), Math.sqrt(b)]; for (let z = 0; z < 3; z++) c.z[z].set(cg * w[z], clamp(hz / D.hz[z] * wob * P, .15, 4), dt); });
      if (me && e.kind === 'reactor' && (this.ding -= dt * (.4 + load)) < 0) { this.ding = 5 + Math.random() * 9; this.shot('ding', .5, 1); }
      if (me && e.kind === 'wind') { if (r > .3) this.wound = 5; else if (sp < 1 && load < .05 && this.wound > 0 && (this.keyT -= dt) < 0) { this.wound--; this.keyT = .95; this.shot('_wind_key', .8, 1); } }
      if (me && (e.kind === 'v8' || e.kind === 'four' || e.kind === 'mower') && this.pl > .65 && load < .3 && r > .5 && this.pops <= 0) { this.pops = 1 + Math.floor(Math.random() * (e.kind === 'v8' ? 4 : 2)); this.popT = .05; }
    }
    this.pl += (load - this.pl) * (1 - Math.exp(-dt * 9)); if (this.pops > 0 && (this.popT -= dt) < 0) { this.pops--; this.popT = .05 + Math.random() * .16; this.shot('_pop', .55, .8 + Math.random() * .5); }
    this.engLp.frequency.setTargetAtTime(Math.min(9000, bright), now, .06);
    for (const j of st.jets) { const k = ['blower', 'jet', 'rocket', 'ext'].includes(j.kind) ? j.kind : 'blower', o0 = this.spool.get(k) ?? 0, on = clamp(j.on || 0), rt = k === 'jet' ? (on > o0 ? 1.6 : 1.1) : 12, o = o0 + (on - o0) * (1 - Math.exp(-dt * rt)); this.spool.set(k, o); this.ex('j_' + k, o * (k === 'jet' ? .95 : k === 'rocket' ? 1.05 : .7) * Math.min(1.5, .8 + .2 * j.n), (.5 + .5 * o) * P, dt); }
    for (const k of this.extra.keys()) if (k.startsWith('j_') && !st.jets.some(j => 'j_' + j.kind === k)) { this.spool.set(k.slice(2), 0); this.ex(k, 0, 1, dt); }
    for (const q of ['air', 'water', 'rotor']) { const p = st.props.find(p => p.kind === q); const s = p ? clamp(p.spin || 0, 0, 1.2) : 0; if (p || this.extra.has('p_' + q)) this.ex('p_' + q, s * .75 * Math.min(1.4, .85 + .15 * (p?.n ?? 1)), (.35 + .75 * s) * P, dt); }
    // rubber meets everything
    const gr = clamp(st.grounded), S = (st.surface | 0) === 9 ? 4 : clamp(st.surface | 0, 0, 8); if (S !== this.rollS && gr > .1) { if (this.roll) this.oldRoll.push({ l: this.roll, t: .35 }); this.roll = new LoopV(this.ctx, this.bank, 'l:s' + S, this.out); this.rollS = S; }
    const loud = [.62, .7, .75, .85, .7, .6, .5, .95, .85][S]; this.roll?.set(gr * Math.pow(clamp(sp / 26, 0, 1.15), .8) * loud * .8, clamp(.5 + sp / 36, .5, 1.9) * P, dt, .04); for (const o of this.oldRoll) { o.t -= dt; o.l.set(0, 1, dt, .04); if (o.t < 0) o.l.kill(.05); } if (this.oldRoll.length) this.oldRoll = this.oldRoll.filter(o => o.t >= 0);
    const sl = clamp((st.slip - .14) / .7) * gr * clamp(sp / 4 + load * .5), hard = S === 0 || S === 1 || S === 6 || S === 8; this.ex('skid', hard ? sl * .62 : 0, lerp(.86, 1.12, clamp(st.slip)) * (1 + .03 * Math.sin(this.t * 7)) * P, dt); this.ex('scrub', hard ? sl * .15 : sl * .85, clamp(.7 + sp / 40, .7, 1.5) * P, dt);
    this.ex('rattle', clamp(st.damage) * clamp(sp / 14 + rpm * .45) * .8, clamp(.75 + sp / 45, .75, 1.6) * P, dt); this.ex('wake', clamp(st.inWater) * clamp(.12 + sp / 11) * .8, clamp(.75 + sp / 40, .75, 1.5) * P, dt);
    if (me) this.ex('wind', Math.pow(clamp((sp - 6) / 50, 0, 1.2), 1.4) * (1.1 - .25 * gr) * (1 - clamp(st.inWater) * .8), clamp(.75 + sp / 80, .75, 1.7) * pm, dt);
  }
  place(gain: number, pan: number, lp: number) { if (!(gain >= 0 && lp > 0 && Math.abs(pan) <= 1)) return; const t = this.ctx.currentTime; this.out.gain.setTargetAtTime(gain, t, .06); this.pan.pan.setTargetAtTime(pan, t, .05); this.lp.frequency.setTargetAtTime(lp, t, .08); }
  kill() { const t = this.ctx.currentTime; this.out.gain.setTargetAtTime(0, t, .06); for (const e of this.eng) for (const c of e.clones) for (const l of c.z) l.kill(.25); for (const l of this.extra.values()) l.kill(.25); this.roll?.kill(.25); for (const o of this.oldRoll) o.l.kill(.1); const p = this.pan; setTimeout(() => { try { p.disconnect(); } catch { /* closed */ } }, 700); }
}
