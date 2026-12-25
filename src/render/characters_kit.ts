/** Character kit: a skinned geometry builder (one draw call per person), lofted limbs, faces with real lids, brows and mouths. */
import { BufferAttribute, BufferGeometry, Bone, Vector3 } from 'three';
import { GB, M } from './kit';
import type { Look } from './characters_looks';
export const B = {
  root: 0, pelvis: 1, chest: 2, head: 3, armL: 4, foreL: 5, handL: 6, armR: 7, foreR: 8, handR: 9, legL: 10, shinL: 11, footL: 12, legR: 13, shinR: 14, footR: 15,
  eyeL: 16, eyeR: 17, lidL: 18, lidR: 19, lowL: 20, lowR: 21, pupL: 22, pupR: 23, browL: 24, browR: 25, smile: 26, frown: 27, open: 28, grit: 29, s0: 30, s1: 31, s2: 32, s3: 33, wheel: 34, prop: 35, N: 36,
} as const;
/** Body plan in metres. Everything about a person's proportions lives here. */
export interface Body {
  hip: number; thigh: number; shin: number; foot: number; waist: number; sh: number; neck: number; sw: number; armU: number; armF: number; armR: number; foreR: number; hand: number; legR: number; legX: number; footL: number;
  hipW: number; waistW: number; chestW: number; depth: number; belly: number;
  hw: number; hh: number; hd: number; hn: number; jaw: number; crown: number;
  eyeX: number; eyeY: number; eyeR: number; eyeH: number; browY: number; browW: number; browT: number; mouthY: number; mouthW: number;
}
export const BODY: Body = {
  hip: .6, thigh: .27, shin: .25, foot: .08, waist: .15, sh: .42, neck: .49, sw: .235, armU: .2, armF: .2, armR: .068, foreR: .06, hand: .078, legR: .095, legX: .105, footL: .15,
  hipW: .19, waistW: .19, chestW: .225, depth: .15, belly: .02,
  hw: .255, hh: .27, hd: .24, hn: 2.5, jaw: .04, crown: 0,
  eyeX: .092, eyeY: .03, eyeR: .088, eyeH: 1.15, browY: .135, browW: .075, browT: .021, mouthY: -.145, mouthW: .095,
};
export interface Pal { skin: number; hair: number; top: number; low: number; shoe: number; glove?: number; iris?: number; blush?: number; lip?: number; nose?: number; sleeve?: number; leg?: number; brow?: number; sole?: number; cuff?: number }
/** mix two sRGB hex colours */
export const mix = (a: number, b: number, t: number) => { const f = (s: number) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return f(16) << 16 | f(8) << 8 | f(0); };
const TAU = Math.PI * 2, spow = (v: number, p: number) => Math.sign(v) * Math.pow(Math.abs(v), p);
const ss = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export class Sk extends GB {
  si: number[] = []; sw: number[] = []; b0 = 0; b1 = 0; y0 = 0; y1 = 1; blend = false;
  constructor(public B: Body, public P: Pal, /** null = the first, clay design */ public L: Look | null = null) { super(); }
  /** head outline seen from above, and torso outline: 2 = ellipse, 6 = nearly a box */
  get he() { return this.L?.he ?? 2.3; } get te() { return this.L?.te ?? 2.6; }
  /** all following vertices follow bone i */
  bone(i: number) { this.pad(this.p.length / 3); this.b0 = i; this.blend = false; return this; }
  /** blend from bone i (at height y0) to bone j (at height y1) */
  bend(i: number, j: number, y0: number, y1: number) { this.pad(this.p.length / 3); this.b0 = i; this.b1 = j; this.y0 = y0; this.y1 = y1; this.blend = true; return this; }
  pad(n: number) { while (this.sw.length < n) { const y = this.p[this.sw.length * 3 + 1]; this.si.push(this.b0, this.b1); this.sw.push(this.blend ? ss(this.y0, this.y1, y) : 0); } }
  override v(x: number, y: number, z: number, nx: number, ny: number, nz: number, shade = 1) { this.pad(this.p.length / 3); const i = super.v(x, y, z, nx, ny, nz, shade); this.pad(i + 1); return i; }
  /** Smooth loft up the local Y axis. ring = [y, rx, rz, cx, cz, shade]; e = roundness (2 ellipse, 4 nearly square). */
  loft(rs: number[][], seg = 10, e = 2.3, a0 = 0, a1 = TAU) {
    if (e === 2.6 && this.te && this.te !== 2.6) { e = this.te; seg = 16; } // clothes follow the body, hats follow the head
    else if (this.he > 3 && e > 2 && e < 2.4 && (this.b0 === B.head || this.b0 >= B.s0 && this.b0 <= B.s3) && rs.some(r => r[1] > .2 && r[2] > .19)) { e = 5; seg = 16; }
    const P: Vector3[][] = rs.map(r => { const o: Vector3[] = []; for (let i = 0; i <= seg; i++) { const t = a0 + (a1 - a0) * i / seg; o.push(new Vector3((r[3] ?? 0) + r[1] * spow(Math.cos(t), 2 / e), r[0], (r[4] ?? 0) + r[2] * spow(Math.sin(t), 2 / e))); } return o; });
    const full = Math.abs(a1 - a0 - TAU) < 1e-4, n = rs.length, id: number[][] = [], U = new Vector3(), W = new Vector3();
    for (let k = 0; k < n; k++) {
      id[k] = []; const pole = rs[k][1] < 1e-3; for (let i = 0; i <= seg; i++) {
        const ia = full ? (i + seg - 1) % seg : Math.max(0, i - 1), ib = full ? (i + 1) % seg : Math.min(seg, i + 1); const kk = pole ? (k ? k - 1 : k + 1) : k; U.copy(P[kk][ib]).sub(P[kk][ia]); W.copy(P[Math.min(n - 1, k + 1)][i]).sub(P[Math.max(0, k - 1)][i]); U.cross(W).multiplyScalar(-1);
        if (pole) U.set(0, k ? Math.sign(rs[k][0] - rs[k - 1][0]) || 1 : Math.sign(rs[k][0] - rs[k + 1][0]) || -1, 0); if (U.lengthSq() < 1e-14) U.set(0, 1, 0); U.normalize(); const p = P[k][i]; id[k][i] = this.v(p.x, p.y, p.z, U.x, U.y, U.z, rs[k][5] ?? 1);
      }
    }
    for (let k = 0; k < n - 1; k++) for (let i = 0; i < seg; i++) { if (rs[k][1] > 1e-3) this.tri(id[k][i], id[k + 1][i + 1], id[k][i + 1]); if (rs[k + 1][1] > 1e-3) this.tri(id[k][i], id[k + 1][i], id[k + 1][i + 1]); }
    return this;
  }
  /** closed capsule-ish blob: loft with rounded ends */
  blob(rx: number, ry: number, rz: number, x = 0, y = 0, z = 0, seg = 8, rings = 5, e = 2.2, top = 1) { const r: number[][] = []; for (let i = 0; i <= rings; i++) { const t = -Math.PI / 2 + Math.PI * i / rings, c = i === 0 || i === rings ? 0 : Math.pow(Math.cos(t), 2 / e), k = i / rings; const q = 1 + (top - 1) * k; r.push([y + Math.sin(t) * ry, rx * c * q, rz * c * q, x, z, .9 + .12 * k]); } return this.loft(r, seg, e); }
  // ---- head space. T = height -1..1, az = angle (front is -PI/2)
  get hc() { return this.B.hip + this.B.neck + this.B.hh * .94; }
  hr(T: number) { const b = this.B, R = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(T), b.hn)), 1 / b.hn); return R * (1 + (T < 0 ? b.jaw * -T : b.crown * T) * 1.6); }
  /** z of the face surface at x, y (y relative to head centre) */
  fz(x: number, y: number) { const b = this.B, R = this.hr(y / b.hh), q = Math.min(.999, Math.abs(x) / (b.hw * R)), z = -b.hd * R * Math.pow(1 - Math.pow(q, this.he), 1 / this.he); return this.L?.front ? this.L.front(this, x, y, z) : z; }
  /** loft pointing forward (-z) from depth z: [distance, half width, half height] */
  loftZ(rs: number[][], y: number, z: number) { return this.in(0, y, z, -Math.PI / 2, 0, 0, g => (g as Sk).loft(rs.map(r => [r[0], r[1], r[2]]), 12, 2.2)); }
  head(seg = 14, rings = 9) { if (this.L?.head) { this.L.head(this); return this; } if (this.he !== 2.3 || this.B.hn > 3) { seg = 16; rings = 14; } const b = this.B, r: number[][] = []; for (let i = 0; i <= rings; i++) { const f = -Math.PI / 2 + Math.PI * i / rings, T = Math.sin(f), R = i === 0 || i === rings ? 0 : this.hr(T); r.push([this.hc + b.hh * T, b.hw * R, b.hd * R, 0, 0, .8 + .22 * ss(-1, -.25, T)]); } this.bone(B.head).col(this.P.skin, M.MATTE).loft(r, seg, this.he); return this; }
  /** shell over the head from the crown down to line(az) (T value). th = thickness; bulge adds volume by angle. */
  cap(th: number, line: (az: number) => number, seg = 14, rows = 4, a0 = 0, a1 = TAU, bulge: (az: number, k: number) => number = () => 0, top = 1) {
    const b = this.B, id: number[][] = [], pt = (k: number, i: number) => { const az = a0 + (a1 - a0) * i / seg, l = Math.asin(Math.max(-.99, Math.min(.99, line(az)))), f = Math.PI / 2 + (l - Math.PI / 2) * Math.min(1, k / rows), T = Math.sin(f), R = k === 0 ? 0 : this.hr(T), t = k > rows ? -.01 : th + bulge(az, k / rows); return new Vector3((b.hw * R + t * Math.min(1, R * 1.6)) * spow(Math.cos(az), 2 / this.he), this.hc + b.hh * T + t * top * Math.max(0, T), (b.hd * R + t * Math.min(1, R * 1.6)) * spow(Math.sin(az), 2 / this.he)); };
    const Q: Vector3[][] = []; for (let k = 0; k <= rows + 1; k++) { Q[k] = []; for (let i = 0; i <= seg; i++) Q[k][i] = pt(k, i); } const U = new Vector3(), W = new Vector3(), full = Math.abs(a1 - a0 - TAU) < 1e-4;
    for (let k = 0; k <= rows + 1; k++) { id[k] = []; for (let i = 0; i <= seg; i++) { const ia = full ? (i + seg - 1) % seg : Math.max(0, i - 1), ib = full ? (i + 1) % seg : Math.min(seg, i + 1), kk = Math.max(1, k); U.copy(Q[kk][ib]).sub(Q[kk][ia]); W.copy(Q[Math.min(rows + 1, k + 1)][i]).sub(Q[Math.max(0, k - 1)][i]); U.cross(W); if (k === 0) U.set(0, 1, 0); U.normalize(); const p = Q[k][i]; id[k][i] = this.v(p.x, p.y, p.z, U.x, U.y, U.z, k > rows ? .7 : 1.06 - .16 * k / rows); } }
    for (let k = 0; k <= rows; k++) for (let i = 0; i < seg; i++) { if (k) this.tri(id[k][i], id[k][i + 1], id[k + 1][i + 1]); this.tri(id[k][i], id[k + 1][i + 1], id[k + 1][i]); }
    return this;
  }
  /** patch glued on the face: outline points (x,y rel. to head centre) as a fan, lifted by o */
  patch(cx: number, cy: number, pts: number[][], o: number, bone: number) { this.bone(bone); const f = (x: number, y: number) => [x, this.hc + y, this.fz(x, y) - o]; const c = f(cx, cy), ci = this.v(c[0], c[1], c[2], 0, 0, -1), id = pts.map(q => { const p = f(q[0], q[1]); return this.v(p[0], p[1], p[2], q[0] * 1.5, 0, -1); }); for (let i = 0; i < id.length; i++) this.tri(ci, id[(i + 1) % id.length], id[i]); return this; }
  /** eyes, lids, brows, all mouth shapes, cheeks and ears */
  face(o: { ears?: number; teeth?: number; teethMat?: number; mouth?: boolean; eyeWhite?: number; lid?: number; freckles?: boolean; grin?: number } = {}) {
    const b = this.B, P = this.P, hc = this.hc, L0 = this.L, dark = 0x33202c, skD = mix(P.skin, 0x7a2f38, .22);
    for (const s of [-1, 1]) {
      const L = s < 0, e = this.eye(s); if (L0?.eyes) L0.eyes(this, s, o); else {
      this.bone(L ? B.eyeL : B.eyeR).col(o.eyeWhite ?? 0xfdf9f0, M.PLASTIC); this.in(e.x, e.y, e.z, 0, 0, 0, g => (g as Sk).loft([[-1, 0, 0], [-.72, .69, .69], [-.25, .97, .97], [.25, .97, .97], [.72, .69, .69], [1, 0, 0]], 9, 2), [e.rx, e.ry, e.rz]);
      const lc = o.lid ?? mix(P.skin, 0x8a3a44, .2);
      this.bone(L ? B.lidL : B.lidR).col(lc, M.MATTE).in(e.x, e.y, e.z, 0, 0, 0, g => (g as Sk).loft([[-.04, .98, .98, 0, 0, .55], [0, 1.1, 1.1, 0, 0, .72], [.5, .96, .96], [.88, .56, .56], [1.09, 0, 0]], 9, 2), [e.rx, e.ry, e.rz]);
      this.bone(L ? B.lowL : B.lowR).col(o.lid ?? mix(P.skin, 0x8a3a44, .06), M.MATTE).in(e.x, e.y, e.z, 0, 0, 0, g => (g as Sk).loft([[-1.1, 0, 0, 0, 0, 1.15], [-.66, .88, .88, 0, 0, 1.15], [0, 1.085, 1.085, 0, 0, 1.15], [.04, .98, .98, 0, 0, 1]], 9, 2), [e.rx, e.ry, e.rz]);
      // pupil: iris, pupil, sparkle (built at the front of the eye)
      const pz = e.z - e.rz * 1.0, pr = b.eyeR * .52; this.bone(L ? B.pupL : B.pupR); const disc = (r: number, y: number, x: number, dz: number, dome: number) => this.in(e.x + x, e.y + y, pz - dz, -Math.PI / 2, 0, 0, g => g.lathe([[r, -.004], [r * .7, dome], [0, dome * 1.25]], 9, 0, 0, 0, true));
      this.col(P.iris ?? 0x6b4226, M.PLASTIC); disc(pr * 1.18, 0, 0, .0, .006); this.col(0x1d1420, M.PLASTIC); disc(pr * .74, 0, 0, .005, .005); this.col(0xffffff, M.CLOTH).in(e.x + pr * .36, e.y + pr * .42, pz - .0135, -Math.PI / 2, 0, 0, g => g.lathe([[pr * .33, 0], [0, .003]], 6)).in(e.x - pr * .34, e.y - pr * .4, pz - .0125, -Math.PI / 2, 0, 0, g => g.lathe([[pr * .15, 0], [0, .002]], 4));
      }
      // brow
      const bz = this.fz(s * b.eyeX, b.browY) - .03, w = b.browW; this.bone(L ? B.browL : B.browR).col(P.brow ?? P.hair, M.CLOTH); if (L0) { const p: number[][] = []; for (let i = 0; i <= 6; i++) { const u = i / 3 - 1, x = s * b.eyeX + u * w, y = b.browY + w * .3 * (.5 - u * u); p.push([x, hc + y, this.fz(x, y) - .002]); } this.tube(p, b.browT, 6); for (const q of [p[0], p[6]]) this.sphere(b.browT, q[0], q[1], q[2], 1, 1, 1, 6, 4); } else this.tube([[s * (b.eyeX - w), hc + b.browY - .012, this.fz(s * (b.eyeX - w), b.browY) - .03], [s * b.eyeX, hc + b.browY + .012, bz], [s * (b.eyeX + w), hc + b.browY - .008, this.fz(s * (b.eyeX + w), b.browY) - .022]].sort((p, q) => p[0] - q[0]), b.browT, 6);
      if (o.ears !== 0 && L0?.ears !== 0) { const k = (o.ears ?? 1) * (L0?.ears ?? 1), R = this.hr(-.02); this.bone(B.head).col(P.skin, M.MATTE).in(s * (b.hw * R + .012 * k), hc - .02, .015, 0, s * -.35, s * -.12, g => { (g as Sk).blob(.026 * k, .062 * k, .045 * k, 0, 0, 0, 6, 4); g.col(skD); (g as Sk).blob(.014 * k, .036 * k, .024 * k, s * .017 * k, .002, -.012, 4, 2); }); }
      if (P.blush !== undefined && !L0?.plain) { const cx = s * (b.eyeX + b.eyeR * .75), cy = L0?.eyes ? b.eyeY - .06 : -.085, q: number[][] = []; for (let i = 0; i < 8; i++) q.push([cx + Math.cos(i / 8 * TAU) * .04, cy + Math.sin(i / 8 * TAU) * .026]); this.col(mix(P.skin, P.blush, .6), M.MATTE).patch(cx, cy, q, .003, B.head); }
      if (o.freckles && !L0?.plain) for (const [x, y] of [[.1, -.055], [.13, -.07], [.115, -.092]]) { const q = [0, 1, 2, 3, 4].map(i => [s * x + Math.cos(i / 5 * TAU) * .008, y + Math.sin(i / 5 * TAU) * .008]); this.col(mix(P.skin, 0x6a2a10, .5), M.MATTE).patch(s * x, y, q, .004, B.head); }
    }
    if (o.mouth === false) return this;
    const mw = b.mouthW, my = b.mouthY, vs = L0 ? mw / .095 : 1, ln = L0?.line ?? .0105, arc = (d: number) => { const p: number[][] = []; for (let i = 0; i <= 6; i++) { const x = (i / 3 - 1) * mw, y = my + vs * d * (.032 * (1 - (i / 3 - 1) ** 2) - .014); p.push([x, hc + y, this.fz(x, y) - .005]); } return p; };
    this.col(P.lip ?? dark, M.MATTE).bone(B.smile).tube(arc(-1), ln, 5); this.bone(B.frown).tube(arc(1), ln, 5);
    // open mouth: a D with top teeth and a tongue
    const D = (w: number, t: number, d: number) => { const q: number[][] = []; for (let i = 0; i <= 8; i++) { const a = Math.PI + i / 8 * Math.PI; q.push([Math.cos(a) * w, my + (t + Math.sin(a) * d) * vs]); } q.push([w * .9, my + (t + .012) * vs], [-w * .9, my + (t + .012) * vs]); return q; };
    this.col(mix(P.lip ?? P.skin, 0x5a1a28, P.lip ? .1 : .5), M.MATTE).patch(0, my - .015 * vs, D(mw * .98, .026, .092), .009, B.open); this.col(0x4a1424, M.MATTE).patch(0, my - .015 * vs, D(mw * .85, .018, .074), .014, B.open);
    this.col(o.teeth ?? 0xfff8ea, o.teethMat ?? M.PLASTIC).patch(0, my + .016 * vs, [[-mw * .76, my + .029 * vs], [-mw * .7, my + .004 * vs], [mw * .7, my + .004 * vs], [mw * .76, my + .029 * vs]], .019, B.open); this.col(0xe0606c, M.PLASTIC).patch(0, my - .036 * vs, [0, 1, 2, 3, 4, 5, 6].map(i => [Math.cos(i / 7 * TAU) * mw * .42, my - .036 * vs + Math.sin(i / 7 * TAU) * .017 * vs]), .018, B.open);
    // gritted teeth
    const gn = o.grin ?? 0, cv = (x: number) => gn * (x / mw) * (x / mw); const rr = (w: number, h: number) => { const q: number[][] = []; for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; const x = spow(Math.cos(a), .55) * w; q.push([x, my + spow(Math.sin(a), .55) * h * (1 - (gn ? .35 : 0) * Math.abs(x / mw)) + cv(x)]); } return q; };
    this.col(dark, M.MATTE).patch(0, my, rr(mw * 1.02, .038 * vs), .009, B.grit); this.col(o.teeth ?? 0xfff8ea, o.teethMat ?? M.PLASTIC).patch(0, my, rr(mw * .88, .026 * vs), .014, B.grit); this.col(dark, M.MATTE); if (!gn) this.patch(0, my, [[-mw * .84, my + .003], [-mw * .84, my - .003], [mw * .84, my - .003], [mw * .84, my + .003]], .018, B.grit); for (const x of [-.45, 0, .45]) { const c = cv(x * mw), k = (gn ? .8 : 1) * vs; this.patch(x * mw, my + c, [[x * mw - .003, my + .023 * k + c], [x * mw - .003, my - .023 * k + c], [x * mw + .003, my - .023 * k + c], [x * mw + .003, my + .023 * k + c]], .018, B.grit); };
    return this;
  }
  eye(s: number) { const b = this.B, x = s * b.eyeX, y = b.eyeY; if (this.L?.eyeAt) return this.L.eyeAt(this, s); return { x, y: this.hc + y, z: this.fz(x, y) + b.eyeR * .3, rx: b.eyeR, ry: b.eyeR * b.eyeH, rz: b.eyeR * .78 }; }
  nose(rx = .05, ry = .045, rz = .06, y = -.045, col = this.P.nose ?? mix(this.P.skin, 0xd8504a, .22)) { if (this.L?.nose) { this.L.nose(this, [rx, ry, rz], y, col); return this; } return this.bone(B.head).col(col, M.MATTE).blob(rx, ry, rz, 0, this.hc + y, this.fz(0, y) - rz * .55, 9, 6); }
  /** mitten hand hanging below y; bone = hand bone */
  hand(s: number) {
    if (this.L?.hand) { this.L.hand(this, s); return this; }
    const b = this.B, h = b.hand, x = s * b.sw, y = b.hip + b.sh - b.armU - b.armF, c = this.P.glove ?? this.P.skin; this.bone(s < 0 ? B.handL : B.handR).col(c, this.P.glove ? M.CLOTH : M.MATTE);
    this.loft([[y + .02, h * .5, h * .5, x, 0, .9], [y - h * .25, h * .62, h * .8, x], [y - h * .9, h * .6, h * .98, x, 0], [y - h * 1.55, h * .55, h * .86, x - s * h * .12, 0], [y - h * 2, h * .36, h * .56, x - s * h * .25, 0], [y - h * 2.12, 0, 0, x - s * h * .3, 0]], 8, 2.6);
    this.in(x - s * h * .1, y - h * .75, -h * .85, .75, 0, 0, g => (g as Sk).blob(h * .3, h * .62, h * .32, 0, -h * .2, 0, 5, 3)); if (this.P.glove || this.P.cuff !== undefined) this.col(this.P.cuff ?? mix(c, 0x2a1a20, .3), M.CLOTH).loft([[y - .012, h * .75, h * .75, x], [y + .015, h * .86, h * .86, x], [y + .04, h * .7, h * .7, x]], 8);
    return this;
  }
  /** arm: sleeve down to `cut` (0..1 of the whole arm), bare after that */
  arm(s: number, cut = 1, flare = 0, puff = 1) {
    if (this.L?.arm) { this.L.arm(this, s, cut, flare, puff); return this; }
    const b = this.B, x = s * b.sw, y0 = b.hip + b.sh, L = b.armU + b.armF, ye = y0 - b.armU, u = s < 0 ? B.armL : B.armR, f = s < 0 ? B.foreL : B.foreR, r = (k: number) => k < .5 ? b.armR * (1 + (puff - 1) * (1 - k * 2)) : b.armR + (b.foreR - b.armR) * Math.sin((k - .5) * 2 * Math.PI * .62) * 1.05, sl = this.P.sleeve ?? this.P.top;
    this.bend(u, f, ye + .05, ye - .05); const ring = (k: number, m = 1) => [y0 - L * k, r(k) * m, r(k) * m, x, 0, k < .04 ? 1.05 : 1]; const upTo = (a: number, z: number, ks: number[], m: number) => [a, ...ks.filter(k => k > a + .03 && k < z - .03), z].map(k => ring(k, m)); const ks = [.14, .36, .5, .62, .82];
    if (cut < 1) this.col(this.P.skin, M.MATTE).loft(upTo(Math.max(.05, cut - .06), 1, ks, .9).reverse(), 8, 2.2);
    const S = upTo(0, cut, ks, 1.06); const e = S[S.length - 1]; e[1] *= 1 + flare; e[2] *= 1 + flare; this.col(sl, M.CLOTH).loft([[e[0] + .004, e[1] * .8, e[2] * .8, x, 0, .6], [e[0], e[1] * 1.02, e[2] * 1.02, x, 0, .85], ...S.reverse().slice(1), [y0 + r(0) * .62, r(0) * .72, r(0) * .72, x], [y0 + r(0) * .92, 0, 0, x]], 8, 2.2); return this;
  }
  /** leg: trousers down to `cut`, skin or sock below */
  leg(s: number, cut = 1, flare = .08, sock?: number) {
    if (this.L?.leg) { this.L.leg(this, s, cut, flare, sock); return this; }
    const b = this.B, x = s * b.legX, y0 = b.hip, L = b.thigh + b.shin, yk = y0 - b.thigh, t = s < 0 ? B.legL : B.legR, sh = s < 0 ? B.shinL : B.shinR, r = (k: number) => b.legR * (1.08 - .3 * k + (k > .5 && k < .85 ? .04 : 0)), ks = [.24, .42, .52, .64]; this.bend(t, sh, yk + .06, yk - .06); const ring = (k: number, m = 1) => [y0 - L * k, r(k) * m, r(k) * m, x, 0]; const upTo = (a: number, z: number, m: number) => [a, ...ks.filter(k => k > a + .03 && k < z - .03), z].map(k => ring(k, m));
    if (cut < 1) { const sk = sock !== undefined ? .72 : 1.0; if (cut < sk) this.col(this.P.skin, M.MATTE).loft(upTo(cut - .05, sk, .8).reverse(), 8, 2.2); if (sock !== undefined) { this.col(sock, M.CLOTH); const S = upTo(Math.max(sk - .02, cut), 1, .86).reverse(); const e = S[S.length - 1]; this.loft([...S, [e[0], e[1] * 1.14, e[2] * 1.14, x], [e[0] - .001 + .02, e[1] * 1.1, e[2] * 1.1, x], [e[0] + .021, e[1] * .7, e[2] * .7, x]], 8, 2.2); } }
    const S = upTo(-.04, cut, 1); const e = S[S.length - 1]; e[1] *= 1 + flare; e[2] *= 1 + flare; this.col(this.P.leg ?? this.P.low, M.CLOTH).loft([[e[0] + .005, e[1] * .7, e[2] * .7, x, 0, .6], [e[0], e[1] * 1.02, e[2] * 1.02, x, 0, .82], ...S.reverse().slice(1)], 8, 2.2); return this;
  }
  shoe(s: number, tall = 0, toe = 1) {
    if (this.L?.shoe) { this.L.shoe(this, s, tall, toe); return this; }
    const b = this.B, x = s * (b.legX + .008), l = b.footL, w = b.legR * .82; this.bone(s < 0 ? B.footL : B.footR); const c = this.P.shoe, cz = -l * .32;
    this.col(this.P.sole ?? mix(c, 0x1c1620, .55), M.RUBBER).loft([[0, 0, 0, x, cz], [.001, w * 1.02, l * .97, x, cz], [.024, w * 1.1, l * 1.03, x, cz], [.028, w * .9, l * .9, x, cz]], 8, 2.7);
    this.col(c, M.PLASTIC).loft([[.026, w * 1.0, l * .95, x, cz], [.055, w * 1.02 * toe, l * .96, x, cz], [.082, w * .92, l * .74, x, cz * .72], [.105 + tall * .3, w * .78, w * .86, x, .004], [.12 + tall, w * .86, w * .9, x, .004], [.121 + tall, w * .5, w * .5, x, .004, .6]], 9, 2.5); return this;
  }
  /** pelvis + torso. hem = how far the top hangs below the hip; open = colour of a shirt showing at the front */
  torso(hem = .02, o: { flare?: number; mat?: number; split?: boolean; neck?: boolean; slope?: number } = {}) {
    if (this.L?.torso) { this.L.torso(this, hem, o); return this; }
    const b = this.B, y = b.hip, d = b.depth, mat = o.mat ?? M.CLOTH; this.bend(B.pelvis, B.chest, y - .02, y + b.waist + .06);
    this.col(this.P.low, M.CLOTH).loft([[y - .1, 0, 0, 0, .01, .7], [y - .085, b.hipW * .55, d * .55, 0, .01, .72], [y - .03, b.hipW * .97, d * .98, 0, .008, .85], [y + .05, b.hipW * .97, d * .97, 0, -b.belly * .3], [y + .12, b.waistW * .9, d * .85, 0, -b.belly * .3]], 12, 2.4);
    this.col(this.P.top, mat).loft([[y - hem + .006, b.hipW * .8, d * .8, 0, -b.belly * .2, .55], [y - hem, (b.hipW + .016) * (1 + (o.flare ?? 0)), (d + .016) * (1 + (o.flare ?? 0)), 0, -b.belly * .3, .8], [y + b.waist * .55, b.waistW + .012, d + .01 + b.belly * .7, 0, -b.belly * .9], [y + b.waist, b.waistW + .008, d + b.belly * .7, 0, -b.belly], [y + (b.waist + b.sh) * .55, b.chestW * .99, d * 1.02 + b.belly * .25, 0, -b.belly * .5], [y + b.sh - .02, b.chestW * .99, d * .96, 0, 0], [y + b.sh + .045 * (o.slope ?? 1), b.chestW * .72, d * .72, 0, .006, 1.05], [y + b.neck + .005, .075, .07, 0, .01, .8]], 13, 2.6);
    if (o.neck !== false && !this.L?.noNeck) this.bend(B.chest, B.head, y + b.neck - .01, y + b.neck + .06).col(this.P.skin, M.MATTE).loft([[y + b.neck - .05, .07, .068, 0, .008, .7], [y + b.neck + .08, .072, .07, 0, .01, .66]], 8); return this;
  }
  /** front surface of the torso (z) at height above hip h and x */
  tz(x: number, h: number) { const b = this.B, d = b.depth, K = [[0, b.hipW + .016, d + .016, -b.belly * .3], [b.waist * .55, b.waistW + .012, d + .01 + b.belly * .7, -b.belly * .9], [b.waist, b.waistW + .008, d + b.belly * .7, -b.belly], [(b.waist + b.sh) * .55, b.chestW * .99, d * 1.02 + b.belly * .25, -b.belly * .5], [b.sh - .02, b.chestW * .99, d * .96, 0], [b.sh + .045, b.chestW * .72, d * .72, .006], [b.neck, .075, .07, .01]]; let i = 0; while (i < K.length - 2 && K[i + 1][0] < h) i++; const t = Math.max(0, Math.min(1, (h - K[i][0]) / (K[i + 1][0] - K[i][0]))), q = K[i].map((v, j) => v + (K[i + 1][j] - v) * t); return q[3] - q[2] * Math.pow(1 - Math.pow(Math.min(.98, Math.abs(x) / q[1]), this.te), 1 / this.te); }
  /** flat applique on the front (or back) of the torso: polygon points [x, height above hip]; convex, any winding. Subdivided so it hugs the curve. */
  app(pts: number[][], lift = .006, bone: 'chest' | 'body' = 'body', back = false) {
    const b = this.B, y = b.hip, sg = back ? -1 : 1, L = .1; if (bone === 'chest') this.bone(B.chest); else this.bend(B.pelvis, B.chest, y - .02, y + b.waist + .06); let ar = 0, cx = 0, cy = 0; const n = pts.length; pts.forEach((p, i) => { const q = pts[(i + 1) % n]; ar += p[0] * q[1] - q[0] * p[1]; cx += p[0] / n; cy += p[1] / n; }); const ccw = (ar > 0) !== back, memo = new Map<string, number>(), h = lift + .004;
    const vt = (p: number[]) => { const k = p[0].toFixed(4) + p[1].toFixed(4); let i = memo.get(k); if (i === undefined) { const e = .02, z = this.tz(p[0], p[1]), nx = (this.tz(p[0] + e, p[1]) - this.tz(p[0] - e, p[1])) / (2 * e), ny = (this.tz(p[0], p[1] + e) - this.tz(p[0], p[1] - e)) / (2 * e), q = 1 / Math.hypot(nx, ny, 1); i = this.v(p[0] + nx * q * h, y + p[1] + ny * q * h * .5, (z - h * q) * sg, nx, ny, -sg); memo.set(k, i); } return i; };
    const len = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]), md = (p: number[], q: number[]) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
    const T = (p: number[], q: number[], r: number[], d: number) => { const e = [len(p, q), len(q, r), len(r, p)], m = Math.max(...e); if (d > 5 || m < L) { const i = vt(p), j = vt(q), k = vt(r); ccw ? this.tri(i, k, j) : this.tri(i, j, k); return; } if (m === e[0]) { const c = md(p, q); T(p, c, r, d + 1); T(c, q, r, d + 1); } else if (m === e[1]) { const c = md(q, r); T(p, q, c, d + 1); T(p, c, r, d + 1); } else { const c = md(r, p); T(p, q, c, d + 1); T(c, q, r, d + 1); } };
    if (n === 4) { T(pts[0], pts[1], pts[2], 0); T(pts[0], pts[2], pts[3], 0); } else for (let i = 0; i < n; i++) T([cx, cy], pts[i], pts[(i + 1) % n], 0);
    if (lift > .012) for (let i = 0; i < n; i++) { const A = pts[i], C = pts[(i + 1) % n], m = Math.max(1, Math.ceil(len(A, C) / L)); for (let k = 0; k < m; k++) { const f = (t: number, l: number) => { const x = A[0] + (C[0] - A[0]) * t, hh = A[1] + (C[1] - A[1]) * t; return [x, y + hh, (this.tz(x, hh) - l) * sg]; }; const p0 = f(k / m, h), p1 = f((k + 1) / m, h), p2 = f((k + 1) / m, -.006), p3 = f(k / m, -.006); ccw ? this.quad(p0, p1, p2, p3, .8) : this.quad(p3, p2, p1, p0, .8); } }
    return this;
  }
  /** button / badge on the torso front */
  stud(x: number, h: number, r = .014, col = 0xe8b84a, mat: number = M.METAL, th = .008) { const b = this.B; this.bend(B.pelvis, B.chest, b.hip - .02, b.hip + b.waist + .06).col(col, mat).in(x, b.hip + h, this.tz(x, h) - .002, -Math.PI / 2, 0, 0, g => g.lathe([[r, 0], [r, th * .6], [r * .6, th], [0, th]], 7)); return this; }
  /** jacket lapels + shirt + tie in one go */
  suit(shirt: number, tie: number | null, o: { v?: number; lapel?: number; tieBone?: number; w?: number } = {}) {
    const b = this.B, t = b.neck - .025, v = o.v ?? b.waist, w = o.w ?? .085, lp = o.lapel ?? mix(this.P.top, 0x20102a, .22); this.col(shirt, M.CLOTH).app([[-w, t - .01], [0, v], [w, t - .01], [0, t]], .004); this.col(lp, M.CLOTH); for (const s of [-1, 1]) this.app([[s * .012, v - .01], [s * (w + .055), (t + v) * .54], [s * (w + .05), t - .06], [s * (w - .012), t - .01]], .014);
    this.col(mix(shirt, 0xffffff, .5), M.CLOTH); for (const s of [-1, 1]) this.app([[s * .004, t - .02], [s * .05, t - .045], [s * .07, t + .01], [s * .02, t + .025]], .018, 'chest');
    if (tie !== null) { this.col(tie, M.CLOTH); const h = t - .015, l = o.tieBone !== undefined ? .22 : t - v; if (o.tieBone === undefined) this.app([[-.018, h], [-.034, h - l * .8], [0, h - l * .95], [.034, h - l * .8], [.018, h]], .016); else { const z = Math.min(this.tz(0, h - l), this.tz(0, h - .05)) - .02, y = b.hip; this.bone(o.tieBone).in(0, 0, 0, 0, 0, 0, g => g.extrude([[-.036, y + h - l * .85], [0, y + h - l], [.036, y + h - l * .85], [.016, y + h], [-.016, y + h]], .016, .005, 0, 0, z)); } this.bone(B.chest).col(mix(tie, 0, .2)).box(.05, .04, .035, 0, b.hip + h, this.tz(0, h) - .02, .012, [1.25, 1]); }
    return this;
  }
  geom(): BufferGeometry { this.pad(this.p.length / 3); this.L?.done?.(this); this.pad(this.p.length / 3); const g = this.build(), n = this.p.length / 3, si = new Uint8Array(n * 4), sw = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = this.si[i * 2]; si[i * 4 + 1] = this.si[i * 2 + 1]; const w = Math.round(this.sw[i] * 255); sw[i * 4] = 255 - w; sw[i * 4 + 1] = w; } g.setAttribute('skinIndex', new BufferAttribute(si, 4)); g.setAttribute('skinWeight', new BufferAttribute(sw, 4, true)); return g; }
}
/** Bone tree in bind pose. secondary = bind positions of the four spring bones and what they hang from. */
export function makeBones(k: Sk, sec: { p: number[]; par: number }[], propPar: number, propP: number[]) {
  const b = k.B, bs: Bone[] = Array.from({ length: B.N }, () => new Bone()), w: number[][] = [], par: number[] = [], set = (i: number, p: number, x: number, y: number, z: number) => { w[i] = [x, y, z]; par[i] = p; };
  const y = b.hip, sy = y + b.sh, hc = k.hc; set(B.root, -1, 0, 0, 0); set(B.pelvis, 0, 0, y, 0); set(B.chest, B.pelvis, 0, y + b.waist, 0); set(B.head, B.chest, 0, y + b.neck, .01);
  for (const s of [-1, 1]) { const L = s < 0; set(L ? B.armL : B.armR, B.chest, s * b.sw, sy, 0); set(L ? B.foreL : B.foreR, L ? B.armL : B.armR, s * b.sw, sy - b.armU, 0); set(L ? B.handL : B.handR, L ? B.foreL : B.foreR, s * b.sw, sy - b.armU - b.armF, 0); set(L ? B.legL : B.legR, B.pelvis, s * b.legX, y, 0); set(L ? B.shinL : B.shinR, L ? B.legL : B.legR, s * b.legX, y - b.thigh, 0); set(L ? B.footL : B.footR, L ? B.shinL : B.shinR, s * b.legX, y - b.thigh - b.shin, 0); const e = k.eye(s); set(L ? B.eyeL : B.eyeR, B.head, e.x, e.y, e.z); set(L ? B.lidL : B.lidR, L ? B.eyeL : B.eyeR, e.x, e.y, e.z); set(L ? B.lowL : B.lowR, L ? B.eyeL : B.eyeR, e.x, e.y, e.z); set(L ? B.pupL : B.pupR, B.head, e.x, e.y, e.z - e.rz); set(L ? B.browL : B.browR, B.head, s * b.eyeX, hc + b.browY, k.fz(s * b.eyeX, b.browY)); }
  const mz = k.fz(0, b.mouthY); for (const m of [B.smile, B.frown, B.open, B.grit]) set(m, B.head, 0, hc + b.mouthY + (m === B.open ? .02 : 0), mz); for (let i = 0; i < 4; i++) { const s = sec[i] ?? { p: [0, 0, 0], par: B.root }; set(B.s0 + i, s.par, s.p[0], s.p[1], s.p[2]); } set(B.wheel, B.root, 0, 0, 0); set(B.prop, propPar, propP[0], propP[1], propP[2]);
  const E = [k.eye(-1), k.eye(1)]; for (let i = 0; i < B.N; i++) { const p = par[i]; if (p < 0) continue; bs[p].add(bs[i]); bs[i].position.set(w[i][0] - w[p][0], w[i][1] - w[p][1], w[i][2] - w[p][2]); } for (const i of [B.eyeL, B.eyeR]) { const e = E[i - B.eyeL]; bs[i].scale.set(e.rx, e.ry, e.rz); }
  return bs;
}
