/** Body shapes (14) in eight materials. Each material is a skin: colours, corner softness and a face decorator. */
import { PB, C, M, Maker, Dir, round } from './partMeshes_kit';
import { MAT } from '../sim/parts';
const PI = Math.PI;
export interface Skin { col: number; code: number; edge: number; ink: number; accent: number; bev: number; soft: boolean; deco: (g: PB, w: number, h: number, f: Dir) => void }
const side = (f: Dir) => f !== '+y' && f !== '-y';
/** Decorators draw on the local XY plane of a flat w x h face. Low contrast: forty of these sit next to each other. */
export const SKIN: Record<string, Skin> = {
  ply: { col: 0xd9b184, code: M.WOOD, edge: 0xf0d3a8, ink: 0xa8733a, accent: C.red, bev: .022, soft: false, deco(g, w, h, f) {
    const e = w / 2 - .022, k = h / 2;
    if (side(f)) for (const s of [-1, 1]) { g.col(0xf3dab2, M.WOOD).q(0, s * (k - .05), w - .05, .055, .005); g.col(0xa8733a).q(0, s * (k - .05), w - .05, .016, .009); }
    g.col(0xc3965f, M.WOOD).pg([[-e, -.1 * h], [-e * .1, -.16 * h], [e * .5, -.12 * h], [-e * .1, -.12 * h]], .005).pg([[-e * .5, .16 * h], [e * .3, .12 * h], [e, .17 * h], [e * .3, .16 * h]], .005);
    if (f === '+x' || f === '-x') g.col(0x9a5b2c, M.WOOD).in(w / 2 - .17, .0, 0, 0, 0, .12, () => g.q(0, -.085, .2, .02, .008).text('OK', 0, 0, .12, .008, .9));
  } },
  foam: { col: 0x74d3ee, code: M.CLOTH, edge: 0x9be4f7, ink: 0x4db6d8, accent: C.pink, bev: .085, soft: true, deco(g, w, h, f) {
    if (side(f)) g.col(0xff9fbe, M.CLOTH).q(0, 0, w - .15, .13, .005);
    g.col(0x5fc3e2, M.CLOTH); for (const [x, y, r] of [[-.3, .29, .035], [.22, .3, .024], [.3, -.28, .03], [-.12, -.3, .022]]) g.disc(r, x * w, y * h, .005, 5);
  } },
  tin: { col: 0xb4c0c9, code: M.METAL, edge: 0xdfe8ee, ink: 0x7d8a96, accent: C.teal, bev: .03, soft: false, deco(g, w, h, f) {
    const a = w / 2 - .065, c = h / 2 - .065; g.col(0x8996a2, M.METAL).q(0, 0, .022, h - .07, .004); g.col(0xe8eff3).q(.018, 0, .012, h - .07, .004);
    g.col(0xeef3f6, M.METAL); for (const x of [-a, a]) for (const y of [-c, c]) g.in(x, y, 0, 0, 0, 0, () => { const r = .03, z = .016; for (let i = 0; i < 4; i++) { const t = i * PI / 2, u = t + PI / 2; g.tri3([0, 0, z], [Math.cos(t) * r, Math.sin(t) * r, 0], [Math.cos(u) * r, Math.sin(u) * r, 0]); } });
  } },
  steel: { col: 0x717681, code: M.METAL, edge: 0xa0a5b0, ink: 0x474a55, accent: C.mustard, bev: .035, soft: false, deco(g, w, h, f) {
    g.col(0x4d515c, M.METAL).q(0, h / 2 - .085, w - .09, .024, .004).q(0, -h / 2 + .085, w - .09, .024, .004); g.col(0x959aa6).q(0, h / 2 - .1, w - .09, .01, .005);
    if (f === '+x' || f === '-x' || f === '-z') { const x = w / 2 - .05, y = -h / 2 + .11; g.col(C.mustard, M.PLASTIC).pg([[x - .2, y], [x, y], [x, y + .2]], .007).col(C.dark).pg([[x - .15, y], [x - .09, y], [x, y + .09], [x, y + .15]], .011); }
    else g.col(0x81868f, M.METAL).q(0, 0, w * .52, h * .4, .005);
  } },
  rubber: { col: 0x41414c, code: M.RUBBER, edge: 0x5b5b68, ink: 0x27272f, accent: C.orange, bev: .07, soft: true, deco(g, w, h, f) {
    const a = w / 2 - .09; g.col(0x25252d, M.RUBBER); for (let i = -1; i <= 1; i++) { const y = i * h * .27, t = .032; g.pg([[-a, y - .05 - t], [0, y + .05 - t], [0, y + .05 + t], [-a, y - .05 + t]], .005).pg([[0, y + .05 - t], [a, y - .05 - t], [a, y - .05 + t], [0, y + .05 + t]], .005); }
  } },
  vinyl: { col: 0xf6eed8, code: M.PLASTIC, edge: 0xfffaf0, ink: 0xc9bd9f, accent: C.leaf, bev: .02, soft: false, deco(g, w, h, f) {
    if (!side(f)) { g.col(0xded3b8, M.PLASTIC).q(0, 0, .02, h - .05, .004); return; }
    const n = Math.max(3, Math.round(h / .175)), s = (h - .03) / n; for (let i = 0; i < n; i++) { const y = -h / 2 + .015 + i * s, a = w / 2 - .012; g.col(0xf9f2de, M.PLASTIC).quad([-a, y + .03, .022], [a, y + .03, .022], [a, y + s, .002], [-a, y + s, .002]); g.col(0xb3a78a).quad([-a, y, .002], [a, y, .002], [a, y + .03, .022], [-a, y + .03, .022]); }
  } },
  porc: { col: 0xf8fbff, code: M.PLASTIC, edge: 0xffffff, ink: 0x3a68c8, accent: C.brass, bev: .04, soft: true, deco(g, w, h, f) {
    const a = w / 2 - .075, c = h / 2 - .075, k = Math.min(w, h); g.col(0x4c7bd6, M.PLASTIC); for (const s of [-1, 1]) g.q(0, s * c, a * 2, .018, .005).q(s * a, 0, .018, c * 2, .005);
    for (let i = 0; i < 4; i++) g.in(0, 0, 0, 0, 0, i * PI / 2 + PI / 4, () => g.pg([[0, .02], [k * .1, k * .13], [0, k * .27], [-k * .1, k * .13]], .005)); g.col(C.brass, M.PLASTIC).q(0, 0, k * .1, k * .1, .009, PI / 4);
  } },
  carbon: { col: 0x2c2f39, code: M.PLASTIC, edge: 0x565b69, ink: 0x15161b, accent: C.red, bev: .03, soft: false, deco(g, w, h, f) {
    const a = w / 2 - .04, c = h / 2 - .04; g.col(0x3b3f4b, M.PLASTIC); for (const [x, y] of [[-1, 0], [0, -1]]) for (let i = 0; i < 2; i++) g.quad([x * a, y * c + i * c * .5, .004], [x * a + a * .5, y * c + i * c * .5, .004], [x * a + a, y * c + (i + 1) * c * .5, .004], [x * a + a * .5, y * c + (i + 1) * c * .5, .004]);
    if (side(f)) g.col(C.red, M.PLASTIC).q(0, -h / 2 + .1, w - .06, .035, .008); if (f === '+x' || f === '-x') g.col(C.white).q(0, -h / 2 + .063, w - .06, .014, .008);
  } },
};
const RECT: [Dir, (w: number, h: number, d: number) => number[]][] = [['+x', (w, h, d) => [w / 2, 0, 0, d, h]], ['-x', (w, h, d) => [-w / 2, 0, 0, d, h]], ['+y', (w, h, d) => [0, h / 2, 0, w, d]], ['-y', (w, h, d) => [0, -h / 2, 0, w, d]], ['+z', (w, h, d) => [0, 0, d / 2, w, h]], ['-z', (w, h, d) => [0, 0, -d / 2, w, h]]];
/** `ply+p` flags the main faces as paintable */
export const skinOf = (mat: string) => { const [m, p] = mat.split('+'); const s = SKIN[m] ?? SKIN.ply; return { ...s, code: p ? M.PAINT : s.code }; };
export const matLook = (mat: string) => { const s = SKIN[mat.split('+')[0]] ?? SKIN.ply; return { col: s.col ?? MAT[mat].col, code: s.code }; };
const block = (b: PB, s: Skin, w: number, h: number, d: number, x = 0, y = 0, z = 0, bev = s.bev) => { b.col(s.col, s.code); return s.soft ? b.rb(w, h, d, x, y, z, bev) : b.box(w, h, d, x, y, z, bev); };
const slab = (b: PB, s: Skin, w: number, h: number, d: number, x: number, y: number, z: number, faces: string) => { block(b, s, w, h, d, x, y, z); for (const [f, r] of RECT) if (faces.includes(f)) { const q = r(w, h, d); b.on(f, x + q[0], y + q[1], z + q[2], g => s.deco(g, q[3], q[4], f)); } };
const R: Record<string, Maker> = {};
export default R;
R.cube = (p, b, m) => slab(b, skinOf(m), .7, .7, .7, 0, 0, 0, '+x-x+y-y+z-z');
R.wedge = (p, b, m) => {
  const s = skinOf(m), h = .35; b.col(s.col, s.code).solid([[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h], [h, h, h], [-h, h, h]], [[0, 1, 2, 3], [2, 3, 5, 4], [0, 1, 4, 5], [1, 2, 4], [0, 3, 5]], s.bev);
  b.in(0, 0, 0, PI / 4, PI, 0, () => s.deco(b, .64, .86, '-z')); b.on('+z', 0, 0, h, g => s.deco(g, .7, .7, '+z')).on('-y', 0, -h, 0, g => s.deco(g, .7, .7, '-y'));
  for (const f of ['+x', '-x'] as Dir[]) b.on(f, f === '+x' ? h : -h, 0, 0, g => { const k = f === '+x' ? 1 : -1; g.col(s.ink, s.code === M.PAINT ? M.PLASTIC : s.code).in(0, 0, 0, 0, 0, -k * PI / 4, () => g.q(0, -.09, .6, .03, .005)); g.col(s.accent, M.PLASTIC).disc(.05, -k * .2, -.2, .007, 6); });
};
R.corner = (p, b, m) => {
  const s = skinOf(m), h = .35; b.col(s.col, s.code).solid([[h, -h, h], [-h, -h, h], [h, h, h], [h, -h, -h]], [[0, 1, 2], [0, 2, 3], [0, 3, 1], [1, 2, 3]], Math.min(s.bev, .05));
  // slanted face: concentric triangle inlay + a passive-aggressive little face
  b.in(.35 - .7 / 3, -.35 + .7 / 3, .35 - .7 / 3, -3 * PI / 4, -.6155, PI + PI / 6, () => { const T = (r: number) => [0, 1, 2].map(i => { const t = PI / 2 + i * 2 * PI / 3; return [Math.cos(t) * r, Math.sin(t) * r]; }); b.col(s.ink, s.code === M.PAINT ? M.PLASTIC : s.code).pg(T(.36), .005).col(s.edge).pg(T(.3), .009); b.col(s.accent, M.PLASTIC).disc(.03, -.065, .04, .014, 6).disc(.03, .065, .04, .014, 6).q(0, -.055, .15, .028, .014, .12); });
};
R.curve = (p, b, m) => {
  const s = skinOf(m), h = .35, R0 = .7, bv = Math.min(s.bev, .05), N = 7, code = s.code; b.col(s.col, code);
  b.in(0, -h, h, 0, 0, 0, () => { // centre of the quarter round
    const P = (i: number, r: number) => { const t = i / N * PI / 2; return [Math.cos(t) * r, Math.sin(t) * r]; };
    for (let i = 0; i < N; i++) { const a = P(i, R0), c = P(i + 1, R0), a1 = P(i, R0 - bv), c1 = P(i + 1, R0 - bv), n0 = P(i, 1), n1 = P(i + 1, 1), w = h - bv; const V = (x: number, q: number[], n: number[], nx: number, sh = 1) => b.v(x, q[1], -q[0], nx, n[1], -n[0], sh);
      b.quadI(V(-w, a, n0, 0), V(-w, c, n1, 0), V(w, c, n1, 0), V(w, a, n0, 0)); for (const k of [1, -1]) { const e = [V(k * w, a, n0, 0, 1.08), V(k * w, c, n1, 0, 1.08), V(k * h, c1, [0, 0], k, 1.08), V(k * h, a1, [0, 0], k, 1.08)]; k > 0 ? b.quadI(e[0], e[1], e[2], e[3]) : b.quadI(e[0], e[3], e[2], e[1]); const o = b.v(k * h, 0, 0, k, 0, 0), e1 = V(k * h, a1, [0, 0], k), e2 = V(k * h, c1, [0, 0], k); k > 0 ? b.tri(o, e1, e2) : b.tri(o, e2, e1); } }
    b.col(s.ink, code === M.PAINT ? M.PLASTIC : code); for (const x of [-.2, .2]) for (let i = 0; i < N; i++) { const a = P(i, R0 + .006), c = P(i + 1, R0 + .006); b.quad([x - .02, a[1], -a[0]], [x - .02, c[1], -c[0]], [x + .02, c[1], -c[0]], [x + .02, a[1], -a[0]]); }
  });
  b.col(s.col, code).quad([-h, -h, h], [h, -h, h], [h, h, h], [-h, h, h]).quad([-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]); b.on('+z', 0, 0, h, g => s.deco(g, .7, .7, '+z')).on('-y', 0, -h, 0, g => s.deco(g, .7, .7, '-y'));
};
R.panel = (p, b, m) => {
  const s = skinOf(m); slab(b, s, .7, .075, .7, 0, -.3125, 0, '+y-y'); const a = .285; b.bolts([[a, -.275, a], [-a, -.275, a], [a, -.275, -a], [-a, -.275, -a]], '+y', .034, m[0] === 'p' && m[1] === 'l' ? C.brass : C.steel);
  b.col(s.edge, s.code === M.PAINT ? M.PLASTIC : s.code); for (const x of [-.352, .352]) b.on(x > 0 ? '+x' : '-x', x > 0 ? .35 : -.35, -.3125, 0, g => g.q(0, 0, .64, .02, .005));
};
const poleBody = (b: PB, s: Skin, L: number, r: number) => { b.col(s.col, s.code).cy(r, L - .1, 0, 0, 0, 'z', 8, r, 0); for (const k of [-1, 1]) b.col(s.ink, M.METAL).to(k > 0 ? '+z' : '-z', 0, 0, k * (L / 2 - .1), () => b.lathe([[r, 0], [r * 1.75, 0], [r * 1.75, .075], [r * 1.5, .1], [0, .1]], 8)).col(s.accent, M.PLASTIC).cy(r * 1.35, .05, 0, 0, k * (L / 2 - .125), 'z', 8, r * 1.35, k > 0 ? 1 : 2); };
R.pole = (p, b, m) => { const s = skinOf(m); poleBody(b, s, .7, .075); b.col(C.brass, M.METAL).torus(.105, .022, 0, -.02, .06, 'z', 8, 4); };
R.longpole = (p, b, m) => {
  const s = skinOf(m); poleBody(b, s, 2.8, .085); for (const z of [-.7, .7]) b.col(s.ink, M.METAL).cy(.11, .06, 0, 0, z, 'z', 8);
  b.col(C.white, M.CLOTH).cy(.014, 2.5, .03, .11, 0, 'z', 4, .014, 0); b.col(C.steel, M.METAL).bx(.05, .06, .05, .02, .1, .35).bx(.04, .03, .24, .02, .135, .35);
  b.col(C.mustard, M.PLASTIC).rb(.3, .03, .22, .03, -.115, -.35, .01); b.on('-y', .03, -.13, -.35, g => g.col(C.ink, M.PLASTIC).text('NO', 0, .03, .09, .006));
  b.col(C.red, M.CLOTH).tri3([.02, .1, -1.2], [.02, .1, -.92], [.02, .3, -1.18]).tri3([.02, .1, -1.2], [.02, .3, -1.18], [.02, .1, -.92]);
};
R.beam = (p, b, m) => {
  const s = skinOf(m), L = 2.1; for (const k of [-1, 1]) { block(b, s, .7, .16, L, 0, k * .27, 0); for (const z of [-.7, 0, .7]) b.on(k > 0 ? '+y' : '-y', 0, k * .35, z, g => s.deco(g, .7, .68, '+y')); } b.col(s.col, s.code).bx(.3, .4, L - .02, 0, 0, 0);
  for (const z of [-.98, -.35, .35, .98]) b.col(s.edge, s.code === M.PAINT ? M.PLASTIC : s.code).bx(.66, .4, .1, 0, 0, z);
  for (const k of [-1, 1]) b.on(k > 0 ? '+x' : '-x', k * .15, 0, k * .665, g => { g.col(0xe9b8a8, M.CLOTH).pg([[-.25, -.19], [.24, -.19], [.25, .02], [.16, .1], [.2, .19], [-.25, .19]], .012); g.col(0xc56a6a); for (const x of [-.17, -.02, .13]) g.q(x, 0, .035, .36, .016); g.col(C.white, M.PLASTIC).box(.13, .19, .04, -.09, 0, .03, .015).col(C.grey2).bx(.05, .07, .05, -.09, .015, .05); });
  b.on('-z', 0, 0, -L / 2, g => g.col(C.red, M.PLASTIC).q(0, .27, .3, .035, .008, PI / 4).q(0, .27, .3, .035, .008, -PI / 4));
  b.on('+x', .35, .27, 0, g => g.col(s.ink, M.PLASTIC).text('LOAD BEARING', 0, 0, .085, .008, 1.1, 1.3));
};
R.plate = (p, b, m) => {
  const s = skinOf(m), W = 2.1; for (let i = 0; i < 5; i++) { const x = (i - 2) * .422; b.col(i % 2 ? s.edge : s.col, s.code); s.soft ? b.rb(.405, .12, W, x, .29, 0, .035) : b.box(.405, .12, W, x, .29, 0, .025); }
  const code = s.code === M.PAINT ? M.PLASTIC : s.code; for (const z of [-.95, 0, .95]) b.col(s.ink, code).bx(W - .06, .4, .17, 0, .03, z).col(s.col, code).bx(W, .14, .28, 0, -.28, z);
  b.col(C.steel, M.METAL); for (const x of [-.844, -.422, 0, .422, .844]) for (const z of [-.95, .95]) b.on('+y', x, .35, z, g => g.disc(.034, 0, 0, .008, 5));
  b.on('+y', .55, .35, -.6, g => { g.col(C.white, M.CLOTH).q(0, 0, .8, .72, .012, .2); g.in(0, 0, 0, 0, 0, .2, () => { g.col(C.red, M.CLOTH); for (let i = 0; i < 3; i++) g.q(-.27 + i * .27, 0, .12, .72, .02); g.col(0xf08a7a); for (let i = 0; i < 3; i++) g.q(0, -.24 + i * .24, .8, .1, .016); }); });
};
R.frame = (p, b, m) => {
  const s = skinOf(m), a = .32; b.col(s.col, s.code); for (const x of [-a, a]) for (const z of [-a, a]) b.box(.062, .7, .062, x, 0, z, 0);
  const rod = (ax: 'x' | 'z', L: number, x: number, y: number, z: number, r = .03) => b.cy(r, L, x, y, z, ax, 4, r, 0);
  for (const y of [-a, a]) for (const k of [-a, a]) { rod('x', .6, 0, y, k, .042); rod('z', .6, k, y, 0, .042); }
  b.col(s.edge, s.code === M.PAINT ? M.METAL : s.code); for (const k of [-a, a]) for (const t of [-.11, .11]) { b.cy(.021, .62, t, 0, k, 'y', 4, .021, 0).cy(.021, .62, k, 0, t, 'y', 4, .021, 0); } for (const y of [-a, a]) for (const t of [-.11, .11]) rod('z', .62, t, y, 0, .021); for (const k of [-a, a]) { rod('x', .62, 0, .04, k, .021); rod('z', .62, k, .04, 0, .021); }
  b.on('+x', .345, -.1, -.1, g => g.col(C.white, M.CLOTH).q(0, 0, .16, .26, .01, .12).col(C.grey2).q(0, .06, .1, .02, .016, .12).q(.005, .01, .1, .02, .016, .12).col(C.red).q(.01, -.06, .08, .03, .016, .12)); b.col(s.accent, M.PLASTIC).cy(.052, .3, 0, a, -a, 'x', 6);
};
R.dome = (p, b, m) => {
  const s = skinOf(m), code = s.code; b.col(s.ink, code === M.PAINT ? M.PLASTIC : code).lathe([[0, -.35], [.7, -.35], [.7, -.28], [.64, -.24]], 16); const pr: number[][] = []; for (let i = 0; i <= 5; i++) { const t = i / 5 * PI / 2; pr.push([Math.cos(t) * .65, Math.sin(t) * .52 - .25]); } b.col(s.col, code).lathe(pr, 16, 0, 0, 0, true);
  b.col(s.edge, code === M.PAINT ? M.PLASTIC : code); for (const r of [0, 1, 2, 3]) b.in(0, -.25, 0, 0, r * PI / 2 + .4, 0, () => { for (let i = 0; i < 4; i++) { const t0 = .12 + i * .3, t1 = t0 + .3, w0 = .05 * Math.cos(t0) + .012, w1 = .05 * Math.cos(t1) + .012, A = [Math.cos(t0) * .658, Math.sin(t0) * .528], B = [Math.cos(t1) * .658, Math.sin(t1) * .528]; b.quad([-w0, A[1], A[0]], [w0, A[1], A[0]], [w1, B[1], B[0]], [-w1, B[1], B[0]]); } });
  b.col(s.accent, M.PLASTIC).cy(.06, .06, 0, .28, 0, 'y', 8, .06, 0).knob(.12, .07, 0, .3, 0, '+y', 8, .03);
  b.col(C.leaf, M.CLOTH); for (const [t, l] of [[.3, .17], [2.5, .2], [2.9, .14]]) b.in(0, -.245, 0, 0, t, 0, () => { b.quad([-.09, 0, .64], [.09, 0, .64], [.07, -.05, .66 + l * .5], [-.1, -.03, .66 + l * .5]).quad([.09, 0, .64], [-.09, 0, .64], [-.1, -.03, .66 + l * .5], [.07, -.05, .66 + l * .5]); });
};
R.cone = (p, b, m) => {
  const s = skinOf(m), z0 = .7, stripe = /^(vinyl|porc)/.test(m) ? C.orange : C.white; b.col(s.ink, s.code === M.PAINT ? M.PLASTIC : s.code).rb(.7, .7, .1, 0, 0, z0 - .05, .03); const rr = (t: number) => .31 - .235 * t, seg = 12; const band = (t0: number, t1: number, col: number, code: number, o = 0) => b.col(col, code).to('-z', 0, 0, z0 - .1, () => b.lathe([[rr(t0) + o, t0 * 1.24], [rr(t1) + o, t1 * 1.24]], seg));
  b.col(s.edge, s.code === M.PAINT ? M.PLASTIC : s.code).cy(.35, .05, 0, 0, z0 - .12, 'z', 12, .35, 1); band(0, .28, s.col, s.code); band(.28, .48, stripe, M.PLASTIC, .004); band(.48, .66, s.col, s.code); band(.66, .8, stripe, M.PLASTIC, .004); b.col(s.col, s.code).to('-z', 0, 0, z0 - .1, () => b.lathe([[rr(.8), .992], [rr(1), 1.21], [.05, 1.26], [0, 1.27]], seg));
  b.bolts([[.28, .28, z0 - .1], [-.28, -.28, z0 - .1]], '-z');
};
R.brace = (p, b, m) => {
  const s = skinOf(m), code = s.code === M.PAINT ? M.PLASTIC : s.code; for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) { b.col(s.col, s.code).in(x * .19, y * .19, z * .19, 0, Math.atan2(x, z), 0, () => b.in(0, 0, 0, -y * .6155, 0, 0, () => b.bx(.13, .1, .42, 0, 0, 0))); b.col(s.edge, code).bx(.17, .17, .17, x * .265, y * .265, z * .265); }
  b.col(s.ink, code).box(.34, .34, .34, 0, 0, 0, .05); for (const k of ['+x', '-x', '+y', '-z'] as Dir[]) { const v = { '+x': [.17, 0, 0], '-x': [-.17, 0, 0], '+y': [0, .17, 0], '-z': [0, 0, -.17] }[k]!; b.on(k, v[0], v[1], v[2], g => g.col(C.steel, M.CHROME).disc(.12, 0, 0, .008, 10).col(C.dark, M.METAL).disc(.06, 0, 0, .014, 6)); }
  b.col(C.dark, M.METAL).tube([[.2, 0, 0], [.33, 0, 0], [.33, .27, .05]], .026, 6); b.col(C.mustard, M.PLASTIC).cy(.036, .09, .33, .24, .045, 'y', 5);
};
R.ramp = (p, b, m) => {
  const s = skinOf(m), w = .7, l = 1.05, code = s.code === M.PAINT ? M.PLASTIC : s.code; b.col(s.col, s.code).solid([[-w, -.35, -l], [w, -.35, -l], [w, -.35, l], [-w, -.35, l], [w, .35, l], [-w, .35, l]], [[0, 1, 2, 3], [2, 3, 5, 4], [0, 1, 4, 5], [1, 2, 4], [0, 3, 5]], .03);
  const a = Math.atan2(.7, 2.1), S = Math.hypot(.7, 2.1); b.in(0, 0, 0, PI / 2 - a, PI, 0, () => { b.on('+z', 0, 0, 0, g => { for (let i = 0; i < 6; i++) g.col(s.edge, code).box(1.06, .05, .035, 0, -S / 2 + .5 + i * .29, .014, 0); for (const x of [-.61, .61]) g.col(s.ink, code).bx(.11, S - .22, .07, x, .03, .02); g.in(0, -S / 2 + .24, 0, 0, 0, 0, () => g.hazard(1.05, .17, 7)); g.col(s.accent, M.PLASTIC).pg([[-.14, .16], [0, .31], [.14, .16], [.14, .27], [0, .42], [-.14, .27]], .03).pg([[-.14, .74], [0, .89], [.14, .74], [.14, .85], [0, 1.0], [-.14, .85]].map(q => [q[0], q[1] - .3]), .03); }); });
  for (const f of ['+x', '-x'] as Dir[]) b.on(f, f === '+x' ? w : -w, 0, 0, g => { const k = f === '+x' ? -1 : 1; g.col(s.ink, code).pg(k < 0 ? [[-.92, -.24], [.35, -.24], [-.92, .18]] : [[-.35, -.24], [.92, -.24], [.92, .18]], .006); g.col(s.edge, code).q(k * .55, -.12, .05, .3, .012).q(k * .2, -.16, .05, .16, .012); }); b.on('+z', 0, 0, l, g => s.deco(g, 1.4, .7, '+z'));
};
