/** The moving parts of the workshop: see data/garage.ts for when each comes out. All of them hang from the ceiling and unfold out of it. */
import * as T from 'three';
import { M } from '../render/kit';
import { WB, join } from './view_core';
import { board } from './view_kit_base';
import type { Ctx } from './view_kits';
import type { World, Item } from './layout_core';
import { SPIKE_TIP, SPIKE_HX, SPIKE_HZ } from './types';
import { GARAGE, RigId, carFacts } from '../data/garage';
import type { Design } from '../sim/design';
const PI = Math.PI, CEIL = 9.15;
/** built in the garage's own frame: floor at y 0, middle of the room at x 0, z 0 */
const BUILD: Record<RigId, (g: WB, it: Item, cx: Ctx) => void> = {
  // the balloon rule, and what enforces it: spikes on hazard rails between the light fittings
  spikes: (g, it, cx) => {
    const lit = (x: number, z: number) => [-18, 0, 18].some(a => Math.abs(x - a) < 2.9) && [-10, 8].some(b => Math.abs(z - b) < .8);
    for (let r = 0; r < 13; r++) { const z = -SPIKE_HZ + .9 + r * 2.52; for (let i = 0; i < 28; i++) g.col(i % 2 ? 0xf7b32b : 0x2b2440, M.PLASTIC).bx(2.02, .2, .34, -27.3 + i * 2.02, 8.95, z, 1, true);
      for (let i = 0; i < 25; i++) { const n = r * 25 + i, x = -SPIKE_HX + 1.2 + i * 2.23 + (r % 2 ? .6 : -.4), tip = SPIKE_TIP + (n * 7 % 5) * .11; if (lit(x, z)) continue; g.col(0x8f98a8, M.METAL).lathe([[0, tip], [.34, 9.0], [0, 9.0]], 6, x, 0, z).col(0xe5402f, M.PLASTIC).lathe([[0, tip - .01], [.092, tip + .42], [0, tip + .42]], 6, x, 0, z);
        if (n % 23 === 7) { const c = [0x37b8dc, 0xe055a8, 0x46a868, 0xf7b32b][n % 4]; g.col(c, M.PLASTIC).sphere(.26, x, tip + .5, z, 1, .45, 1, 7, 4).rod([x + .12, tip + .5, z], [x + .34, tip - .55, z + .1], .022, 4).col(0xfff4d9, M.CLOTH).rod([x - .1, tip + .45, z], [x - .2, tip - .7, z], .012, 3); } } }
    g.in(0, 0, -17.55, 0, PI, 0, q => { board(q, it, cx, 0, 6.55, 0, { id: 'noballoons', dim: [11, 1.3], fr: 0x2b2440 }); }); g.col(0x5a5068, M.METAL); for (const s of [-4.8, 4.8]) g.bx(.08, 1.2, .08, s, 7.85, -17.55);
  },
};
/** a drop that overshoots and settles */
const snap = (k: number) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
export class GarageRigs {
  group = new T.Group(); private rigs: { id: RigId; mesh: T.Mesh; k: number; on: boolean }[] = []; private wait = 0; private first = true;
  constructor(L: World, mat: T.Material, cx: Ctx) {
    const it = L.items.find(i => i.k === 'garage'); if (!it) return;
    for (const id of Object.keys(BUILD) as RigId[]) { const g = new WB(); g.ao = false; g.at(0, -CEIL, 0, 0, 0, 0); BUILD[id](g, it, cx); const mesh = new T.Mesh(join([g.pack()]), mat); mesh.position.set(it.x, it.y + CEIL, it.z); mesh.rotation.y = it.yaw; mesh.visible = false; mesh.receiveShadow = true; this.group.add(mesh); this.rigs.push({ id, mesh, k: 0, on: false }); }
  }
  /** follow the car. True on the frame something new starts to come out, for the noise. */
  update(dt: number, design: Design | null | undefined, cam: T.Vector3) {
    let dropped = false; if (this.first || --this.wait <= 0) { this.wait = 8; const car = design ? carFacts(design) : null; for (const r of this.rigs) { const on = !!car && GARAGE[r.id](car); if (on && !r.on && !this.first) dropped = true; r.on = on; if (this.first) r.k = on ? 1 : 0; } if (design) this.first = false; }
    for (const r of this.rigs) { r.k = Math.max(0, Math.min(1, r.k + dt * (r.on ? 2.6 : -3.2))); const m = r.mesh; m.visible = r.k > 0 && Math.hypot(m.position.x - cam.x, m.position.z - cam.z) < 190; if (m.visible) m.scale.y = Math.max(.001, r.on ? snap(r.k) : r.k); }
    return dropped;
  }
}
