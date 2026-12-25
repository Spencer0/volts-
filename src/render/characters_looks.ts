/** Character designs. Every person is still described once (characters_cast.ts); a design swaps how heads, faces, limbs and bodies are built, and the proportions.
 *  'clay' is the first design and has no entry here. Designs made from other people's models read them from assets/people/parts.json (see docs/CREDITS.md). */
import { M } from './kit';
import { B, Body, Pal, Sk, mix } from './characters_kit';
import PARTS from '../../assets/people/parts.json';
type FaceOpt = Parameters<Sk['face']>[0];
export interface Look {
  /** size of the head, hair and hat together */ hk: number;
  /** outline exponents seen from above: head, torso */ he?: number; te?: number;
  body(b: Body, id: string): Partial<Body>; pal?(p: Pal, id: string): Pal;
  /** draws one eye (s = -1 or 1). When present, eyes are simple shapes that slide, squash and blink */ eyes?(k: Sk, s: number, o: FaceOpt): void;
  /** eyes are balls with a pupil on them */ ball?: boolean; eyeAt?(k: Sk, s: number): { x: number; y: number; z: number; rx: number; ry: number; rz: number };
  /** ear size, 0 = none */ ears?: number; /** no blush or freckles */ plain?: boolean; /** mouth line thickness */ line?: number; noNeck?: boolean; /** how much the waist bends, 1 = freely */ bend?: number; /** skip face markings that need a smooth face */ bare?: boolean;
  /** surface of the face: may push the front out for a muzzle */ front?(k: Sk, x: number, y: number, z: number): number;
  head?(k: Sk): void; nose?(k: Sk, r: number[], y: number, col: number): void; hand?(k: Sk, s: number): void; arm?(k: Sk, s: number, cut: number, flare: number, puff: number): void; leg?(k: Sk, s: number, cut: number, flare: number, sock?: number): void; shoe?(k: Sk, s: number, tall: number, toe: number): void; torso?(k: Sk, hem: number, o: { flare?: number; mat?: number }): void; done?(k: Sk): void;
}
const INK = 0x2a2030, PI = Math.PI, TAU = PI * 2;
// ---------------------------------------------------------------- shared pieces
/** flat eye position: on the skin, unit scale */
const flatAt = (k: Sk, s: number) => { const b = k.B, x = s * b.eyeX; return { x, y: k.hc + b.eyeY, z: k.fz(x, b.eyeY), rx: 1, ry: 1, rz: .004 }; };
/** a dark oval with a small glint, following the curve of the face */
const dot = (rx: number, ry: number, glint = .3, col = INK) => (k: Sk, s: number) => {
  const e = flatAt(k, s), yaw = Math.atan2(k.fz(e.x + .02, k.B.eyeY) - k.fz(e.x - .02, k.B.eyeY), .04); k.bone(s < 0 ? B.pupL : B.pupR).col(col, M.PLASTIC).in(e.x, e.y, e.z, 0, -yaw, 0, g => { const q = g as Sk; q.blob(rx, ry, .011, 0, 0, 0, 12, 6, 2.05); if (glint) q.col(0xffffff, M.CLOTH).in(-rx * .3, ry * .36, -.0095, 0, 0, 0, h => (h as Sk).blob(rx * glint, rx * glint, .004, 0, 0, 0, 7, 4)); });
};
/** head hangs a little lower and hats keep their size: only the head bone is scaled, so people keep their own hair and hats */
const legsBy = (b: Body, q: number) => ({ hip: b.hip * q, thigh: b.thigh * q, shin: b.shin * q, foot: b.foot * q });
const near = (v: number, to: number, t: number) => v + (to - v) * t;
interface Part { p: Float32Array; n: Float32Array; e: Uint8Array; ix: Uint16Array; lo: number[]; hi: number[] }
const parts: Record<string, Part> = {};
function part(name: string): Part {
  if (parts[name]) return parts[name]; const d = (PARTS as Record<string, { lo: number[]; hi: number[]; n: number; t: number; d: string }>)[name], raw = Uint8Array.from(atob(d.d), c => c.charCodeAt(0)), v = new DataView(raw.buffer), n = d.n, p = new Float32Array(n * 3), m = new Float32Array(n * 3), ix = new Uint16Array(d.t * 3);
  for (let i = 0; i < n * 3; i++) { p[i] = d.lo[i % 3] + v.getUint16(i * 2, true) / 65535 * (d.hi[i % 3] - d.lo[i % 3]); m[i] = v.getInt8(n * 6 + i) / 127; } for (let i = 0; i < ix.length; i++) ix[i] = v.getUint16(n * 11 + i * 2, true); return parts[name] = { p, n: m, e: raw.subarray(n * 9, n * 11), ix, lo: d.lo, hi: d.hi };
}
/** copy a stored part through the current transform, in one or two colours */
function put(k: Sk, name: string, col: number, mat: number, col2 = col, mat2 = mat, ao = 0) {
  const P = part(name), id: number[] = []; for (let i = 0; i < P.p.length / 3; i++) { const o = i * 3, two = P.e[i * 2 + 1] === 1; k.col(two ? col2 : col, two ? mat2 : mat); const y = (P.p[o + 1] - P.lo[1]) / (P.hi[1] - P.lo[1]); id.push(k.v(P.p[o], P.p[o + 1], P.p[o + 2], P.n[o], P.n[o + 1], P.n[o + 2], (.35 + .65 * P.e[i * 2] / 127) * (1 - ao + ao * Math.min(1, y * 1.6)))); } for (let i = 0; i < P.ix.length; i += 3) k.tri(id[P.ix[i]], id[P.ix[i + 1]], id[P.ix[i + 2]]); return k;
}
/** where the front of a stored head really is, in the head's own units */
const seen = new Map<string, number>();
function skin(name: string, x: number, y: number) {
  const key = name + Math.round(x * 500) + ',' + Math.round(y * 500), hit = seen.get(key); if (hit !== undefined) return hit; const P = part(name), p = P.p; let z = 9;
  for (let i = 0; i < P.ix.length; i += 3) { const a = P.ix[i] * 3, b = P.ix[i + 1] * 3, c = P.ix[i + 2] * 3, x0 = p[a] - x, y0 = p[a + 1] - y, x1 = p[b] - x, y1 = p[b + 1] - y, x2 = p[c] - x, y2 = p[c + 1] - y, u = x1 * y2 - x2 * y1, v = x2 * y0 - x0 * y2, w = x0 * y1 - x1 * y0, t = u + v + w; if (Math.abs(t) < 1e-9 || u * t < 0 || v * t < 0 || w * t < 0) continue; z = Math.min(z, (u * p[a + 2] + v * p[b + 2] + w * p[c + 2]) / t); } seen.set(key, z); return z;
}
/** moustaches and beards sit high: eyes and brows make room */
const lift = (id: string) => id === 'gerald' || id === 'goon' ? .05 : id === 'reg' || id === 'nils' ? .035 : 0;
const L_ = (s: number, l: number, r: number) => s < 0 ? l : r;
// ---------------------------------------------------------------- 1. Mini: Kenney's Mini Characters
const mini: Look = {
  hk: 1.26, he: 7, te: 8, ears: 0, plain: true, noNeck: true, line: .0125,
  body(b, id) { const w = near((b.chestW + b.waistW + b.hipW) / 3, .2, .35), h = .2 + .25 * b.hip, a = (b.armU + b.armF) * .84, r = near(b.armR, .07, .5); const q = ({ mab: .84, otis: .92, nils: .85, desmond: .9 } as Record<string, number>)[id] ?? 1, u = lift(id), hw = near(b.hw, .25, .5) * q, hh = near(b.hh, .245, .6) * q; return { hip: h, thigh: h * .4, shin: h * .33, foot: h * .27, legX: w * .52, legR: w * .43, footL: w * .8, hipW: w, waistW: w, chestW: w, depth: near(b.depth, .15, .4), belly: 0, sw: w * .84, armU: a * .47, armF: a * .53, armR: r, foreR: r, hand: r * .95, hw, hh, hd: near(b.hd, .235, .6) * q, hn: 7, jaw: 0, crown: 0, eyeX: hw * .45, eyeY: hh * -.0977 + u, eyeR: .03, browY: hh * .16 + u, browW: .042, browT: .0135, mouthY: hh * -.5, mouthW: hw * .27 }; },
  head(k) { const b = k.B, sx = b.hw / .16, sy = b.hh / .159, sz = b.hd / .16; k.bone(B.head).push().at(0, k.hc, 0, 0, 0, 0, [sx, sy, sz]).at(0, -.5022, 0); put(k, 'm_head', k.P.skin, M.MATTE); for (const s of [1, -1]) k.in(s * -.152, .4606, .044, 0, 0, 0, g => { g.at(.16, -.4606, -.044); put(g as Sk, 'm_ear', mix(k.P.skin, 0xb04a38, .1), M.MATTE); }, [s * .8, .8, .8]); k.pop(); },
  eyeAt: flatAt,
  eyes(k, s) { const b = k.B, sx = b.hw / .16, sy = b.hh / .159; k.bone(L_(s, B.pupL, B.pupR)).push().at(0, k.hc + b.eyeY + b.hh * .0977, -.006, 0, 0, 0, [s < 0 ? sx : -sx, sy, b.hd / .16]).at(0, -.5022, 0); put(k, k.P.lip !== undefined ? 'm_eyef' : 'm_eye', INK, M.MATTE); k.pop(); },
  nose() { /* these faces have none */ },
  torso(k, hem, o) { const b = k.B, h = b.neck + .035, w = b.hipW / .1261, d = b.depth / .109, y = b.hip - .02; const go = (n: string, c: number, m: number, g = 1, dy = 0) => { k.push().at(0, y + dy, 0, 0, 0, 0, [w * g, h / .167, d * g]).at(0, -.1763, -.0288); put(k, n, c, m, k.P.skin, M.MATTE); k.pop(); }; k.bend(B.pelvis, B.chest, b.hip - .02, b.hip + b.waist + .06); go('m_torso', k.P.top, M.CLOTH, .985); if (hem > .09 || o.flare) go('m_skirt', k.P.top, M.CLOTH, .97); else go('m_belt', mix(k.P.low, 0x201828, .28), M.CLOTH, .9, -.03); },
  arm(k, s, cut) {
    const b = k.B, D = b.armU + b.armF + b.hand * 1.4, al = D / .284, t = b.armR * 1.06 / .0556, sl = k.P.sleeve ?? k.P.top, long = cut > .5, hc = k.P.glove ?? k.P.skin;
    k.push().at(s * b.sw, b.hip + b.sh - .01, 0, 0, 0, 0, [s < 0 ? 1 : -1, 1, 1]).at(0, 0, 0, 0, 0, PI / 2, [al, t, t]).at(.1, -.2878, -.0173); k.bone(L_(s, B.armL, B.armR)); put(k, 'm_sleeve', sl, M.CLOTH); if (!long) put(k, 'm_cuff', sl, M.CLOTH);
    k.bone(L_(s, B.foreL, B.foreR)); if (long) put(k, 'm_long', sl, M.CLOTH, k.P.cuff ?? mix(sl, 0xffffff, .6), M.CLOTH); put(k, 'm_hand', hc, k.P.glove ? M.CLOTH : M.MATTE); k.pop();
  },
  hand() { /* part of the arm */ },
  leg(k, s, cut, _f, sock) { const b = k.B, xs = b.legR / .053, yk = b.hip - b.thigh, c = k.P.leg ?? k.P.low; k.push().at(s * b.legX, 0, 0, 0, 0, 0, [s < 0 ? xs : -xs, b.hip / .2012, xs]).at(.083, 0, -.0288); k.bend(L_(s, B.legL, B.legR), L_(s, B.shinL, B.shinR), yk + .02, yk - .02); put(k, 'm_leg', cut < .7 ? k.P.skin : c, cut < .7 ? M.MATTE : M.CLOTH); k.bone(L_(s, B.shinL, B.shinR)); if (cut >= .7) put(k, 'm_turn', mix(c, 0xffffff, .12), M.CLOTH); else if (sock !== undefined) put(k, 'm_turn', sock, M.CLOTH); if (cut < .7) { k.at(0, .055, 0, 0, 0, 0, [1.03, 1, 1.03]).bend(L_(s, B.legL, B.legR), L_(s, B.shinL, B.shinR), yk, yk - .06); put(k, 'm_turn', c, M.CLOTH); } k.pop(); },
  shoe(k, s) { const b = k.B, xs = b.legR / .053; k.push().at(s * b.legX, 0, 0, 0, 0, 0, [s < 0 ? xs : -xs, b.hip / .2012, xs]).at(.083, 0, -.0); k.bone(L_(s, B.footL, B.footR)); put(k, 'm_shoe', k.P.shoe, M.PLASTIC, k.P.sole ?? mix(k.P.shoe, 0x1c1620, .5), M.RUBBER); k.pop(); },
};
// ---------------------------------------------------------------- 2. Bobble: KayKit characters
const kq = (b: Body) => near((b.chestW + b.waistW + b.hipW) / 3, .2, .3);
const bobble: Look = {
  hk: 1.42, he: 2, te: 2, ears: 0, plain: true, bare: true, noNeck: true, line: .0095,
  body(b) { const w = kq(b) * 1.08, h = .15 + .2 * b.hip, a = (b.armU + b.armF) * .86, hw = near(b.hw, .245, .6), hh = near(b.hh, .24, .6); return { hip: h, thigh: h * .4, shin: h * .32, foot: h * .28, legX: w * .46, legR: w * .4, footL: w * .72, hipW: w, waistW: w * .98, chestW: w * .74, depth: w * .94, belly: 0, sw: w * .62, armU: a * .5, armF: a * .5, armR: .06, foreR: .066, hand: .07, hw, hh, hd: near(b.hd, .24, .6), hn: 2.85, jaw: 0, crown: 0, eyeX: hw * .576, eyeY: hh * -.125, eyeR: .03, browY: hh * .16, browW: .04, browT: .012, mouthY: hh * -.62, mouthW: .04 }; },
  head(k) { const b = k.B; k.bone(B.head).push().at(0, k.hc, 0, 0, 0, 0, [b.hw / .5, b.hh / .485, b.hd / .49]).at(0, -.485, 0); put(k, 'k_head', k.P.skin, M.MATTE, undefined, undefined, .14); k.pop(); },
  eyeAt: flatAt,
  front(k, x, y, z) { const b = k.B, q = skin('k_head', x / b.hw * .5, y / b.hh * .485 + .485); return q > 0 ? z : q * b.hd / .49; },
  eyes(k, s) { const b = k.B; k.bone(L_(s, B.pupL, B.pupR)).push().at(0, k.hc, 0, 0, 0, 0, [(s < 0 ? 1 : -1) * b.hw / .5, b.hh / .485, b.hd / .49]).at(0, -.485, 0); put(k, 'k_eye', INK, M.MATTE); k.pop(); },
  nose() { /* the head already has one */ },
  torso(k, hem) { const b = k.B, y0 = b.hip - .09, h = b.neck + .12, go = (c: number, m: number, g: number, dy: number, hy: number) => { k.push().at(0, y0 + dy, 0, 0, 0, 0, [b.hipW / .338 * g, h * hy / .7256, b.depth / .35 * g]); put(k, 'k_body', c, m, c, m, .2); k.pop(); }; k.bend(B.pelvis, B.chest, b.hip - .02, b.hip + b.waist + .06); go(k.P.low, M.CLOTH, .97, -.03, .6); go(k.P.top, M.CLOTH, 1, hem > .09 ? -.02 : .035, hem > .09 ? 1.02 : .93); },
  arm(k, s, cut) { const b = k.B, D = b.armU + b.armF + b.hand, q = D / .5, t = q * 1.02, y = b.hip + b.sh - .04, hc = k.P.glove ?? k.P.skin, sl = k.P.sleeve ?? k.P.top; k.bend(L_(s, B.armL, B.armR), L_(s, B.foreL, B.foreR), y - b.armU + .06, y - b.armU - .06); k.push().at(s * b.sw, y, 0, 0, 0, 0, [s < 0 ? 1 : -1, 1, 1]).at(0, 0, 0, 0, 0, .4257, [t, q, t]); const i0 = k.p.length / 3; put(k, 'k_arm', sl, M.CLOTH); k.pop(); const yc = y - (cut < .5 ? D * .42 : D * .7), a = [hc >> 16 & 255, hc >> 8 & 255, hc & 255]; for (let i = i0; i < k.p.length / 3; i++) if (k.p[i * 3 + 1] < yc) { for (let j = 0; j < 3; j++) k.c[i * 4 + j] = a[j]; k.c[i * 4 + 3] = k.P.glove ? M.CLOTH : M.MATTE; } },
  hand() { /* part of the arm */ },
};
// ---------------------------------------------------------------- 3. Button: smooth dolls with dot eyes and no nose
const button: Look = {
  hk: 1.2, he: 2.15, ears: .72, line: .0085,
  body(b, id) { const u = lift(id); return { ...legsBy(b, .8), hw: near(b.hw, .25, .5) * 1.03, hh: near(b.hh, .24, .6) * .97, hd: near(b.hd, .235, .5) * 1.02, hn: 2.35, jaw: near(b.jaw, .1, .5), crown: 0, legR: b.legR * .92, armR: b.armR * .92, foreR: b.foreR * .88, hand: b.hand * .84, footL: b.footL * .85, eyeX: .098, eyeY: -.042 + u, eyeR: .03, browY: .037 + u, browW: .032, browT: .0085, mouthY: -.118, mouthW: .042 }; },
  eyeAt: flatAt, eyes: dot(.029, .042, .34), nose() { /* none, on purpose */ },
  hand(k, s) { const b = k.B, h = b.hand, x = s * b.sw, y = b.hip + b.sh - b.armU - b.armF, c = k.P.glove ?? k.P.skin; k.bone(L_(s, B.handL, B.handR)).col(c, k.P.glove ? M.CLOTH : M.MATTE).blob(h * .78, h * .95, h * .82, x, y - h * .7, 0, 10, 7).in(x - s * h * .15, y - h * .62, -h * .7, .7, 0, 0, g => (g as Sk).blob(h * .27, h * .44, h * .27, 0, 0, 0, 6, 4)); if (k.P.glove || k.P.cuff !== undefined) k.col(k.P.cuff ?? mix(c, 0x2a1a20, .3), M.CLOTH).torus(h * .62, h * .2, x, y - .002, 0, 'y', 10, 6); },
};
// ---------------------------------------------------------------- 4. Critters
interface Animal { fur: number; muz: number; ear: 'flop' | 'round' | 'point' | 'long' | 'tuft' | 'none'; snout: 'dog' | 'cat' | 'bird' | 'frog' | 'mouse'; mask?: number; in?: number; nose?: number }
const ZOO: Record<string, Animal> = {
  player: { fur: 0xd9964e, muz: 0xfbe9cc, ear: 'flop', snout: 'dog' }, odile: { fur: 0x8a8f9c, muz: 0xf6f2ea, ear: 'round', snout: 'dog', mask: 0x4a4c5c }, constance: { fur: 0xf6ead8, muz: 0xffffff, ear: 'point', snout: 'cat', in: 0xf2a8b0, nose: 0xe88a94 }, gerald: { fur: 0xcbb090, muz: 0xfaf0e0, ear: 'long', snout: 'mouse', in: 0xf0b8a8, nose: 0xd87a78 },
  lorna: { fur: 0xe0a04a, muz: 0xfbe6c0, ear: 'round', snout: 'cat' }, desmond: { fur: 0x9a6a44, muz: 0xe8cfa8, ear: 'round', snout: 'dog' }, delia: { fur: 0xf2b8a0, muz: 0xfff0e4, ear: 'flop', snout: 'dog', in: 0xe89a88 }, mab: { fur: 0x7ab04a, muz: 0xcfe08a, ear: 'none', snout: 'frog' }, reg: { fur: 0x9a8468, muz: 0xf0e8dc, ear: 'tuft', snout: 'bird', nose: 0xe8a030 },
  fern: { fur: 0x3a4668, muz: 0xffffff, ear: 'none', snout: 'bird', nose: 0xf29a2a, mask: 0xffffff }, whit: { fur: 0xe8743a, muz: 0xfff6ea, ear: 'point', snout: 'dog', in: 0x4a2c30 }, ramona: { fur: 0x7a5038, muz: 0xdab488, ear: 'round', snout: 'dog' }, nils: { fur: 0xf4f0e6, muz: 0xffffff, ear: 'none', snout: 'bird', nose: 0xf0902a }, bev: { fur: 0xeac098, muz: 0xfffaf0, ear: 'tuft', snout: 'mouse' },
  otis: { fur: 0x9a9a9e, muz: 0xf2f0ea, ear: 'point', snout: 'dog', mask: 0x40404c, in: 0xe0d8d0 }, pip: { fur: 0x9a8272, muz: 0xf0dccc, ear: 'round', snout: 'mouse', in: 0xf0a8a8, nose: 0xe88088 }, dale: { fur: 0x8d9bb0, muz: 0xf4f6fa, ear: 'point', snout: 'dog', in: 0x5a6070 }, goon: { fur: 0xc8a888, muz: 0xf6ead8, ear: 'flop', snout: 'dog', mask: 0x8a6244 },
};
const MUZ = { dog: [.118, .085, .1, -.095], cat: [.1, .066, .05, -.09], mouse: [.082, .064, .062, -.09], bird: [0, 0, 0, 0], frog: [0, 0, 0, 0] } as const;
const zoo = (k: Sk): Animal => ZOO[(k.P as Pal & { id?: string }).id!] ?? ZOO.player;
const critters: Look = {
  hk: 1.2, he: 2.1, ears: 0, plain: true, line: .009,
  pal(p, id) { const beast = ZOO[id] ?? ZOO.player; return { ...p, id, skin: beast.fur, brow: mix(beast.fur, 0x20141a, .6), lip: undefined } as Pal; },
  body(b, id) { const z = ZOO[id] ?? ZOO.player, f = z.snout === 'frog', bird = z.snout === 'bird'; return { ...legsBy(b, .78), hw: near(b.hw, .25, .5) * (f ? 1.1 : 1.04), hh: near(b.hh, .235, .6) * (f ? .92 : .97), hd: near(b.hd, .235, .5), hn: 2.3, jaw: .08, crown: 0, legR: b.legR * .95, armR: b.armR * .95, hand: b.hand * .92, eyeX: f ? .13 : .1, eyeY: f ? .1 : bird ? .0 : -.012, eyeR: .03, browY: f ? .19 : .06, browW: .034, browT: .011, mouthY: f ? -.09 : bird ? -.16 : -.128, mouthW: f ? .12 : bird ? .04 : .046 }; },
  front(k, x, y, z) { const beast = zoo(k), m = MUZ[beast.snout]; if (!m[0]) return z; const u = x / m[0], v = (y - m[3]) / m[1], r = 1 - u * u - v * v; return r <= 0 ? z : Math.min(z, base(k, 0, m[3]) + m[2] * .25 - m[2] * Math.sqrt(r)); },
  head(k) {
    const b = k.B, z = zoo(k), hc = k.hc; shell(k); const m = MUZ[z.snout], fz = base(k, 0, m[3]); k.bone(B.head);
    if (m[0]) k.col(z.muz, M.MATTE).blob(m[0], m[1], m[2], 0, hc + m[3], fz + m[2] * .25, 14, 8, 2.05);
    if (z.mask !== undefined) for (const s of [-1, 1]) { const bird = z.snout === 'bird'; spot(k.bone(B.head).col(z.mask, M.MATTE), s * (b.eyeX + (bird ? -.02 : .006)), b.eyeY - .005, bird ? .09 : .066, bird ? .11 : .07); }
    for (const s of [-1, 1]) { k.bone(B.head).col(z.fur, M.MATTE); const x = s * b.hw, inn = z.in ?? mix(z.fur, 0xffd8c8, .45);
      if (z.ear === 'flop') k.in(x * .98, hc + .07, .0, .06, 0, s * .2, g => { const q = g as Sk; q.col(mix(z.fur, 0x5a2a18, .45), M.MATTE).loft([[-.27, 0, 0], [-.255, .022, .045], [-.17, .034, .082], [-.06, .03, .07], [.02, .022, .045], [.05, 0, 0]], 10, 2.2); });
      else if (z.ear === 'round') k.in(x * .86, hc + .14, .03, 0, 0, s * -.75, g => { const q = g as Sk; q.blob(.085, .085, .036, 0, .06, 0, 12, 7).col(inn, M.MATTE).blob(.055, .055, .02, 0, .062, -.024, 10, 6); });
      else if (z.ear === 'point') k.in(x * .78, hc + .13, .02, -.05, 0, s * -.42, g => { const q = g as Sk; q.loft([[-.02, .085, .045], [.07, .062, .034, 0, 0], [.16, .022, .016], [.185, 0, 0]], 10, 2.1).col(inn, M.MATTE).loft([[.0, .055, .02, 0, -.03], [.07, .036, .014, 0, -.024], [.14, 0, 0, 0, -.012]], 8, 2.1); });
      else if (z.ear === 'long') k.in(x * .82, hc + .1, .05, .15, 0, s * -1.05, g => { const q = g as Sk; q.loft([[-.02, .03, .024], [.1, .05, .024], [.24, .056, .024], [.36, .034, .018], [.4, 0, 0]], 10, 2.1).col(inn, M.MATTE).loft([[.04, .02, .01, 0, -.018], [.2, .034, .012, 0, -.018], [.34, 0, 0, 0, -.01]], 8, 2.1); });
      else if (z.ear === 'tuft') k.in(x * .7, hc + .17, .02, 0, 0, s * -.55, g => (g as Sk).loft([[-.03, .06, .04], [.06, .04, .026], [.15, .012, .01], [.18, 0, 0]], 8, 2.1)); }
    if (z.snout === 'frog') for (const s of [-1, 1]) k.bone(B.head).col(z.fur, M.MATTE).sphere(.075, s * b.eyeX, hc + b.eyeY + .012, base(k, s * b.eyeX, b.eyeY) + .05, 1, 1, 1, 12, 8);
  },
  eyeAt(k, s) { const e = flatAt(k, s); if (zoo(k).snout === 'frog') e.z -= .022; return e; },
  eyes(k, s) { const f = zoo(k).snout === 'frog'; k.push().at(0, 0, f ? -.022 : 0); dot(.026, .036, .34)(k, s); k.pop(); },
  nose(k) { const z = zoo(k), m = MUZ[z.snout], hc = k.hc; k.bone(B.head).col(z.nose ?? 0x33242c, M.PLASTIC); if (z.snout === 'bird') { const f = base(k, 0, -.06); k.loftZ([[0, .062, .036], [.06, .05, .03], [.12, .022, .016], [.14, 0, 0]], hc - .06, f + .02); } else if (z.snout === 'frog') { for (const s of [-1, 1]) k.col(mix(z.fur, 0x203010, .5), M.MATTE).sphere(.009, s * .025, hc + .0, k.fz(.025, 0), 1, 1, .6, 6, 4); } else { const y = m[3] + m[1] * .52; k.blob(z.snout === 'dog' ? .036 : .024, z.snout === 'dog' ? .026 : .018, .022, 0, hc + y, k.fz(0, y) - .004, 10, 6, 2.2); if (z.snout !== 'dog') { k.col(mix(z.muz, 0x20141a, .55), M.MATTE); for (const s of [-1, 1]) for (const q of [-1, 1]) k.rod([s * m[0] * .8, hc + m[3] + q * .012, k.fz(s * m[0] * .8, m[3]) - .004], [s * (m[0] + .1), hc + m[3] + q * .034, k.fz(s * m[0] * .8, m[3]) - .01], .0032, 4); } } },
  hand(k, s) { button.hand!(k, s); },
};
/** a patch of colour that hugs the curve of the head */
function spot(k: Sk, x: number, y: number, w: number, h: number) { const id: number[][] = [], n = 16, f = (r: number, i: number) => { const a = i / n * TAU, px = x + Math.cos(a) * w * r, py = y + Math.sin(a) * h * r; return k.v(px, k.hc + py, base(k, px, py) - .003, px * 1.5, 0, -1); }; for (let r = 0; r < 4; r++) { id[r] = []; for (let i = 0; i <= n; i++) id[r][i] = f(r / 3, i); } for (let r = 0; r < 3; r++) for (let i = 0; i < n; i++) k.quadI(id[r][i], id[r][i + 1], id[r + 1][i + 1], id[r + 1][i]); }
/** the plain skull and its plain front surface, without a design's own additions */
const shell = (k: Sk) => { const L = k.L; k.L = { ...L!, head: undefined, front: undefined }; k.head(16, 12); k.L = L; };
const base = (k: Sk, x: number, y: number) => { const L = k.L; k.L = { ...L!, front: undefined }; const z = k.fz(x, y); k.L = L; return z; };
// ---------------------------------------------------------------- 5. Wooden toys: turned heads, ball joints, painted faces
const wood: Look = {
  hk: 1.12, he: 2, te: 3.4, ears: 0, plain: false, line: .0085, noNeck: false,
  pal(p) { return { ...p, skin: mix(p.skin, 0xe0a860, .28) }; },
  body(b, id) { const u = lift(id) * .8; return { ...legsBy(b, .82), hw: near(b.hw, .235, .5), hd: near(b.hw, .235, .5), hh: near(b.hh, .235, .6) * .96, hn: 5.5, jaw: 0, crown: 0, belly: b.belly * .5, eyeX: .082, eyeY: -.008 + u, eyeR: .03, browY: .075 + u, browW: .036, browT: .009, mouthY: -.105, mouthW: .05, armR: near(b.armR, .056, .5), foreR: near(b.foreR, .05, .5), hand: b.hand * .8, legR: b.legR * .9, footL: b.footL * .9 }; },
  head(k) { const b = k.B, r: number[][] = [], P = [[-1, .0], [-.995, .7], [-.95, .84], [-.86, .93], [-.7, .975], [0, 1], [.7, .975], [.86, .93], [.95, .84], [.995, .7], [1, 0]]; for (const [T, R] of P) r.push([k.hc + b.hh * T, b.hw * R, b.hd * R, 0, 0, .84 + .16 * Math.min(1, (T + 1) * 2)]); k.bone(B.head).col(k.P.skin, M.WOOD).loft(r, 22, 2); k.col(mix(k.P.skin, 0x6a3a18, .4), M.WOOD); for (const T of [-.78, .8]) { const R = k.hr(T); k.torus(b.hw * R * 1.0, .005, 0, k.hc + b.hh * T, 0, 'y', 22, 4); } },
  eyeAt: flatAt, eyes: dot(.022, .031, 0), nose(k, r, y) { k.bone(B.head).col(mix(k.P.skin, 0xb04a28, .5), M.WOOD).cyl(Math.min(.026, r[0] * .5), .05, 0, k.hc + y + .0, k.fz(0, y) - .014, 'z', 12, .008); },
  arm(k, s, cut) {
    const b = k.B, x = s * b.sw, y0 = b.hip + b.sh, ye = y0 - b.armU, yw = ye - b.armF, sl = k.P.sleeve ?? k.P.top, r = b.armR, f = b.foreR, pin = mix(k.P.skin, 0x6a3a18, .35);
    k.bone(L_(s, B.armL, B.armR)).col(sl, M.PLASTIC).sphere(r * 1.22, x, y0, 0, 1, 1, 1, 12, 8).loft([[ye + r * .5, r * .5, r * .5, x], [ye + r * .7, r * .86, r * .86, x], [y0 - b.armU * .45, r * 1.05, r * 1.05, x], [y0 - r * .6, r * .8, r * .8, x]], 12, 2);
    const low = cut > .5 ? sl : k.P.skin, m = cut > .5 ? M.PLASTIC : M.WOOD; k.bone(L_(s, B.foreL, B.foreR)).col(pin, M.WOOD).sphere(f * .86, x, ye, 0, 1, 1, 1, 12, 8).col(low, m).loft([[yw + .0, f * .5, f * .5, x], [yw + .012, f * .92, f * .92, x], [yw + b.armF * .4, f * 1.1, f * 1.1, x], [ye - f * .7, f * .84, f * .84, x], [ye - f * .45, f * .5, f * .5, x]], 12, 2);
  },
  hand(k, s) { const b = k.B, h = b.hand, x = s * b.sw, y = b.hip + b.sh - b.armU - b.armF, c = k.P.glove ?? k.P.skin; k.bone(L_(s, B.handL, B.handR)).col(c, k.P.glove ? M.PLASTIC : M.WOOD).sphere(h * .84, x, y - h * .72, 0, 1, 1.05, 1, 12, 8).in(x, y - h * .62, -h * .72, 1.0, 0, 0, g => (g as Sk).blob(h * .24, h * .42, h * .24, 0, 0, 0, 7, 4)); },
  leg(k, s, cut) { const b = k.B, x = s * b.legX, y0 = b.hip, yk = y0 - b.thigh, ya = yk - b.shin, r = b.legR, c = k.P.leg ?? k.P.low, bare = cut < .7, pin = mix(k.P.skin, 0x6a3a18, .35); k.bone(L_(s, B.legL, B.legR)).col(c, M.PLASTIC).loft([[yk + r * .35, r * .5, r * .5, x], [yk + r * .5, r * .86, r * .86, x], [y0 - b.thigh * .4, r * 1.04, r * 1.04, x], [y0 + r * .2, r * .8, r * .8, x], [y0 + r * .5, 0, 0, x]], 12, 2); k.bone(L_(s, B.shinL, B.shinR)).col(pin, M.WOOD).sphere(r * .74, x, yk, 0, 1, 1, 1, 12, 8).col(bare ? k.P.skin : c, bare ? M.WOOD : M.PLASTIC).loft([[ya - .02, r * .7, r * .7, x], [ya + b.shin * .1, r * .8, r * .8, x], [ya + b.shin * .6, r * .92, r * .92, x], [yk - r * .45, r * .72, r * .72, x], [yk - r * .3, r * .4, r * .4, x]], 12, 2); },
};
// ---------------------------------------------------------------- 6. Felt puppets
const FELT = [0x58b4d8, 0xe8a04a, 0xf4d05a, 0xe87a6a, 0xd8604a, 0x7ab85a, 0xf08ab0, 0x9ac05a, 0x8a78c8, 0x58b8b0, 0xe8944a, 0x5a78c8, 0xf0b84a, 0xf2a08a, 0xa8b850, 0xc87ac0, 0x4ab0c0, 0xb0a090];
const felt: Look = {
  hk: 1.16, he: 2.2, ears: 0, plain: true, line: .0095, ball: true,
  pal(p, id) { const ids = Object.keys(ZOO), c = FELT[Math.max(0, ids.indexOf(id))]; return { ...p, skin: c, brow: p.brow ?? p.hair, lip: undefined, glove: undefined }; },
  body(b, id) { const cap = id === 'gerald', u = cap ? .012 : id === 'reg' || id === 'desmond' || id === 'nils' ? .02 : 0; return { ...legsBy(b, .86), hw: near(b.hw, .25, .5), hh: near(b.hh, .255, .6), hd: near(b.hd, .235, .5), hn: 2.2, jaw: .16, crown: 0, eyeX: .061, eyeY: .02 + u, eyeR: cap ? .053 : .058, eyeH: 1.08, browY: .098 + u, browW: .044, browT: .013, mouthY: id === 'desmond' ? -.158 : -.135, mouthW: .125, armR: b.armR * .72, foreR: b.foreR * .72, hand: b.hand * .95 }; },
  eyes(k, s) { const e = k.eye(s), c = 0xffffff; k.bone(L_(s, B.eyeL, B.eyeR)).col(c, M.PLASTIC).sphere(1, e.x, e.y, e.z, e.rx, e.ry, e.rz, 14, 10); k.bone(L_(s, B.pupL, B.pupR)).col(0x181420, M.PLASTIC).in(e.x, e.y, e.z - e.rz, -PI / 2, 0, 0, g => g.lathe([[.026, -.006], [.024, .003], [0, .005]], 14, 0, 0, 0, true)); },
  eyeAt(k, s) { const b = k.B, x = s * b.eyeX; return { x, y: k.hc + b.eyeY, z: k.fz(x, b.eyeY) + .006, rx: b.eyeR, ry: b.eyeR * 1.08, rz: b.eyeR * .8 }; },
  nose(k, r) { k.bone(B.head).col(mix(k.P.skin, 0xf07a2a, .8), M.CLOTH).puff(.034 + r[0] * .3, 0, k.hc + k.B.eyeY - .076, k.fz(0, k.B.eyeY - .076) - .028, 7, .12, 10, 7, 1); },
  hand(k, s) { const b = k.B, h = b.hand, x = s * b.sw, y = b.hip + b.sh - b.armU - b.armF; k.bone(L_(s, B.handL, B.handR)).col(k.P.skin, M.CLOTH).blob(h * .5, h * .62, h * .72, x, y - h * .5, 0, 9, 6); for (let i = -1; i < 2; i++) k.in(x, y - h * .85, i * h * .5, i * -.22, 0, 0, g => (g as Sk).blob(h * .25, h * .6, h * .25, 0, -h * .35, 0, 7, 5)); k.in(x - s * h * .15, y - h * .4, -h * .8, .95, 0, 0, g => (g as Sk).blob(h * .23, h * .5, h * .23, 0, -h * .1, 0, 7, 4)); },
};
// ---------------------------------------------------------------- 7. Paper cut-outs: squashed flat on a sheet of white card
const paper: Look = {
  hk: 1.24, he: 2.1, ears: .8, line: .009, bend: .22,
  body(b, id) { return { ...button.body(b, id), ...legsBy(b, .84), browT: .01 }; },
  eyeAt: flatAt, eyes: dot(.024, .037, .3), nose(k, r, y) { const w = Math.min(.03, r[0] * .55); k.col(mix(k.P.skin, 0xb84a3a, .4), M.MATTE).patch(0, y - .01, [[-w, y - .022], [w, y - .022], [w * .7, y + .006], [0, y + .016], [-w * .7, y + .006]], .006, B.head); },
  done(k) {
    const n = k.p.length / 3, m = k.ix.length, W = .017, CARD = .011, thin: boolean[] = [], arm = (i: number) => i === B.armL || i === B.foreL || i === B.handL || i === B.armR || i === B.foreR || i === B.handR, leg = (i: number) => i >= B.legL && i <= B.footR; k.pad(n);
    for (let i = 0; i < n; i++) { const mt = k.c[i * 4 + 3]; thin[i] = mt === M.METAL || mt === M.CHROME || mt === M.GLASS || mt === M.GLOW; const b = k.si[i * 2], q = b === B.prop || b === B.wheel ? 1 : leg(b) ? .42 : .34; if (q === 1) continue; k.p[i * 3 + 2] = k.p[i * 3 + 2] * q + (arm(b) ? -.012 : 0); const z = k.n[i * 3 + 2]; k.n[i * 3] *= .3; k.n[i * 3 + 1] *= .3; k.n[i * 3 + 2] = Math.sign(z || 1) * (.6 + Math.abs(z)); const l = Math.hypot(k.n[i * 3], k.n[i * 3 + 1], k.n[i * 3 + 2]); for (let j = 0; j < 3; j++) k.n[i * 3 + j] /= l; if (k.c[i * 4 + 3] !== M.GLOW) k.c[i * 4 + 3] = M.CLOTH; }
    // the card: the whole outline, a little bigger, as a thin sheet through the middle. What lies on the face or the clothes hides its own share of it
    const at: number[] = [], sm = new Map<string, number[]>(), key = (i: number) => `${Math.round(k.p[i * 3] * 400)},${Math.round(k.p[i * 3 + 1] * 400)},${Math.round(k.p[i * 3 + 2] * 900)},${k.si[i * 2]}`; const face = (b: number) => b >= B.eyeL && b <= B.grit || b === B.prop || b === B.wheel;
    for (let t = 0; t < m; t += 3) { const a = k.ix[t], b = k.ix[t + 1], c = k.ix[t + 2]; if (face(k.si[a * 2])) continue; const P = k.p, ux = P[b * 3] - P[a * 3], uy = P[b * 3 + 1] - P[a * 3 + 1], uz = P[b * 3 + 2] - P[a * 3 + 2], wx = P[c * 3] - P[a * 3], wy = P[c * 3 + 1] - P[a * 3 + 1], wz = P[c * 3 + 2] - P[a * 3 + 2], N = [uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx], l = Math.hypot(N[0], N[1], N[2]) || 1; for (const i of [a, b, c]) { const s = key(i), v = sm.get(s) ?? [0, 0, 0]; for (let j = 0; j < 3; j++) v[j] += N[j] / l; sm.set(s, v); } }
    for (let t = 0; t < m; t += 3) { const id = [k.ix[t], k.ix[t + 1], k.ix[t + 2]]; const own = k.si[id[0] * 2]; if (face(own) || thin[id[0]] || own === B.handL || own === B.handR || leg(own) && id.some(i => k.p[i * 3 + 1] > k.B.hip - .1)) continue; const r = id.map(i => { if (at[i] !== undefined) return at[i]; const v = sm.get(key(i))!, xy = Math.hypot(v[0], v[1]) || 1, w = W * Math.min(1, 2.5 * xy / (Math.hypot(xy, v[2]) || 1)), j = k.p.length / 3; k.p.push(k.p[i * 3] + v[0] / xy * w, k.p[i * 3 + 1] + v[1] / xy * w, (arm(k.si[i * 2]) ? -.012 : 0) + CARD * Math.sign(v[2] || 1)); k.n.push(0, 0, Math.sign(-v[2]) || 1); k.c.push(250, 246, 236, M.CLOTH); k.si.push(k.si[i * 2], k.si[i * 2 + 1]); k.sw.push(k.sw[i]); return at[i] = j; }); k.ix.push(r[0], r[2], r[1]); }
  },
};
export const LOOKS: Record<string, Look> = { mini, bobble, button, critters, wood, felt, paper };
