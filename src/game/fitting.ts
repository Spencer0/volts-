import { MissionView } from '../render/missionMarks';
import { kindOf } from '../core/style';
import * as T from 'three';
import type { Game } from './game';
import { Character,dressDriver,studioLight,studioScene } from '../render/characters';
import { boutique } from '../render/boutique';
import { racks,skins,samples,ensemble,garment,type Lookbook,type Rack } from '../sim/wardrobe';
import { VehicleView } from '../render/vehicleView';
import { BLUE } from '../sim/blueprints';
import css from './fitting.css';

const slots=[...racks,'Pit Fits','Missions'] as const;
type Tab=typeof slots[number];
const colors=(n:number)=>'#'+n.toString(16).padStart(6,'0');
const sampleKey='pit-fits-sample-v2';
function sample():Lookbook{
  try {
    const saved=JSON.parse(localStorage.getItem(sampleKey)??'null');
    if(saved) return Object.fromEntries(racks.filter(r=>saved[r] && garment(saved[r])?.rack===r).map(r=>[r,saved[r]]));
  } catch {}
  return ensemble(0);
}

/** No game instance in the phone sandbox. Its samples never write to a game slot. */
export function fittingRoom(g?:Game) {
  const root=document.createElement('div');
  root.id='fitting';
  root.innerHTML=`<style>${css}</style><section>
    <header><div><small>12 VOLT / ${g?'PIT FITS':'MOBILE STYLE LAB'}</small><h1>${g?'Changing room':'Pit Fits'}</h1></div>${g?'':'<button class="loadLink">Load screens</button><button class="briefLink">Briefings</button>'}<button class="exit">${g?'Cancel':'Game'}</button></header>
    <div class="studio"><canvas></canvas><button class="pose">Walk</button><button class="zoom">Detail</button><span>Drag to turn</span></div>
    <nav></nav><div class="caption" aria-live="polite"></div><div class="choices"></div>
    <footer><button class="reset">Reset</button><button class="action">${g?'Wear it':'Copy look'}</button></footer>
  </section>`;
  const find=(q:string)=>root.querySelector<HTMLElement>(q)!;
  const canvas=root.querySelector('canvas')!;
  let renderer:T.WebGLRenderer;
  try { renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true}); }
  catch { if(g) g.ui.toast('The changing room needs WebGL 2.'); else document.getElementById('bootmsg')!.textContent='Enable WebGL 2 to use the lab.'; return; }
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=studioScene(), camera=new T.PerspectiveCamera(31,1,.05,60);
  const pivot=new T.Group(), driver=new Character('player'), gate=boutique();
  const road=new T.Mesh(new T.CylinderGeometry(.81,.86,.095,48),new T.MeshStandardMaterial({color:0xffcd56}));
  road.position.y=-.055;
  const car=new VehicleView(BLUE.first.d);
  const center=car.cen.reduce((s,v)=>s.add(v),new T.Vector3()).divideScalar(car.cen.length);
  car.group.position.copy(center).negate();
  const ride=new T.Group();ride.add(car.group);
  scene.add(pivot);pivot.add(driver.group,gate,road,ride);
  const original=g?.s.wearing??{};
  let outfit:Lookbook=g?{...original}:sample(), tab:Tab=g?'Hats':location.hash==='#missions'?'Missions':'Outfits', angle=-.28;
  const markers=new MissionView(), options=kindOf('missions').opts, start={x:0,y:0,z:0,yaw:0};
  const firstPick=options.find(o=>o.id===kindOf('missions').def) ?? options[0];
  let pick=firstPick;
  scene.add(markers.group);
  let gearOnly=false,zoom=false,demo=-1,frame=0,last=0,closed=false,pose=0;
  function close(){
    if(closed)return;
    closed=true;
    cancelAnimationFrame(frame);
    markers.dispose();driver.dispose();car.dispose();
    pivot.traverse(o=>{if(o instanceof T.Mesh){o.geometry.dispose();o.material.map?.dispose();o.material.dispose();}});
    renderer.dispose();renderer.forceContextLoss();
    if(g){dressDriver(g.s.wearing);g.ui.close(root);}
    else { location.hash=''; }
  }
  if(g) g.ui.open(root,close);
  else {document.body.append(root);document.getElementById('boot')?.remove();}
  const button=(label:string,selected:boolean,fn:()=>void)=>{
    const b=document.createElement('button');b.textContent=label;
    b.setAttribute('aria-pressed',String(selected));b.onclick=fn;return b;
  };
  const caption=find('.caption'),choices=find('.choices'),nav=find('nav'),poseButton=find('.pose');
  function select(next:Tab,gear=false){
    tab=next;gearOnly=gear;demo=-1;zoom=false;angle=-.28;choices.scrollTop=0;draw();
  }
  function draw(){
    dressDriver(outfit);
    if(!g) try{localStorage.setItem(sampleKey,JSON.stringify(outfit));}catch{}
    nav.replaceChildren(...(g?racks:slots).map(s=>button(s,tab===s,()=>select(s))));
    choices.replaceChildren();
    const shop=tab==='Pit Fits', marks=tab==='Missions';
    root.classList.toggle('marksTab',marks);
    find('h1').textContent=marks?'Missions':g?'Changing room':'Pit Fits';
    find('.action').textContent=marks?'Copy pick':g?'Wear it':'Copy look';
    find('.studio span').textContent=marks?(zoom?'Up close':'Driving up'):'Drag to turn';
    poseButton.hidden=shop||marks;
    if(marks){
      find('.zoom').hidden=false;
      find('.zoom').textContent=zoom?'Drive up':'Close up';
      caption.textContent=pick.name+' · '+pick.note;
      for(const [i,opt] of options.entries()){
        const b=button(opt.name,opt===pick,()=>{pick=opt;draw();});
        b.dataset.number=String(i+1);
        choices.append(b);
      }
      return;
    }
    find('.zoom').hidden=shop;
    find('.zoom').textContent=zoom?'Full view':'Detail';
    if(shop){
      caption.textContent='Look for the yellow T by the garage. Stop under the sign and press F.';
      const start=button('Pull in & change',false,()=>{
        demo=performance.now();start.disabled=true;
      });
      start.className='drive';choices.append(start);return;
    }
    const r=tab as Rack;
    const items=(g?skins:samples).filter(s=>s.rack===r&&(!g||g.s.skins.includes(s.id)));
    caption.textContent=g?items.length+' / '+skins.filter(s=>s.rack===r).length+' found · Drive into the floating ones in town to collect more.':'Try any look here. Drive into it in town to keep it in game.';
    if(!g && r==='Outfits' && !gearOnly){
      caption.textContent='Try a complete look, then mix pieces in Hats and Shirts.';
      choices.append(button('Original',!Object.keys(outfit).length,()=>{outfit={};draw();}));
      for(const s of items){
        const look=ensemble(s.set);
        const b=button(s.name,racks.every(slot=>outfit[slot]===look[slot]),()=>{outfit=look;draw();});
        b.style.setProperty('--swatch','linear-gradient(125deg,'+colors(s.color)+' 62%,'+colors(s.trim)+' 62%)');
        choices.append(b);
      }
      const mix=button('Change gear only',false,()=>{gearOnly=true;draw();});
      mix.className='drive';choices.append(mix);return;
    }
    choices.append(button('Original',!outfit[r],()=>{delete outfit[r];draw();}));
    for(const s of items){
      const b=button(s.name,outfit[r]===s.id,()=>{outfit[r]=s.id;draw();});
      b.style.setProperty('--swatch','linear-gradient(125deg,'+colors(s.color)+' 62%,'+colors(s.trim)+' 62%)');
      choices.append(b);
    }
    if(!g && r==='Outfits'){
      const sets=button('Complete looks',false,()=>{gearOnly=false;draw();});
      sets.className='drive';choices.append(sets);
    }
  }
  if(!g)find('.loadLink').onclick=()=>{location.hash='loading';};
  if(!g)find('.briefLink').onclick=()=>{location.hash='briefs';};
  find('.exit').onclick=close;
  find('.reset').onclick=()=>{if(tab==='Missions'){pick=firstPick;select(tab);return;}outfit={};demo=-1;select(g?'Hats':'Outfits');};
  find('.action').onclick=async()=>{
    if(g){g.s.wearing={...outfit};g.store.flush();close();g.ui.toast('Outfit saved','good');return;}
    const text=tab==='Missions'?'Missions: '+pick.name+' (missions='+pick.id+')':'12 Volt · Pit Fits\n'+racks.map(r=>r+': '+(garment(outfit[r])?.name??'Original')).join('\n');
    try {await navigator.clipboard.writeText(text);caption.textContent=tab==='Missions'?'Copied '+pick.name+'.':'Look copied. Paste it into chat.';}
    catch {window.prompt('Copy your look',text);}
  };
  find('.zoom').onclick=()=>{zoom=!zoom;if(tab==='Missions'){draw();return;}find('.zoom').textContent=zoom?'Full view':'Detail';};
  poseButton.onclick=()=>{
    pose=(pose+1)%3;driver.pose=(['idle','walk','drive'] as const)[pose];
    poseButton.textContent=['Walk','Drive','Stand'][pose];
  };
  let x=0;
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);x=e.clientX;};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){angle-=(e.clientX-x)*.014;x=e.clientX;}};
  function tick(ms:number){
    if(!root.isConnected){close();return;}
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w&&h){
      const ratio=renderer.getPixelRatio();
      if(canvas.width!==Math.floor(w*ratio)||canvas.height!==Math.floor(h*ratio)) renderer.setSize(w,h,false);
      const t=ms/1000,shop=tab==='Pit Fits',driving=demo>=0;
      const f=driving?Math.min(1,(ms-demo)/1650):0;
      markers.group.visible=tab==='Missions';
      pivot.visible=!markers.group.visible;
      if(markers.group.visible){
        camera.aspect=w/h;
        // back and forth, so the part that only happens up close is seen too
        const d=(zoom?17:17+34*(1+Math.cos(t*.7))/2)/Math.min(1,camera.aspect*1.05), turn=Math.PI+.5+Math.sin(t*.3)*.25;
        camera.far=200;camera.position.set(Math.sin(turn)*d,2.4+d*.12,Math.cos(turn)*d);camera.lookAt(0,4.1,0);camera.updateProjectionMatrix();
        markers.update([start],camera.position,t,pick.id);
        studioLight(()=>renderer.render(scene,camera));
        frame=requestAnimationFrame(tick);
        return;
      }
      pivot.rotation.y=driving?-1.02:angle+.09*Math.sin(t*1.5);
      driver.group.visible=!shop;
      driver.group.position.y=pose===2?.397:0;
      driver.update(Math.min(.05,(ms-last)/1000));last=ms;
      gate.visible=shop;ride.visible=driving;
      ride.position.set(0,.76,6.2-7*f);
      road.visible=!shop;road.scale.setScalar(driving?4:1);
      camera.aspect=w/h;
      const target=shop?2.95:zoom?(tab==='Hats'?1.44:.84):1;
      const span=shop?7.9:driving?6:zoom?1.42:2.48;
      const d=Math.max(span, (shop?10:driving?9:zoom?1.36:1.85)/camera.aspect)*1.81;
      camera.position.set(0,target+d*.145,-d);camera.lookAt(0,target,0);camera.updateProjectionMatrix();
      studioLight(()=>renderer.render(scene,camera));
      if(driving&&f===1){
        select('Outfits');
      }
    }
    frame=requestAnimationFrame(tick);
  }
  draw();frame=requestAnimationFrame(tick);
}
