/** What stands where a mission starts. One look at a time, chosen in the Style Lab under `missions`.
 *  Rules every look keeps, borrowed from games that do this well: tall enough to break the skyline, always moving, standing on the ground, and doing something extra when you get close. */
import * as T from 'three';
import { style } from '../core/style';
import { GB, M } from './kit';
import { uber } from './material';
import { MarkerView } from './markers';
export interface Spot { x: number; y: number; z: number; yaw?: number }
const RED = 0xe5402f, GOLD = 0xffc21f, CREAM = 0xfff1cf, INK = 0x2b1a12, TEAL = 0x1fa8a0, STEEL = 0x8d97a3, PI = Math.PI, H = PI / 2, SEE = 420, MAX = 48;
const sin = Math.sin, cos = Math.cos, clamp = (v: number) => Math.max(0, Math.min(1, v)), ease = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
type N3 = [number, number, number];
/** walks down a chain of joints and stamps pieces */
class Pen {
  m = new T.Matrix4(); private st: T.Matrix4[] = []; private n: Record<string, number> = {}; meshes: Record<string, T.InstancedMesh> = {};
  private p = new T.Vector3(); private q = new T.Quaternion(); private e = new T.Euler(); private s = new T.Vector3(); private k = new T.Matrix4(); private c = new T.Color();
  begin() { this.n = {}; }
  end() { for (const k in this.meshes) { const m = this.meshes[k]; m.count = this.n[k] ?? 0; if (m.count) { m.instanceMatrix.needsUpdate = true; m.instanceColor!.needsUpdate = true; } } }
  private local(x: number, y: number, z: number, rx: number, ry: number, rz: number, s: number | N3) { typeof s === 'number' ? this.s.setScalar(s) : this.s.set(...s); return this.k.compose(this.p.set(x, y, z), this.q.setFromEuler(this.e.set(rx, ry, rz, 'YXZ')), this.s); }
  push() { this.st.push(this.m.clone()); return this; }
  pop() { this.m.copy(this.st.pop()!); return this; }
  move(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | N3 = 1) { this.m.multiply(this.local(x, y, z, rx, ry, rz, s)); return this; }
  put(name: string, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | N3 = 1, col = 0xffffff) { const m = this.meshes[name], i = this.n[name] ?? 0; if (i >= m.instanceMatrix.count) return this; this.n[name] = i + 1; m.setMatrixAt(i, this.local(x, y, z, rx, ry, rz, s).premultiply(this.m)); m.setColorAt(i, this.c.setHex(col)); return this; }
}
/** clear: 1, falling to 0 when the camera is about to look through the thing at `post`. t: time, near: 0 far away to 1 beside it, face: the turn, in the marker's own frame, that looks at the camera */
type Draw = (p: Pen, t: number, near: number, face: number, clear: number) => void;
interface Look { /** pieces, and how many each marker uses */ parts: Record<string, [number, (g: GB) => void]>; draw: Draw; /** stays its own size however far off it is */ fixed?: boolean; /** where its tall thing stands, if that is beside the spot and not over it */ post?: [number, number] }
const star = (r: number, k = .46, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = H + i * PI / n, q = i % 2 ? r * k : r; return [q * cos(a), q * sin(a)]; });
/** extrude only fills convex outlines, so a star is a middle and its points */
function starry(g: GB, r: number, d: number, n = 5, k = .46) { const P = star(r, k, n); g.extrude(P.filter((_, i) => i % 2), d, .02); for (let i = 0; i < n; i++) g.extrude([P[(i * 2 + 2 * n - 1) % (2 * n)], P[i * 2], P[i * 2 + 1]], d, .02); }
/** a dashed ring painted on the ground */
const dashes = (g: GB, r: number, n: number, c: number, w = .5) => { for (let i = 0; i < n; i++) g.in(0, 0, 0, 0, i / n * PI * 2, 0, q => q.col(c, M.GLOW).box(r * 2 * PI / n * .58, .05, w, 0, .08, r, .02)); };
const ring3 = (g: GB) => dashes(g, 3.9, 14, GOLD);

/** a wave of 0..1..0 that rests between beats */
const beat = (t: number, every: number, on: number) => { const u = t % every; return u < on ? sin(u / on * PI) : 0; };
export const LOOKS: Record<string, Look> = {
  // a car-lot tube man: a chain of soft joints with a slow lean and a fast shiver running up it
  dancer: {
    post: [3.1, .6],
    parts: {
      ring: [1, ring3],
      fan: [1, g => { g.col(INK, M.RUBBER).box(1.35, .16, 1.35, 0, .08, 0, .05); g.col(RED, M.PLASTIC).box(1.15, .72, 1.15, 0, .5, 0, .12); g.col(INK, M.METAL).cyl(.5, .12, 0, .9, 0, 'y', 18); for (const a of [0, H, PI, -H]) g.in(0, 0, 0, 0, a, 0, q => { q.col(CREAM, M.GLOW).cyl(.36, .05, 0, .5, .58, 'z', 16); q.col(INK, M.METAL).cyl(.09, .09, 0, .5, .6, 'z', 8); for (let i = 0; i < 3; i++) q.in(0, .5, .6, 0, 0, i * PI / 3, z => z.box(.62, .06, .03)); }); }],
      seg: [6, g => { g.col(GOLD, M.CLOTH).lathe([[.4, 0], [.47, .18], [.47, .66], [.4, .86]], 14, 0, 0, 0, true); g.col(RED, M.CLOTH).lathe([[.415, -.06], [.445, 0], [.415, .06]], 14, 0, 0, 0, true); }],
      head: [1, g => {
        g.col(GOLD, M.CLOTH).lathe([[.4, 0], [.5, .2], [.52, .8], [.44, 1.12], [0, 1.2]], 16, 0, 0, 0, true);
        for (const s of [-1, 1]) g.col(CREAM, M.GLOW).sphere(.17, s * .2, .78, .42, 1, 1.25, .5, 12, 8).col(INK, M.PLASTIC).sphere(.08, s * .2, .76, .51, 1, 1.2, .5, 8, 6);
        g.col(INK, M.PLASTIC).tube([[-.27, .46, .44], [-.14, .34, .5], [0, .3, .52], [.14, .34, .5], [.27, .46, .44]], .045, 6);
      }],
      hair: [5, g => g.col(RED, M.CLOTH).box(.17, .85, .05, 0, .42, 0, .02, [.5, 1])],
      arm: [6, g => g.col(GOLD, M.CLOTH).lathe([[.17, 0], [.2, .12], [.19, .56], [.16, .66]], 10, 0, 0, 0, true)],
      hand: [2, g => { g.col(RED, M.CLOTH); for (let i = -1; i < 2; i++) g.in(0, 0, 0, 0, 0, i * .42, q => q.box(.13, .62, .05, 0, .3, 0, .02)); }],
    },
    draw(p, t, near, face, clear) {
      p.put('ring', 0, 0, 0, 0, t * .25); p.move(3.1, 0, .6).put('fan').move(0, .92, 0, 0, clampTurn(face + .45, 9), 0, clear);
      const w = 1 + near * .55, slump = beat(t + 1.3, 5.2, 1.1);
      for (let i = 0; i < 6; i++) {
        const k = (i + 1) / 6, rz = (sin(t * 1.9 * w - i * .95) * .15 + sin(t * 6.7 - i * 1.4) * .05) * (.4 + k * .8), rx = sin(t * 1.35 * w - i * .7 + 1) * .1 * (.3 + k) + slump * (i === 3 ? .75 : i === 4 ? .4 : .02);
        p.move(0, i ? .84 : 0, 0, rx, 0, rz).put('seg');
        if (i === 4) for (const s of [-1, 1]) { p.push().move(s * .4, .5, 0, 0, 0, -s * (1.15 + sin(t * 3.1 * w + s * 1.7) * .75)); for (let j = 0; j < 3; j++) p.move(0, j ? .62 : 0, 0, sin(t * 3.7 - j) * .25, 0, -s * sin(t * 4.3 * w - j * 1.1 + s) * .5).put('arm'); p.put('hand', 0, .6).pop(); }
      }
      p.move(0, .84, 0, sin(t * 2.7) * .14, sin(t * 1.1) * .35, sin(t * 3.3) * .16).put('head'); for (let i = 0; i < 5; i++) p.put('hair', (i - 2) * .15, 1.1, 0, sin(t * 7 + i) * .3, 0, -(i - 2) * .34 + sin(t * 8 - i * 1.3) * .28);
    },
  },
  // the festival gate: drive under it
  arch: {
    fixed: true,
    parts: {
      tube: [1, g => { const n = 18, P = (i: number) => { const a = PI * i / n; return [-cos(a) * 4.3, Math.pow(sin(a), .62) * 5.1 + .25, 0]; }; for (let i = 0; i < n; i++) { const a = P(i), b = P(i + 1), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0]; g.col([RED, CREAM, GOLD][i % 3], M.CLOTH).tube([a, m, b], .62, 14); } for (const s of [-1, 1]) { g.col(INK, M.RUBBER).box(1.7, .4, 1.7, s * 4.3, .2, 0, .12); g.col(STEEL, M.METAL).rod([s * 4.3, 2.2, .5], [s * 5.4, .1, 2], .03, 5).rod([s * 4.3, 2.2, -.5], [s * 5.4, .1, -2], .03, 5); } }],
      flag: [1, g => { for (let i = 0; i < 12; i++) for (let j = 0; j < 2; j++) g.col((i + j) % 2 ? INK : 0xffffff, (i + j) % 2 ? M.PLASTIC : M.GLOW).box(.5, .5, .08, (i - 5.5) * .5, -.25 - j * .5, 0, 0); }],
      mat: [1, g => { for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) g.col((i + j) % 2 ? INK : CREAM, M.GROUND).box(.6, .05, .6, (i - 5.5) * .6, .05, (j - 1) * .6, 0); }],
      star: [1, g => { g.col(INK, M.PLASTIC); starry(g, 1.12, .3); g.col(GOLD, M.GLOW); starry(g, .92, .4); }],
      pennant: [16, g => g.col(0xffffff, M.CLOTH).extrude([[-.2, 0], [0, -.52], [.2, 0]], .03, 0)],
    },
    draw(p, t, near) {
      const puff = 1 + sin(t * 1.7) * .012 + near * .02, hop = Math.abs(sin(t * 4)) * near * .5;
      p.put('mat').push().move(0, 0, 0, sin(t * .9) * .025, 0, 0, [1, puff, 1]).put('tube').put('flag', 0, 4.75, 0, sin(t * 2.1) * .12).put('star', 0, 6.75 + hop, 0, 0, t * (1.2 + near * 3)).pop();
      for (const s of [-1, 1]) for (let i = 0; i < 8; i++) { const u = (i + .6) / 8.6, x = s * (4.7 + u * 3), y = 4.1 - u * 3.9 + u * u * .5; p.put('pennant', x, y, 0, sin(t * 5 + i * .8 + s) * .5, 0, 0, 1, [GOLD, RED, TEAL][i % 3]); }
    },
  },
  // roadside neon: the bulbs run down the arrow
  arrow: {
    parts: {
      ring: [1, ring3],
      pole: [1, g => { g.col(STEEL, M.METAL).box(1.1, .3, 1.1, 0, .15, 0, .06); g.col(CREAM, M.PLASTIC).cyl(.2, 7.6, 0, 3.8, 0, 'y', 12); g.col(RED, M.PLASTIC).tube([[0, 6.3, 0], [-.9, 7, 0], [-2.2, 7.25, 0], [-3.3, 7.2, 0]], .14, 8); g.col(GOLD, M.CHROME).sphere(.26, -3.3, 7.2, 0).sphere(.3, 0, 7.7, 0); }],
      sign: [1, g => {
        const slab = (c: number, m: number, k: number, d: number) => { g.col(c, m).box(1.5 * k + .1, 2.5, d, 0, -.95, 0, .08); g.extrude([[0, -4.05 - (k - 1) * 1.2], [1.75 * k, -2.05], [-1.75 * k, -2.05]], d, .04); };
        slab(INK, M.PLASTIC, 1.1, .34); slab(RED, M.PLASTIC, .98, .5); g.col(CREAM, M.GLOW); for (const s of [-1, 1]) g.in(0, -.95, s * .29, 0, s < 0 ? PI : 0, 0, q => { q.box(.24, 1.05, .1, 0, .3, 0, .05).cyl(.18, .12, 0, -.62, 0, 'z', 14); });
      }],
      bulb: [26, g => g.col(0xffffff, M.GLOW).sphere(.105, 0, 0, 0, 1, 1, 1, 8, 6)],
      burst: [1, g => { g.col(GOLD, M.GLOW).sphere(.2); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; g.rod([0, 0, 0], [cos(a) * .95, sin(a) * .95, 0], .035, 5).sphere(.1, cos(a) * .95, sin(a) * .95, 0, 1, 1, 1, 8, 5); } g.rod([0, 0, -.8], [0, 0, .8], .035, 5).sphere(.1, 0, 0, .8, 1, 1, 1, 8, 5).sphere(.1, 0, 0, -.8, 1, 1, 1, 8, 5); }],
    },
    draw(p, t, near, face) {
      p.put('ring', 0, 0, 0, 0, t * .25).put('pole', 3.3).put('burst', 3.3, 8.1, 0, .3, t * 1.6);
      p.push().move(0, 7.15 - beat(t, 1.1, .35) * near * .35, 0, sin(t * 1.4) * .04, face, sin(t * 1.1) * .05).put('sign');
      const step = Math.floor(t * (7 + near * 7)); for (const z of [-1, 1]) for (let i = 0; i < 13; i++) { const s = i % 2 ? 1 : -1, r = i >> 1, [x, y] = i === 12 ? [0, -3.72] : r < 4 ? [s * .66, .08 - r * .66] : [s * (1.42 - (r - 4) * .72), -2.2 - (r - 4) * .82]; const lit = (r - step % 4 + 4) % 4 < 2; p.put('bulb', x, y, z * .28, 0, 0, 0, lit ? 1.15 : .9, lit ? 0xfff3b0 : 0x9a5a12); } p.pop();
    },
  },
  // a hanging signal: red across town, amber on the way in, green when you are there
  signal: {
    parts: {
      box: [1, g => { for (const [s, q] of [[0, 1], [0, -1]] as const) for (let i = 0; i < 7; i++) g.in(0, .07, 0, 0, q * PI / 4, 0, k => k.col(GOLD, M.GLOW).box(.2, .04, 2 * Math.sqrt(Math.max(0, 11 - ((i - 3) * 1.05) ** 2)), (i - 3) * 1.05 + s, 0, 0, 0)); for (const s of [-1, 1]) g.col(GOLD, M.GLOW).box(6.9, .05, .24, 0, .08, s * 3.4, 0).box(.24, .05, 6.9, s * 3.4, .08, 0, 0); }],
      mast: [1, g => { g.col(STEEL, M.METAL).box(1, .34, 1, 0, .17, 0, .06).cyl(.19, 6.2, 0, 3.1, 0, 'y', 12, .02, .13).tube([[0, 6, 0], [-.35, 6.75, 0], [-1.3, 7.05, 0], [-3.9, 7.1, 0]], .12, 8); g.col(GOLD, M.PLASTIC).box(.5, .8, .4, 0, 1.6, .22, .05); g.col(RED, M.GLOW).cyl(.1, .08, 0, 1.6, .46, 'z', 10); }],
      head: [1, g => { g.col(INK, M.METAL).rod([0, 0, 0], [0, -.55, 0], .05, 6); g.col(GOLD, M.PLASTIC).box(1.2, 3.1, 1.2, 0, -2.05, 0, .14); g.col(INK, M.PLASTIC).box(1.32, .16, 1.32, 0, -.48, 0, .05).box(1.32, .16, 1.32, 0, -3.62, 0, .05); for (let i = 0; i < 3; i++) for (let a = 0; a < 4; a++) g.in(0, -1.1 - i * .95, 0, 0, a * H, 0, q => { q.col(INK, M.PLASTIC).cyl(.43, .06, 0, 0, .61, 'z', 18).box(.86, .07, .42, 0, .41, .8, .02); }); }],
      lamp: [3, g => { for (let a = 0; a < 4; a++) g.in(0, 0, 0, 0, a * H, 0, q => q.col(0xffffff, M.GLOW).sphere(.36, 0, 0, .6, 1, 1, .4, 16, 8)); }],
    },
    draw(p, t, near) {
      p.put('box').put('mast', 3.9).move(0, 7.05, 0, sin(t * 1.3) * .07, 0, sin(t * 1.7 + .6) * .09).put('head');
      const on = near < .35 ? 0 : near < .8 ? 1 : 2, wink = on === 2 ? t * 5 % 2 < 1.35 : on === 1 ? t * 2.4 % 2 < 1.2 : t % 2.2 < 1.8;
      for (let i = 0; i < 3; i++) p.put('lamp', 0, -1.1 - i * .95, 0, 0, 0, 0, i === on && wink ? 1 : .97, i === on && wink ? [0xff5038, 0xffc83a, 0x55ff7a][i] : [0x4a1510, 0x4a3510, 0x0f3d1c][i]);
    },
  },
  // somebody is calling
  phone: {
    post: [3.1, .4],
    parts: {
      ring: [1, ring3],
      booth: [1, g => {
        g.col(INK, M.GROUND).box(1.9, .2, 1.9, 0, .1, 0, .04); g.col(TEAL, M.PLASTIC); for (const x of [-1, 1]) for (const z of [-1, 1]) g.box(.2, 3.2, .2, x * .75, 1.75, z * .75, .03); g.box(1.6, .75, 1.6, 0, .55, 0, .05).box(1.85, .7, 1.85, 0, 3.55, 0, .1);
        for (let a = 0; a < 4; a++) g.in(0, 0, 0, 0, a * H, 0, q => { q.col(CREAM, M.GLOW).box(1.5, .42, .05, 0, 3.55, .93, .02); q.col(RED, M.GLOW); for (let i = -2; i < 3; i++) q.cyl(.09, .06, i * .28, 3.55, .96, 'z', 8); });
        g.col(CREAM, M.GLOW).box(1.05, 1.9, .1, 0, 1.95, -.5, .03); g.col(INK, M.METAL).box(.8, 1.15, .3, 0, 2, -.35, .06); g.col(STEEL, M.CHROME); for (let i = 0; i < 9; i++) g.box(.13, .11, .05, (i % 3 - 1) * .19, 2.12 - (i / 3 | 0) * .18, -.18, .02);
      }],
      hand: [1, g => { g.col(INK, M.PLASTIC).tube([[-1.02, -.05, 0], [-.66, .36, 0], [0, .5, 0], [.66, .36, 0], [1.02, -.05, 0]], .27, 12); for (const s of [-1, 1]) g.in(s * 1.02, -.18, 0, 0, 0, s * .3, q => { q.col(INK, M.PLASTIC).cyl(.46, .4, 0, 0, 0, 'y', 18, .08); q.col(GOLD, M.GLOW).cyl(.36, .1, 0, -.22, 0, 'y', 16); }); g.col(GOLD, M.GLOW).box(.8, .1, .3, 0, .74, 0, .04); }],
      arc: [6, g => g.col(GOLD, M.GLOW).torus(1, .075, 0, 0, 0, 'z', 10, 6, 1.15)],
    },
    draw(p, t, near, face, clear) {
      const u = t % 2.6, ringing = u < .55 || u > .8 && u < 1.35 ? 1 : 0, j = ringing * sin(t * 52) * (1 + near * .5); p.put('ring', 0, 0, 0, 0, t * .25);
      p.move(3.1, 0, .4, 0, 0, 0, clear).put('booth', j * .025, 0, 0, 0, clampTurn(-.5, 9), j * .018).move(0, 5.35 + sin(t * 2) * .12 + ringing * .12, 0, 0, face + sin(t * .8) * .25, 0).put('hand', 0, 0, 0, 0, 0, j * .16, 1 + ringing * .06);
      if (ringing) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const q = (t * 3.2 + i / 3) % 1; p.put('arc', s * .5, .1, 0, 0, s < 0 ? PI : 0, -.575, (1.05 + q * .85) * (q < .85 ? 1 : (1 - q) / .15)); }
    },
  },
  // seen over the rooftops, found by the flares
  flare: {
    post: [3.3, 1],
    parts: {
      stick: [5, g => { g.col(RED, M.PLASTIC).cyl(.11, .85, 0, .43, 0, 'y', 10); g.col(CREAM, M.PLASTIC).cyl(.125, .16, 0, .3, 0, 'y', 10); g.col(INK, M.RUBBER).cyl(.28, .07, 0, .04, 0, 'y', 12); }],
      flame: [10, g => g.col(0xffffff, M.GLOW).lathe([[.04, -.08], [.16, .04], [.17, .14], [.11, .32], [.05, .5], [0, .62]], 8, 0, 0, 0, true)],
      puff: [16, g => { g.col(0xffffff, M.CLOTH); for (const [x, y, z, r] of [[0, 0, 0, .8], [.5, .2, .1, .55], [-.45, .1, .3, .6], [.1, .45, -.3, .55], [-.1, -.3, -.4, .55]]) g.sphere(r, x, y, z, 1, 1, 1, 12, 9); }],
      pot: [1, g => { g.col(INK, M.METAL).cyl(.42, .7, 0, .35, 0, 'y', 14, .05, .34); g.col(GOLD, M.GLOW).cyl(.3, .06, 0, .72, 0, 'y', 14); for (let i = 0; i < 3; i++) g.in(0, .35, 0, 0, i * PI * 2 / 3, 0, q => q.col(GOLD, M.PLASTIC).box(.3, .2, .04, 0, 0, .39, .01)); }],
    },
    draw(p, t, near, _face, clear) {
      for (let i = 0; i < 5; i++) { const a = i / 5 * PI * 2 + .3, x = cos(a) * 3.7, z = sin(a) * 3.7, f = .85 + sin(t * 31 + i * 9) * .16 + sin(t * 47 + i) * .1 + near * .25; p.put('stick', x, 0, z).put('flame', x, .88, z, 0, t * 9, 0, [f * 1.3, f * 1.6, f * 1.3], 0xff7a26).put('flame', x, .9, z, 0, -t * 7, 0, [f * 1.5, f * .6, f * 1.5], 0xfff0b0); }
      p.move(3.3, 0, 1).put('pot').move(0, 0, 0, 0, 0, 0, clear); for (let i = 0; i < 16; i++) { const u = (t * .115 + i / 16) % 1, y = .9 + u * 16, r = (.26 + u * 1.15) * ease(u * 9) * (1 - ease((u - .72) / .28)); p.put('puff', sin(t * .5 + u * 4) * u * 1.3 + u * u * 2.6, y, cos(t * .4 + u * 5) * u * .9, 0, i * 1.7 + t * .3, i, r, i % 3 ? 0xffe09a : 0xfff0c8); }
    },
  },
  // the largest fan in town would like you to stand here
  finger: {
    parts: {
      ring: [1, ring3], pulse: [2, g => g.col(CREAM, M.GLOW).torus(1, .045, 0, .1, 0, 'y', 36, 5)],
      hand: [1, g => {
        const fist = (k: number, d: number, c: number) => { g.col(c, M.CLOTH).box(2.5 + k, 2.3 + k, 1 + d, 0, 3.75, 0, .3); g.box(.95 + k, 2.7 + k, .95 + d, -.62, 1.5, 0, .3); g.in(1.45, 3.75, 0, 0, 0, -.5, q => q.box(.75 + k, 1.7 + k, .85 + d, 0, 0, 0, .28)); }; fist(0, 0, RED);
        for (let i = 0; i < 3; i++) g.col([0xd5382a, RED, 0xd5382a][i], M.CLOTH).box(.56, 1.15, 1.22, .16 + i * .5, 2.75 + i * .1, 0, .24); for (const s of [-1, 1]) g.col(CREAM, M.CLOTH).box(.52, .4, .06, -.62, .52, s * .47, .1); g.col(CREAM, M.CLOTH).box(1.9, .62, 1.15, 0, 5.1, 0, .18); g.col(GOLD, M.GLOW).box(1.94, .16, 1.19, 0, 5.1, 0, .05);
        for (const s of [-1, 1]) g.in(-.05, 4.15, s * .5, 0, s < 0 ? PI : 0, 0, q => { q.col(GOLD, M.GLOW); starry(q, .56, .1); });
      }],
    },
    draw(p, t, near, face) {
      const T0 = 1.25, u = t % T0 / T0, h = Math.abs(cos(u * PI)), low = ease(1 - h * 3.2), sq = 1 - low * (.12 + near * .06); p.put('ring', 0, 0, 0, 0, t * .25);
      for (let i = 0; i < 2; i++) { const q = ((u + .5) % 1) * 1.25 - i * .22; if (q > 0 && q < 1) p.put('pulse', 0, 0, 0, 0, 0, 0, [.6 + q * 3, 1 - q, .6 + q * 3]); }
      p.move(.62, 2.3 + h * (1 + near * .5), 0).move(-.62, 0, 0, 0, face + sin(t * .9) * .28, sin(t * 2.51) * .06, [1 + (1 - sq) * .7, sq, 1 + (1 - sq) * .7]).put('hand', .62);
    },
  },
  // nothing in the sky, everything on the road
  paint: {
    fixed: true,
    parts: {
      disc: [1, g => { g.col(GOLD, M.GROUND).cyl(3.9, .05, 0, .05, 0, 'y', 40, .01); g.col(INK, M.GROUND).cyl(3.45, .05, 0, .075, 0, 'y', 40, .01); g.in(0, .11, 0, -H, 0, 0, q => { q.col(GOLD, M.GLOW); starry(q, 2.95, .05); }); }],
      hoop: [1, g => { for (let i = 0; i < 24; i++) g.in(0, 0, 0, 0, i / 24 * PI * 2, 0, q => q.col(i % 2 ? CREAM : RED, M.GLOW).box(1.12, .05, .32, 0, .07, 4.4, 0)); }],
      cone: [4, g => { g.col(0xff6a1f, M.PLASTIC).box(.8, .08, .8, 0, .04, 0, .02).lathe([[.31, .08], [.06, 1.05], [0, 1.07]], 14); g.col(CREAM, M.GLOW).lathe([[.245, .38], [.172, .66]], 14); }],
      star: [1, g => { g.col(INK, M.PLASTIC); starry(g, .85, .22); g.col(GOLD, M.GLOW); starry(g, .68, .32); }],
    },
    draw(p, t, near) {
      p.put('disc', 0, 0, 0, 0, sin(t * .5) * .12).put('hoop', 0, 0, 0, 0, t * (.35 + near)); for (let i = 0; i < 4; i++) { const a = i * H + PI / 4, hop = Math.max(0, sin(t * 6 - i * H)) * near * .7; p.put('cone', cos(a) * 5.2, hop, sin(a) * 5.2, 0, a + hop, 0); }
      p.put('star', 0, 2.6 + sin(t * 2.2) * .22 + near * .5, 0, 0, t * (1.5 + near * 3), 0, .8 + near * .5);
    },
  },
};
function clampTurn(a: number, most: number) { a = Math.atan2(sin(a), cos(a)); return Math.max(-most, Math.min(most, a)); }
export class MissionView {
  group = new T.Group(); private pen = new Pen(); private kind = ''; private mat: T.Material | null = null; private old = new MarkerView();
  constructor() { this.group.add(this.old.group); }
  private strip() { for (const k in this.pen.meshes) { const m = this.pen.meshes[k]; m.removeFromParent(); m.geometry.dispose(); m.dispose(); } this.pen.meshes = {}; }
  private build(kind: string) {
    this.strip(); this.kind = kind; const L = LOOKS[kind]; if (!L) return; this.mat ??= uber({ sway: false, detail: 0, key: 'mrk' });
    for (const [k, [n, f]] of Object.entries(L.parts)) { const g = new GB(); f(g); const m = new T.InstancedMesh(g.build(), this.mat, n * MAX); m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true; m.count = 0; m.setColorAt(0, new T.Color(1, 1, 1)); this.pen.meshes[k] = m; this.group.add(m); }
  }
  /** nearest first; several missions waiting on one spot share a marker */
  update(all: Spot[], cam: T.Vector3, t: number, kind = style('missions')) {
    if (kind !== this.kind) this.build(kind); const L: { s: Spot; d: number }[] = [];
    for (const s of all) { const d = Math.hypot(cam.x - s.x, cam.z - s.z); if (d < SEE && !L.some(o => Math.abs(o.s.x - s.x) + Math.abs(o.s.z - s.z) < 2)) L.push({ s, d }); }
    if (L.length > MAX) { L.sort((a, b) => a.d - b.d); L.length = MAX; }
    const look = LOOKS[kind]; if (!look) { this.old.jobs(L.map(o => o.s), cam, t); return; } this.old.clear(); const P = this.pen; P.begin();
    for (const { s, d } of L) { const yaw = s.yaw ?? 0, k = ease((SEE - d) / 30) * (look.fixed ? 1 : 1 + clamp((d - 60) / 300) * .7), seed = (s.x * .37 + s.z * .53) % 50; P.m.identity(); P.move(s.x, s.y, s.z, 0, yaw, 0, Math.max(.001, k)); let clear = 1; if (look.post) { const [a, b] = look.post, c = cos(yaw), n = sin(yaw); clear = Math.max(.001, ease((Math.hypot(cam.x - s.x - a * c - b * n, cam.z - s.z + a * n - b * c) - 5) / 4)); }
      look.draw(P, t + Math.abs(seed), ease((46 - d) / 30), Math.atan2(cam.x - s.x, cam.z - s.z) - yaw, clear); }
    P.end();
  }
  dispose() { this.strip(); this.old.dispose(); this.mat?.dispose(); this.group.removeFromParent(); }
}
