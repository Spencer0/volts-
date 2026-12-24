/** The town of Standstill as data. Deterministic, no DOM: buildLayout() feeds both the physics and the view. */
import { HALF, Surf, District, Layout } from './types';
import { Builder, World, N, MS, SS, CS, gridH, shore, Item, SignPlace } from './layout_core';
import { propTypes } from './layout_props';
import { buildRoads } from './layout_roads';
import { garage, mile, estates, toomuch } from './layout_town';
import { lake, knot, heap, layover, downtown, country } from './layout_town2';
import { fill, crates, boundary } from './layout_fill';
export type { World, Item, SignPlace };
export const DISTRICTS: Layout['districts'] = [{ id: 'estates', name: 'Perfectly Fine Estates', x: -800, z: 60, r: 300 }, { id: 'strip', name: 'The Golden Mile-and-a-Bit', x: 0, z: 40, r: 380 }, { id: 'toomuch', name: 'Too Much', x: 820, z: 20, r: 270 }, { id: 'lake', name: 'Lake Adequate', x: 400, z: 760, r: 420 }, { id: 'knot', name: 'The Knot', x: 0, z: -740, r: 300 }, { id: 'heap', name: 'Heap Hills', x: 820, z: -760, r: 340 }, { id: 'layover', name: 'Layover Field', x: -790, z: -790, r: 320 }, { id: 'downtown', name: 'Civic Quarter', x: -540, z: 830, r: 270 }];
export function buildLayout(): World {
  const b = new Builder(); propTypes(b); buildRoads(b); b.flatten(); b.carveDrain(); b.finishRoads();
  garage(b); toomuch(b); downtown(b); mile(b); estates(b); lake(b); knot(b); heap(b); layover(b); country(b); fill(b); boundary(b); crates(b); for (const f of b.late) f();
  for (const e of b.edges) if (!e.deck && e.kind !== 'drain') for (const p of e.pts) p[1] = b.hAt(p[0], p[2]); b.nodes.forEach((n, i) => { const e = b.edges.find(e => (e.a === i || e.b === i)); if (e && !b.edges.some(q => (q.a === i || q.b === i) && q.deck)) n.y = b.hAt(n.x, n.z); });
  return { n: N, heights: b.H, m: MS, surf: b.surf, boxes: b.boxes, meshes: b.meshes, cyls: b.cyls, propTypes: b.propTypes, props: b.props, spots: b.spots, pools: b.pools, nodes: b.nodes, edges: b.edges, lamps: b.lamps, ramps: b.ramps, crates: b.crates, districts: DISTRICTS, items: b.items, signs: b.signs, paints: b.paints, drain: b.drain, barriers: b.barriers, bulbs: b.bulbs, areas: b.areas, roadLock: b.lock, lampProp: new Int32Array(b.lampProp), nodeIds: b.nid };
}
/** Terrain height: exact match for Rapier's heightfield (cells split along the x+1,z -> x,z+1 diagonal). Drain and pools have their own floor meshes above it. */
export const heightAt = (L: Layout, x: number, z: number) => gridH(L.heights, x, z);
export function surfAt(L: Layout, x: number, z: number): Surf { const i = Math.floor((x + HALF) / SS), j = Math.floor((z + HALF) / SS); return i < 0 || j < 0 || i >= L.m || j >= L.m ? Surf.Grass : L.surf[j * L.m + i]; }
export function waterLevel(L: Layout, x: number, z: number): number { for (const p of L.pools) if (Math.abs(x - p.x) <= p.hx && Math.abs(z - p.z) <= p.hz) return p.level; return x > -20 && z > 430 && shore(x, z) < 42 && heightAt(L, x, z) < 0 ? 0 : -Infinity; }
/** Which district is this? Nearest centre by radius; null in open country. */
export function districtAt(L: Layout, x: number, z: number): District | null { let b: District | null = null, k = 1.12; for (const d of L.districts) { const q = Math.hypot(x - d.x, z - d.z) / d.r; if (q < k) { k = q; b = d.id; } } return b; }
void CS;
