/** Every part as a hand-designed procedural model. Families live in partMeshes_*.ts. */
import { GB, M } from './kit';
import { PM, PartMesh, AnimNode, AnimKind, Maker } from './partMeshes_kit';
import body, { matLook } from './partMeshes_body';
import seat from './partMeshes_seat';
import wheel0 from './partMeshes_wheel';
import { restyle } from './partMeshes_wheelstyles';
import { style, onStyle } from '../core/style';
import snow, { wheels as snowWheels } from './partMeshes_snow';
import engine from './partMeshes_engine';
import air from './partMeshes_air';
import motion from './partMeshes_motion';
import cargo from './partMeshes_cargo';
import weapon from './partMeshes_weapon';
export type { PartMesh, AnimNode, AnimKind };
const wheel: Record<string, Maker> = { ...wheel0, ...snowWheels };
const MAKERS: Record<string, Maker> = { ...body, ...seat, ...wheel, ...engine, ...air, ...motion, ...cargo, ...weapon, ...snow };
const cache = new Map<string, PartMesh>();
onStyle('wheels', () => { for (const k of cache.keys()) if (k.split('|')[0] in wheel) cache.delete(k); });
/** Cached per id + material. Never mutate the result. Material `x+p` is the same skin with its main faces flagged M.PAINT. */
export function partMesh(id: string, mat = 'ply'): PartMesh {
  const k = id + '|' + mat; let r = cache.get(k); if (r) return r;
  const p = new PM(), mk = id in wheel0 ? restyle(id, wheel0[id], style('wheels')) : MAKERS[id]; if (mk) mk(p, p.base, mat); else p.base.col(0xff00ff, M.GLOW).box(.6, .6, .6);
  r = { base: p.base, nodes: p.nodes, fx: p.fx }; cache.set(k, r); return r;
}
/** Look of each body material. */
export function matColour(mat: string): { col: number; code: number } { return matLook(mat); }
/** Glass (code M.GLASS) wants a transparent material: split a buffer into its solid and glass triangles. */
export function splitGlass(g: GB): { solid: GB; glass: GB } {
  const solid = new GB(), glass = new GB(); solid.p = g.p; solid.n = g.n; solid.c = g.c; const map = new Map<number, number>();
  for (let i = 0; i < g.ix.length; i += 3) { if (g.c[g.ix[i] * 4 + 3] !== M.GLASS) { solid.ix.push(g.ix[i], g.ix[i + 1], g.ix[i + 2]); continue; } for (let k = 0; k < 3; k++) { const v = g.ix[i + k]; let q = map.get(v); if (q === undefined) { q = glass.p.length / 3; map.set(v, q); glass.p.push(g.p[v * 3], g.p[v * 3 + 1], g.p[v * 3 + 2]); glass.n.push(g.n[v * 3], g.n[v * 3 + 1], g.n[v * 3 + 2]); glass.c.push(g.c[v * 4], g.c[v * 4 + 1], g.c[v * 4 + 2], g.c[v * 4 + 3]); } glass.ix.push(q); } }
  return { solid, glass };
}
