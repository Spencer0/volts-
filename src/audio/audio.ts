/** ROADUNWORTHY audio. One graph: samples come from bank.ts, the house band's tunes from themes.ts, recorded soundtracks from tape.ts. */
import { clamp } from '../core/math';
import { Bank, sfxKeys } from './bank';
import { variants, type Sfx } from './sfx';
import { THEMES, STINGS } from './themes';
import { compiled, Player } from './sequencer';
import { say, VSR } from './voices';
import { VehicleVoice, type VehicleSoundState } from './vehicle';
import { Ambience } from './ambience';
import { Radio, STATIONS } from './radio';
import { Tape, TAPES, SLOTS, slotOf, type Slot, type Track } from './tape';
import { style } from '../core/style';
import { db } from './dsp';
export { SFX, HUD_SFX, type Sfx } from './sfx'; export type { VehicleSoundState } from './vehicle'; export { VOICES } from './voices'; export { SLOTS, type Slot } from './tape';
export type Sting = 'win' | 'medal' | 'fail' | 'crate' | 'unlock' | 'start' | 'discover' | 'phase';
export interface Volumes { master: number; music: number; sfx: number; engine: number; voice: number; radio: number }
interface Shot { s: AudioBufferSourceNode; g: GainNode; end: number; lvl: number; n: string }
interface Veh { st: VehicleSoundState; x: number; y: number; z: number; vx: number; vy: number; vz: number; t: number; v: VehicleVoice | null }
/** sounds that belong to the screen rather than the world: slow motion leaves them alone */
const FLAT = /^(ui_|build_|hud_)|^(checkpoint|countdown|go|timer_tick|crate_get)$/;
/** repeated "ticks" are meant to overlap into a continuous noise */
const MIN: Record<string, number> = { flame_loop_tick: .2, saw_tick: .14, beam_tick: .16, winch_tick: .15, vacuum_tick: .18, skid_tick: .12, spray: .15, rattle: .14, step: .09, ui_hover: .035, ui_type: .028, crash_big: .22, crash_mid: .09, explosion: .09, hubcap: 1.2, siren: 1.7, thunder: 1 };
export class AudioSys {
  stations = STATIONS; onRadioLine: ((speaker: string, text: string) => void) | null = null; bank = new Bank();
  private c: BaseAudioContext | null = null; private own = false; private bus!: Record<'music' | 'sfx' | 'ui' | 'engine' | 'voice' | 'radio' | 'amb' | 'pre' | 'master' | 'musicDuck' | 'ambDuck' | 'sting' | 'mrev' | 'srev', GainNode>; private world!: BiquadFilterNode; private musLp!: BiquadFilterNode; private rev!: GainNode; 
  private vol: Volumes = { master: .9, music: .7, sfx: .85, engine: .75, voice: .9, radio: .75 }; private L = { x: 0, y: 0, z: 0, fx: 0, fy: 0, fz: -1, vx: 0, vy: 0, vz: 0 }; private shots: Shot[] = []; private last = new Map<string, number>(); private rr = new Map<string, number>(); private vehs = new Map<string, Veh>();
  private want: string | null = null; private inten = .5; private play: Player | null = null; private playN = ''; private olds: Player[] = []; private waited = 0; private memo = new Map<string, number>(); private slow = 1; private uw = 0; private amb: Ambience | null = null; private rad: Radio | null = null; private tape: Tape | null = null; private job = false; private dark = false; private aud: Slot | null = null; private pendRadio: [boolean, number | undefined] | null = null; private ambArgs: Parameters<Ambience['set']> | null = null; private duckT = 0; private duckA = 1; private placeN = 0; private placeT = -9; private paused = false; private says = new Map<string, { g: GainNode; end: number }>(); private lines = new Map<string, AudioBuffer>(); private hubT = -99; private later: { t: number; f: () => void }[] = []; private pumpT = 0;
  constructor(o: { ctx?: BaseAudioContext } = {}) {
    try { if (o.ctx) { this.bank.manual = true; this.init(o.ctx); return; } if (typeof window === 'undefined' || typeof AudioBuffer === 'undefined') return; // get the common things ready while the player reads the title
      this.bank.want(sfxKeys(true).filter(k => /:(ui_|build_)/.test(k)), 1); this.bank.want(compiled(THEMES.title).keys, 1);
      document.addEventListener('visibilitychange', () => { const c = this.c as AudioContext | null; if (!c || !this.own || this.paused) return; (document.hidden ? c.suspend() : c.resume()).catch(() => { }); });
    } catch (e) { console.warn('audio unavailable', e); }
  }
  get ready() { return !!this.c && (!this.own || (this.c as AudioContext).state === 'running'); }
  get context() { return this.c; }
  /** what is going on, for debug overlays and tests */
  get stats() { return { shots: this.shots.length, music: this.tape?.now?.f ?? this.playN, notes: this.play?.voices ?? 0, buffers: this.bank.m.size, renderMs: Math.round(this.bank.spent), vehicles: [...this.vehs.values()].filter(v => v.v).length, idle: this.bank.idle }; }
  unlock() {
    try { if (this.c) { if (this.own && !this.paused && (this.c as AudioContext).state !== 'running') (this.c as AudioContext).resume().catch(() => { }); return; }
      const A = (globalThis as any).AudioContext ?? (globalThis as any).webkitAudioContext; if (!A) return; const c = new A({ latencyHint: 'interactive' }) as AudioContext; this.own = true; this.init(c); c.resume().catch(() => { });
    } catch (e) { console.warn('audio unavailable', e); this.c = null; }
  }
  private init(c: BaseAudioContext) {
    const G = (v = 1) => { const g = c.createGain(); g.gain.value = v; return g; }, F = (t: BiquadFilterType, f: number, q = .7) => { const b = c.createBiquadFilter(); b.type = t; b.frequency.value = f; b.Q.value = q; return b; };
    const C = (th: number, ra: number, kn: number, at: number, re: number) => { const d = c.createDynamicsCompressor(); d.threshold.value = th; d.ratio.value = ra; d.knee.value = kn; d.attack.value = at; d.release.value = re; return d; };
    const b = this.bus = { music: G(), sfx: G(), ui: G(), engine: G(), voice: G(), radio: G(), amb: G(), pre: G(.9), master: G(), musicDuck: G(), ambDuck: G(), sting: G(), mrev: G(), srev: G() };
    // glue, limiter, and a soft ceiling. The two trims undo the browser's automatic make-up gain.
    const glue = C(-17, 2.4, 12, .012, .22), t1 = G(db(-5.9)), lim = C(-5, 20, 0, .0015, .09), t2 = G(db(.6)), clip = c.createWaveShaper(), cv = new Float32Array(2049); for (let i = 0; i <= 2048; i++) { const x = (i / 1024 - 1) * 2, a = Math.abs(x); cv[i] = Math.sign(x) * (a < .75 ? a : .75 + .2 * Math.tanh((a - .75) / .2)); } clip.curve = cv; const half = G(.5); b.pre.connect(glue); glue.connect(t1); t1.connect(lim); lim.connect(t2); t2.connect(half); half.connect(clip); clip.connect(b.master); b.master.connect(c.destination);
    this.world = F('lowpass', 20000, .5); this.world.connect(b.pre); b.sfx.connect(this.world); b.engine.connect(this.world); b.amb.connect(b.ambDuck); b.ambDuck.connect(this.world); b.ui.connect(b.pre); b.voice.connect(b.pre); this.musLp = F('lowpass', 20000, .5); b.music.connect(b.musicDuck); b.musicDuck.connect(this.musLp); const air = F('highshelf', 2600); air.gain.value = 4; this.musLp.connect(air); air.connect(b.pre); b.sting.connect(air);
    // one room for everybody: a generated impulse, early slaps then a darkening tail
    const sr = c.sampleRate, n = Math.round(sr * .85), ir = c.createBuffer(2, n, sr); let s = 1234567; for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < n; i++) { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; const t = i / sr, k = .55 * Math.exp(-t * 2.2) + .06; lp += k * (s * 4.656612873e-10 - lp); d[i] = lp * Math.exp(-t * 5.2) * Math.min(1, t / .012) * Math.min(1, (.85 - t) * 8) * .5; } for (let k = 0; k < 7; k++) { const i = Math.round(sr * (.011 + .0093 * k * k * .35 + .006 * k + ch * .0037)); d[i] += (k % 2 ? -1 : 1) * .32 * Math.pow(.78, k); } }
    let e = 0; const d0 = ir.getChannelData(0); for (let i = 0; i < n; i++) e += d0[i] * d0[i]; e = 1 / Math.sqrt(e); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); for (let i = 0; i < n; i++) d[i] *= e; }
    const cv2 = c.createConvolver(); cv2.normalize = false; cv2.channelCount = 1; cv2.channelCountMode = 'explicit'; cv2.buffer = ir; this.rev = G(.75); b.mrev.connect(this.rev); b.srev.connect(this.rev); const hp = F('highpass', 190); this.rev.connect(hp); hp.connect(cv2); const ro = G(1); cv2.connect(ro); ro.connect(this.world); const ss = G(.09); b.sfx.connect(ss); ss.connect(this.rev); const vs = G(.06); b.voice.connect(vs); vs.connect(this.rev);
    // the radio is a small speaker in a dashboard
    const r1 = F('highpass', 260, .8), r2 = F('lowpass', 4200, .8), r3 = F('peaking', 1500, .9), rs = c.createWaveShaper(), rc = new Float32Array(1025); r3.gain.value = 4; for (let i = 0; i <= 1024; i++) { const x = i / 512 - 1; rc[i] = Math.tanh(x * 1.7) / Math.tanh(1.7) * .9; } rs.curve = rc; const rin = G(.9); rin.connect(r1); r1.connect(r2); r2.connect(r3); r3.connect(rs); rs.connect(b.radio); b.radio.connect(b.pre);
    this.c = c; this.tape = new Tape(c, b.music);
    this.amb = new Ambience(c, this.bank, b.amb, (nm, g, p, pan) => this.shoot(nm, g, p, pan, 20000, b.amb)); if (this.ambArgs) this.amb.set(...this.ambArgs);
    const mute = G(0); mute.connect(b.radio); this.rad = new Radio(c, this.bank, rin, mute, (nm, g) => this.shoot(nm, g, 1, 0, 20000, rin)); this.rad.onLine = (a, t) => this.onRadioLine?.(a, t); if (this.pendRadio) this.rad.set(...this.pendRadio); this.setVolumes(this.vol);
    if (!this.bank.manual) { this.bank.want(sfxKeys(true), 1); for (const s of Object.values(STINGS)) this.bank.want(compiled(s).keys, 2); this.bank.want(['e:mower:0', 'e:mower:1', 'e:mower:2', 'l:s0', 'l:skid', 'l:wind', 'l:j_blower'], 1); this.bank.want(compiled(THEMES.builder).keys, 2); this.bank.want(sfxKeys(false), 2); this.bank.job('warm', () => ({ d: say('pip', 'Warming up the larynx, one moment.'), sr: VSR }), 2); }
  }
  setVolumes(v: Volumes) { this.vol = { ...this.vol, ...v }; if (!this.c) return; const t = this.c.currentTime, k = (x: number) => Math.pow(clamp(x), 1.5), b = this.bus, S = (g: GainNode, x: number) => g.gain.setTargetAtTime(x, t, .03), w = this.vol; S(b.master, k(w.master)); S(b.music, k(w.music) * MIX.music); S(b.sting, k(w.music) * MIX.music); S(b.srev, k(w.music) * MIX.music); S(b.sfx, k(w.sfx) * MIX.sfx); S(b.ui, k(w.sfx) * MIX.sfx); S(b.amb, k(w.sfx) * MIX.amb); S(b.engine, k(w.engine) * MIX.engine); S(b.voice, k(w.voice) * MIX.voice); S(b.radio, this.aud ? 0 : k(w.radio) * MIX.radio); }
  listener(x: number, y: number, z: number, fx: number, fy: number, fz: number, vx = 0, vy = 0, vz = 0) { if (!isFinite(x + y + z + fx + fy + fz + vx + vy + vz)) return; const L = this.L; L.x = x; L.y = y; L.z = z; L.fx = fx; L.fy = fy; L.fz = fz; L.vx = vx; L.vy = vy; L.vz = vz; }
  /** distance gain, pan and air absorption for a point */
  /** the game answers whether something solid stands between the ear and a sound */
  blocked: ((x: number, y: number, z: number) => boolean) | null = null;
  /** how much the place answers back: 0 open field, 1 storm drain */
  room(k: number) { if (this.c && this.rev) this.rev.gain.setTargetAtTime(.3 + .95 * clamp(k), this.c.currentTime, .25); }
  private where(x: number, y: number, z: number, ref: number, max: number) { const L = this.L, dx = x - L.x, dy = y - L.y, dz = z - L.z, d = Math.hypot(dx, dy, dz) || 1e-3, h = Math.hypot(L.fx, L.fz) || 1, rx = -L.fz / h, rz = L.fx / h, side = (dx * rx + dz * rz) / d, front = (dx * L.fx + dz * L.fz) / d; const wall = d > 7 && d < 130 && d < max && this.blocked?.(x, y, z) ? 1 : 0; const g = d > max ? 0 : (wall ? .55 : 1) * 1 / (1 + Math.pow(Math.max(0, d - ref * .5) / ref, 1.25)) * Math.min(1, (max - d) / (max * .25)); return { d, g, pan: clamp(side * .85 * Math.min(1, d / 5), -1, 1), lp: Math.max(500, 19000 * Math.exp(-d / 85)) * (front < 0 ? .75 : 1) * (wall ? .3 : 1) }; }
  private shoot(name: string, gain: number, rate: number, pan: number, lp: number, dest: AudioNode, when = 0): boolean {
    const c = this.c; if (!c || !(gain >= .004) || !(rate > 0)) return false; if (!(Math.abs(pan) <= 1)) pan = 0; if (!(lp > 0)) lp = 20000; const nv = variants(name); if (!nv) return false; const now = c.currentTime, i = ((this.rr.get(name) ?? -1) + 1 + (nv > 2 && Math.random() < .3 ? 1 : 0)) % nv; this.rr.set(name, i); const key = `s:${name}:${i}`, b = this.bank.m.get(key) ?? this.bank.m.get(`s:${name}:0`) ?? this.bank.force(`s:${name}:0`); if (!b) return false; if (!this.bank.has(key)) this.bank.want([key], 1);
    if (this.shots.length > 30) { let q = this.shots[0]; for (const s of this.shots) if (s.lvl < q.lvl) q = s; if (q.lvl > gain) return false; q.g.gain.setTargetAtTime(0, now, .012); q.s.stop(now + .06); this.shots.splice(this.shots.indexOf(q), 1); }
    const s = c.createBufferSource(), g = c.createGain(); s.buffer = b; s.playbackRate.value = rate; g.gain.value = gain; s.connect(g); let n: AudioNode = g; const xs: AudioNode[] = [g]; if (lp < 12000) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .4; n.connect(f); n = f; xs.push(f); } if (Math.abs(pan) > .02) { const p = c.createStereoPanner(); p.pan.value = pan; n.connect(p); n = p; xs.push(p); } n.connect(dest); s.start(now + when); s.onended = () => { for (const x of xs) x.disconnect(); }; this.shots.push({ s, g, end: now + when + b.duration / rate, lvl: gain, n: name }); return true;
  }
  sfx(name: Sfx, o: { x?: number; y?: number; z?: number; gain?: number; pitch?: number } = {}) {
    const c = this.c; if (!c || !this.ready) return; try {
      const now = c.currentTime, flat = FLAT.test(name), pos = o.x !== undefined && o.z !== undefined; let g = o.gain ?? 1, p = o.pitch ?? 1, pan = 0, lp = 20000; if (pos) { const big = /big|explosion|thunder|siren|bang|horn5/.test(name), w = this.where(o.x!, o.y ?? this.L.y, o.z!, big ? 22 : 10, big ? 420 : 150); g *= w.g; pan = w.pan; lp = w.lp; } if (g < .006) return;
      if (now - (this.last.get(name) ?? -9) < (MIN[name] ?? .022)) return; let same = 0; for (const s of this.shots) if (s.n === name) same++; if (same >= 5) return; this.last.set(name, now); g *= 1 / (1 + same * .22);
      if (name === 'build_place' || name === 'build_place_heavy') { this.placeN = now - this.placeT < .95 ? Math.min(this.placeN + 1, 14) : 0; this.placeT = now; p *= Math.pow(2, [0, .5, 1, 1.5, 2, 2.6, 3.2, 3.8, 4.4, 5, 5.5, 6, 6.4, 6.7, 7][this.placeN] / 12) * (1 + (Math.random() - .5) * .008); } else if (!/^horn|^countdown|^go$|^checkpoint|^crate_get|^doorbell|^bell|^ding/.test(name)) p *= 1 + (Math.random() - .5) * (flat ? .035 : .11);
      if (!flat) p *= this.pm; this.shoot(name, g, clamp(p, .2, 4), pan, lp, flat ? this.bus.ui : this.bus.sfx);
      // comedy timing: silence, then the hubcap
      if (name === 'hubcap') this.hubT = now; if (name === 'crash_big' && g > .3) { this.duck(.7, .5); if (now - this.hubT > 7) { this.hubT = now; const q = { ...o, gain: (o.gain ?? 1) * .85 }; this.later.push({ t: now + 2.35, f: () => { this.last.delete('hubcap'); this.sfx('hubcap', q); } }); } } else if (name === 'explosion' && g > .25) this.duck(.5, .5);
    } catch (e) { this.oops(e); }
  }
  private warned = false; private oops(e: unknown) { if (!this.warned) { this.warned = true; console.warn('audio', e); } }
  private get pm() { return .42 + .58 * this.slow; }
  vehicle(id: string, st: VehicleSoundState | null, x = 0, y = 0, z = 0, vx = 0, vy = 0, vz = 0) { const v = this.vehs.get(id); if (!st) { if (v) { v.v?.kill(); this.vehs.delete(id); } return; } const t = this.c?.currentTime ?? 0; if (v) { v.st = st; v.x = x; v.y = y; v.z = z; v.vx = vx; v.vy = vy; v.vz = vz; v.t = t; } else this.vehs.set(id, { st, x, y, z, vx, vy, vz, t, v: null }); }
  private vehicles(dt: number) {
    const c = this.c!, now = c.currentTime, L = this.L, far: [number, Veh][] = []; for (const [id, v] of this.vehs) {
      if (id === 'me') { v.v ??= new VehicleVoice(c, this.bank, this.bus.engine, true, (n, g, p) => this.shoot(n, g, p * this.pm, 0, 20000, this.bus.engine)); v.v.update(v.st, dt, this.pm); continue; }
      if (now - v.t > 3) { v.v?.kill(); this.vehs.delete(id); continue; } const d = Math.hypot(v.x - L.x, v.y - L.y, v.z - L.z) * (v.v ? .85 : 1); if (d < 170) far.push([d, v]); else if (v.v) { v.v.kill(); v.v = null; } }
    far.sort((a, b) => a[0] - b[0]); far.forEach(([, v], i) => { if (i >= 5) { if (v.v) { v.v.kill(); v.v = null; } return; } v.v ??= new VehicleVoice(c, this.bank, this.bus.engine, false, () => { }); const w = this.where(v.x, v.y, v.z, 9, 180), ux = (v.x - L.x) / w.d, uy = (v.y - L.y) / w.d, uz = (v.z - L.z) / w.d; v.v.dop = clamp((343 + 1.4 * (L.vx * ux + L.vy * uy + L.vz * uz)) / (343 + 1.4 * (v.vx * ux + v.vy * uy + v.vz * uz)), .7, 1.45); v.v.place(w.g * .8, w.pan, w.lp); v.v.update(v.st, dt, this.pm); });
  }
  /** ask for a tune by name; `job` says a job is running, which recorded soundtracks have their own track for */
  music(theme: string, intensity = .5, job = false) { this.inten = clamp(intensity || 0); this.job = job; const t = THEMES[theme] ? theme : null; if (this.play && this.playN === t) this.play.intensity = this.inten; if (t === this.want) return; this.want = t; this.waited = 0; if (t && style('music') === 'house') this.bank.want(compiled(THEMES[t]).keys, 0); }
  /** hear one situation's music whatever is going on (the Style Lab), or null to go back to normal */
  audition(slot: Slot | null) { if (slot === this.aud) return; this.aud = slot; if (this.c) this.setVolumes(this.vol); }
  /** what is playing, for the Style Lab */
  get playing(): { slot: Slot | null; track: Track | null; state: 'record' | 'loading' | 'house' | 'fallback' | 'quiet'; loose: boolean } { const T = TAPES[style('music')], slot = this.slot(), t = this.tape?.now ?? null; return { slot, track: t, state: t ? T && slot && T[slot] !== t ? 'loading' : 'record' : this.play ? T ? 'fallback' : 'house' : T && slot && !this.tape?.loose ? 'loading' : 'quiet', loose: !!this.tape?.loose }; }
  private slot(): Slot | null { return this.aud ?? (this.rad?.on || !this.want ? null : slotOf(this.want, this.dark, this.job)); }
  private musics(dt: number) {
    const now = this.c!.currentTime; for (const o of this.olds) o.tick(now, .1); if (this.olds.length) this.olds = this.olds.filter(o => !o.done); const kind = style('music'), slot = this.slot(), T = slot ? TAPES[kind]?.[slot] : undefined, tp = this.tape!, tr = T && !tp.missing(T, now) ? T : null; tp.update(now, tr, this.aud ? .7 : this.inten, this.filt.d);
    // the band keeps playing until the record is ready, and steps in when it never comes
    const th = kind === 'none' || !slot ? null : this.aud ? SLOTS.find(s => s.id === slot)!.theme : this.want, w = tr && (tp.now || tp.has(tr) || !this.play && tp.wait(tr, now) < 9) ? null : th;
    if ((this.play ? this.playN : null) !== w) {
      const keys = w ? compiled(THEMES[w]).keys : null; this.waited += dt; let ok = true; if (keys) for (const k of keys) if (!this.bank.has(k)) { ok = false; break; } if (keys && !ok && !this.waitAsked) { this.waitAsked = true; this.bank.want(keys, 0); }
      if (ok || !this.play && this.waited > 6) { this.waitAsked = false; let at = now + .08; if (this.play) { const nb = this.play.nextBar(now + .1), beat = this.play.step * this.play.th.u; at = tr ? now + .03 : nb - now < 1.7 ? nb : nb - Math.floor((nb - now - .1) / beat) * beat; this.memo.set(this.playN, this.play.bar); this.play.stop(at, w ? 1.1 : 1.6); this.olds.push(this.play); this.play = null; this.playN = ''; }
        if (w) { const c = compiled(THEMES[w]); let sb = 0; const m = this.memo.get(w); if (m !== undefined) sb = c.starts.find(s => s >= m) ?? 0; this.playN = w; this.play = new Player(this.c!, THEMES[w], this.bus.music, this.bus.mrev, k => this.bank.get(k), at, this.inten, .03, this.filt.d, sb); } }
    }
    if (this.play) { this.play.intensity = this.inten; this.play.tick(now, .4); }
  }
  private waitAsked = false;
  sting(name: Sting) { const c = this.c, t = STINGS[name]; if (!c || !t || !this.ready) return; try { const k = compiled(t); for (const x of k.keys) this.bank.force(x); const sec = k.bars.reduce((a, b) => a + b.len, 0) * 60 / t.bpm / t.u; const p = new Player(c, t, this.bus.sting, this.bus.srev, q => this.bank.get(q), c.currentTime + .04, 1, 0); this.olds.push(p); this.duck(sec * .85, .82); } catch (e) { this.oops(e); } }
  radio(on: boolean, station?: number) { if (!this.rad) { this.pendRadio = [on, station]; return; } this.rad.set(on, station); }
  /** a line of heartfelt nonsense; returns how long it lasts */
  voice(id: string, text: string, mood = '', x?: number, y?: number, z?: number): number {
    const est = Math.min(2.2, .2 + text.length * .055); const c = this.c; if (!c || !this.ready || !text) return est; try {
      const k = id + '|' + mood + '|' + text; let b = this.lines.get(k); if (!b) { const d = say(id, text, mood); b = new AudioBuffer({ length: d.length, numberOfChannels: 1, sampleRate: VSR }); b.copyToChannel(d as any, 0); this.lines.set(k, b); if (this.lines.size > 32) this.lines.delete(this.lines.keys().next().value!); }
      let g = 1, pan = 0, lp = 20000; if (x !== undefined && z !== undefined) { const w = this.where(x, y ?? this.L.y, z, 13, 130); g = w.g; pan = w.pan; lp = w.lp; } if (!(g >= .01)) return b.duration; const now = c.currentTime; const old = this.says.get(id); if (old && old.end > now) old.g.gain.setTargetAtTime(0, now, .02); if ([...this.says.values()].filter(s => s.end > now).length > 3 && g < .5) return b.duration;
      const s = c.createBufferSource(), gn = c.createGain(), f = c.createBiquadFilter(), p = c.createStereoPanner(); f.type = 'lowpass'; f.frequency.value = lp; f.Q.value = .4; p.pan.value = pan; s.buffer = b; gn.gain.value = g; s.connect(gn); gn.connect(f); f.connect(p); p.connect(this.bus.voice); s.start(now + .01); s.onended = () => p.disconnect(); this.says.set(id, { g: gn, end: now + b.duration }); if (g > .4) this.duck(b.duration, .45); return b.duration;
    } catch (e) { this.oops(e); return est; }
  }
  ambience(district: string, night: number, rain: number, wind: number, indoors: number, underwater: number) { this.uw = clamp(underwater); this.dark = night > (this.dark ? .35 : .6); if (this.amb) this.amb.set(district, night, rain, wind, indoors, underwater); else this.ambArgs = [district, night, rain, wind, indoors, underwater]; }
  /** how much slow motion there is: 0 none, 1 stopped */
  slowmo(k: number) { this.slow = 1 - clamp(isFinite(k) ? k : 0, 0, 1); }
  /** 1 when sounds run at their proper speed */
  get speed() { return this.slow; }
  /** pull the music back for a moment: amount 0..1 of it goes away */
  duck(sec: number, amount = .6) { if (!this.c) return; const t = this.c.currentTime + sec; if (t > this.duckT || amount > 1 - this.duckA) { this.duckT = Math.max(this.duckT, t); this.duckA = Math.min(this.duckA, 1 - clamp(amount)); } }
  private filt = { w: 0, m: 0, d: 0, k: 1, r: -1 };
  update(dt: number) {
    const c = this.c; if (!c || !this.ready) return; try {
      dt = clamp(dt, .001, .25); const now = c.currentTime, F = this.filt; if (this.shots.length) this.shots = this.shots.filter(s => s.end > now); for (let i = this.later.length - 1; i >= 0; i--) if (this.later[i].t <= now) this.later.splice(i, 1)[0].f();
      const mv = Math.pow(clamp(this.vol.music), 1.5) * MIX.music * this.duckA; if (Math.abs(mv - F.r) > .01) { F.r = mv; this.bus.mrev.gain.setTargetAtTime(mv, now, .1); }
      const wf = Math.min(20000 * Math.pow(.045, 1 - this.slow), 20000 * Math.pow(.028, this.uw)), mf = Math.min(20000 * Math.pow(.09, 1 - this.slow), 20000 * Math.pow(.07, this.uw)), dc = -520 * (1 - this.slow); if (Math.abs(wf - F.w) > 40) { F.w = wf; this.world.frequency.setTargetAtTime(wf, now, .07); } if (Math.abs(mf - F.m) > 40) { F.m = mf; this.musLp.frequency.setTargetAtTime(mf, now, .07); } if (Math.abs(dc - F.d) > 4) { F.d = dc; this.play?.bend(dc); }
      if (now > this.duckT) this.duckA = 1; if (Math.abs(this.duckA - F.k) > .01) { const up = this.duckA > F.k; F.k = this.duckA; this.bus.musicDuck.gain.setTargetAtTime(F.k, now, up ? .3 : .04); this.bus.ambDuck.gain.setTargetAtTime(.4 + .6 * F.k, now, up ? .3 : .04); }
      this.vehicles(dt); this.amb!.update(dt); this.rad!.update(dt); this.musics(dt); if (this.bank.manual && (this.pumpT += dt) > 0) this.bank.pump(50);
    } catch (e) { this.oops(e); }
  }
  suspend() { this.paused = true; if (this.own) (this.c as AudioContext | null)?.suspend().catch(() => { }); }
  resume() { this.paused = false; if (this.own) (this.c as AudioContext | null)?.resume().catch(() => { }); }
}
/** where each family sits in the mix with all sliders at full */
const MIX = { music: 1.5, sfx: 1, amb: .9, engine: 1.25, voice: 1.35, radio: 1 };
