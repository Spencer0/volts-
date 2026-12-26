/** The dense layer: some two hundred hand-designed places set into the gaps of the map after everything else is built, so nothing that was there moves.
 *  A place may stand where the filler put a dull house; that house, its garden and its trees are then taken away again. Positions come from dense_sites.ts. */
import { Builder, Sight, Bit, World, mereShore, seaShore } from './layout_core';
import { loc } from './layout_town';
import { Surf } from './types';
import { SIGNS } from './signs';
import { SolidPen, Folk, Place, Sign } from './dense_pen';
import { PLACES } from './dense_places';
import { SITES } from './dense_sites';
import { DENSE_PROPS } from './dense_props';
import { GROUNDS } from './dense_ground';
import { GROUND } from './dense_ground_sites';
import { spans } from './dense_over';
export interface Was { items: number; boxes: number; cyls: number; props: number; paints: number; occ: Uint8Array }
interface Lot { x: number; z: number; yaw: number; w: number; d: number }
/** do two turned rectangles overlap? */
export function overlap(a: Lot, b: Lot, grow = 0) { for (const [p, q] of [[a, b], [b, a]]) for (const k of [0, 1]) { const c = Math.cos(p.yaw), s = Math.sin(p.yaw), ax = k ? [s, c] : [c, -s]; const h = (r: Lot) => { const c = Math.cos(r.yaw), s = Math.sin(r.yaw); return Math.abs((c * ax[0] - s * ax[1])) * r.w / 2 + Math.abs((s * ax[0] + c * ax[1])) * r.d / 2; }; if (Math.abs((b.x - a.x) * ax[0] + (b.z - a.z) * ax[1]) > h(p) + h(q) + grow) return false; } return true; }
export const inside = (l: Lot, x: number, z: number, m = 0) => { const c = Math.cos(l.yaw), s = Math.sin(l.yaw), dx = x - l.x, dz = z - l.z; return Math.abs(dx * c - dz * s) < l.w / 2 + m && Math.abs(dx * s + dz * c) < l.d / 2 + m; };
let LOT = 0;
/** open ground where a job is fought: the dense layer stays out, shape of the land included. [x, z, radius] */
export const ARENAS: [number, number, number][] = [[-566, 1012, 72] /* the finale's last space */, [-578, 800, 55] /* the founders */, [-860, 68, 60] /* bin day */, [214, -225, 45] /* bowling */, [-20, 38, 70] /* the pigeon's end of the Mile */];
export const arena = (x: number, z: number, r = 0) => ARENAS.some(a => Math.hypot(a[0] - x, a[1] - z) < a[2] + r);
/** anything written down before the second lake and the sea were dug stays out of them */
const wet = (x: number, z: number, r: number) => Math.min(mereShore(x, z), seaShore(x, z)) < r + 2;
export function dense(b: Builder, was: Was): Pick<World, 'sights' | 'bits' | 'folk' | 'panels'> {
  LOT = 0; for (const t of DENSE_PROPS) b.type(t); const panels: World['panels'] = []; const sights: Sight[] = [], bits: Bit[] = [], folk: Folk[] = []; const lots = PLACES.filter(p => SITES[p.id] && !arena(SITES[p.id][0], SITES[p.id][1]) && !wet(SITES[p.id][0], SITES[p.id][1], Math.hypot(p.w, p.d) / 2)).map(p => { const [x, z, yaw] = SITES[p.id]; return { p, x, z, yaw, w: p.w, d: p.d }; });
  /* the ground between the roads only ever moves trees */ const cells = new Map<number, Lot[]>(), ck = (x: number, z: number) => Math.floor(x / 32) * 4096 + Math.floor(z / 32); for (const [id, x, z, yaw, , up] of GROUND) { if (up !== undefined) continue; const l = { x, z, yaw, w: GROUNDS[id].w, d: GROUNDS[id].d }, k = ck(x, z); (cells.get(k) ?? cells.set(k, []).get(k)!).push(l); } const field = (x: number, z: number, m: number) => { for (const i of [-4097, -4096, -4095, -1, 0, 1, 4095, 4096, 4097]) for (const l of cells.get(ck(x, z) + i) ?? []) if (inside(l, x, z, m)) return true; return false; };
  // ---- make room
  /* a ramp needs a clear run at it and somewhere to land */ const runs: Lot[] = lots.filter(l => l.p.act?.k === 'jump').map(l => ({ ...l, w: l.w + 84, d: 5.5 }));
  const gone: Lot[] = []; const near = (x: number, z: number, r: number) => lots.filter(l => Math.hypot(l.x - x, l.z - z) < r + Math.hypot(l.w, l.d) / 2); b.items = b.items.filter((it, i) => { if (i < was.items || it.k === 'hedgewall') return true; const L = near(it.x, it.z, Math.hypot(it.w, it.d) / 2 + 2); const t = it.k === 'tree'; if (t && (runs.some(l => inside(l, it.x, it.z, 1)) || field(it.x, it.z, 1.6))) return false; if (!L.length) return true; if (!L.some(l => t ? inside(l, it.x, it.z, 1.4) : overlap(l, it, .4))) return true; if (!t) gone.push({ x: it.x, z: it.z, yaw: it.yaw, w: it.w, d: it.d }); return false; });
  const plot = gone.filter(g => g.w > 6).map(g => { const [x, z] = loc(g, 0, -4); return { ...g, x, z, w: g.w + 4, d: g.d + 9 }; }); const clear = (x: number, z: number, m = .5) => lots.some(l => inside(l, x, z, m)) || gone.some(g => inside(g, x, z, .3));
  const keep: number[] = []; const map = new Map<number, number>(); b.props.forEach((p, i) => { const lamp = b.propTypes[p.t].id === 'lamp'; if (i >= was.props && !(p as any).sign && (clear(p.x, p.z, lamp ? -.2 : .6) || !lamp && runs.some(l => inside(l, p.x, p.z, .4)) || !lamp && plot.some(g => inside(g, p.x, p.z)))) return; map.set(i, keep.length); keep.push(i); }); b.props = keep.map(i => b.props[i]); b.lampProp = b.lampProp.filter(i => map.has(i)).map(i => map.get(i)!); b.lamps = b.lamps.filter(l => { const p = (l as any).prop; if (p === undefined) return true; if (!map.has(p)) return false; (l as any).prop = map.get(p); return true; });
  b.paints = b.paints.filter((p, i) => i < was.paints || !(clear(p.x, p.z) || plot.some(g => inside(g, p.x, p.z))));
  b.late.push(() => { b.boxes = b.boxes.filter((q, i) => i < was.boxes || Math.max(q.hx, q.hz) > 60 || !clear(q.x, q.z)); b.cyls = b.cyls.filter((q, i) => i < was.cyls || !clear(q.x, q.z, .5 + q.r) && !(q.r < 1.2 && (runs.some(l => inside(l, q.x, q.z, 1)) || field(q.x, q.z, 1.6)))); });
  // ---- build
  for (const { p, x, z, yaw } of lots) { const f = { x, z, yaw }; if (p.set === 'perch') { const top = ledge(b, f, p.w, p.d); b.reserve(x, z, yaw, p.w, p.d, 2); b.late.push(() => raise(b, p, x, top, z, yaw, sights, bits, folk, panels)); continue; } const a = loc(f, 0, -p.d / 2), y = (b.hAt(x, z) + b.hAt(a[0], a[1])) / 2; b.pad(x, z, yaw, p.w + 1, p.d + 1, y, 7); b.reserve(x, z, yaw, p.w + 1, p.d + 1, 2); b.late.push(() => raise(b, p, x, b.hAt(x, z), z, yaw, sights, bits, folk, panels)); }
  const wide = runoff(b); for (const [id, x, z, yaw, seed, up] of GROUND) { const p = GROUNDS[id]; if (arena(x, z) || up === undefined && wet(x, z, Math.hypot(p.w, p.d) / 2)) continue; if (up === undefined && wide(p, x, z, yaw, seed)) continue; /* on a raised road */ if (up !== undefined) { b.late.push(() => raise(b, p, x, up, z, yaw, [], [], folk, panels, seed)); continue; } b.pad(x, z, yaw, p.w, p.d, b.hAt(x, z), 5); b.late.push(() => raise(b, p, x, b.hAt(x, z), z, yaw, [], [], folk, panels, seed)); }
  b.late.push(() => spans(b, panels, sights, () => LOT++));
  return { sights, bits, folk, panels };
}
/** room to run wide: nothing solid from the ground patches close beside a fast road, and more of it beside the Ring Road, which gets raced on */
function runoff(b: Builder) {
  const segs: number[][] = []; for (const e of b.edges) if (!e.deck && (e.kind === 'avenue' || e.kind === 'highway')) { const need = e.width / 2 + (e.name === 'The Ring Road' ? 6 : 4); for (let i = 1; i < e.pts.length; i++) segs.push([e.pts[i - 1][0], e.pts[i - 1][2], e.pts[i][0], e.pts[i][2], need]); }
  const close = (x: number, z: number, r: number) => segs.some(([ax, az, cx, cz, need]) => { const dx = cx - ax, dz = cz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return Math.hypot(ax + dx * t - x, az + dz * t - z) - r < need; });
  return (p: Place, x: number, z: number, yaw: number, seed: number) => { if (!close(x, z, Math.hypot(p.w, p.d) / 2)) return false; const S = new SolidPen({ sign: () => { }, prop: () => { }, folk: () => { }, ramp: () => { }, floor: () => { } }, x, 0, z, yaw); S.seed = seed; p.draw(S); return S.cyls.some(q => close(q.x, q.z, q.r)) || S.boxes.some(q => q.hy >= .2 && close(q.x, q.z, Math.min(q.hx, q.hz))); };
}
/** the height of a perch: a hand above its highest corner */
export const ledge = (b: Builder, f: { x: number; z: number; yaw: number }, w: number, d: number) => { let m = -1e9; for (const u of [-.5, 0, .5]) for (const v of [-.5, 0, .5]) { const q = loc(f, u * w, v * d); m = Math.max(m, b.hAt(q[0], q[1])); } return m + .12; };
function raise(b: Builder, p: Place, x: number, y: number, z: number, yaw: number, sights: Sight[], bits: Bit[], folk: Folk[], panels: World['panels'], seed = seedOf(p.id)) {
  let n = 0; const S = new SolidPen({
    sign: (s, w, h) => { const id = `z_${p.id}_${n++}`; if (!SIGNS.some(q => q.id === id)) SIGNS.push({ id, ...s } as Sign); used.push(id); if (!panels.some(q => q.id === id)) panels.push({ id, w, h }); }, prop: (id, X, Z, Y, dy, v) => { b.prop(id, X, Z, Y, dy, v); }, folk: q => { folk.push(q); },
    ramp: (name, X, Z, Y, w, len, h, yy, o) => { b.ramp(X, Z, Y, w, len, h, name, { ...o, y: yy }); }, floor: (X, Z, Y, w, d, surf, col) => b.area(X, Z, Y, w, d, surf, col)
  }, x, y, z, yaw); const used: string[] = []; S.seed = seed; p.draw(S); const lot = LOT++; for (const q of S.boxes) b.boxes.push({ ...q, lot }); for (const q of S.cyls) b.cyls.push({ ...q, lot }); for (const m of S.meshes) b.meshes.push({ ...m, look: 'none', lot });
  b.items.push({ k: 'place', x, y, z, yaw, w: p.w, h: S.top, d: p.d, c: 0, s: S.seed, o: { id: p.id, signs: used, still: !S.moving } }); sights.push({ k: p.id, x, z, h: S.top, r: Math.max(p.w, p.d) / 2 }); if (p.act) bits.push({ ...p.act, id: p.id, x, y, z, yaw, w: p.w, d: p.d });
}
export const seedOf = (id: string) => { let h = 7; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 9973; return h; };
void Surf;
