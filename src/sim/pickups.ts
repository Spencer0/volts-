import { Vector3 } from 'three';
import type { Roads } from './driver';
import type { Vehicle } from './vehicle';
import { SNOW_SITES, SX, snowH, inSnow } from '../world/snow';

// Snap to street level so a pickup on a bridge stays above the water.
const sites: [string, number, number][] = [
  ['leafblower', -250, 35], ['caster', -405, 82], ['corner', -100, 34],
  ['lawnchair', -200, -134], ['slick', -585, 150], ['donut', 150, 182],
  ['rocket', 540, -425], ['chute', -280, -448], ['keg', -210, 566],
  ['studded', 400, 368],
];
// The two tools are prizes for getting up somewhere. The hammer is on the bait shop's roof;
// the flamethrower is on a brick block in the Civic Quarter, four times as high.
const roofs: [string, number, number][] = [['hammer', -141, 69], ['thaw', -284, 555]];
function roofTop(roads: Roads, x: number, z: number) {
  let top = 0;
  for (const b of roads.L.boxes) if (Math.hypot(x - b.x, z - b.z) < Math.min(b.hx, b.hz)) top = Math.max(top, b.y + b.hy);
  return top;
}

export function partSites(roads: Roads) {
  return [...sites.map(([id, x, z]) => {
    const p = roads.nearest(x, z, undefined, k => k === 'street' || k === 'avenue');
    return { id, pos: new Vector3(p.x, p.y, p.z) };
  }), ...roofs.map(([id, x, z]) => ({ id, pos: new Vector3(x, roofTop(roads, x, z), z) })),
  // Four on the mountain, all within reach of something with ordinary tyres.
  ...SNOW_SITES.map(([id, u, z]) => ({ id, pos: new Vector3(SX + u, snowH(roads.L.snow!, SX + u, z), z) }))];
}

export function pickupProgress(owned: string[]) {
  const all: (readonly [string, ...unknown[]])[] = [...sites, ...roofs, ...SNOW_SITES];
  return all.filter(([id]) => owned.includes(id)).length + ' out of ' + all.length;
}

export const snowPart = (pos: Vector3) => inSnow(pos.x);
const center = new Vector3();
export function touchesPickup(v: Vehicle, pos: Vector3) {
  if (v.dead || v.wrecked || v.pos.distanceToSquared(pos) > (v.radius + 4) ** 2) return false;
  // Check attached pieces so a wing or a bumper can collect it too.
  for (const p of v.parts) {
    if (!p.alive || !v.att(p)) continue;
    v.wp(p, p.c, center);
    if (Math.abs(center.y - pos.y - 1.35) < 1.65 + p.hs.y &&
        Math.hypot(center.x - pos.x, center.z - pos.z) < 1.55 + Math.max(p.hs.x, p.hs.z)) return true;
  }
  return false;
}
