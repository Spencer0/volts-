/** Models for loose things that are neither street furniture nor vehicles: crates, cargo, shots that stay about. */
import * as T from 'three';
import { GB, M } from './kit';
import { uber } from './material';
import { ITEM_LOOKS } from './itemLooks';
import { splitGlass } from './partMeshes';
import type { Thing } from '../sim/phys';
let mat: T.Material | null = null, glass: T.Material | null = null; const panes = new Map<string, T.BufferGeometry>(); const geos = new Map<string, T.BufferGeometry>();
type F = (g: GB, x: number, y: number, z: number) => void;
export const LOOKS: Record<string, F> = {
  rwcrate: (g, x, y, z) => { g.col(0xc98f4e, M.WOOD).box(x * 1.86, y * 1.86, z * 1.86, 0, 0, 0, .03); g.col(0x9a6534, M.WOOD); for (const s of [-1, 1]) for (const t of [-1, 1]) { g.box(x * 2, .1, .12, 0, s * (y - .05), t * (z - .05), .02); g.box(.12, y * 2, .1, s * (x - .05), 0, t * (z - .05), .02); g.box(.12, .1, z * 2, s * (x - .05), t * (y - .05), 0, .02); } g.col(0xe5402f, M.PLASTIC).box(x * 1.2, y * .5, .03, 0, 0, z * .95, .01).box(x * 1.2, y * .5, .03, 0, 0, -z * .95, .01); g.col(0xffe14a, M.GLOW).box(x * .5, .02, .5 * z, 0, y * .95, 0, 0); },
  wreckball: (g, x) => { g.col(0x4a4f5a, M.METAL).sphere(x * .98).col(0x7a858f, M.CHROME).torus(.16, .05, 0, x * 1.02, 0, 'x', 12, 6); },
};
export function itemModel(t: Thing): T.Object3D | null { const va = typeof t.data?.v === 'number' ? t.data.v | 0 : 0, k = t.id + '|' + va + '|' + t.hx.toFixed(2) + '|' + t.hy.toFixed(2) + '|' + t.hz.toFixed(2); let g = geos.get(k); if (!g) { const b = new GB(); const f = LOOKS[t.id], q = ITEM_LOOKS[t.id]; if (f) f(b, t.hx, t.hy, t.hz); else if (q) q(b, t.hx, t.hy, t.hz, va < 0 ? 0 : va); else if (t.round === 'ball') b.col(0xf7b32b, M.PLASTIC).sphere(t.hx); else if (t.round === 'cyl') b.col(0x37b8dc, M.PLASTIC).cyl(t.hx, t.hy * 2, 0, 0, 0, 'y', 14); else b.col(0xf7b32b, M.PLASTIC).box(t.hx * 2, t.hy * 2, t.hz * 2, 0, 0, 0, .05).col(0xe5402f, M.PLASTIC).box(t.hx * 2.02, t.hy * .4, t.hz * 2.02, 0, 0, 0, .02); const s = splitGlass(b); g = s.solid.build(); geos.set(k, g); if (s.glass.tris) panes.set(k, s.glass.build()); } mat ??= uber({ sway: false, detail: .4, key: 'item' }); const m = new T.Mesh(g, mat); m.castShadow = m.receiveShadow = true; const w = panes.get(k); if (w) { glass ??= uber({ sway: false, detail: 0, transparent: true, opacity: .8, key: 'itemglass' }); m.add(new T.Mesh(w, glass)); } return m; }
