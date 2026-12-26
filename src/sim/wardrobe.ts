import { heightAt } from '../world/layout';
import { crateKind } from './freight';
import { Vector3 } from 'three';
import type { Roads } from './driver';

export const racks = ['Hats','Shirts','Outfits'] as const;
export type Rack = typeof racks[number];
export type Lookbook = Partial<Record<Rack,string>>;
export const stall = new Vector3(-280,5,94);
// Keep the original save keys and road order independent of the model names.
const keys=[
  'Holly','Lagoon','Taxi','Orchid','Polar','Cherry','Mint','Solar',
  'Midnight','Bubblegum','Matcha','Grape','Cocoa','Snow','Comet','Disco'
];
const suffixes=[['Pom','Cap','Crown','Topper','Bear','Chef','Antenna','Ranger'],['Bolt','Hoops','Check','Star'],['Overalls','Pitcrew','Jumpsuit','Roadie']];
const collections=[
  {model:'tide', names:['Claw Corsair','Reef Sash','Crab Captain']},
  {model:'sky', names:['Fin Goggles','Cloud Scarf','Flying Fish']},
  {model:'grove', names:['Spore Cap','Leaf Mantle','Moss Courier']}
] as const;
const dyes:[number,number][]=[
  [0xea3934,0xffc84b],[0x0985aa,0xff7730],[0x15886a,0xffbb39],
  [0x8a4cac,0xffadc7],[0x4677c2,0x94f8f3],[0xa73351,0xff9993],
  [0x108a77,0xb8ff72],[0xde5725,0xffdc65],[0x383669,0x88ccff],
  [0xe34c89,0xffe3a2],[0x6b9630,0xffd063],[0x6536ac,0x87ebfa],
  [0x843a2f,0xffb468],[0x87bed5,0xd32c39],[0x2966d6,0xffcf42],[0x433653,0xff52a1]
];
export const skins = keys.flatMap((key,set)=>racks.map((rack,j)=>{
  const {model,names}=collections[set%collections.length], [color,trim]=dyes[set];
  const id=key+suffixes[j][set%suffixes[j].length];
  return {id,rack,model,set,color,trim,name:(set<collections.length?'':key+' ')+names[j]};
}));
export const samples=skins.filter(s=>s.set<collections.length);
export function ensemble(set:number):Lookbook{
  return Object.fromEntries(skins.filter(s=>s.set===set).map(s=>[s.rack,s.id]));
}
export const garment = (id?:string) => skins.find(s => s.id === id);
export function wardrobe(s: {skins:string[], wearing:Lookbook}) {
  s.skins = Array.isArray(s.skins) ? [...new Set(s.skins.filter(id=>garment(id)))] : [];
  const worn:Lookbook = {};
  for(const rack of racks) {
    const id=s.wearing?.[rack];
    if(id && garment(id)?.rack===rack && s.skins.includes(id)) worn[rack]=id;
  }
  s.wearing=worn;
}
export function unlock(s:{skins:string[]},id:string) {
  if(!garment(id)||s.skins.includes(id)) return false;
  s.skins.push(id);
  return true;
}

// Stable road anchors. The reward ID doubles as the save key.
export function boxes(roads:Roads) {
  // Every crate is on grass or paving, in a park or a yard or beside one: never on a road.
  const spots = [
    [-250,77],[-418,-126],[-109,-89],[-448,-119],[-880,350],[-622,-58],[46,13],[199,57],
    [431,35],[-286,-153],[-89,-124],[93,-170],[305,-94],[-41,-215],[-25,-355],[-26,-531],
    [-395,-239],[-377,-383],[271,-243],[297,-346],[91,62],[146,144],[240,208],[312,90],
    [346,259],[180,218],[670,415],[-594,-72],[-890,530],[-960,385],[-805,635],[-790,-105],
    [295,335],[212,370],[212,432],[355,404],[517,257],[582,126],[582,-100],[585,-244],
    [541,-337],[401,-431],[261,-435],[117,-437],[-92,-485],[-450,-412],[-632,-222],[-623,-88]
  ];
  return skins.map((skin,i)=>{ const [x,z]=spots[i]; const pos=new Vector3(x,i?heightAt(roads.L,x,z):5,z); return {skin,pos,kind:crateKind(i),heat:0,bumped:-10}; });
}
