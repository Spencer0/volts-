/** The town of Standstill as data. Deterministic, no DOM: buildLayout() feeds both the physics and the view. */
import { HALF, Surf, District, Layout } from './types';
import { Builder, World, N, MS, SS, CS, gridH, shore, Item, SignPlace } from './layout_core';
import { propTypes } from './layout_props';
import { buildRoads } from './layout_roads';
import { garage, mile, estates, toomuch } from './layout_town';
import { lake, knot, heap, layover, downtown, country } from './layout_town2';
import { waters } from './layout_coast';
import { fill, crates, boundary } from './layout_fill';
import { dense, Was } from './layout_dense';
import { buildSnow, snowH, snowSurf, inSnow, SX } from './snow';
export type { World, Item, SignPlace };
export const DISTRICTS: Layout['districts'] = [{ id: 'estates', name: 'Perfectly Fine Estates', x: -800, z: 60, r: 300 }, { id: 'strip', name: 'The Golden Mile-and-a-Bit', x: 0, z: 40, r: 380 }, { id: 'toomuch', name: 'Too Much', x: 820, z: 20, r: 270 }, { id: 'lake', name: 'Lake Adequate', x: 400, z: 760, r: 420 }, { id: 'knot', name: 'The Knot', x: 0, z: -740, r: 300 }, { id: 'heap', name: 'Heap Hills', x: 820, z: -760, r: 340 }, { id: 'layover', name: 'Layover Field', x: -790, z: -790, r: 320 }, { id: 'downtown', name: 'Civic Quarter', x: -540, z: 830, r: 270 }, { id: 'snow', name: 'Snowland (Seasonal)', x: SX, z: 0, r: 420 }];
/** Six metres of tarmac wedge wherever a bridge meets the ground, so nobody loses a wheel to a 20 cm lip. */
function aprons(b: Builder) { for (const e of b.edges) { if (!e.deck || e.kind === 'drain' || e.kind === 'roof') continue; const m = e.pts.length - 1; for (const [n, i, k] of [[e.a, 0, 1], [e.b, m, m - 1]]) { const o = b.edges.find(q => q !== e && !q.deck && q.kind !== 'dirt' && (q.a === n || q.b === n)); if (!o) continue; const p = e.pts[i]; if (p[1] - b.hAt(p[0], p[2]) < .06) continue; const q = e.pts[k]; let dx = p[0] - q[0], dz = p[2] - q[2]; const l = Math.hypot(dx, dz) || 1; dx /= l; dz /= l; const hw = Math.min(e.width, o.width) / 2, v: number[] = [], ix: number[] = [], NX = 6, NZ = 5; for (let j = 0; j <= NZ; j++) for (let c = 0; c <= NX; c++) { const t = j / NZ, s = t * 6 - .2, w = (c / NX * 2 - 1) * hw, x = p[0] + dx * s - dz * w, z = p[2] + dz * s + dx * w, g = b.hAt(x, z); v.push(x, j === NZ ? g - .02 : Math.max(g + .035, p[1] + (g - p[1]) * t), z); } for (let j = 0; j < NZ; j++) for (let c = 0; c < NX; c++) { const a = j * (NX + 1) + c, d = a + NX + 1; ix.push(a, a + 1, d, a + 1, d + 1, d); } /* wind so that up is up */ const P = (h: number) => [v[h * 3], v[h * 3 + 2]], A = P(ix[0]), B = P(ix[1]), C = P(ix[2]); if ((B[1] - A[1]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[1] - A[1]) < 0) for (let h = 0; h < ix.length; h += 3) { const s = ix[h + 1]; ix[h + 1] = ix[h + 2]; ix[h + 2] = s; } b.meshes.push({ v: new Float32Array(v), i: new Uint32Array(ix), surf: Surf.Asphalt, look: 'apron' }); } } }
/** everything up to and including the filler buildings; `was` remembers what the map looked like before the filler, for the dense layer and its site finder */
export function groundwork() {
  const b = new Builder(); propTypes(b); buildRoads(b); b.flatten(); b.carveDrain(); b.finishRoads();
  garage(b); toomuch(b); downtown(b); mile(b); estates(b); lake(b); knot(b); heap(b); layover(b); country(b); const was: Was = { items: b.items.length, boxes: b.boxes.length, cyls: b.cyls.length, props: b.props.length, paints: b.paints.length, occ: b.occ.slice() }; fill(b); boundary(b); crates(b); waters(b, was); return { b, was };
}
/** the arch in the yard behind the garage. It leads somewhere, once it has been paid */
export const PORTAL = { x: -212, z: 188 };
function portal(b: Builder) { const { x, z } = PORTAL, y = b.hAt(x, z); for (const s of [-1, 1]) b.boxes.push({ x: x + s * 7.6, y: y + 5, z, hx: 1.5, hy: 5, hz: 1.6, yaw: 0, surf: Surf.Concrete }); b.boxes.push({ x, y: y + 11.5, z, hx: 8, hy: 1.6, hz: 1.6, yaw: 0, surf: Surf.Concrete }); b.spots.push({ id: 'portal', x, y, z: z - 6, yaw: Math.PI, r: 7 }, { id: 'portal_out', x, y: b.hAt(x, z - 16), z: z - 16, yaw: 0 }); }
export function buildLayout(): World {
  const { b, was } = groundwork(); const D = dense(b, was);
  // nothing pokes up through a slip road
  for (const e of b.edges) if (e.deck && e.kind !== 'drain') for (const p of e.pts) { if (b.hAt(p[0], p[2]) < p[1] + .02) continue; const R = e.width / 2 + 3; for (let j = Math.ceil((p[2] - R + HALF) / CS); j <= (p[2] + R + HALF) / CS; j++) for (let i = Math.ceil((p[0] - R + HALF) / CS); i <= (p[0] + R + HALF) / CS; i++) { const k = j * N + i; if (b.H[k] > p[1] - .03) b.H[k] = Math.fround(p[1] - .03); } }
  for (const f of b.late) f();
  aprons(b); const snow = buildSnow(); b.boxes.push(...snow.boxes); b.cyls.push(...snow.cyls); b.meshes.push(...snow.meshes as typeof b.meshes); b.spots.push(...snow.spots); portal(b);
  for (const e of b.edges) if (!e.deck && e.kind !== 'drain') for (const p of e.pts) p[1] = b.hAt(p[0], p[2]); b.nodes.forEach((n, i) => { const e = b.edges.find(e => (e.a === i || e.b === i)); if (e && !b.edges.some(q => (q.a === i || q.b === i) && q.deck)) n.y = b.hAt(n.x, n.z); });
  return { snow, n: N, heights: b.H, m: MS, surf: b.surf, boxes: b.boxes, meshes: b.meshes, cyls: b.cyls, propTypes: b.propTypes, props: b.props, spots: b.spots, pools: b.pools, nodes: b.nodes, edges: b.edges, lamps: b.lamps, ramps: b.ramps, crates: b.crates, spikes: b.spikes, districts: DISTRICTS, items: b.items, signs: b.signs, paints: b.paints, drain: b.drain, barriers: b.barriers, bulbs: b.bulbs, areas: b.areas, roadLock: b.lock, lampProp: new Int32Array(b.lampProp), nodeIds: b.nid, ...D };
}
/** Terrain height: exact match for Rapier's heightfield (cells split along the x+1,z -> x,z+1 diagonal). Drain and pools have their own floor meshes above it. */
export const heightAt = (L: Layout, x: number, z: number) => L.snow && inSnow(x) ? snowH(L.snow, x, z) : gridH(L.heights, x, z);
export function surfAt(L: Layout, x: number, z: number): Surf { if (L.snow && inSnow(x)) return snowSurf(L.snow, x, z); const i = Math.floor((x + HALF) / SS), j = Math.floor((z + HALF) / SS); return i < 0 || j < 0 || i >= L.m || j >= L.m ? Surf.Grass : L.surf[j * L.m + i]; }
export function waterLevel(L: Layout, x: number, z: number): number { if (L.snow && inSnow(x)) return -Infinity; for (const p of L.pools) if (Math.abs(x - p.x) <= p.hx && Math.abs(z - p.z) <= p.hz) return p.level; return shore(x, z) < 42 && heightAt(L, x, z) < 0 ? 0 : -Infinity; }
/** Which district is this? Nearest centre by radius; null in open country. */
export function districtAt(L: Layout, x: number, z: number): District | null { let b: District | null = null, k = 1.12; for (const d of L.districts) { const q = Math.hypot(x - d.x, z - d.z) / d.r; if (q < k) { k = q; b = d.id; } } return b; }

