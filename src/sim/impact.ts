import {Vector3} from 'three';
import type {Vehicle} from './vehicle';
import {breach} from './freight';

// Normal restitution, lift and lateral speed as fractions of closing speed.
// A negative restitution on a break carries the car through the opening.
export const impacts=[
  {name:'Anvil', note:'Short, heavy bounce. Punch straight through with the hammer.', block:[.36,.07,0], smash:[-.72,.09,0], pitch:.72, color:0xffaf39},
  {name:'Slingshot', note:'Spring back hard. A clean hit launches you forward.', block:[.96,.15,0], smash:[-1.26,.13,0], pitch:1.49, color:0x51f7d2},
  {name:'Uppercut', note:'Kick up and back. Vault over the shattered case.', block:[.48,.58,0], smash:[-.59,.64,0], pitch:1.14, color:0x91d7ff},
  {name:'Ricochet', note:'Skid sideways. Deflect the armor in a sweeping arc.', block:[.42,.11,.81], smash:[-.68,.09,.57], pitch:1.85, color:0xff6d96},
  {name:'Shockwave', note:'Blast back in a shock ring. Even a smash has recoil.', block:[.76,.38,0], smash:[.44,.28,0], pitch:.51, color:0xff8840},
] as const;
export type ImpactStyle=typeof impacts[number];
export interface Strike {
  style:ImpactStyle;
  broken:boolean;
  normal:Vector3;
  speed:number;
  side:number;
}
const center=new Vector3();

// The crate is fixed. Sweep the last simulation step against its four sides.
// Test the toothed face first so the bumper cannot cancel a valid strike.
export function strikeArmor(v:Vehicle,pos:Vector3,style:ImpactStyle):Strike|null{
  if(v.dead||v.wrecked||v.pos.distanceToSquared(pos)>(v.radius+4)**2)return null;
  const broken=breach(v,pos,'Armored');
  let best=-Infinity,nx=0,nz=0,side=1,depth=0;
  for(const part of v.parts){
    if(!part.alive||!v.att(part)||(broken&&part.d.id!=='hammer'))continue;
    v.wp(part,part.c,center);
    if(Math.abs(center.y-pos.y-.82)>.82+part.hs.y)continue;
    const vel=v.grp[part.g].v;
    const x=center.x-pos.x,z=center.z-pos.z;
    const r=.86+(broken?.66:Math.max(part.hs.x,part.hs.z));
    if(Math.abs(x)>r||Math.abs(z)>r)continue;
    const dx=x-vel.x/60,dz=z-vel.z/60;
    const alongX=Math.abs(dx)>Math.abs(dz);
    const ax=alongX?Math.sign(dx):0,az=alongX?0:Math.sign(dz);
    const closing=-ax*vel.x-az*vel.z;
    if(closing<=0)continue;
    // Prefer the first part to cross the face within this tick.
    const time=(r-Math.max(Math.abs(x),Math.abs(z)))/closing;
    if(time<=best)continue;
    depth=r-(x*ax+z*az);
    best=time; nx=ax;nz=az;
    side=Math.sign(az*(v.pos.x-pos.x)-ax*(v.pos.z-pos.z))||1;
  }
  if(best===-Infinity){
    if(!broken)return null;
    const len=Math.hypot(v.vel.x,v.vel.z)||1;
    nx=-v.vel.x/len;nz=-v.vel.z/len;
  }
  const normal=new Vector3(nx,0,nz);
  const speed=Math.max(0,-v.vel.dot(normal));
  const [bounce,lift,slide]=broken?style.smash:style.block;
  const strength=Math.min(16,speed);
  const kick=normal.clone().multiplyScalar(speed+bounce*strength);
  kick.x+=nz*side*slide*strength;
  kick.z-=nx*side*slide*strength;
  kick.y=speed>1.5?Math.min(7,lift*strength):0;
  // Give every attached rigid body the same change in velocity so the
  // response does not pull hinges apart. Preserve tangential motion.
  for(const group of v.grp){
    if(group.dead||group.chunk)continue;
    // Undo the penetration from this step, including at crawling speed.
    // An impulse alone would let held throttle inch through a closed crate.
    if(!broken && depth>0){
      const p=group.body.translation();
      const correction=Math.min(depth,speed/60+.015);
      group.body.setTranslation({x:p.x+nx*correction,y:p.y,z:p.z+nz*correction},true);
    }
    group.body.applyImpulse(kick.clone().multiplyScalar(group.body.mass()),true);
  }
  return {style,broken,normal,speed,side};
}
