import { Vector3 } from 'three';
import type { Vehicle } from './vehicle';

export const kinds = ['Timber','Armored','Ice'] as const;
export type Freight = typeof kinds[number];
export const hints = {
  Timber: 'Ram the boards at 29 km/h (18 mph) or faster.',
  Armored: 'Strike with the hammer face at 8 km/h (5 mph) or faster.',
  Ice: 'Aim a flamer at the ice and hold its action button for half a second.',
};
export const crateKind=(i:number)=>kinds[(i+Math.floor(i/3))%kinds.length];
export const meltTicks=30;

export function openFreight(v:Vehicle, box:{kind:Freight,pos:Vector3,heat:number}){
  const hit=breach(v,box.pos,box.kind);
  if(box.kind!=='Ice') return hit;
  box.heat=Math.max(0,Math.min(meltTicks,box.heat+(hit?1:-1)));
  return box.heat===meltTicks;
}

const point = new Vector3(), axis = new Vector3(), offset = new Vector3();

// Resolve contact against attached pieces, not a sphere around the whole build.
export function breach(v:Vehicle, pos:Vector3, kind:Freight|'Bump') {
  if(v.dead || v.wrecked || v.pos.distanceToSquared(pos) > (v.radius+14)**2) return false;
  for(const p of v.parts) {
    if(!p.alive || !v.att(p)) continue;
    if(kind==='Ice'){
      const jet=p.jetTrace;
      if(!jet || jet.tick!==v.ph.tick || !p.on) continue;
      offset.subVectors(pos,jet.origin).y+=.84;
      const reach=offset.dot(jet.dir);
      if(reach<0 || reach>p.d.weapon!.range! || offset.lengthSq()-reach*reach>(.88+reach*.18)**2) continue;
      const {x,y,z}=jet.origin,d=jet.dir;
      const wall=v.ph.cast(x,y,z,d.x,d.y,d.z,reach,0xffff & ~v.slot,v.grp[p.g].body);
      if(!wall || wall.t>=reach-.85) return true;
      continue;
    }
    if(kind==='Armored' && p.d.id!=='hammer') continue;
    v.wp(p,p.c,point);
    const hammer=kind==='Armored';
    if(hammer) point.addScaledVector(v.wd(p,p.F,axis),.36);
    offset.subVectors(pos,point).y+=.82;
    const pad=hammer?.3:Math.max(p.hs.x,p.hs.z);
    if(Math.abs(offset.y)>.82+p.hs.y || Math.abs(offset.x)>.86+pad || Math.abs(offset.z)>.86+pad) continue;
    const vel=v.grp[p.g].v;
    if(hammer && (offset.dot(axis)<0 || vel.dot(axis)<8/3.6)) continue;
    if(offset.x*vel.x+offset.z*vel.z>0 && Math.hypot(vel.x,vel.z)>=(hammer?8:kind==='Bump'?3:29)/3.6) return true;
  }
  return false;
}
