/** Shared vocabulary of the 150 vehicle parts: palette, soft boxes, bolts, stroke lettering, tyres, gauges, mounts. */
import { GB, M } from './kit';
export { M };
export type AnimKind = 'wheel' | 'steer' | 'spin' | 'shake' | 'piston' | 'joint' | 'fold' | 'open' | 'bob' | 'leg' | 'flag' | 'needle' | 'swing';
export interface AnimNode { name: string; anim: AnimKind; g: GB; pivot: [number, number, number]; axis: [number, number, number]; amp?: number; rate?: number; /** rest length along the axis: scale the node by (stretch + travel) / stretch instead of sliding it */ stretch?: number }
export interface FxPoint { kind: 'exhaust' | 'muzzle' | 'jet' | 'steam' | 'spark' | 'light' | 'brake'; p: [number, number, number]; d: [number, number, number] }
export interface PartMesh { base: GB; nodes: AnimNode[]; fx?: FxPoint[] }
/** The toy palette. Every part: one main, one second, one small accent. */
export const C = {
  red: 0xe23d2b, mustard: 0xf3b52f, teal: 0x1ba79c, cream: 0xffefcf, sky: 0x5fbdf2, leaf: 0x5bb545, plum: 0x8b3f7c, pink: 0xff7fa8, orange: 0xf57a28, navy: 0x2c4a80, mint: 0xa6e3c8,
  grey1: 0xd9d2c8, grey2: 0x9d958e, grey3: 0x68625f, slate: 0x4a4c5a, dark: 0x25242d, rubber: 0x32313a, steel: 0xb9c4ce, brass: 0xe0a742, copper: 0xcc7040, wood: 0xcb9152, woodD: 0x9a6534, white: 0xfbf7ee, ink: 0x3a2a3a, glow: 0xffe9a0, glass: 0x9fd8ee,
};
export type Dir = '+x' | '-x' | '+y' | '-y' | '+z' | '-z';
const H = Math.PI / 2, PI = Math.PI;
const FACE: Record<Dir, number[]> = { '+z': [0, 0, 0], '-z': [0, PI, 0], '+x': [0, H, 0], '-x': [0, -H, 0], '+y': [-H, 0, 0], '-y': [H, 0, 0] };
const UP: Record<Dir, number[]> = { '+y': [0, 0, 0], '-y': [PI, 0, 0], '+z': [H, 0, 0], '-z': [-H, 0, 0], '+x': [0, 0, -H], '-x': [0, 0, H] };
/** stroke font: polylines of xy digit pairs on a 4 x 6 grid */
const FONT: Record<string, string> = {
  A: '002640 1232', B: '000636453303 33424130 3000', C: '46060040', D: '00062644422000', E: '46060040 0333', F: '460600 0333', G: '460600404323', H: '0006 4046 0343', I: '2026', J: '4641301001', K: '0006 460340', L: '060040', M: '0006234640', N: '00064046', O: '0006464000', P: '0006464303', Q: '0006464000 2240', R: '0006464303 2340', S: '460603434000', T: '0646 2620', U: '06004046', V: '062046', W: '0610233046', X: '0046 0640', Y: '062346 2320', Z: '06460040',
  0: '0006464000', 1: '162620', 2: '064643030040', 3: '06464000 0343', 4: '060343 4640', 5: '460603434000', 6: '460600404303', 7: '064610', 8: '0006464000 0343', 9: '4303064640', '!': '2622 2021', '?': '064643 2322 2021', '-': '0343', '+': '0343 2125', '.': '2021', '%': '0046 0506 4041', '\'': '2624',
};
export class PB extends GB {
  // Detail follows size: bits too small to read lose their roundness, never their silhouette.
  box(w: number, h: number, d: number, x = 0, y = 0, z = 0, bev = .03, taper: [number, number] = [1, 1]) { return super.box(w, h, d, x, y, z, bev < .0125 ? 0 : bev, taper); }
  cyl(r: number, h: number, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 14, bev = .025, r2 = r) { return Math.max(r, r2) < .068 ? this.cy(r, h, x, y, z, axis, Math.min(seg, 7), r2) : super.cyl(r, h, x, y, z, axis, seg, bev, r2); }
  sphere(r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 12, rings = 8, from = -PI / 2, to = PI / 2) { const R = r * Math.max(sx, sy, sz); if (R < .03) { seg = Math.min(seg, 5); rings = Math.min(rings, 3); } else if (R < .07) { seg = Math.min(seg, 6); rings = Math.min(rings, 4); } return super.sphere(r, x, y, z, sx, sy, sz, seg, rings, from, to); }
  torus(R: number, r: number, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 16, s2 = 8, arc = PI * 2) { if (r < .032) s2 = Math.min(s2, r < .02 ? 3 : 4); if (R < .14) seg = Math.min(seg, 8); return super.torus(R, r, x, y, z, axis, seg, s2, arc); }
  tube(pts: number[][], r: number, seg = 7, closed = false) { return super.tube(pts, r, r < .016 ? Math.min(seg, 3) : r < .032 ? Math.min(seg, 4) : r < .046 ? Math.min(seg, 5) : seg, closed); }
  /** paintable main colour */
  paint(h: number) { return this.col(h, M.PAINT); }
  /** paintable accent colour */
  paint2(h: number) { return this.col(h, M.PAINT2); }
  /** local frame lying on a face: +Z points out of the part, +Y is up (or forward for +y) */
  on(d: Dir, x: number, y: number, z: number, fn: (g: PB) => void, roll = 0) { const r = FACE[d]; this.push().at(x, y, z, r[0], r[1], r[2]); if (roll) this.at(0, 0, 0, 0, 0, roll); fn(this); return this.pop(); }
  /** local frame whose +Y points along d: for lathes and stems */
  to(d: Dir, x: number, y: number, z: number, fn: (g: PB) => void) { const r = UP[d]; this.push().at(x, y, z, r[0], r[1], r[2]); fn(this); return this.pop(); }
  /** triangle wound to agree with its vertex normals, whatever the transform */
  private fit(i: number, j: number, k: number) { const p = this.p, n = this.n, a = i * 3, b = j * 3, c = k * 3; const ux = p[b] - p[a], uy = p[b + 1] - p[a + 1], uz = p[b + 2] - p[a + 2], vx = p[c] - p[a], vy = p[c + 1] - p[a + 1], vz = p[c + 2] - p[a + 2]; const d = (uy * vz - uz * vy) * (n[a] + n[b] + n[c]) + (uz * vx - ux * vz) * (n[a + 1] + n[b + 1] + n[c + 1]) + (ux * vy - uy * vx) * (n[a + 2] + n[b + 2] + n[c + 2]); d >= 0 ? this.ix.push(i, j, k) : this.ix.push(i, k, j); }
  /** soft box: same 44 triangles as box() but the chamfer is shaded as one continuous round edge. For plastics, foam, upholstery. */
  rb(w: number, h: number, d: number, x = 0, y = 0, z = 0, bev = .045, taper: [number, number] = [1, 1]) {
    w /= 2; h /= 2; d /= 2; const b = Math.min(bev, w * .49, h * .49, d * .49), id: number[][] = [[], [], []], S = [-1, 1];
    for (let a = 0; a < 3; a++) for (const sx of S) for (const sy of S) for (const sz of S) { const tx = sy > 0 ? taper[0] : 1, tz = sy > 0 ? taper[1] : 1; id[a].push(this.v(x + sx * (w - (a === 0 ? 0 : b)) * tx, y + sy * (h - (a === 1 ? 0 : b)), z + sz * (d - (a === 2 ? 0 : b)) * tz, a === 0 ? sx : 0, a === 1 ? sy : 0, a === 2 ? sz : 0)); }
    const q = (i: number, j: number, k: number, l: number) => { this.fit(i, j, k); this.fit(i, k, l); }; const I = (sx: number, sy: number, sz: number) => (sx > 0 ? 4 : 0) + (sy > 0 ? 2 : 0) + (sz > 0 ? 1 : 0);
    for (const s of S) { q(id[0][I(s, -1, -1)], id[0][I(s, 1, -1)], id[0][I(s, 1, 1)], id[0][I(s, -1, 1)]); q(id[1][I(-1, s, -1)], id[1][I(1, s, -1)], id[1][I(1, s, 1)], id[1][I(-1, s, 1)]); q(id[2][I(-1, -1, s)], id[2][I(1, -1, s)], id[2][I(1, 1, s)], id[2][I(-1, 1, s)]); }
    for (const s of S) for (const t of S) { q(id[1][I(-1, s, t)], id[1][I(1, s, t)], id[2][I(1, s, t)], id[2][I(-1, s, t)]); q(id[0][I(s, -1, t)], id[0][I(s, 1, t)], id[2][I(s, 1, t)], id[2][I(s, -1, t)]); q(id[0][I(s, t, -1)], id[0][I(s, t, 1)], id[1][I(s, t, 1)], id[1][I(s, t, -1)]); for (const u of S) { const k = I(s, t, u); this.fit(id[0][k], id[1][k], id[2][k]); } }
    return this;
  }
  /** cheap 12-triangle box */
  bx(w: number, h: number, d: number, x = 0, y = 0, z = 0, taper: [number, number] = [1, 1]) { return this.box(w, h, d, x, y, z, 0, taper); }
  /** cheap hard-edged cylinder. ends: 1 = start cap, 2 = end cap */
  cy(r: number, h: number, x = 0, y = 0, z = 0, ax: 'x' | 'y' | 'z' = 'y', seg = 10, r2 = r, ends = 3) { const pr: number[][] = []; if (ends & 1) pr.push([0, -h / 2]); pr.push([r, -h / 2], [r2, h / 2]); if (ends & 2) pr.push([0, h / 2]); return this.in(x, y, z, ax === 'z' ? H : 0, 0, ax === 'x' ? -H : 0, g => g.lathe(pr, seg)); }
  /** domed stud growing out of a surface */
  knob(r: number, h: number, x: number, y: number, z: number, d: Dir = '+y', seg = 8, b = Math.min(r, h) * .35) { return this.to(d, x, y, z, g => g.lathe([[r, 0], [r, h - b], [r - b, h], [0, h]], seg)); }
  bolt(x: number, y: number, z: number, d: Dir = '+y', r = .03, h = .02) { return this.to(d, x, y, z, g => g.lathe([[r, 0], [0, h * 1.25]], 6)); }
  bolts(pts: number[][], d: Dir = '+y', r = .03, col = C.steel) { this.col(col, M.METAL); for (const p of pts) this.bolt(p[0], p[1], p[2], d, r); return this; }
  /** flat sticker rectangle on the local XY plane */
  q(x: number, y: number, w: number, h: number, z = .008, rot = 0) { if (rot) return this.in(x, y, 0, 0, 0, rot, () => this.q(0, 0, w, h, z)); w /= 2; h /= 2; return this.quad([x - w, y - h, z], [x + w, y - h, z], [x + w, y + h, z], [x - w, y + h, z]); }
  /** flat convex sticker (counter-clockwise points) */
  pg(pts: number[][], z = .008) { for (let i = 1; i < pts.length - 1; i++) this.tri3([pts[0][0], pts[0][1], z], [pts[i][0], pts[i][1], z], [pts[i + 1][0], pts[i + 1][1], z]); return this; }
  /** flat disc sticker */
  disc(r: number, x = 0, y = 0, z = .008, seg = 10, ry = r) { const p: number[][] = []; for (let i = 0; i < seg; i++) { const t = (i + .5) / seg * PI * 2; p.push([x + Math.cos(t) * r, y + Math.sin(t) * ry]); } return this.pg(p, z); }
  /** stroke lettering, centred on x,y */
  text(s: string, x: number, y: number, h: number, z = .012, t = 1, maxW = 9) {
    let W = s.length * 5.6 - 1.6, k = h / 6, kx = Math.min(k, maxW / W); let ox = x - W * kx / 2; const T = t * k / 2 * .95, oy = y - h / 2;
    for (const ch of s.toUpperCase()) { for (const pl of (FONT[ch] ?? '').split(' ')) for (let i = 0; i + 3 < pl.length; i += 2) { const ax = ox + +pl[i] * kx, ay = oy + +pl[i + 1] * k, bx = ox + +pl[i + 2] * kx, by = oy + +pl[i + 3] * k, L = Math.hypot(bx - ax, by - ay) || 1, dx = (bx - ax) / L * T, dy = (by - ay) / L * T; this.quad([ax - dx + dy, ay - dy - dx, z], [bx + dx + dy, by + dy - dx, z], [bx + dx - dy, by + dy + dx, z], [ax - dx - dy, ay - dy + dx, z]); } ox += 5.6 * kx; }
    return this;
  }
  /** lightning-bolt sticker of height h */
  zap(x: number, y: number, h: number, z = .012) { const k = h / 2; return this.pg([[x + .3 * k, y + k], [x - .55 * k, y - .12 * k], [x + .1 * k, y - .12 * k]], z).pg([[x - .3 * k, y - k], [x + .55 * k, y + .12 * k], [x - .1 * k, y + .12 * k]], z); }
  /** hazard stripes across a w x h rectangle */
  hazard(w: number, h: number, n = 4, a = C.mustard, c = C.dark, z = .008) { this.col(a, M.PLASTIC).q(0, 0, w, h, z).col(c); const s = w / n; for (let i = 0; i < n; i++) { const x = -w / 2 + i * s; this.quad([x, -h / 2, z + .004], [x + s * .5, -h / 2, z + .004], [Math.min(w / 2, x + s), h / 2, z + .004], [x + s * .5, h / 2, z + .004]); } return this; }
  /** convex solid from vertices and faces, every edge chamfered and lit like box() */
  solid(V: number[][], F: number[][], bev = .03) {
    const cen = [0, 1, 2].map(a => V.reduce((s, v) => s + v[a], 0) / V.length); const sub = (a: number[], b: number[]) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cr = (a: number[], b: number[]) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dt = (a: number[], b: number[]) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], nm = (a: number[]) => { const l = Math.hypot(...a) || 1; return a.map(q => q / l); };
    const nr: number[][] = [], ins: Map<number, number[]>[] = [];
    F = F.map((f, k) => { let n = nm(cr(sub(V[f[1]], V[f[0]]), sub(V[f[2]], V[f[1]]))); if (dt(n, sub(V[f[0]], cen)) < 0) { f = [...f].reverse(); n = n.map(q => -q); } nr[k] = n; ins[k] = new Map(); f.forEach((vi, i) => { const a = nm(sub(V[f[(i + f.length - 1) % f.length]], V[vi])), b = nm(sub(V[f[(i + 1) % f.length]], V[vi])); const s = Math.max(.35, Math.sqrt(Math.max(0, 1 - dt(a, b) ** 2))); ins[k].set(vi, V[vi].map((q, c) => q + (a[c] + b[c]) * bev / s)); }); return f; });
    const poly = (ps: number[][], n: number[], sh: number) => { const id = ps.map(p => this.v(p[0], p[1], p[2], n[0], n[1], n[2], sh)); for (let i = 1; i < id.length - 1; i++) this.fit(id[0], id[i], id[i + 1]); };
    F.forEach((f, k) => { poly(f.map(v => ins[k].get(v)!), nr[k], 1); f.forEach((a, i) => { const b = f[(i + 1) % f.length]; const j = F.findIndex((g, q) => q > k && g.includes(a) && g.includes(b)); if (j >= 0) poly([ins[k].get(a)!, ins[k].get(b)!, ins[j].get(b)!, ins[j].get(a)!], nm(nr[k].map((q, c) => q + nr[j][c])), 1.13); }); });
    V.forEach((_, vi) => { const at = F.map((f, k) => f.includes(vi) ? k : -1).filter(k => k >= 0); if (at.length === 3) poly(at.map(k => ins[k].get(vi)!), nm(at.reduce((s, k) => s.map((q, c) => q + nr[k][c]), [0, 0, 0])), 1.13); });
    return this;
  }
  /** wire spring along +Y from y0 */
  coil(r: number, h: number, turns: number, wire: number, x = 0, y0 = 0, z = 0, per = 8, seg = 4) { const n = Math.round(turns * per), p: number[][] = []; for (let i = 0; i <= n; i++) { const t = i / per * PI * 2; p.push([x + Math.cos(t) * r, y0 + h * i / n, z + Math.sin(t) * r]); } return this.tube(p, wire, seg); }
  /** curved rod through points, smoothed once (Chaikin) */
  bend(pts: number[][], r: number, seg = 6, it = 1) { for (let k = 0; k < it; k++) { const o = [pts[0]]; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1]; if (i) o.push(a.map((q, c) => q * .75 + b[c] * .25)); if (i < pts.length - 2) o.push(a.map((q, c) => q * .25 + b[c] * .75)); } o.push(pts[pts.length - 1]); pts = o; } return this.tube(pts, r, seg); }
  /** the family foot: dark bolted plate every machine sits on */
  mount(w = .56, d = .56, y = -.35, h = .07, col = C.slate) { this.col(col, M.PLASTIC).box(w, h, d, 0, y + h / 2, 0, .02, [.94, .94]); const a = w / 2 - .06, c = d / 2 - .06; return this.bolts([[a, y + h, c], [-a, y + h, c], [a, y + h, -c], [-a, y + h, -c]]); }
  /** round dial; needle is left to a node */
  dial(r: number, d: Dir, x: number, y: number, z: number, rim = C.brass) { this.col(rim, M.METAL).knob(r, .035, x, y, z, d, 10); return this.on(d, x, y, z, g => { g.col(C.white, M.PLASTIC).disc(r * .78, 0, 0, .042, 10).col(C.red).pg([[0, 0], [r * .66, .0], [r * .5, r * .42]], .047).col(C.ink); for (const t of [2.6, 1.57, .9]) g.q(Math.cos(t) * r * .58, Math.sin(t) * r * .58, r * .22, r * .1, .048, t); }); }
}
export class PM implements PartMesh {
  base = new PB(); nodes: AnimNode[] = []; fx: FxPoint[] = [];
  node(name: string, anim: AnimKind, pivot: [number, number, number], axis: [number, number, number], fn: (g: PB) => void, amp?: number, rate?: number) { const g = new PB(); fn(g); this.nodes.push({ name, anim, g, pivot, axis, amp, rate }); return this; }
  /** the last node stretches along its axis as the moving side travels */
  stretch(rest: number) { this.nodes[this.nodes.length - 1].stretch = rest; return this; }
  at(kind: FxPoint['kind'], p: [number, number, number], d: [number, number, number]) { this.fx.push({ kind, p, d }); return this; }
}
export type Maker = (p: PM, b: PB, mat: string) => void;
/** tyre carcass around the X axis */
export function tyre(g: PB, r: number, w: number, ri: number, seg = 18, col = C.rubber, sh = .05) { g.col(col, M.RUBBER); return g.to('+x', 0, 0, 0, () => g.lathe([[ri, -w * .4], [r - sh * 1.1, -w / 2], [r, -w / 2 + sh], [r, w / 2 - sh], [r - sh * 1.1, w / 2], [ri, w * .4]], seg, 0, 0, 0, true)); }
/** n copies around the X axis; fn draws at angle 0 = +Y */
export function round(g: PB, n: number, fn: (i: number) => void, off = 0) { for (let i = 0; i < n; i++) g.in(0, 0, 0, (i + off) / n * PI * 2, 0, 0, () => fn(i)); return g; }
/** stub axle: reaches the -X face and offers a bracket at the top */
export function stub(b: PB, inner: number, y = 0, r = .06, col = C.mustard) {
  b.col(C.slate, M.PLASTIC).box(.09, .56, .3, -.305, y * .5 + .06, 0, .02).bolts([[-.26, .2, .09], [-.26, .2, -.09], [-.26, -.13, .09], [-.26, -.13, -.09]], '+x', .028);
  b.col(C.slate, M.PLASTIC).bx(.16, .06, .26, -.2, .318, 0); b.paint2(col).knob(r * 1.5, .1, -.26, y, 0, '+x', 8, .02); b.col(C.steel, M.METAL).cy(r, inner + .26, (inner - .26) / 2, y, 0, 'x', 7, r, 0);
}
