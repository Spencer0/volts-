import { Vector3 } from 'three';
import type { Roads } from './driver';
import type { Vehicle } from './vehicle';

// Snap to street level so a pickup on a bridge stays above the water.
const sites: [string, number, number][] = [
  ['leafblower', -250, 35], ['caster', -405, 82], ['corner', -100, 34],
  ['lawnchair', -200, -134], ['slick', -585, 150], ['donut', 150, 182],
  ['rocket', 540, -425], ['chute', -280, -448], ['keg', -210, 566],
  ['studded', 400, 368],
  ['hammer', -278, 62], ['thaw', -207, 68],
];

export function partSites(roads: Roads) {
  return sites.map(([id, x, z]) => {
    if(id==='hammer'||id==='thaw') return {id,pos:new Vector3(x,5,z)};
    const p = roads.nearest(x, z, undefined, k => k === 'street' || k === 'avenue');
    return { id, pos: new Vector3(p.x, p.y, p.z) };
  });
}

export function pickupProgress(owned: string[]) {
  return sites.filter(([id]) => owned.includes(id)).length + ' out of ' + sites.length;
}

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
