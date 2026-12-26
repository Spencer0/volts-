import {impacts} from '../sim/impact';
const key='roadunworthy-impact';
export function impactChoice(){
  try{return impacts.find(p=>p.name===localStorage.getItem(key))??impacts[0];}
  catch{return impacts[0];}
}
export function useImpact(name:string){
  try{localStorage.setItem(key,name);return true;}catch{return false;}
}
