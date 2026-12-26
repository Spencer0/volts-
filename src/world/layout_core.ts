/** World builder core: terrain, splined roads, decks, the storm drain, collision helpers. Pure data, runs in Node. */
import { Vector3, Quaternion, Euler } from 'three';
import { HALF, Surf, Layout, District, ColBox, ColMesh, ColCyl, Prop, PropType, Spot, Pool, RoadNode, RoadEdge, Lamp, Ramp, CrateSpot, Spikes } from './types';
import { Rng, clamp, lerp, smooth, noise2, fbm } from '../core/math';
import type { Act, Folk } from './dense_pen';
export interface Sight { k: string; x: number; z: number; h: number; r: number }
/** an activity that starts when you drive into it. x,z = where, yaw = which way the lot faces */
export interface Bit extends Act { id: string; x: number; y: number; z: number; yaw: number; w: number; d: number }
/** height grid: 4 m cells, surface grid: 2 m cells */
export const HALF_ = HALF; export const N = 601, CS = 2 * HALF / (N - 1), MS = 1200, SS = 2 * HALF / MS;
/** One static thing for the view. Colliders for it are already in boxes/meshes/cyls. w,h,d = footprint; c = colour/variant; s = seed; t = sign id. rx/rz = lean about the base centre. */
export interface Item { k: string; x: number; y: number; z: number; yaw: number; w: number; h: number; d: number; c: number; s: number; t?: string; rx?: number; rz?: number; o?: any }
/** Flat sign panel (texture atlas id). Front faces -Z before yaw. */
export interface SignPlace { id: string; x: number; y: number; z: number; yaw: number; w: number; h: number; rx?: number; rz?: number; two?: boolean; news?: number }
/** Painted flat quad/strip on the ground: centre, size, yaw, colour */
export interface Paint { x: number; z: number; w: number; d: number; yaw: number; col: number; y?: number; k?: number }
/** cross-section stations of the storm drain: centre, floor height, rim height, unit normal, rim offsets */
export interface DrainStation { x: number; z: number; f: number; r: number; nx: number; nz: number; l: number; rr: number; s: number }
export interface LookMesh extends ColMesh { look: string; col?: number }
/** Layout plus everything the view needs. */
export interface World extends Layout {
  meshes: LookMesh[]; items: Item[]; signs: SignPlace[]; paints: Paint[]; drain: DrainStation[]; props: (Prop & { v?: number })[];
  /** per edge: barrier present flags per segment, left and right */
  barriers: Record<number, { L: Uint8Array; R: Uint8Array }>; bulbs: { n: number; r: number }[]; areas: { x: number; z: number; hx: number; hz: number; yaw: number; surf: Surf; col?: number }[];
  /** 1 where a ground road (or pavement) lies under the terrain sample: the view sinks these slightly under the road ribbons */ roadLock: Float32Array; lampProp: Int32Array; nodeIds: Record<string, number>;
  /** the dense layer: things worth noticing, instant activities, and townspeople who are always up to something */ sights: Sight[]; bits: Bit[]; folk: Folk[]; /** sign panels drawn by the places themselves */ panels: { id: string; w: number; h: number }[];
}
export type Pt = [number, number] | [number, number, number] | string | { id: string; x: number; z: number; y?: number };
export interface PathOpt { kind: RoadEdge['kind']; w: number; lanes: number; speed: number; name?: string; oneway?: boolean; closed?: boolean; lin?: boolean; bridge?: boolean }
export const LAKE = { x: 380, z: 800, r: 340 };
export const MOUNT = { x: 920, z: -940, r: 186, y: 95, b: 12 }, QUARRY = { x: 880, z: -560, r: 100, y: 14, f: -12, rb: 44 }, FALLS = { x: -35, z: 850, r: 76, y: 42, b: 5 };
/** Shore distance (metres, positive = land) */
export function lakeShore(x: number, z: number) { const dx = x - LAKE.x, dz = z - LAKE.z, d = Math.hypot(dx, dz), a = Math.atan2(dz, dx); let R = LAKE.r * (1 + .045 * Math.sin(3 * a + 1) + .03 * Math.sin(5 * a - .5)); R -= 34 * Math.pow(Math.max(0, Math.sin(a)), 3); return d - R; }
/** The newer, smaller lake, out past the Ring Road. */
export const MERE = { x: 745, z: -300, r: 126 };
export function mereShore(x: number, z: number) { const dx = x - MERE.x, dz = z - MERE.z, a = Math.atan2(dz, dx); return Math.hypot(dx, dz) - MERE.r * (1 + .06 * Math.sin(3 * a + 2) + .045 * Math.sin(5 * a)); }
/** Where the west coast runs: dead straight along the boardwalk, wandering elsewhere, stepping back for the end of Interstate 0. */
export function coastX(z: number) { const off = smooth(0, 120, Math.max(-240 - z, z - 420)); return -1112 + off * (14 * Math.sin(z * .012) + 7 * Math.sin(z * .029 + 2)) - 30 * Math.exp(-(((z + 475) / 70) ** 2)); }
export const seaShore = (x: number, z: number) => x - coastX(z);
/** Distance to the nearest water's edge: positive on land, negative in the lake, the other lake, or the sea. */
export const shore = (x: number, z: number) => Math.min(lakeShore(x, z), mereShore(x, z), seaShore(x, z));
/** The rock the lighthouse stands on. */
export const SKERRY = { x: -1164, z: -330 };
/** Lake Superfluous and the sea are dug after the town is laid out, so that everything else stays exactly where it was. */
export function dug(x: number, z: number, y: number) {
  const fine = fbm(x * .03, z * .03, 2);
  { const s = mereShore(x, z); if (s < 60) { if (s >= 0) y = Math.min(y, Math.max(s * .115 + smooth(0, 4, s) * .15, lerp(s * .115, y, smooth(24, 60, s)))); else y = -10 * Math.pow(clamp(-s / 75), 1.1) - Math.min(1, -s * .05) * fine; const I = Math.hypot(x - MERE.x, z - MERE.z); if (I < 46) y = Math.max(y, 2.8 - Math.pow(I / 26, 4) * 2.6); } }
  { const s = seaShore(x, z); if (s < 60) { if (s >= 0) y = Math.min(y, Math.max(s * .09 + smooth(0, 4, s) * .15, lerp(s * .09, y, smooth(22, 60, s)))); else y = -Math.min(9, -s * .16) - Math.min(1, -s * .05) * fine * .8; const R = Math.hypot(x - SKERRY.x, z - SKERRY.z); if (R < 26) y = Math.max(y, 2.6 - Math.pow(R / 15, 4) * 2.4); } }
  return y;
}
export const mountY = (d: number) => MOUNT.b + (MOUNT.y - MOUNT.b) * Math.pow(clamp(1 - (d - 38) / (MOUNT.r - 38)), 1.12);
export const mountR = (y: number) => 38 + (MOUNT.r - 38) * (1 - Math.pow(clamp((y - MOUNT.b) / (MOUNT.y - MOUNT.b)), 1 / 1.12));
/** Natural ground before roads and buildings. */
export function baseHeight(x: number, z: number) {
  const n = fbm(x * .0042 + 31, z * .0042 + 12, 3), fine = noise2(x * .03, z * .03);
  // calm in town, rolling in the suburbs and country
  const calm = Math.max(1 - smooth(300, 460, Math.hypot(x * .72, (z - 40) * 1.5)), 1 - smooth(230, 330, Math.max(Math.abs(x - 790), Math.abs(z - 20))), 1 - smooth(230, 330, Math.max(Math.abs(x + 560), Math.abs(z - 840))));
  let y = 5 + (n - .46) * lerp(15, 1.2, calm) + (fine - .5) * lerp(.9, .15, calm); y = Math.max(y, 3.2);
  // Heap Hills shelf
  const hs = 1 - smooth(230, 420, Math.hypot(x - 850, (z + 760) * .9)); y = lerp(y, 13 + (n - .46) * 9, hs * .92);
  // Layover plateau
  { const dx = Math.max(0, Math.abs(x + 790) - 235), dz = Math.max(0, Math.abs(z + 805) - 180), d = Math.hypot(dx, dz); const k = 1 - smooth(0, 78, d + (fine - .5) * 10); y = lerp(y, 22, k); }
  // Landfill
  { const d = Math.hypot(x - MOUNT.x, z - MOUNT.z); if (d < MOUNT.r + 10) { const e = mountY(d); y = Math.max(y, e + (d > 30 ? (fbm(x * .03, z * .03, 2) - .4) * 7 * smooth(MOUNT.r, MOUNT.r - 40, d) : 0)); } }
  // Quarry: terraces
  { const d = Math.hypot(x - QUARRY.x, z - QUARRY.z); if (d < QUARRY.r + 40) { const t = clamp((d - QUARRY.rb) / (QUARRY.r - QUARRY.rb)), st = t * 4, ter = (Math.floor(st) + smooth(.55, 1, st % 1)) / 4; const e = lerp(QUARRY.f, QUARRY.y, t >= 1 ? 1 : ter); y = d < QUARRY.r ? e : lerp(QUARRY.y, y, smooth(QUARRY.r, QUARRY.r + 40, d)); } }
  // Mount Liability (fibreglass)
  { const d = Math.hypot(x - FALLS.x, z - FALLS.z); if (d < FALLS.r) { const t = 1 - clamp((d - 13) / (FALLS.r - 13)); y = Math.max(y, FALLS.b + (FALLS.y - FALLS.b) * Math.pow(t, 1.05)); } }
  // Lake
  { const s = lakeShore(x, z); if (s < 60) { if (s >= 0) y = Math.min(y, Math.max(s * .115 + smooth(0, 4, s) * .15, lerp(s * .115, y, smooth(30, 60, s)))); else { const q = -s; y = -26 * Math.pow(clamp(q / 235), 1.12) - Math.min(1, q * .05) * (fine) * 1.6; y -= 3.5 * Math.exp(-((x - 440) ** 2 + (z - 770) ** 2) / 1800); }
      const I = Math.hypot(x - 520, z - 905); if (I < 130) y = Math.max(y, 5.2 - Math.pow(I / 30, 1.7) * 4.4);
      const B = Math.hypot((x - 285) * .45 + (z - 655) * .12, (z - 655) * .9 - (x - 285) * .2); y = Math.max(y, .32 - Math.pow(B / 20, 1.7) * 1.7 + fine * .2); } }
  // World edge: hills nobody bothers to climb
  const e = HALF - Math.max(Math.abs(x), Math.abs(z)); if (e < 95) { const k = smooth(92, 12, e); y += k * (30 + 26 * fbm(x * .012 + 5, z * .012 + 9, 2)); }
  return y;
}
const pchip = (S: number[], Y: number[], s: number) => { let i = 0; while (i < S.length - 2 && s > S[i + 1]) i++; const h = S[i + 1] - S[i] || 1, t = clamp((s - S[i]) / h); const sl = (k: number) => k < 0 || k >= S.length - 1 ? 0 : (Y[k + 1] - Y[k]) / (S[k + 1] - S[k] || 1); const tan = (k: number) => { const a = sl(k - 1), b = sl(k); if (k === 0) return b; if (k === S.length - 1) return a; return a * b <= 0 ? 0 : 2 * a * b / (a + b); }; const m0 = tan(i) * h, m1 = tan(i + 1) * h, t2 = t * t, t3 = t2 * t; return (2 * t3 - 3 * t2 + 1) * Y[i] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * Y[i + 1] + (t3 - t2) * m1; };
export const yawOf = (dx: number, dz: number) => Math.atan2(-dx, -dz);
export class Builder {
  rng = new Rng(1871); H = new Float32Array(N * N); lock = new Float32Array(N * N); surf = new Uint8Array(MS * MS).fill(Surf.Grass); occ = new Uint8Array(MS * MS);
  boxes: ColBox[] = []; meshes: LookMesh[] = []; cyls: ColCyl[] = []; propTypes: PropType[] = []; props: (Prop & { v?: number })[] = []; spots: Spot[] = []; pools: Pool[] = []; nodes: RoadNode[] = []; edges: RoadEdge[] = []; lamps: Lamp[] = []; ramps: Ramp[] = []; crates: CrateSpot[] = []; spikes: Spikes[] = [];
  items: Item[] = []; signs: SignPlace[] = []; paints: Paint[] = []; areas: World['areas'] = []; drain: DrainStation[] = []; barriers: World['barriers'] = {}; bulbs: { n: number; r: number }[] = []; nid: Record<string, number> = {}; ptIx: Record<string, number> = {}; lampProp: number[] = [];
  late: (() => void)[] = []; /** roof edges that run on a building top: no deck mesh */ noMesh = new Set<number>();
  constructor() { const H = this.H; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) H[j * N + i] = baseHeight(-HALF + i * CS, -HALF + j * CS); }
  // ---------- terrain ----------
  hAt(x: number, z: number) { return gridH(this.H, x, z); }
  /** Drain cross-section lookup: signed offset, floor and rim there (null when far) */
  drainAt(x: number, z: number) { const D = this.drain; let best = 1e9, bi = -1, bt = 0; for (let i = 0; i < D.length - 1; i++) { const a = D[i], b = D[i + 1], dx = b.x - a.x, dz = b.z - a.z, t = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)); const d = (x - a.x - dx * t) ** 2 + (z - a.z - dz * t) ** 2; if (d < best) { best = d; bi = i; bt = t; } } if (bi < 0) return null; const a = D[bi], b = D[bi + 1], px = lerp(a.x, b.x, bt), pz = lerp(a.z, b.z, bt), nx = lerp(a.nx, b.nx, bt), nz = lerp(a.nz, b.nz, bt); return { d: Math.sqrt(best), o: (x - px) * nx + (z - pz) * nz, f: lerp(a.f, b.f, bt), r: lerp(a.r, b.r, bt), l: lerp(a.l, b.l, bt), rr: lerp(a.rr, b.rr, bt), s: lerp(a.s, b.s, bt), i: bi, t: bt, end: (bi === 0 && bt === 0) || (bi === D.length - 2 && bt === 1) }; }
  makeDrain(ctrl: number[][], floors: [number, number][], wide: { x: number; z: number; side: 1 | -1; w: number }[]) {
    const p = spline(ctrl.map(c => [c[0], c[1]]), 6, false).pts, D = this.drain; let s = 0; const S: number[] = []; for (let i = 0; i < p.length; i++) { if (i) s += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); S.push(s); }
    let hs = p.map(q => baseHeight(q[0], q[1])); for (let k = 0; k < 14; k++) hs = hs.map((v, i) => (hs[Math.max(0, i - 1)] + v + hs[Math.min(hs.length - 1, i + 1)]) / 3);
    p.forEach((q, i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]); const nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L; const f = pchip(floors.map(v => v[0] * s), floors.map(v => v[1]), S[i]); let l = 10.5, r = 10.5; for (const w of wide) { const d = Math.hypot(q[0] - w.x, q[1] - w.z), k = 1 - smooth(9, 26, d); if (w.side < 0) l = Math.max(l, lerp(10.5, w.w, k)); else r = Math.max(r, lerp(10.5, w.w, k)); } D.push({ x: q[0], z: q[1], f, r: Math.max(hs[i], f + .25), nx, nz, l, rr: r, s: S[i] }); });
  }
  /** Cut the terrain under the drain and build its collision ribbon (side slopes + 6 m aprons) */
  carveDrain() {
    const D = this.drain, H = this.H; const seen = new Set<number>(); for (const s of D) { const R = 40, i0 = Math.floor((s.x - R + HALF) / CS), i1 = Math.ceil((s.x + R + HALF) / CS), j0 = Math.floor((s.z - R + HALF) / CS), j1 = Math.ceil((s.z + R + HALF) / CS); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const k = j * N + i; if (seen.has(k)) continue; seen.add(k); const x = -HALF + i * CS, z = -HALF + j * CS, q = this.drainAt(x, z)!; const rim = q.o < 0 ? q.l : q.rr, a = Math.abs(q.o); if (q.end && q.d > a + .5) { if (q.d < 12 && q.i > 0) H[k] = Math.min(H[k], q.f - .2); else if (q.d < 14) H[k] = q.r; continue; }
        if (a < rim) { const endK = smooth(0, 20, D[D.length - 1].s - q.s); H[k] = Math.min(H[k], q.f - lerp(.25, 1.6, endK)); } else if (a < rim + 24) { const w = 1 - smooth(rim + 6, rim + 24, a); H[k] = lerp(H[k], q.r - .02, w); if (a < rim + 7) this.lock[k] = 1; } } }
    const v: number[] = [], ix: number[] = [], prof = (d: DrainStation) => [[-d.l - 6, d.r], [-d.l, d.r + .05], [-5, d.f], [0, d.f - .12], [5, d.f], [d.rr, d.r + .05], [d.rr + 6, d.r]]; const m = 7;
    D.forEach((d, i) => { for (const [o, y] of prof(d)) v.push(d.x + d.nx * o, y, d.z + d.nz * o); if (i) for (let j = 0; j < m - 1; j++) { const a = (i - 1) * m + j, b = a + 1, c = a + m, e = c + 1; ix.push(a, b, c, b, e, c); } });
    // head wall with a pipe mouth
    this.meshes.push({ v: new Float32Array(v), i: new Uint32Array(ix), surf: Surf.Concrete, look: 'drain' });
  }
  /** Raise/lower terrain to y in a rotated rectangle (skips road-locked samples) */
  pad(x: number, z: number, yaw: number, w: number, d: number, y: number, blend = 7, mark = .9) { const c = Math.cos(yaw), s = Math.sin(yaw), R = Math.hypot(w, d) / 2 + blend + CS, hw = w / 2 + 2.9, hd = d / 2 + 2.9; const i0 = Math.max(0, Math.floor((x - R + HALF) / CS)), i1 = Math.min(N - 1, Math.ceil((x + R + HALF) / CS)), j0 = Math.max(0, Math.floor((z - R + HALF) / CS)), j1 = Math.min(N - 1, Math.ceil((z + R + HALF) / CS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = -HALF + i * CS - x, dz = -HALF + j * CS - z, lx = dx * c - dz * s, lz = dx * s + dz * c; const e = Math.hypot(Math.max(0, Math.abs(lx) - hw), Math.max(0, Math.abs(lz) - hd)); if (e > blend) continue; const k = j * N + i, w0 = (1 - smooth(0, blend, e)) * (1 - this.lock[k]); this.H[k] = lerp(this.H[k], y, w0); if (e === 0) this.lock[k] = Math.max(this.lock[k], mark); } }
  /** Dig a rectangular pool on the 4 m grid, with walls and an optional slope at one end ('z+','z-','x+','x-'). */
  pit(x0: number, z0: number, x1: number, z1: number, floor: number, rim: number, level: number, slope: '' | 'z+' | 'z-' | 'x+' | 'x-', slopeLen: number, look = 'pool', apron = 4.6) {
    for (let j = Math.round((z0 + HALF) / CS); j <= Math.round((z1 + HALF) / CS); j++) for (let i = Math.round((x0 + HALF) / CS); i <= Math.round((x1 + HALF) / CS); i++) { this.H[j * N + i] = floor - 1; this.lock[j * N + i] = 1; }
    const v: number[] = [], ix: number[] = []; const Q = (...p: number[][]) => { const b = v.length / 3; p.forEach(q => v.push(...q)); ix.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const A = apron, r = rim + .04; const fx0 = slope === 'x-' ? x0 + slopeLen : x0, fx1 = slope === 'x+' ? x1 - slopeLen : x1, fz0 = slope === 'z-' ? z0 + slopeLen : z0, fz1 = slope === 'z+' ? z1 - slopeLen : z1; const f = floor;
    Q([fx0, f, fz0], [fx0, f, fz1], [fx1, f, fz1], [fx1, f, fz0]);
    if (slope === 'z+') Q([x0, f, fz1], [x0, r, z1], [x1, r, z1], [x1, f, fz1]); if (slope === 'z-') Q([x0, r, z0], [x0, f, fz0], [x1, f, fz0], [x1, r, z0]); if (slope === 'x+') Q([fx1, f, z0], [fx1, f, z1], [x1, r, z1], [x1, r, z0]); if (slope === 'x-') Q([x0, r, z0], [x0, r, z1], [fx0, f, z1], [fx0, f, z0]);
    if (slope !== 'x-') Q([x0, f, z1], [x0, f, z0], [x0, r, z0], [x0, r, z1]); if (slope !== 'x+') Q([x1, f, z0], [x1, f, z1], [x1, r, z1], [x1, r, z0]); if (slope !== 'z-') Q([x0, f, z0], [x1, f, z0], [x1, r, z0], [x0, r, z0]); if (slope !== 'z+') Q([x1, f, z1], [x0, f, z1], [x0, r, z1], [x1, r, z1]);
    const e = rim - .01; Q([x0 - A, e, z0 - A], [x0 - A, e, z1 + A], [x0, r, z1], [x0, r, z0]); Q([x1, r, z0], [x1, r, z1], [x1 + A, e, z1 + A], [x1 + A, e, z0 - A]); Q([x0 - A, e, z0 - A], [x0, r, z0], [x1, r, z0], [x1 + A, e, z0 - A]); Q([x0, r, z1], [x0 - A, e, z1 + A], [x1 + A, e, z1 + A], [x1, r, z1]);
    this.meshes.push({ v: new Float32Array(v), i: new Uint32Array(ix), surf: Surf.Concrete, look }); if (level > -900) this.pools.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, level, floor }); this.reserve((x0 + x1) / 2, (z0 + z1) / 2, 0, x1 - x0 + 2 * A, z1 - z0 + 2 * A);
  }
  // ---------- roads ----------
  path(o: PathOpt, list: Pt[]) {
    const C: number[][] = [], tok: (string | null)[] = [], pinY: (number | undefined)[] = []; const deckAt: boolean[] = []; let deck = false;
    for (const q of list) { if (q === 'deck') { deck = true; if (deckAt.length) deckAt[deckAt.length - 1] = true; continue; } if (q === 'ground') { deck = false; if (deckAt.length) deckAt[deckAt.length - 1] = false; continue; }
      if (typeof q === 'string') { const i = this.nid[q]; if (i === undefined) throw Error('no node ' + q); const n = this.nodes[i]; C.push([n.x, n.z]); tok.push(q); pinY.push(n.y); } else if (Array.isArray(q)) { C.push([q[0], q[1]]); tok.push(null); pinY.push(q[2]); } else { C.push([q.x, q.z]); tok.push(q.id); pinY.push(q.y); } deckAt.push(deck); }
    const { pts, at } = spline(C, o.kind === 'roof' ? 4 : 5, !!o.closed); const S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    // bridges over the drain: mark, pin to rim height
    const br: [number, number][] = []; if (this.drain.length && o.bridge !== false && !['drain', 'roof'].includes(o.kind)) { let st = -1; for (let i = 0; i < pts.length; i++) { const q = this.drainAt(pts[i][0], pts[i][1])!; const inn = q.d < 21 && !q.end; if (inn && st < 0) st = i; if (!inn && st >= 0) { br.push([st - 1, i]); st = -1; } } }
    let ys: number[]; const pinS: number[] = [], pinV: number[] = []; const pins: [number, number][] = []; at.forEach((i, k) => { if (pinY[k] !== undefined) pins.push([S[i], pinY[k]!]); }); if (o.closed && pins.length && at[0] === 0) pins.push([S[S.length - 1], pinY[0] ?? pins[0][1]]);
    for (const [a, b] of br) { const q = this.drainAt(pts[(a + b) >> 1][0], pts[(a + b) >> 1][1])!; pins.push([S[a], q.r + .25], [S[(a + b) >> 1], q.r + 1.1], [S[b], q.r + .25]); }
    pins.sort((a, b) => a[0] - b[0]); for (const p of pins) { pinS.push(p[0]); pinV.push(p[1]); }
    if (o.lin || pinY.every(v => v !== undefined)) ys = pts.map((_, i) => pinS.length > 1 ? pchip(pinS, pinV, S[i]) : pinV[0] ?? 5);
    else { let h = pts.map(p => baseHeight(p[0], p[1])); const pass = o.kind === 'dirt' ? 8 : 26; for (let k = 0; k < pass; k++) h = h.map((v, i) => o.closed ? (h[(i + h.length - 1) % h.length] + v + h[(i + 1) % h.length]) / 3 : (h[Math.max(0, i - 1)] + v + h[Math.min(h.length - 1, i + 1)]) / 3); if (o.closed) h[h.length - 1] = h[0]; if (pinS.length) { const dv = pinS.map((s, k) => pinV[k] - lookup(S, h, s)); const cor = (s: number) => { if (pinS.length === 1) return dv[0] * (1 - smooth(20, 120, Math.abs(s - pinS[0]))); if (s <= pinS[0]) return dv[0] * (1 - smooth(20, 120, pinS[0] - s)); if (s >= pinS[pinS.length - 1]) return dv[dv.length - 1] * (1 - smooth(20, 120, s - pinS[pinS.length - 1])); return pchip(pinS, dv, s); }; h = h.map((v, i) => v + cor(S[i])); } ys = h; }
    // nodes: named points, bridge ends, path ends
    const cut = new Map<number, string | null>(); at.forEach((i, k) => { if (tok[k]) cut.set(i, tok[k]); }); br.forEach(([a, b]) => { if (!cut.has(a)) cut.set(a, null); if (!cut.has(b)) cut.set(b, null); }); if (!o.closed) { if (!cut.has(0)) cut.set(0, null); if (!cut.has(pts.length - 1)) cut.set(pts.length - 1, null); }
    const ks = [...cut.keys()].sort((a, b) => a - b), id = new Map<number, number>(); for (const i of ks) { const t = cut.get(i); if (t && this.nid[t] !== undefined) { id.set(i, this.nid[t]); const n = this.nodes[this.nid[t]]; ys[i] = n.y; } else { this.nodes.push({ x: pts[i][0], y: ys[i], z: pts[i][1] }); id.set(i, this.nodes.length - 1); if (t) this.nid[t] = this.nodes.length - 1; } }
    if (o.closed) { ks.push(pts.length - 1); id.set(pts.length - 1, id.get(ks[0])!); ys[pts.length - 1] = ys[ks[0]]; if (ks[0] !== 0) throw Error('closed path must start at a node'); }
    const deckIdx = (i: number) => { for (let k = at.length - 1; k >= 0; k--) if (i >= at[k]) return deckAt[k]; return false; };
    const out: number[] = []; for (let k = 0; k < ks.length - 1; k++) { const a = ks[k], b = ks[k + 1], P: number[][] = []; for (let i = a; i <= b; i++) P.push([pts[i][0], ys[i], pts[i][1]]); const isBr = br.some(q => q[0] === a && q[1] === b); let len = 0; for (let i = 1; i < P.length; i++) len += Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1], P[i][2] - P[i - 1][2]); const e: RoadEdge = { a: id.get(a)!, b: id.get(b)!, pts: P, width: o.w, lanes: o.lanes, speed: o.speed, kind: o.kind, name: o.name, len }; if (o.oneway) e.oneway = true; if (isBr || deckIdx(a) || o.kind === 'roof') e.deck = true; out.push(this.edges.push(e) - 1); }
    return out;
  }
  bulb(node: string, r = 12) { this.bulbs.push({ n: this.nid[node], r }); }
  /** Bend the terrain to all ground roads */
  flatten() {
    const H = this.H, stamp = new Int32Array(N * N).fill(-1), bd = new Float32Array(N * N), by = new Float32Array(N * N), sw = new Float32Array(N * N), sh = new Float32Array(N * N), mf = new Float32Array(N * N); let id = 0;
    const acc = (hw: number, blend: number, segs: number[][]) => { const core = hw + 5.8, R = core + blend, t: number[] = []; id++; for (const [ax, ay, az, bx, bY, bz] of segs) { const i0 = Math.max(0, Math.ceil((Math.min(ax, bx) - R + HALF) / CS)), i1 = Math.min(N - 1, Math.floor((Math.max(ax, bx) + R + HALF) / CS)), j0 = Math.max(0, Math.ceil((Math.min(az, bz) - R + HALF) / CS)), j1 = Math.min(N - 1, Math.floor((Math.max(az, bz) + R + HALF) / CS)); const dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = -HALF + i * CS, z = -HALF + j * CS; let u = ((x - ax) * dx + (z - az) * dz) / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d > R) continue; const k = j * N + i; if (stamp[k] !== id) { stamp[k] = id; bd[k] = d; by[k] = ay + (bY - ay) * u; t.push(k); } else if (d < bd[k]) { bd[k] = d; by[k] = ay + (bY - ay) * u; } } }
      for (const k of t) { const f = 1 - smooth(core, R, bd[k]), w = (f * f + 1e-4) / (1 + Math.pow(bd[k] / hw, 5)); sw[k] += w; sh[k] += w * by[k]; mf[k] = Math.max(mf[k], f); } };
    this.edges.forEach(e => { if (e.deck || e.kind === 'drain' || e.kind === 'roof') return; acc(e.width / 2, e.kind === 'highway' || e.kind === 'ramp' ? 20 : 15, e.pts.slice(1).map((p, i) => [...e.pts[i], ...p])); });
    for (const b of this.bulbs) { const n = this.nodes[b.n]; acc(b.r, 14, [[n.x, n.y, n.z, n.x + .1, n.y, n.z]]); }
    for (let k = 0; k < H.length; k++) if (mf[k] > 0) { H[k] = lerp(H[k], sh[k] / sw[k], mf[k]); if (mf[k] > .97) this.lock[k] = 1; else this.lock[k] = Math.max(this.lock[k], mf[k] * .6); }
  }
  /** Paint road surfaces + occupancy, build deck collision, barriers, columns */
  finishRoads() {
    const E = this.edges; E.forEach(e => { if (e.kind === 'drain' || this.noMesh.has(E.indexOf(e))) return; const s = e.kind === 'dirt' ? Surf.Mud : Surf.Asphalt, hw = e.width / 2, pave = e.kind === 'street' || e.kind === 'avenue' ? 3 : 1.4; for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], b = e.pts[i]; this.stroke(a[0], a[2], b[0], b[2], hw + pave, (k, d) => { if (!e.deck) { if (d < hw) this.surf[k] = s; else if (pave > 2 && this.surf[k] !== Surf.Asphalt) this.surf[k] = Surf.Concrete; } this.occ[k] |= e.deck ? 4 : 1; }); } });
    for (const b of this.bulbs) { const n = this.nodes[b.n]; this.stroke(n.x, n.z, n.x, n.z, b.r + 2.5, (k, d) => { if (d < b.r) this.surf[k] = Surf.Asphalt; this.occ[k] |= 1; }); }
    for (let i = 1; i < this.drain.length; i++) { const a = this.drain[i - 1], b = this.drain[i], w = Math.max(a.l, a.rr) + 4; this.stroke(a.x, a.z, b.x, b.z, w, (k, d) => { this.occ[k] |= 1; if (d < 17) this.surf[k] = Surf.Concrete; }); }
    E.forEach((e, ei) => { if (e.deck && e.kind !== 'drain' && !this.noMesh.has(ei)) this.deckMesh(e, ei); });
  }
  /** nearest driving surface of other decks/roads at about the same height */
  private hitsRoad(x: number, y: number, z: number, skip: number, dy: number, grow = -.4) { for (let j = 0; j < this.edges.length; j++) { if (j === skip) continue; const e = this.edges[j]; if (e.kind === 'drain') continue; const hw = e.width / 2 + grow, p = e.pts; const b = this.bbox(j); if (x < b[0] - hw || x > b[1] + hw || z < b[2] - hw || z > b[3] + hw) continue; for (let i = 1; i < p.length; i++) { const a = p[i - 1], c = p[i], dx = c[0] - a[0], dz = c[2] - a[2], t = ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz); if (t < -.02 || t > 1.02) continue; const d = Math.hypot(x - a[0] - dx * t, z - a[2] - dz * t); if (d < hw && Math.abs(a[1] + (c[1] - a[1]) * t - y) < dy) return true; } } return false; }
  private bbs: number[][] = []; private bbox(j: number) { return this.bbs[j] ??= this.edges[j].pts.reduce((b, p) => [Math.min(b[0], p[0]), Math.max(b[1], p[0]), Math.min(b[2], p[2]), Math.max(b[3], p[2])], [1e9, -1e9, 1e9, -1e9]); }
  deckMesh(e: RoadEdge, ei: number) {
    const p = e.pts, n = p.length, hw = e.width / 2, T = .9, BW = .45, BH = e.kind === 'roof' ? .7 : 1, v: number[] = [], ix: number[] = []; const nor = p.map((_, i) => { const a = i ? p[i - 1] : (this.edges.find((q, j) => j !== ei && q.b === e.a && q.deck === e.deck && q.kind === e.kind)?.pts.at(-2) ?? p[0]), b = i < n - 1 ? p[i + 1] : (this.edges.find((q, j) => j !== ei && q.a === e.b && q.kind === e.kind)?.pts[1] ?? p[n - 1]); let dx = b[0] - a[0], dz = b[2] - a[2]; const L = Math.hypot(dx, dz) || 1; return [-dz / L, dx / L]; });
    const L = new Uint8Array(n), R = new Uint8Array(n); for (let i = 0; i < n - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2, mz = (p[i][2] + p[i + 1][2]) / 2, [nx, nz] = nor[i]; const open = (o: number) => this.hitsRoad(mx + nx * o, my, mz + nz * o, ei, 1.6) || this.hitsRoad(p[i][0] + nx * o, p[i][1], p[i][2] + nz * o, ei, 1.6) || this.hitsRoad(p[i + 1][0] + nor[i + 1][0] * o, p[i + 1][1], p[i + 1][2] + nor[i + 1][1] * o, ei, 1.6); L[i] = open(-hw - .2) ? 0 : 1; R[i] = open(hw + .2) ? 0 : 1; }
    this.barriers[ei] = { L, R }; const V = (i: number, o: number, y: number) => { v.push(p[i][0] + nor[i][0] * o, p[i][1] + y, p[i][2] + nor[i][1] * o); return v.length / 3 - 1; }; const Q = (a: number, b: number, c: number, d: number) => ix.push(a, b, c, a, c, d);
    for (let i = 0; i < n - 1; i++) { const j = i + 1; Q(V(i, -hw, 0), V(i, hw, 0), V(j, hw, 0), V(j, -hw, 0)); Q(V(i, hw, -T), V(i, -hw, -T), V(j, -hw, -T), V(j, hw, -T)); for (const s of [-1, 1]) { const on = (s < 0 ? L : R)[i]; if (on) { const a = s * hw, b = s * (hw + BW); Q(V(i, a, 0), V(i, a, BH), V(j, a, BH), V(j, a, 0)); Q(V(i, a, BH), V(i, b, BH), V(j, b, BH), V(j, a, BH)); Q(V(i, b, BH), V(i, b, -T), V(j, b, -T), V(j, b, BH)); for (const m of [i, j]) { const w = m === i ? i - 1 : j; if (w < 0 || w >= n - 1 || !(s < 0 ? L : R)[w]) Q(V(m, a, 0), V(m, b, 0), V(m, b, BH), V(m, a, BH)); } } else Q(V(i, s * hw, 0), V(i, s * hw, -T), V(j, s * hw, -T), V(j, s * hw, 0)); } }
    this.meshes.push({ v: new Float32Array(v), i: new Uint32Array(ix), surf: e.kind === 'roof' ? Surf.Steel : Surf.Asphalt, look: 'deck' });
    // columns
    let acc = 13; for (let i = 1; i < n - 1; i++) { acc += Math.hypot(p[i][0] - p[i - 1][0], p[i][2] - p[i - 1][2]); if (acc < 27) continue; const g = this.hAt(p[i][0], p[i][2]); const dq = this.drainAt(p[i][0], p[i][2]); if (p[i][1] - g < 4 || (dq && dq.d < 13)) { continue; } if (this.hitsRoad(p[i][0], p[i][1] - 50, p[i][2], ei, 48, 2.6)) { acc -= 6; continue; } if (e.kind === 'roof' && this.busy(p[i][0], p[i][2], 0, 3, 3)) continue; acc = 0; const h = p[i][1] - T - g; this.cyls.push({ x: p[i][0], /* one metre into the ground, and only just into the underside of the deck */ y: g + (h + T * .3 - 1) / 2, z: p[i][2], r: e.width > 12 ? 1.6 : 1.1, hy: (h + T * .3 + 1) / 2 }); this.items.push({ k: 'column', x: p[i][0], y: g, z: p[i][2], yaw: yawOf(nor[i][0], nor[i][1]), w: e.width, h, d: e.width > 12 ? 3.2 : 2.2, c: e.kind === 'roof' ? 1 : 0, s: i }); }
  }
  // ---------- masks ----------
  stroke(ax: number, az: number, bx: number, bz: number, R: number, f: (k: number, d: number) => void) { const i0 = Math.max(0, Math.floor((Math.min(ax, bx) - R + HALF) / SS)), i1 = Math.min(MS - 1, Math.floor((Math.max(ax, bx) + R + HALF) / SS)), j0 = Math.max(0, Math.floor((Math.min(az, bz) - R + HALF) / SS)), j1 = Math.min(MS - 1, Math.floor((Math.max(az, bz) + R + HALF) / SS)), dx = bx - ax, dz = bz - az, L = dx * dx + dz * dz || 1; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = -HALF + (i + .5) * SS, z = -HALF + (j + .5) * SS; let u = ((x - ax) * dx + (z - az) * dz) / L; u = u < 0 ? 0 : u > 1 ? 1 : u; const d = Math.hypot(x - ax - dx * u, z - az - dz * u); if (d <= R) f(j * MS + i, d); } }
  rect(x: number, z: number, yaw: number, w: number, d: number, f: (k: number) => void) { const c = Math.cos(yaw), s = Math.sin(yaw), hw = w / 2, hd = d / 2, ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd; const i0 = Math.max(0, Math.floor((x - ex + HALF) / SS)), i1 = Math.min(MS - 1, Math.floor((x + ex + HALF) / SS)), j0 = Math.max(0, Math.floor((z - ez + HALF) / SS)), j1 = Math.min(MS - 1, Math.floor((z + ez + HALF) / SS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = -HALF + (i + .5) * SS - x, dz = -HALF + (j + .5) * SS - z; if (Math.abs(dx * c - dz * s) <= hw && Math.abs(dx * s + dz * c) <= hd) f(j * MS + i); } }
  /** mark ground as taken. bit 1 road, 2 building/solid, 4 under a deck, 8 open space nobody may build on */
  reserve(x: number, z: number, yaw: number, w: number, d: number, bit = 8) { this.rect(x, z, yaw, w, d, k => { this.occ[k] |= bit; }); }
  busy(x: number, z: number, yaw: number, w: number, d: number, mask = 15) { let b = false; this.rect(x, z, yaw, w, d, k => { if (this.occ[k] & mask) b = true; }); return b; }
  /** surface patch for physics + ground painting */
  area(x: number, z: number, yaw: number, w: number, d: number, surf: Surf, col?: number, over = false) { this.rect(x, z, yaw, w, d, k => { if (over || !(this.occ[k] & 1)) this.surf[k] = surf; }); this.areas.push({ x, z, hx: w / 2, hz: d / 2, yaw, surf, col }); }
  // ---------- solids ----------
  box(x: number, y: number, z: number, hx: number, hy: number, hz: number, yaw = 0, surf?: Surf, q?: [number, number, number, number]) { const b: ColBox = { x, y, z, hx, hy, hz }; if (yaw) b.yaw = yaw; if (surf !== undefined) b.surf = surf; if (q) b.q = q; this.boxes.push(b); return b; }
  cyl(x: number, y0: number, z: number, r: number, h: number) { this.cyls.push({ x, y: y0 + h / 2, z, r, hy: h / 2 }); }
  /** box given in the local frame of an item-like frame (origin on the ground, yaw, lean about base) */
  lbox(f: { x: number; y: number; z: number; yaw: number; rx?: number; rz?: number }, x: number, y: number, z: number, hx: number, hy: number, hz: number, ry = 0, rx = 0, rz = 0, surf?: Surf) { const q = new Quaternion().setFromEuler(new Euler(0, f.yaw, 0)).multiply(new Quaternion().setFromEuler(new Euler(f.rx ?? 0, 0, f.rz ?? 0))); const p = new Vector3(x, y, z).applyQuaternion(q); if (!f.rx && !f.rz && !rx && !rz) return this.box(f.x + p.x, f.y + p.y, f.z + p.z, hx, hy, hz, f.yaw + ry, surf); q.multiply(new Quaternion().setFromEuler(new Euler(rx, ry, rz))); return this.box(f.x + p.x, f.y + p.y, f.z + p.z, hx, hy, hz, 0, surf, [q.x, q.y, q.z, q.w]); }
  /** local-space mesh placed in the world */
  mesh(x: number, y: number, z: number, yaw: number, v: number[], i: number[], surf: Surf, look: string, col?: number) { const c = Math.cos(yaw), s = Math.sin(yaw), o = new Float32Array(v.length); for (let k = 0; k < v.length; k += 3) { o[k] = x + v[k] * c + v[k + 2] * s; o[k + 1] = y + v[k + 1]; o[k + 2] = z - v[k] * s + v[k + 2] * c; } this.meshes.push({ v: o, i: new Uint32Array(i), surf, look, col }); }
  /** kicker/launch ramp rising towards local -Z; registers a stunt ramp at the lip. curve>0 bends upward. */
  ramp(x: number, z: number, yaw: number, w: number, len: number, h: number, name: string, o: { look?: string; y?: number; curve?: number; surf?: Surf; col?: number; noStunt?: boolean } = {}) {
    const y = o.y ?? this.hAt(x, z), n = 6, v: number[] = [], ix: number[] = [], cu = o.curve ?? .25; for (let i = 0; i <= n; i++) { const t = i / n, zz = len / 2 - len * t, yy = h * (t * (1 - cu) + cu * t * t); v.push(-w / 2, yy + .02, zz, w / 2, yy + .02, zz, -w / 2, -1, zz, w / 2, -1, zz); if (i) { const b = (i - 1) * 4, c = i * 4; ix.push(b, b + 1, c + 1, b, c + 1, c, b, c, c + 2, b, c + 2, b + 2, b + 1, c + 3, c + 1, b + 1, b + 3, c + 3); } } const e = n * 4; ix.push(e, e + 1, e + 3, e, e + 3, e + 2);
    this.mesh(x, y, z, yaw, v, ix, o.surf ?? Surf.Steel, o.look ?? 'ramp', o.col); const c = Math.cos(yaw), s = Math.sin(yaw); if (!o.noStunt) this.ramps.push({ x: x - s * len / 2, y: y + h, z: z - c * len / 2, yaw, name }); this.reserve(x, z, yaw, w + 1, len + 1, 2); this.reserve(x - s * len, z - c * len, yaw, w, len * 2.4);
  }
  spot(id: string, x: number, z: number, yaw = 0, o: { y?: number; r?: number; note?: string } = {}) { const s: Spot = { id, x, y: o.y ?? 0, z, yaw }; if (o.r) s.r = o.r; if (o.note) s.note = o.note; this.spots.push(s); if (o.y === undefined) this.late.push(() => { s.y = this.hAt(x, z); }); return s; }
  type(t: PropType) { return this.propTypes.push(t) - 1; }
  tid(id: string) { let i = this.ptIx[id]; if (i === undefined) { i = this.propTypes.findIndex(t => t.id === id); if (i < 0) throw Error('no prop ' + id); this.ptIx[id] = i; } return i; }
  /** y is worked out from the ground at the end; dy lifts it (stacks). absY = base height on a roof/deck */
  prop(id: string, x: number, z: number, yaw = 0, dy = 0, v?: number, absY?: number) { const t = this.tid(id), p: Prop & { v?: number } = { t, x, y: 0, z, yaw }; if (v !== undefined) p.v = v; this.props.push(p); this.late.push(() => { p.y = (absY ?? this.hAt(x, z)) + this.propTypes[t].hy + dy + .01; }); return this.props.length - 1; }
  item(k: string, x: number, z: number, yaw: number, w: number, h: number, d: number, o: Partial<Item> & { abs?: number } = {}) { const it: Item = { k, x, y: 0, z, yaw, w, h, d, c: this.rng.int(0, 7), s: this.rng.int(1, 9999), ...o }; if (o.abs !== undefined) it.y = o.abs; else this.late.push(() => { it.y = this.hAt(x, z); }); this.items.push(it); return it; }
  crate(id: string, x: number, z: number, how: CrateSpot['how'], stage: number, hint: string, y?: number) { const c: CrateSpot = { id, x, y: y ?? 0, z, how, stage, hint }; this.crates.push(c); this.late.push(() => { c.y = (y ?? this.hAt(x, z)) + .6; }); this.reserve(x, z, 0, 4, 4); }
}
export function gridH(H: Float32Array, x: number, z: number) { let u = (x + HALF) / CS, v = (z + HALF) / CS; const i = u < 0 ? 0 : u > N - 1.001 ? N - 2 : Math.floor(u), j = v < 0 ? 0 : v > N - 1.001 ? N - 2 : Math.floor(v); u = clamp(u - i); v = clamp(v - j); const k = j * N + i, a = H[k], b = H[k + 1], c = H[k + N], d = H[k + N + 1]; return u + v <= 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v); }
const lookup = (S: number[], Y: number[], s: number) => { let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; return lerp(Y[i], Y[i + 1], clamp((s - S[i]) / (S[i + 1] - S[i] || 1))); };
/** Centripetal Catmull-Rom through control points, resampled at about `step`. at[k] = sample index of control k */
export function spline(C: number[][], step: number, closed: boolean) {
  const n = C.length, pts: number[][] = [], at: number[] = []; const G = (i: number) => closed ? C[(i + n) % n] : i < 0 ? [2 * C[0][0] - C[1][0], 2 * C[0][1] - C[1][1]] : i >= n ? [2 * C[n - 1][0] - C[n - 2][0], 2 * C[n - 1][1] - C[n - 2][1]] : C[i];
  const m = closed ? n : n - 1; for (let k = 0; k < m; k++) { const a = G(k - 1), b = G(k), c = G(k + 1), d = G(k + 2); const T = (p: number[], q: number[]) => Math.max(.01, Math.sqrt(Math.hypot(p[0] - q[0], p[1] - q[1]))); const t0 = 0, t1 = t0 + T(a, b), t2 = t1 + T(b, c), t3 = t2 + T(c, d); const ev = (t: number, x: number) => { const A1 = (t1 - t) / (t1 - t0) * a[x] + (t - t0) / (t1 - t0) * b[x], A2 = (t2 - t) / (t2 - t1) * b[x] + (t - t1) / (t2 - t1) * c[x], A3 = (t3 - t) / (t3 - t2) * c[x] + (t - t2) / (t3 - t2) * d[x], B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2, B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; return (t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2; };
    const L = Math.hypot(c[0] - b[0], c[1] - b[1]), s = Math.max(1, Math.round(L * 1.03 / step)); at.push(pts.length); for (let i = 0; i < s; i++) { const t = t1 + (t2 - t1) * i / s; pts.push([ev(t, 0), ev(t, 1)]); } }
  if (closed) pts.push([C[0][0], C[0][1]]); else { at.push(pts.length); pts.push([C[n - 1][0], C[n - 1][1]]); }
  return { pts, at };
}
