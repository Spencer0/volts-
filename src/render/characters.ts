/** Cartoon people. One skinned mesh (one draw call) each; every pose is procedural: keyed targets, eased with overshoot, then loosened by damped springs. */
import { wearing, changeLook, headwear, uniform } from './clothes';
import { garment, type Lookbook } from '../sim/wardrobe';
import { Bone, BufferGeometry, Color, DataUtils, DirectionalLight, Group, HalfFloatType, HemisphereLight, Matrix4, NoToneMapping, PerspectiveCamera, Quaternion, Euler, Scene, Skeleton, SkinnedMesh, Sphere, Vector3, WebGLRenderer, WebGLRenderTarget } from 'three';
import { uber, G } from './material';
import { M } from './kit';
import { B, BODY, Body, Sk, makeBones } from './characters_kit';
import { CAST, Cast, Sec } from './characters_cast';
import { LOOKS, Look } from './characters_looks';
import { onStyle, style } from '../core/style';
export type CharId = 'player' | 'odile' | 'constance' | 'gerald' | 'lorna' | 'desmond' | 'delia' | 'mab' | 'reg' | 'fern' | 'whit' | 'ramona' | 'nils' | 'bev' | 'otis' | 'pip' | 'dale' | 'goon' | 'pupil0' | 'pupil1' | 'pupil2' | 'pupil3' | 'pupil4' | 'pupil5';
export type Pose = 'idle' | 'walk' | 'run' | 'jump' | 'fall' | 'sit' | 'drive' | 'carry' | 'climb' | 'push' | 'cheer' | 'panic' | 'talk' | 'swim' | 'wave' | 'shrug';
export type Mood = 'neutral' | 'happy' | 'scared' | 'angry' | 'smug';
export const CHAR_IDS = Object.keys(CAST) as CharId[];
// ---- animation channels
const PX = 0, PY = 1, PZ = 2, PRX = 3, PRY = 4, PRZ = 5, CX = 6, CY = 7, CZ = 8, HX = 9, HY = 10, HZ = 11, ARM = 12 /* L then R: ax ay az ex wx wy wz, ik weight, tx ty tz, px py pz */, AN = 14, LEG = 40 /* lx ly lz kx fx */, LN = 5, SQ = 50, GND = 51, SEAT = 52, WHL = 53, PRP = 54, HLD = 55, N = 56;
const AX = 0, AY = 1, AZ = 2, EX = 3, WX = 4, WY = 5, WZ = 6, IK = 7, TX = 8, POLE = 11;
const { sin, cos, abs, max, min, PI } = Math;
const v0 = new Vector3(), v1 = new Vector3(), v2 = new Vector3(), v3 = new Vector3(), DOWN = new Vector3(0, -1, 0), q0 = new Quaternion(), q1 = new Quaternion(), q2 = new Quaternion(), q3 = new Quaternion(), e0 = new Euler(), m0 = new Matrix4(), m1 = new Matrix4(), ONE = new Vector3(1, 1, 1);
interface Rig { geo: BufferGeometry; sk: Sk; cast: Cast; sec: Sec[]; look: Look | null; users: number }
const rigs = new Map<string, Rig>(); let mat: ReturnType<typeof uber> | null = null;
function rig(id: string): Rig {
  const key = style('people') + ' ' + id + (id==='player'?JSON.stringify(wearing):''); let r = rigs.get(key); if (r) return r; const look = LOOKS[style('people')] ?? null, cast = CAST[id] ?? CAST.goon; let b: Body = { ...BODY, ...cast.body }; if (look) b = { ...b, ...look.body(b, id) }; let pal=cast.pal;
  if(id==='player'){
    const suit=garment(wearing.Outfits), shirt=garment(wearing.Shirts)??suit;
    if(shirt) pal={...pal,top:shirt.color,sleeve:shirt.model==='tide'?0x24233e:shirt.color,cuff:shirt.trim};
    if(suit) pal={...pal,low:suit.model==='sky'?0x22304d:0x533043,shoe:suit.color,glove:suit.model==='grove'?0x9a5034:suit.trim};
  }
  const sk = new Sk(b, look?.pal ? look.pal(pal, id) : pal, look); cast.build(sk);
  const R = wheelR(b); sk.bone(B.wheel).col(0x3a3040, M.RUBBER).torus(R, .017, 0, 0, 0, 'z', 14, 6).col(0xd8442f, M.PLASTIC).cyl(.038, .035, 0, 0, .006, 'z', 9, .01).col(0xc8ccd4, M.METAL); for (const a of [.35, PI - .35, -PI / 2]) sk.rod([0, 0, 0], [cos(a) * R, sin(a) * R, 0], .011, 4); sk.rod([0, 0, 0], [0, 0, -.22], .02, 5);
  r = { geo: sk.geom(), sk, cast, sec: cast.sec(sk), look, users: 0 }; rigs.set(key, r); return r;
}
const wheelR = (b: Body) => min(.17, .11 + b.sw * .16);
/** triangle count of a character (for budgets) */
export const charTris = (id: CharId) => rig(id).geo.index!.count / 3;
export const charHeight = (id: CharId) => { const { sk: s, look } = rig(id), n = s.B.hip + s.B.neck; return n + (s.hc + s.B.hh - n) * (look?.hk ?? 1); };
/** one piece of clothing with nobody in it. A hat is only the hat; a shirt or outfit is the player's body without head or hands. */
export function garmentGeo(id: string): BufferGeometry {
  const g = garment(id)!, was = { ...wearing }; changeLook({ [g.rack]: id }); let geo: BufferGeometry;
  if (g.rack === 'Hats') { const { sk } = rig('player'), k = new Sk(sk.B, sk.P, sk.L); headwear(k); geo = k.build(); }
  else { const { sk } = rig('player'), keep = new Set<number>(g.rack === 'Shirts' ? [B.chest, B.armL, B.armR] : [B.pelvis, B.chest, B.armL, B.armR, B.legL, B.legR, B.shinL, B.shinR, B.footL, B.footR]), on = (i: number) => keep.has(sk.sw[i] > .5 ? sk.si[i * 2 + 1] : sk.si[i * 2]), ix: number[] = []; for (let i = 0; i < sk.ix.length; i += 3) if (on(sk.ix[i]) && on(sk.ix[i + 1]) && on(sk.ix[i + 2])) ix.push(sk.ix[i], sk.ix[i + 1], sk.ix[i + 2]); const all = sk.build(); all.setIndex(ix); geo = all.toNonIndexed(); /* leaves the unused points behind */ }
  changeLook(was); return geo;
}
export function dressDriver(next:Lookbook){
  if(JSON.stringify(next)===JSON.stringify(wearing)) return;
  changeLook(next);
  cache.clear();
  for(const c of alive) if(c.id==='player') c.dress();
  for(const [key,r] of rigs) if(!r.users && r.cast===CAST.player){ r.geo.dispose(); rigs.delete(key); }
}
const alive = new Set<Character>();
/** a new design was picked: everybody changes at once, then the old shapes are thrown away */
onStyle('people', () => { cache.clear(); for (const c of alive) c.dress(); for (const [k, r] of rigs) if (!r.users) { r.geo.dispose(); rigs.delete(k); } });
/** face targets per mood: brow height, brow angle (+ = inner end down), upper lid, lower lid, pupil size, smile, frown, open, grit, mouth tilt */
const FACE: Record<Mood, number[]> = { neutral: [0, 0, .62, -.62, 1, .8, 0, 0, 0, 0], happy: [.014, -.1, .72, -.36, 1.08, 0, 0, .72, 0, 0], scared: [.034, -.42, 1.05, -.95, .66, 0, 0, 0, 1, 0], angry: [-.03, .5, .3, -.42, .9, 0, 1, 0, 0, 0], smug: [.0, .12, .24, -.4, 1, 1.05, 0, 0, 0, .16] };
const ease = (t: number) => { const c = 1.9, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
const SIDES = [-1, 1], isMax = (m: number, v: number) => v === m && v > .05;
const wrap = (a: number) => a - 2 * PI * Math.round(a / (2 * PI));
export class Character {
  group = new Group(); pose: Pose = 'idle'; lean = new Vector3(); look: Vector3 | null = null; talk = 0; mood: Mood = 'neutral'; speed = 0; steer = 0;
  /** seated = legs folded and origin at the hips. Follows the pose automatically (cheer, panic, wave, talk and shrug keep the last seat); assign to override. */
  seated = false; /** hide the little steering wheel when the vehicle has its own */ wheel = true; /** the vehicle's own steering wheel, measured from the hips: middle, radius, tilt; still = a rail that does not turn */ helm: { p: Vector3; r: number; tilt: number; still?: boolean } | null = null; mesh!: SkinnedMesh; bones!: Bone[];
  private r!: Rig; private b!: Body; private cur = new Float32Array(N); private tgt = new Float32Array(N); private from = new Float32Array(N); private t = 0; private bt = 1; private bd = .2; private last: Pose | null = null; private ph = 0; private face = new Float32Array(10); private f2 = new Float32Array(4);
  private sp = new Float32Array(4 * 6); private lv = new Float32Array(6); private sq = 0; private sqv = 0; private blink = 1.4; private bl = 0; private gx = 0; private gy = 0; private gt = 1; private hv = new Float32Array(9); private seed = 1; private ly = 0; private lp = 0; private yaw = 0; private cheerP = 0;
  constructor(public id: CharId) {
    for (let i = 0; i < id.length; i++) this.seed = (this.seed * 31 + id.charCodeAt(i)) % 65521; this.t = this.seed % 97; this.group.name = id; const rest = (CAST[id] ?? CAST.goon).rest; this.dress();
    this.mood = rest; this.update(0); this.mood = rest; this.face.set(FACE[rest]); this.update(.001); alive.add(this);
  }
  /** build (or rebuild) the body in the design now chosen; pose and movement carry on */
  dress() {
    const old = this.mesh, was = this.r, r = this.r = rig(this.id), c = r.cast, sk = r.sk, b = this.b = sk.B; r.users++; mat ??= uber({ sway: false, detail: .35, key: 'chr' });
    this.bones = makeBones(sk, r.sec, c.prop?.par ?? B.root, c.prop?.p(sk) ?? [0, 0, 0]); const m = this.mesh = new SkinnedMesh(r.geo, mat); m.add(this.bones[0]); m.updateMatrixWorld(true); m.bind(new Skeleton(this.bones)); m.castShadow = m.receiveShadow = true; const h = sk.hc + b.hh * (r.look ? r.look.hk * 2 - 1 : 1); m.boundingSphere = new Sphere(new Vector3(0, h * .5, 0), h * .95);
    if (old) { old.removeFromParent(); old.skeleton.dispose(); was.users--; m.visible = old.visible; m.layers.mask = old.layers.mask; } this.group.add(m); if (old) this.update(0);
  }
  private rnd() { this.seed = (this.seed * 75 + 74) % 65537; return this.seed / 65537; }
  private arm(s: number, ax: number, az: number, ex: number, ay = 0, wx = 0, wz = 0) { const t = this.tgt, o = ARM + (s < 0 ? 0 : AN); t[o] = ax; t[o + AY] = ay; t[o + AZ] = az; t[o + EX] = ex; t[o + WX] = wx; t[o + WY] = 0; t[o + WZ] = wz; t[o + IK] = 0; }
  /** place a hand: x outward from the middle, y above the hip, z forward (positive), all in chest space; pole = where the elbow points (outward, up, back) */
  private reach(s: number, x: number, y: number, z: number, po = 1, pu = -.6, pb = .4, wx = 0, wy = 0, wz = 0) { const t = this.tgt, o = ARM + (s < 0 ? 0 : AN); t[o + IK] = 1; t[o + TX] = s * x; t[o + TX + 1] = y; t[o + TX + 2] = -z; t[o + POLE] = s * po; t[o + POLE + 1] = pu; t[o + POLE + 2] = pb; t[o + WX] = wx; t[o + WY] = s * wy; t[o + WZ] = wz; }
  private leg(s: number, lx: number, kx: number, fx: number, lz = .03, ly = -.12) { const t = this.tgt, o = LEG + (s < 0 ? 0 : LN); t[o] = lx; t[o + 1] = s * ly; t[o + 2] = lz; t[o + 3] = kx; t[o + 4] = fx; }
  private stand(style: string, time: number) {
    const b = this.b, R = b.armU + b.armF; switch (style) {
      case 'hips': for (const s of SIDES) this.reach(s, b.hipW + .07, .1, .02, 1, .1, .5, -.5, 0, s * .5); break;
      case 'behind': for (const s of SIDES) this.reach(s, .06, .08, -b.depth - .09, 1, -.2, .5, 0, 0, s * .6); break;
      case 'folded': this.reach(-1, -b.chestW * .72, b.sh * .5, b.depth + b.belly + .035, .7, -1.2, -.1); this.reach(1, -b.chestW * .72, b.sh * .66, b.depth + b.belly + .075, .7, -1.2, -.1); break;
      case 'clip': this.reach(-1, b.sw * .45, b.sh * .52, b.depth + b.belly + R * .42, 1, -.8, .3, .5); this.arm(1, .05, .2, .3); this.tgt[HLD] = 1; break;
      case 'staff': this.reach(1, b.sw + R * .52, b.sh * .5, R * .5, .6, -1, .6, .6); this.reach(-1, b.hipW + .07, .1, .02, 1, .1, .5, -.5, 0, -.5); this.tgt[HLD] = 1; break;
      case 'clasp': this.reach(-1, .1, b.sh * .5, b.depth + b.belly + .13, .75, -1, .5, .2, 0, .5); this.reach(1, .12, b.sh * .4, b.depth + b.belly + .1, .75, -1, .5, .1, 0, -.5); this.tgt[HLD] = 1; break;
      default: for (const s of SIDES) this.arm(s, .06 + sin(time * 1.1 + s) * .03, .2, .28);
    }
  }
  /** how far to lean forward so that the hands get to the vehicle's own wheel, whatever the length of the arms */
  private bow() { const h = this.helm, b = this.b; if (!h) return 0; const up = b.sh - b.waist, reach = (b.armU + b.armF) * .97, out = max(0, b.sw - h.r); let a = 0, far = 0; for (; a < .5; a += .04) { far = Math.hypot(out, .055 + b.waist + up * cos(a) - h.p.y, h.p.z + b.hand * .5 + up * sin(a)) - reach; if (far <= 0) break; } this.tgt[PZ] = -min(.16, max(0, far) * 1.25); /* short arms: perch on the front of the seat too */ return a; }
  /** a raised hand, held out far enough to be seen beside the head: up = as high as that allows, wag = radians to and fro */
  private raise(s: number, wag: number, fwd = .3, wx = 0, wz = 0) { const b = this.b, L = (b.armU + b.armF) * .96, out = (b.hw * (this.r.look?.hk ?? 1) + b.hand * 1.15 - b.sw) / (L * Math.sqrt(1 - fwd * fwd)), a = max(fwd > .5 ? .6 : .1, Math.acos(min(1, max(.34, out))) * .97) + wag, r = L * Math.sqrt(1 - fwd * fwd); this.reach(s, b.sw + cos(a) * r, b.sh + sin(a) * r, L * fwd, .6, -.9, .1, wx, 0, wz); }
  private legs() { const t = this.tgt; if (t[SEAT] > .5) return; this.leg(-1, 0, .03, 0, .07, -.2); this.leg(1, 0, .03, 0, .07, -.2); }
  private sitLegs(lx: number, kx: number, fx: number) { this.leg(-1, lx, kx, fx, .14, -.1); this.leg(1, lx, kx, fx, .14, -.1); }
  private targets(dt: number) {
    const t = this.tgt, b = this.b, R = b.armU + b.armF, c = this.r.cast, T = this.t, E = c.energy, L = b.thigh + b.shin, mood = this.mood; t.fill(0); let p = this.pose, up = p; if (p === 'drive' || p === 'sit') this.seated = true; else if (p !== 'cheer' && p !== 'panic' && p !== 'wave' && p !== 'talk' && p !== 'shrug') this.seated = false; const seat = this.seated;
    t[SEAT] = seat ? 1 : 0; t[GND] = seat ? 0 : 1; t[PRP] = c.prop ? 1 : 0; const br = sin(T * 1.9 * (.7 + E * .3)); if (seat) this.sitLegs(1.42, 1.32, .1); else this.legs();
    const scared = mood === 'scared', hold = c.arms === 'clip' || c.arms === 'staff';
    switch (up) {
      case 'idle': { const w = sin(T * .55 * E + this.seed); t[PX] = w * .018; t[PRZ] = w * .035; t[CZ] = -w * .05; t[PRY] = w * .06; t[CX] = -c.slouch + br * .018; t[HX] = c.slouch * .7 - br * .012; t[HZ] = w * .045; t[SQ] = br * .008; const k = max(0, w) * .22, k2 = max(0, -w) * .22; this.leg(-1, .06 + k, .1 + k * 1.6, .02 + k * .5, .08, -.25); this.leg(1, .06 + k2, .1 + k2 * 1.6, .02 + k2 * .5, .08, -.25); this.stand(c.arms, T); break; }
      case 'walk': case 'run': case 'carry': case 'push': {
        const run = p === 'run', sp = p === 'push' ? max(.6, this.speed) : p === 'carry' ? this.speed : max(run ? 2.5 : .7, this.speed), str = run ? L * 4.6 : L * 2.5, still = sp < .05; this.ph += sp / str * 2 * PI * dt; const a = this.ph, A = (run ? .95 : p === 'push' ? .5 : .56) * (still ? 0 : 1), s1 = sin(a), c1 = cos(a);
        for (const s of SIDES) { const q = s * s1, d = s * c1, sw = max(0, d); if (run) this.leg(s, q * A + .18, .25 + sw * 1.65 + max(0, -q) * .3, -.1 + max(0, q) * .45 - max(0, -q) * .75, .02, -.05); else this.leg(s, q * A + .05, .1 + sw * sw * 1.05 + (p === 'push' ? .3 : 0), max(0, q) * .42 - max(0, -q) * .55, .03, -.15); }
        t[PRY] = -s1 * (run ? .3 : .2); t[CY] = s1 * (run ? .55 : .36); t[HY] = -s1 * (run ? .22 : .14); t[PRZ] = c1 * (run ? .05 : .075); t[CZ] = -c1 * (run ? .07 : .1); t[HZ] = c1 * .05; t[PX] = -c1 * .022; t[CX] = -c.slouch - (run ? .3 : .06) + cos(a * 2) * .03; t[PRX] = run ? -.12 : 0; t[HX] = c.slouch * .6 + (run ? .3 : .03) - cos(a * 2 + .6) * (run ? .07 : .045); t[SQ] = run ? cos(2 * a) * .05 : cos(2 * a) * .015; t[PY] = run ? .09 * max(0, cos(2 * a + .5)) : 0;
        if (p === 'carry') { for (const s of SIDES) this.reach(s, b.chestW * .75, b.sh * .42 - abs(c1) * .012, R * .8, 1, -.8, .3, 1.0); t[CX] = .16; t[HX] = -.05; t[PRP] = 0; t[PRY] *= .5; t[CY] = 0; }
        else if (p === 'push') { for (const s of SIDES) this.reach(s, b.chestW * .8, b.sh * .86, R * .9, 1, -.5, .3, 1.35); t[PRX] = -.34; t[CX] = -.22 + s1 * s1 * .06; t[HX] = .3; t[CY] *= .2; t[PRP] = 0; }
        else for (const s of SIDES) { const q = -s * s1; if (hold && ((c.arms === 'staff') === (s > 0))) { if (s < 0) this.reach(-1, b.sw * .6, b.sh * .5, b.depth + b.belly + R * .4, 1, -.8, .3, .5); else this.reach(1, b.sw + R * .4, b.sh * .42, R * .6, .6, -1, .6, .6); t[HLD] = 1; } else if (run) this.arm(s, q * 1.05 + .1, .26, 1.45 + q * .35, s * .15); else this.arm(s, q * .72 * (.7 + E * .3) + .05, .17, .3 + max(0, q) * .55, 0, 0); }
        break;
      }
      case 'jump': t[GND] = 0; t[PY] = 0; this.leg(-1, .95, 1.5, -.3, .12); this.leg(1, -.25, .35, -.7, .1); this.arm(-1, 2.5, .75, .35, 0, .3); this.arm(1, 2.75, .7, .3, 0, .3); t[CX] = .12; t[HX] = .3; t[SQ] = .09 * Math.exp(-this.bt * 1.2); t[PRP] = c.arms === 'staff' ? 1 : 0; break;
      case 'fall': { const w = T * 13; t[GND] = 0; t[PRX] = -.12; for (const s of SIDES) { this.arm(s, 1.5 + sin(w + s * 1.4) * .75, 1.5 + cos(w + s * 1.4) * .5, .45, 0, .4); this.leg(s, .35 + sin(w * .72 + s * 1.57) * .5, .85 + cos(w * .72 + s) * .4, -.3, .28); } t[CX] = .1; t[HX] = -.25; t[HZ] = sin(w * .5) * .08; t[SQ] = .05; t[PRP] = 0; break; }
      case 'sit': t[CX] = -.02 - c.slouch * .5 + br * .015; t[HZ] = sin(T * .6) * .05; for (const s of SIDES) this.reach(s, b.legX + .035, b.legR * 1.35, this.r.look ? max(b.thigh * .82, b.depth + b.belly + b.hand * .8) : b.thigh * .82, 1, .2, .4, .4); t[PRP] = 0; break;
      case 'drive': { const st = this.steer; t[PRP] = 0; t[WHL] = 1; this.sitLegs(1.36, .92, .28); t[CX] = scared ? -.3 : .06 + br * .008; t[HX] = scared ? .26 : -.04; const bow = this.bow(); t[CX] -= bow / (this.r.look?.bend ?? 1); t[HX] += bow * .8; t[CZ] = -st * .1; t[HZ] = -st * .12; t[HY] = -st * .22; for (const s of SIDES) this.reach(s, .2, .3, .3, 1, -.75, .2, .75); if (scared) { t[PX] = sin(T * 41) * .004; t[SQ] = -.05; } break; }
      case 'climb': { this.ph += max(this.speed, .9) * dt * 4.2; const a = this.ph, k = sin(a); t[GND] = 0; t[PY] = .02; for (const s of SIDES) { const u = .5 + .5 * Math.tanh(s * k * 2.4); this.reach(s, b.sw * .82, b.sh + R * (-.05 + .72 * u), R * .5, 1, -.7, .5, .4); this.leg(s, .55 + .75 * (1 - u), .85 + .9 * (1 - u), .25, .2, -.35); } t[CZ] = k * .1; t[PRZ] = -k * .08; t[HX] = .32; t[CX] = .04; t[PRP] = 0; break; }
      case 'cheer': { this.cheerP += dt * (seat ? 9 : 7.4); const a = this.cheerP, h = abs(sin(a * .5)), g = 1 - h; if (!seat) { t[GND] = 0; t[PY] = h * .2 - .02 - g * g * .055; for (const s of SIDES) this.leg(s, .1 + h * (s > 0 ? .5 : -.05) + g * g * .4, .15 + h * (s > 0 ? 1.1 : .7) + g * g * .8, -h * .7 + g * g * .4, .12); } else t[PY] = h * .05; t[SQ] = h * .09 - g * g * .13; for (const s of SIDES) if (this.r.look) this.raise(s, sin(a + s) * .14 - g * .12, .24, 0, s * .2); else this.arm(s, 2.85 + sin(a + s) * .16, .78 + sin(a * .5) * .14, .15 + g * .7, 0, .2); t[CX] = .12; t[HX] = .26; t[HZ] = sin(a * .5) * .1; if (c.arms !== 'staff') t[PRP] = 0; break; }
      case 'panic': { const w = T * 17; if (!seat) for (const s of SIDES) { const q = sin(w * .75 + (s > 0 ? PI : 0)); this.leg(s, .3 + max(0, q) * .75, .3 + max(0, q) * 1.2, -.2, .14, -.4); } for (const s of SIDES) this.arm(s, 2.6 + sin(w + s * 1.5) * .35, .95 + cos(w * .9 + s) * .35, .6 + sin(w * 1.1 + s) * .4, 0, sin(w * 1.3 + s) * .5); t[CZ] = sin(w * .5) * .1; t[HY] = sin(w * .42) * .55; t[HX] = .12; t[CX] = .05; t[SQ] = sin(w * 1.5) * .02; t[PRP] = 0; break; }
      case 'talk': { const g1 = sin(T * 2.3 * (.6 + E * .4)), g2 = sin(T * 1.37 + 2), am = .5 + this.talk * .5; this.stand(c.arms === 'folded' || c.arms === 'behind' ? 'side' : c.arms, T); if (!seat) { this.leg(-1, .05, .08, 0, .08, -.25); this.leg(1, .05, .08, 0, .08, -.25); } this.reach(c.arms === 'staff' ? -1 : 1, b.sw * 1.05 + g2 * .07 * am, b.sh * .62 + g1 * .11 * am, R * .74 + g2 * .05, 1, -.8, .2, .9 + g1 * .35, .4, 0); if (E > 1 && !hold) this.reach(-1, b.sw * 1.1 - g1 * .06, b.sh * .5 + g2 * .1 * am, R * .7, 1, -.8, .2, .9 - g1 * .3, .4, 0); t[CX] = -c.slouch * .8 - .03 + g1 * .025; t[CY] = g2 * .1; t[CZ] = g1 * .03; t[HX] = -g1 * .07 * am; t[HZ] = g2 * .09; t[HY] = g2 * .08; t[PRZ] = g2 * .02; break; }
      case 'swim': { this.ph += max(this.speed, .8) * dt * 3.2; const a = this.ph; t[GND] = 0; t[PRX] = -1.32; t[PY] = .06 + sin(a * 2) * .02; t[HX] = .85; t[PRY] = 0; t[PRZ] = 0; t[CY] = sin(a) * .35; t[HY] = -sin(a) * .2; for (const s of SIDES) { const q = -a + (s > 0 ? PI : 0); this.arm(s, wrap(q), .22, .35 + max(0, -sin(q)) * .9, 0, .15); this.leg(s, sin(a * 3 + (s > 0 ? PI : 0)) * .34, .25 + max(0, sin(a * 3 + s)) * .3, -.9, .06, 0); } t[PRP] = 0; break; }
      case 'wave': { this.stand(c.arms === 'folded' || c.arms === 'clasp' ? 'side' : c.arms, T); const s = c.arms === 'staff' ? -1 : 1, w = sin(T * 9.5); if (this.r.look) this.raise(s, w * .16, this.r.look.hk > 1.2 ? .7 : .4, .1, -w * .4 * s); else this.reach(s, b.sw + R * .42 + w * .1, b.sh + R * .72, R * .22, 1, -.9, .1, .1, 0, -w * .4 * s); t[CZ] = s * -.06; t[PRZ] = s * .03; t[HZ] = s * (this.r.look ? .1 : -.1) + w * .025; t[CX] = -.02; if (!seat) t[SQ] = abs(w) * .012; break; }
      case 'shrug': { for (const s of SIDES) this.reach(s, b.sw + R * .62, b.sh * .66, R * .42, .5, -1, .3, 1.35, .7, s * -.9); t[CX] = .05; t[HZ] = .2; t[HX] = .06; t[SQ] = .02; t[PY] = 0; t[PRP] = c.arms === 'staff' ? 0 : t[PRP]; break; }
    }
    if (scared && !seat && (p === 'idle' || p === 'talk')) { t[PX] += sin(T * 37) * .004; t[CX] -= .06; }
  }
  update(dt: number) {
    dt = min(dt, .05); this.t += dt; const { cur, tgt, from, b, bones: bn } = this, c = this.r.cast, R = b.armU + b.armF;
    if (this.pose !== this.last) { from.set(cur); const wasAir = this.last === 'fall' || this.last === 'jump', first = this.last === null; this.bt = first ? 1 : 0; this.bd = this.pose === 'jump' ? .16 : this.pose === 'fall' ? .32 : this.pose === 'run' || this.pose === 'walk' ? .2 : .26; if (!first) this.sqv += wasAir ? -3.4 : -.9; if (this.pose === 'cheer') this.cheerP = 0; this.last = this.pose; }
    this.targets(dt); const u0 = this.bt = min(1, this.bt + dt / this.bd), e = ease(u0), es = u0 * u0 * (3 - 2 * u0); if (u0 >= 1) cur.set(tgt); else for (let i = 0; i < N; i++) { let f = from[i]; if (i >= ARM && i < LEG) { const o = (i - ARM) % AN, w = ARM + (i >= ARM + AN ? AN : 0) + IK; if (o >= TX) { if (from[w] < .01) f = tgt[i]; if (tgt[w] < .01) { cur[i] = f; continue; } } else if (o < IK && o < WX && tgt[w] > .5) { cur[i] = f; continue; } } cur[i] = f + (tgt[i] - f) * (i >= SQ || (i >= ARM && i < LEG && (i - ARM) % AN === IK) ? es : e); }
    // ---- springs: lean, squash
    const lv = this.lv, kl = 95, dl = 2 * .34 * Math.sqrt(kl); for (let i = 0; i < 2; i++) { const g = i ? this.lean.z : this.lean.x; lv[i + 2] += (kl * (g - lv[i]) - dl * lv[i + 2]) * dt; lv[i] += lv[i + 2] * dt; } this.sqv += (-300 * this.sq - 9 * this.sqv - this.lean.y * 26) * dt; this.sq = max(-.3, min(.25, this.sq + this.sqv * dt)); const lx = lv[0], lz = lv[1], drive = cur[WHL];
    // ---- body
    const seat = cur[SEAT], prx = cur[PRX] - lz * .1 * (1 - seat), prz = cur[PRZ] - lx * .1; let ext = 0; for (let i = 0; i < 2; i++) { const o = LEG + i * LN, a = prx + cur[o], k = a - cur[o + 3], f = k + cur[o + 4]; ext = max(ext, (b.thigh * cos(a) + b.shin * cos(k)) * cos(cur[o + 2]) + b.foot + (f < 0 ? -sin(f) * b.footL * 1.15 : sin(f) * b.footL * .55)); }
    const g = cur[GND], stY = g * ext + (1 - g) * b.hip + cur[PY], py = stY * (1 - seat) + seat * (.055 + cur[PY]); const sq = cur[SQ] + this.sq; bn[B.root].scale.set(1 - sq * .55, 1 + sq, 1 - sq * .55); bn[B.root].position.x = 0; const P = bn[B.pelvis]; P.position.set(cur[PX], py, cur[PZ]); P.rotation.set(prx, cur[PRY], prz);
    const hv = this.hv, C = bn[B.chest], H = bn[B.head]; const bd = this.r.look?.bend ?? 1; C.rotation.set((cur[CX] - lz * .34) * bd, cur[CY] * bd, (cur[CZ] - lx * .36) * bd);
    // ---- where the head goes, so loose things can lag behind it
    const hh = b.neck + b.hh, hx = cur[PX] - (prz + C.rotation.z) * hh, hz = cur[PZ] + (prx + C.rotation.x) * hh, hy = py + sq * hh; let ax = 0, ay = 0, az = 0; if (dt > 1e-4) { const i = 1 / dt, vx = (hx - hv[0]) * i, vy = (hy - hv[1]) * i, vz = (hz - hv[2]) * i; if (hv[6]) { ax = max(-60, min(60, (vx - hv[3]) * i)); ay = max(-60, min(60, (vy - hv[4]) * i)); az = max(-60, min(60, (vz - hv[5]) * i)); } hv[3] = vx; hv[4] = vy; hv[5] = vz; hv[0] = hx; hv[1] = hy; hv[2] = hz; hv[6] = 1; }
    // ---- gaze
    let gy = 0, gp = 0, ex = 0, ey = 0; if (this.look) { m0.copy(this.group.matrixWorld).invert(); v0.copy(this.look).applyMatrix4(m0); v0.y -= py + hh; gy = Math.atan2(-v0.x, -v0.z); gp = Math.atan2(v0.y, Math.hypot(v0.x, v0.z)); if (abs(gy) > 2.2) gy = 0; gy = max(-1.25, min(1.25, gy)); gp = max(-.7, min(.7, gp)); } else { this.gt -= dt; if (this.gt < 0) { const wide = this.mood === 'scared' ? 1.6 : 1; this.gt = (.5 + this.rnd() * 2.2) / (this.mood === 'scared' ? 2.4 : 1); this.gx = this.rnd() < .45 ? 0 : (this.rnd() - .5) * .6 * wide; this.gy = this.rnd() < .5 ? 0 : (this.rnd() - .5) * .34 * wide; } gy = -this.gx * .7; gp = this.gy * .5; }
    const kg = 1 - Math.exp(-dt * 7); this.ly += (gy * .72 - this.ly) * kg; this.lp += (gp * .65 - this.lp) * kg; ex = -(gy - this.ly) * 1.1; ey = (gp - this.lp) * 1.1; if (!this.look) { ex = this.gx; ey = this.gy; } ex += this.steer * drive * .25;
    H.rotation.set(cur[HX] + this.lp + lz * .16 - lv[3] * .022 - min(.12, max(-.12, az * .003)), cur[HY] + this.ly, cur[HZ] + lx * .16 + lv[2] * -.024); const hs = 1 + this.sq * .35, hk = this.r.look?.hk ?? 1; H.scale.set(hk * (1 - this.sq * .12), hk * hs, hk * (1 - this.sq * .12));
    // ---- steering wheel
    const W = bn[B.wheel], wr = wheelR(b), vis = drive * (this.wheel ? 1 : 0); W.scale.setScalar(max(.0001, vis)); const helm = this.helm, tilt = helm ? helm.tilt : .5, grip = helm ? helm.r : wr, turn = helm ? helm.still ? 0 : .8 : 1.25; if (helm) W.position.copy(helm.p); else W.position.set(0, .055 + b.sh * .5, -(b.depth + b.belly + R * .62)); W.rotation.set(-tilt, 0, -this.steer * turn);
    // ---- arms (raised arms clear a big head)
    const wide = max(0, (this.r.look?.hk ?? 1) - 1.12) * 1.5;
    if (drive > .01) { m1.compose(P.position, q0.setFromEuler(P.rotation), ONE); m0.compose(C.position, q1.setFromEuler(C.rotation), ONE); m1.multiply(m0).invert(); }
    for (let i = 0; i < 2; i++) {
      const s = i ? 1 : -1, o = ARM + i * AN, U = bn[i ? B.armR : B.armL], F = bn[i ? B.foreR : B.foreL], D = bn[i ? B.handR : B.handL], w = cur[o + IK]; q0.setFromEuler(e0.set(cur[o + AX] - lz * .15, s * cur[o + AY], s * (cur[o + AZ] + abs(this.sqv) * .02 + wide * max(0, -cos(cur[o + AX]))))); q1.setFromEuler(e0.set(cur[o + EX], 0, 0));
      if (w > .001) {
        v0.set(s * b.sw, b.sh - b.waist, 0); v1.set(cur[o + TX], cur[o + TX + 1] - b.waist, cur[o + TX + 2]); if (drive > .01) { const a = this.steer * -turn + (i ? .12 : PI - .12), ca = cos(a) * grip, sa = sin(a) * grip; v2.set(ca, sa * cos(tilt) - .02, -sa * sin(tilt) + b.hand * (helm ? .45 : .75)); v2.add(W.position).applyMatrix4(m1); v1.lerp(v2, drive); }
        v1.sub(v0); let d = v1.length(); const l1 = b.armU, l2 = b.armF, dm = (l1 + l2) * .995; if (d > dm) { v1.multiplyScalar(dm / d); d = dm; } else if (d < abs(l1 - l2) + .02) { d = abs(l1 - l2) + .02; v1.setLength(d); }
        const k = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(max(0, l1 * l1 - k * k)); v2.set(cur[o + POLE], cur[o + POLE + 1], cur[o + POLE + 2]); v3.copy(v1).divideScalar(d); v2.addScaledVector(v3, -v2.dot(v3)).normalize(); v3.multiplyScalar(k).addScaledVector(v2, h); /* elbow */ v1.sub(v3).normalize(); v3.normalize();
        q2.setFromUnitVectors(DOWN, v3); q3.setFromUnitVectors(DOWN, v1); q3.premultiply(v0q.copy(q2).invert()); q0.slerp(q2, w); q1.slerp(q3, w);
      }
      U.quaternion.copy(q0); F.quaternion.copy(q1); D.rotation.set(cur[o + WX], cur[o + WY], cur[o + WZ]);
      if (c.prop && (i ? B.handR : B.handL) === c.prop.par) { const X = bn[B.prop], z = cur[PRP] > .5 ? 1 : .0001; X.scale.setScalar(z); q2.copy(q0).multiply(q1).multiply(D.quaternion).invert().multiply(q3.setFromEuler(e0.set(c.arms === 'staff' ? .05 : -.62, 0, c.arms === 'staff' ? -.1 : .1))); X.quaternion.identity().slerp(q2, cur[HLD]); }
    }
    // ---- legs
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, o = LEG + i * LN; bn[i ? B.legR : B.legL].rotation.set(cur[o], cur[o + 1], s * cur[o + 2] - prz * g); bn[i ? B.shinR : B.shinL].rotation.set(-cur[o + 3], 0, 0); let f = cur[o + 4]; if (g > .5) { const pit = prx + cur[o] - cur[o + 3] + f; if (this.pose !== 'walk' && this.pose !== 'run' && this.pose !== 'push' && this.pose !== 'carry') f -= pit * g; } bn[i ? B.footR : B.footL].rotation.set(f, 0, 0); }
    this.loose(dt, ax + lv[2] * 2 + lx * 14, ay, az - lv[3] * 2 - lz * 14); this.express(dt, ex, ey);
  }
  /** hats, moustaches, ties, scarves: damped pendulums pushed around by the body */
  private loose(dt: number, ax: number, ay: number, az: number) {
    const S = this.r.sec, a = this.sp, n = 2, h = dt / n, sp = min(1, this.speed / 7); for (let i = 0; i < S.length; i++) { const s = S[i], k = s.k ?? 120, d = 2 * (s.d ?? .2) * Math.sqrt(k), g = (s.g ?? 1), o = i * 6, bn = this.bones[B.s0 + i], j = i & 1 ? 1 : -1; const tk = this.talk > .05 && this.id === 'gerald' && i < 2 ? sin(this.t * 23 + i) * this.talk * 40 : 0; for (let q = 0; q < n; q++) { a[o + 3] += (-k * a[o] - d * a[o + 3] - az * g * 1.7 + ay * g * .5) * h; a[o + 4] += (-k * a[o + 1] - d * a[o + 4] + ax * g * 1.7 + (ay * g * .9 + tk) * (this.id === 'gerald' ? j : .25)) * h; a[o + 5] += (-k * 1.3 * a[o + 2] - d * a[o + 5] - ay * (s.s ?? 0) * .55) * h; a[o] = max(-.9, min(.9, a[o] + a[o + 3] * h)); a[o + 1] = max(-.9, min(.9, a[o + 1] + a[o + 4] * h)); a[o + 2] = max(-.16, min(.2, a[o + 2] + a[o + 5] * h)); } bn.rotation.set(a[o], 0, a[o + 1]); const y = a[o + 2]; bn.scale.set(1 - y * .5, 1 + y, 1 - y * .5); }
    if (this.id === 'nils') { const w = this.t * (6 + sp * 9); this.bones[B.s0].rotation.x += .32 - sp * .3 + sin(w) * .16; this.bones[B.s0].rotation.y = sin(w * .7) * .28; this.bones[B.s1].rotation.x += sin(w - 1.3) * .3 - .1; this.bones[B.s1].rotation.y = sin(w * .7 - 1.2) * .4; } if (this.id === 'otis') { const w = this.t; this.bones[B.s3].rotation.y = .6 * Math.sign(sin(w * .9)) * Math.min(1, abs(sin(w * .9)) * 6); } if (this.id === 'bev' && S.length) this.bones[B.s1].rotation.y = sin(this.t * 2) * .06;
  }
  private express(dt: number, ex: number, ey: number) {
    const f = this.face, b = this.b, bn = this.bones, T = FACE[this.mood] ?? FACE.neutral, k = 1 - Math.exp(-dt * 13); for (let i = 0; i < 10; i++) f[i] += (T[i] - f[i]) * k; const p = this.pose, th = this.t, scared = this.mood === 'scared';
    this.blink -= dt; if (this.blink < 0) { this.bl = 1; this.blink = this.rnd() < .2 ? .18 : 1.2 + this.rnd() * 3.4; } this.bl = max(0, this.bl - dt * 7); const bk = this.bl > 0 ? sin(this.bl * PI) : 0; const flat = !!this.r.look?.eyes && !this.r.look.ball, dale = this.id === 'dale', wide = p === 'fall' || p === 'panic' ? .3 : 0;
    for (let i = 0; i < 2; i++) { const s = i ? 1 : -1, sm = this.mood === 'smug', up = f[2] + wide + (sm ? s * .07 : 0) + ey * .35 + min(.25, max(-.1, this.sqv * -.05)), lo = f[3] - wide; bn[i ? B.lidR : B.lidL].rotation.x = up + (-.42 - up) * bk; bn[i ? B.lowR : B.lowL].rotation.x = lo + (-.42 - lo) * bk; const e = max(-.52, min(.52, ex)) + (i ? -.05 : .05), y = max(-.42, min(.42, ey)), z = Math.sqrt(1 - e * e - y * y), ry = b.eyeR * b.eyeH, rz = b.eyeR * .78, P = bn[i ? B.pupR : B.pupL], E = bn[i ? B.eyeR : B.eyeL].position; P.position.set(E.x + e * b.eyeR, E.y + y * ry, E.z - z * rz); P.rotation.set(Math.asin(y) * .8, -Math.asin(e) * .85, 0); P.scale.setScalar(f[4] * (scared ? 1 + sin(th * 31) * .05 : 1)); if (flat) { const o = max(.42, min(1.2, .35 + (up - lo) * .52)); P.position.set(E.x + ex * .022, E.y + ey * .02, E.z - .004); P.rotation.set(0, 0, 0); P.scale.set(1 + bk * .12, max(.1, o * (1 - bk * .92)), 1); } const w = bn[i ? B.browR : B.browL]; w.position.y = b.neck * 0 + this.browY + f[0] + (sm && i ? .03 : 0) + wide * .06 - bk * .008 + (this.talk > .05 ? sin(th * 5.3) * .007 * this.talk : 0) + min(.03, max(-.02, this.sq * -.12)); w.rotation.z = s * (f[1] - (sm && i ? .35 : 0)); }
    // mouth: one shape at a time, talking wins
    let op = f[7], sm = f[5], fr = f[6], gr = f[8]; if (dale && this.mood !== 'angry' && this.mood !== 'scared') { gr = max(gr, sm + op) > .3 ? 1.12 : gr; sm = op = 0; } if (p === 'cheer') { op = 1.15; sm = fr = gr = 0; } if (p === 'fall' || p === 'panic') { op = 1.1 + sin(th * 19) * .12; sm = fr = gr = 0; } const wm = abs(sin(th * 12.7) * .65 + sin(th * 7.9 + 1) * .45), tk = this.talk > .02 ? min(1, this.talk * (.25 + wm)) : 0; if (tk > .02) { op = .22 + tk * .95; sm = fr = gr = 0; }
    const Z = .0001, narrow = tk > .02 ? .72 + .28 * abs(sin(th * 5.1)) : p === 'fall' || p === 'panic' ? .72 : 1; const O = bn[B.open], S = bn[B.smile], Fr = bn[B.frown], Gr = bn[B.grit]; const m = Math.max(op, sm, fr, gr); O.scale.set(isMax(m, op) ? narrow * (.8 + .2 * min(1, op)) : Z, isMax(m, op) ? op : Z, isMax(m, op) ? 1 : Z); const s1 = !isMax(m, op) && isMax(m, sm), f1 = !isMax(m, op) && !s1 && isMax(m, fr), g1 = !isMax(m, op) && !s1 && !f1; S.scale.set(s1 ? .7 + sm * .3 : Z, s1 ? .35 + sm * .75 : Z, s1 ? 1 : Z); Fr.scale.set(f1 ? .8 + fr * .15 : Z, f1 ? fr : Z, f1 ? 1 : Z); Gr.scale.set(g1 ? .75 + gr * .25 : Z, g1 ? gr * (scared ? 1 + sin(th * 26) * .1 : 1) : Z, g1 ? 1 : Z); S.rotation.z = O.rotation.z = f[9];
  }
  private get browY() { return this.b.hh * .94 + this.b.browY; }
  dispose() { this.group.removeFromParent(); this.mesh.skeleton.dispose(); if (alive.delete(this)) this.r.users--; }
}
const v0q = new Quaternion();
// ---------------------------------------------------------------- portraits
const cache = new Map<string, HTMLCanvasElement>(); let studio: { s: Scene; c: PerspectiveCamera } | null = null;
const KEY = new Vector3(-1.6, 2.2, -3);
/** an empty scene lit for portraits */
export function studioScene() { const s = new Scene(), key = new DirectionalLight(0xfff0d8, 3.3), rim = new DirectionalLight(0x9ab8ff, 1.6), hemi = new HemisphereLight(0xc8d8ff, 0xb08a70, 1.75); key.position.copy(KEY); rim.position.set(2.5, 1.6, 2.2); s.add(key, rim, hemi); return s; }
/** borrows the global environment for one picture */
export function studioLight(shoot: () => void, night = 0) {
  const keep = [G.uNight.value, G.uFog.value, G.uWet.value, G.uHeadI.value, G.uLampN.value, G.uCloudShade.value, G.uSunVis.value, G.uBrakeI.value], cs = [G.uSunDir.value.clone(), G.uSunCol.value.clone(), G.uSky.value.clone(), G.uHor.value.clone(), G.uGnd.value.clone(), G.uTint.value.clone()] as const; G.uNight.value = night; G.uFog.value = 0; G.uWet.value = 0; G.uHeadI.value = 0; G.uLampN.value = 0; G.uCloudShade.value = 0; G.uSunVis.value = 1; G.uSunDir.value.copy(KEY).normalize(); G.uSunCol.value.setRGB(1, .92, .78); G.uSky.value.setRGB(.3, .5, .95); G.uHor.value.setRGB(.8, .88, 1); G.uGnd.value.setRGB(.45, .36, .3); G.uTint.value.setRGB(1, 1, 1);
  try { shoot(); } finally {
    [G.uNight.value, G.uFog.value, G.uWet.value, G.uHeadI.value, G.uLampN.value, G.uCloudShade.value, G.uSunVis.value, G.uBrakeI.value] = keep; G.uSunDir.value.copy(cs[0]); G.uSunCol.value.copy(cs[1]); G.uSky.value.copy(cs[2]); G.uHor.value.copy(cs[3]); G.uGnd.value.copy(cs[4]); G.uTint.value.copy(cs[5]);
  }
}
/** Cached head-and-shoulders bust on a transparent background. Synchronous; about one frame of work the first time for each id, mood and size. */
export function portrait(renderer: WebGLRenderer, id: CharId, mood: string = CAST[id]?.rest ?? 'neutral', px = 256): HTMLCanvasElement {
  const key = id + mood + px, hit = cache.get(key); if (hit) return hit;
  if (!studio) studio = { s: studioScene(), c: new PerspectiveCamera(24, 1, .1, 30) };
  const { s, c } = studio, ch = new Character(id); ch.mood = mood as Mood; ch.pose = 'idle'; for (let i = 0; i < 40; i++) ch.update(1 / 30); ch.look = null; s.add(ch.group); const { sk, look } = rig(id), hk = look?.hk ?? 1, b = sk.B, neck = b.hip + b.neck, hc = neck + (sk.hc - neck) * hk, tall = (TALL[id] ?? .1) * hk, top = hc + b.hh * hk + tall + .06, bot = hc - b.hh * hk - .17, mid = (top + bot) / 2, h = (top - bot) * 1.04; const dist = h / 2 / Math.tan(12 * PI / 180); c.position.set(-dist * .3, mid + .03, -dist * .954); c.lookAt(0, mid, 0); c.updateMatrixWorld(); s.updateMatrixWorld(true);
  const buf = new Uint16Array(px * px * 4); studioLight(() => {
    const rt = new WebGLRenderTarget(px, px, { type: HalfFloatType, samples: 4, depthBuffer: true }), ort = renderer.getRenderTarget(), oc = renderer.getClearColor(new Color()), oa = renderer.getClearAlpha(), tm = renderer.toneMapping, ac = renderer.autoClear, su = renderer.shadowMap.autoUpdate; renderer.toneMapping = NoToneMapping; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true; renderer.setClearColor(0, 0); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, c);  renderer.readRenderTargetPixels(rt, 0, 0, px, px, buf); renderer.setRenderTarget(ort); renderer.setClearColor(oc, oa); renderer.toneMapping = tm; renderer.autoClear = ac; renderer.shadowMap.autoUpdate = su; rt.dispose();
  }, id === 'dale' ? .35 : 0);
  const cv = document.createElement('canvas'); cv.width = cv.height = px; const g = cv.getContext('2d')!, im = g.createImageData(px, px), D = im.data, f = DataUtils.fromHalfFloat, tmp = (x: number) => { x = max(0, x) * .74; x = (x * (2.51 * x + .03)) / (x * (2.43 * x + .59) + .14); return 255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(min(1, x), 1 / 2.4) - .055); };
  for (let y = 0; y < px; y++) for (let x = 0; x < px; x++) { const i = (y * px + x) * 4, o = ((px - 1 - y) * px + x) * 4, a = min(1, f(buf[i + 3])); if (a <= .004) continue; D[o] = tmp(f(buf[i]) / a); D[o + 1] = tmp(f(buf[i + 1]) / a); D[o + 2] = tmp(f(buf[i + 2]) / a); D[o + 3] = a * 255; }
  g.putImageData(im, 0, 0); ch.dispose(); cache.set(key, cv); return cv;
}
/** headroom above the skull for hats and hair */
const TALL: Partial<Record<CharId, number>> = { player: .2, odile: .15, constance: .07, gerald: .09, lorna: .3, desmond: .17, delia: .16, mab: .19, reg: .32, fern: .1, ramona: .18, nils: .06, bev: .27, otis: .3, pip: .1, dale: .12, whit: .06, goon: .06 };
