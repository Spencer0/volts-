import type {Strike} from '../sim/impact';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import * as T from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { Freight } from '../sim/freight';

export const paint={Timber:0xffad35,Armored:0xe65944,Ice:0x69e8ff};
const dark=0x232139, steel=0x78859d, brass=0xffba32, frost=0xe6ffff;

// The same slatted case, crossed rails and corner shoes in every finish.
// Bake the opaque details together so each case takes one draw in town.
export function cargo(kind:Freight){
  const root=new T.Group(), wood=kind==='Timber';
  const boards=wood?[0xb46329,0xd88a39,0xc57530]:[0x42506a,0x586880,0x4c5973];
  const rail=wood?0xf8aa52:0x99aac1, edge=wood?0xce782e:0x768ba8;
  const shoe=wood?0x604137:0x303b50, cap=wood?0xf3b853:0xd3e1ec;
  const pieces:T.BufferGeometry[]=[];
  function add(g:T.BufferGeometry,color:number,x:number,y:number,z:number,turn=0,tilt=0){
    const c=new T.Color(color), attr=new T.Float32BufferAttribute(new Float32Array(g.attributes.position.count*3),3);
    for(let i=0;i<attr.count;i++) attr.setXYZ(i,c.r,c.g,c.b);
    g.setAttribute('color',attr);
    g.rotateZ(tilt).translate(x,y,z).rotateY(turn);
    pieces.push(g.index?g.toNonIndexed():g);
  }
  function box(c:number,w:number,h:number,d:number,x:number,y:number,z:number,a=0,b=0,bevel=0){
    const g=bevel?new RoundedBoxGeometry(w,h,d,1,bevel):new T.BoxGeometry(w,h,d);
    add(g,c,x,y,z,a,b);
  }
  function bake(parent:T.Group,roughness:number,metalness:number){
    const mesh=new T.Mesh(mergeGeometries(pieces),new T.MeshStandardMaterial({vertexColors:true,roughness,metalness}));
    mesh.castShadow=mesh.receiveShadow=true;
    parent.add(mesh);
    pieces.length=0;
  }
  box(wood?0x62351e:dark,1.56,1.46,1.56,0,.86,0);
  for(const x of [-.64,0,.64]) box(shoe,.24,.17,1.64,x,.085,0,0,0,.02);
  for(let i=0;i<6;i++) box(boards[i%3],.245,.08,1.54,(i-2.5)*.253,1.6,0);
  for(const x of [-.49,.49]) box(rail,.12,.07,1.62,x,1.65,0,0,0,.015);
  for(let j=0;j<4;j++){
    const a=j*Math.PI/2;
    const panel=(c:number,w:number,h:number,x:number,y:number,z:number,d:number,b=0,r=0)=>
      box(c,w,h,d,x,y,z,a,b,r);
    const bolt=(x:number,y:number,z:number,r:number,c:number)=>
      add(new T.CylinderGeometry(r,r,.026,6).rotateX(Math.PI/2),c,x,y,z,a);
    for(let i=0;i<6;i++){
      const x=(i-2.5)*.25;
      panel(boards[i%3],.238,1.36,x,.86,.793,.045);
      if(wood){
        for(let k=0;k<3;k++) panel(0xa45222,.012,.1+.04*((i+k)%4),x+.06*Math.sin(i+k),.44+k*.4,.817,.005,.025);
      }else{
        // Folded lip catches the light above the recessed steel seams.
        panel(0x768ba0,.016,1.25,x-.104,.86,.818,.008);
      }
    }
    for(const s of [-1,1]){
      panel(edge,.172,1.52,s*.713,.86,.844,.09,0,.015);
      panel(rail,1.76,.176,0,.86,.852+s*.008,.078,s*.737,.021);
      panel(rail,1.69,.184,0,.86+s*.682,.866,.112,0,.02);
      for(const t of [-1,1]){
        const x=s*.728,y=.86+t*.677;
        panel(shoe,.324,.26,x,y,.909,.07,0,.025);
        panel(wood?0x83593d:steel,.31,.045,x,y+t*.081,.942,.016);
        bolt(x,y,.95,.071,dark);
        bolt(x,y,.969,.05,cap);
      }
    }
    bolt(0,.86,.906,.067,shoe);
    bolt(0,.86,.926,.04,cap);
  }
  bake(root,wood?.86:.32,wood?.02:.39);

  if(kind==='Ice'){
    // Ice is a separate crust over the actual armored case. Leave the bolts
    // and a strip of bare steel readable under the overhanging frost.
    const crust=new T.Group();
    crust.name='frost';
    root.add(crust);
    box(frost,1.91,.115,1.91,0,1.683,0,0,0,.055);
    for(let j=0;j<4;j++){
      const a=j*Math.PI/2;
      box(0x93e5ff,1.84,.087,.085,0,1.606,.91,a,0,.025);
      for(let i=0;i<11;i++){
        const x=(i-5)*.16, h=.105+.32*(.5+.5*Math.sin(i*4.07+j*5));
        add(new T.ConeGeometry(.055+.12*h,h,5),i%3?0xa9edff:frost,x,1.60-h/2,.956,a,Math.PI);
      }
      for(const s of [-1,1]){
        for(let i=0;i<4;i++){
          const h=.12+.29*(.5+.5*Math.sin(2.4*i+j+s));
          add(new T.ConeGeometry(.122,h,5),i%2?0x86dfff:0xc1faff,s*(.79-i*.139),.085+h/2,.928,a,s*.23);
        }
      }
    }
    bake(crust,.24,.02);
    const glaze=new RoundedBoxGeometry(1.88,1.58,1.88,1,.068).translate(0,.86,0);
    crust.add(new T.Mesh(glaze,new T.MeshStandardMaterial({
      color:0x42ceff,transparent:true,opacity:.39,roughness:.14,depthWrite:false
    })));
  }
  return root;
}

// Pull the frozen shell inward around its midpoint. Town clones share
// geometry and materials, so only change this particular crate's transform.
export function meltCrust(crate:T.Object3D, heat:number){
  const crust=crate.getObjectByName('frost');
  if(!crust) return;
  const shrink=.22*T.MathUtils.clamp(heat,0,1);
  crust.scale.setScalar(1-shrink);
  crust.position.y=.86*shrink;
}

// A short ballistic burst shared by the turntable and town.
export class Fragments {
  group=new T.Group();
  private bits=Array.from({length:18},(_,i)=>{
    const bit=new T.Mesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial());
    this.group.add(bit);
    return bit;
  });
  private strike?:Strike;
  private pulse=new T.Mesh(new T.RingGeometry(.89,1,40),new T.MeshBasicMaterial({
    side:T.DoubleSide,transparent:true,depthWrite:false
  }));
  private born=-10;
  private kind:Freight='Timber';
  constructor(parent:T.Object3D){this.group.add(this.pulse);parent.add(this.group);this.group.visible=false;}
  start(pos:T.Vector3,kind:Freight,t:number,strike?:Strike){
    this.strike=strike;
    this.pulse.visible=!!strike;
    if(strike){
      this.pulse.material.color.set(strike.style.color);
      this.pulse.position.set(0,.87,0);
      this.pulse.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),strike.normal);
      if(strike.style.name==='Shockwave'){
        this.pulse.rotation.set(-Math.PI/2,0,0);
        this.pulse.position.y=.12;
      }
    }
    this.kind=kind;this.born=t;this.group.position.copy(pos);
    this.bits.forEach((m,i)=>{
      m.material.color.set(kind==='Timber'?(i%2?0xe49c49:0x965625):kind==='Ice'?(i%2?0x99eaff:0xf4ffff):i%3?steel:brass);
    });
  }
  tick(t:number){
    const age=t-this.born;
    this.group.visible=age>=0&&age<.8;
    if(!this.group.visible)return;
    const hit=this.strike;
    if(hit){
      this.pulse.scale.setScalar(.55+age*(hit.style.name==='Shockwave'?14:7));
      this.pulse.material.opacity=Math.max(0,1-age*2.9);
    }
    this.bits.forEach((m,i)=>{
      const a=i*2.4,r=(.48+age*(1.2+i%4)),s=Math.min(1,(.8-age)*3);
      m.position.set(Math.cos(a)*r,Math.max(.09,.75+age*(2+i%5)-10*age*age),Math.sin(a)*r);
      if(hit){
        const n=hit.normal, sparks=!hit.broken||i%3===0;
        const [bounce,lift,slide]=hit.broken?hit.style.smash:hit.style.block;
        const power=Math.min(1.4,.5+hit.speed/23);
        const fly=age*power;
        const out=(hit.broken?bounce*5:2)*fly;
        const across=(Math.sin(a)*r-slide*hit.side*fly*7);
        const along=Math.cos(a)*r+out;
        m.position.set(n.x*along+n.z*across,Math.max(.09,.86+fly*(2+i%6+lift*7)-12*age*age),n.z*along-n.x*across);
        m.rotation.set(i+age*12,a+age*7,age*i);
        if(sparks){
          m.material.color.set(i%2?hit.style.color:0xffed9e);
          m.scale.set(.032,.032,.34).multiplyScalar(Math.max(0,1-age*2.4));
        }else{
          m.scale.set(i%2?.68:.29,.165,.102).multiplyScalar(s);
        }
        return;
      }
      m.rotation.set(i+age*6,a+age*4,age*i);
      m.scale.set(this.kind==='Timber'?.46:.21,.12,this.kind==='Ice'?.2:.062).multiplyScalar(s);
    });
  }
}
