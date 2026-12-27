import * as T from 'three';
import { stall } from '../sim/wardrobe';

const cream=0xfff2cb, ink=0x301942;
function block(root:T.Group,color:number,w:number,h:number,d:number,x:number,y:number,z:number) {
  const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.58,emissive:color,emissiveIntensity:.28}));
  m.position.set(x,y,z);root.add(m);return m;
}
function band(root:T.Group,r:number,color:number,y:number) {
  const m=new T.Mesh(new T.TorusGeometry(r,.042,6,40),new T.MeshBasicMaterial({color}));
  m.rotation.x=Math.PI/2;m.position.y=y;root.add(m);
}
export function boutique(){
  const root=new T.Group();
  band(root,3.25,0xffd13b,.13);
  for(const sign of [-1,1]){
    block(root,ink,.48,4.9,.66,sign*3.6,2.45,0);
    for(let i=0;i<8;i++) block(root,i%2?cream:0xf84264,.52,.52,.69,sign*3.6,.5+i*.52,0);
  }
  block(root,ink,8.25,1.66,.72,0,5.15,0);
  for(let i=-6;i<=6;i++) block(root,i%2?cream:0xff4567,.617,.32,1, i*.617,4.28,0);
  const cv=document.createElement('canvas');cv.width=768;cv.height=128;
  const ctx=cv.getContext('2d')!;
  ctx.fillStyle='#ff4260';ctx.fillRect(0,0,768,128);
  ctx.font='900 91px Nunito, sans-serif';ctx.fillStyle='#fff6dc';ctx.textAlign='center';
  ctx.fillText('PIT  FITS',384,96);
  for(const x of [48,720]){ctx.fillStyle='#ffdf69';ctx.fillText('✦',x,94);}
  const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
  for(const s of [-1,1]){
    const sign=new T.Mesh(new T.PlaneGeometry(7.95,1.34),new T.MeshBasicMaterial({map}));
    sign.rotation.y=s===1?0:Math.PI;sign.position.set(0,5.15,s*.37);root.add(sign);
  }
  return root;
}
