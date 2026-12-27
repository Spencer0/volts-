import { MarkerView } from '../render/markers';
import { kindOf } from '../core/style';
import * as T from 'three';
import type { Game } from './game';
import { Character,dressDriver,studioLight,studioScene } from '../render/characters';
import { cargo, paint, meltCrust, Fragments } from '../render/freight';
import { kinds, crateKind, hints, type Freight } from '../sim/freight';
import { boutique } from '../render/boutique';
import { racks,skins,samples,ensemble,garment,type Lookbook,type Rack } from '../sim/wardrobe';
import { VehicleView } from '../render/vehicleView';
import { BLUE } from '../sim/blueprints';
import css from './fitting.css';

const slots=[...racks,'Cargo','Pit Fits','Odd Jobs'] as const;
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
    <header><div><small>12 VOLT / ${g?'PIT FITS':'MOBILE STYLE LAB'}</small><h1>${g?'Changing room':'Pit Fits'}</h1></div>${g?'':'<button class="loadLink">Load screens</button><button class="briefLink">Briefings</button><button class="physics">Physics</button>'}<button class="exit">${g?'Cancel':'Game'}</button></header>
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
  const pivot=new T.Group(), driver=new Character('player'), gate=boutique(), gifts=kinds.map(cargo);
  const road=new T.Mesh(new T.CylinderGeometry(.81,.86,.095,48),new T.MeshStandardMaterial({color:0xffcd56}));
  road.position.y=-.055;
  const car=new VehicleView(BLUE.first.d);
  const center=car.cen.reduce((s,v)=>s.add(v),new T.Vector3()).divideScalar(car.cen.length);
  car.group.position.copy(center).negate();
  const ride=new T.Group();ride.add(car.group);
  scene.add(pivot);pivot.add(driver.group,gate,...gifts,road,ride);
  const original=g?.s.wearing??{};
  let outfit:Lookbook=g?{...original}:sample(), tab:Tab=g?'Hats':location.hash==='#jobs'?'Odd Jobs':'Outfits', kind:Freight='Timber', angle=-.28;
  const markers=new MarkerView(), options=kindOf('oddjobs').opts;
  const jobs=[{m:{kind:'side'},s:{x:-6,y:0,z:0}},{m:{kind:'main'},s:{x:6,y:0,z:0}}];
  const defaultJob=options.find(o=>o.id===kindOf('oddjobs').def) ?? options[0];
  let odd=defaultJob;
  scene.add(markers.group);
  const cursors={Timber:0,Armored:0,Ice:0};
  const tools=['hammer','thaw'].map(id=>{
    const view=new VehicleView({name:id,parts:[{id,p:[0,0,0],o:0}]});
    view.group.position.copy(view.cen[0]).negate();
    const holder=new T.Group();holder.add(view.group);pivot.add(holder);
    return {holder,view};
  });
  const fire=new T.Group();
  for(let i=0;i<12;i++){
    const plume=new T.Mesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial({color:i%3?0xff7826:0xffe08b,transparent:true,opacity:.74,depthWrite:false}));
    fire.add(plume);
  }
  pivot.add(fire);
  const debris=new Fragments(pivot);
  let gearOnly=false,inspect=false,broken=false,zoom=false;
  const singleJob=jobs.slice(0,1);
  let demo=-1, frame=0, last=0, closed=false, pose=0;
  function close(){
    if(closed)return;
    closed=true;
    cancelAnimationFrame(frame);
    markers.dispose();driver.dispose();car.dispose();tools.forEach(o=>o.view.dispose());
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
    tab=next;gearOnly=gear;demo=-1;inspect=false;zoom=false;debris.group.visible=false;angle=tab==='Cargo'?-.45:-.28;choices.scrollTop=0;draw();
  }
  function draw(){
    dressDriver(outfit);
    if(!g) try{localStorage.setItem(sampleKey,JSON.stringify(outfit));}catch{}
    nav.replaceChildren(...(g?racks:slots).map(s=>button(s,tab===s,()=>select(s))));
    choices.replaceChildren();
    const box=tab==='Cargo', shop=tab==='Pit Fits';
    const jobsTab=tab==='Odd Jobs';
    root.classList.toggle('jobsTab',jobsTab);
    find('h1').textContent=jobsTab?'Odd Jobs':g?'Changing room':'Pit Fits';
    find('.action').textContent=jobsTab?'Copy pick':g?'Wear it':'Copy look';
    find('.studio span').textContent=jobsTab?(zoom?'Odd job':'Odd job · Story'):'Drag to turn';
    poseButton.hidden=box||shop||jobsTab;
    if(jobsTab){
      find('.zoom').hidden=false;
      find('.zoom').textContent=zoom?'Compare':'Close up';
      caption.textContent=odd.name+' · '+odd.note;
      for(const [i,opt] of options.entries()){
        const pick=button(opt.name,opt===odd,()=>{odd=opt;draw();});
        pick.dataset.number=String(i+1);
        choices.append(pick);
      }
      return;
    }
    find('.zoom').hidden=box||shop;
    find('.zoom').textContent=zoom?'Full view':'Detail';
    if(box||shop){
      caption.textContent=box?hints[kind]:'Look for the yellow T by the garage. Stop under the sign and press F.';
      if(box) for(const [i,r] of kinds.entries()){
        const b=button(r,kind===r,()=>{kind=r;select('Cargo');});
        b.style.setProperty('--swatch',colors(paint[r]));choices.append(b);
      }
      if(box&&kind!=='Timber'){
        choices.append(button(inspect?'See crate':kind==='Ice'?'See flamer':'See hammer',inspect,()=>{
          inspect=!inspect;demo=-1;angle=-.55;draw();
        }));
        caption.textContent+=kind==='Ice'?' Find F on a Civic Quarter roof.':' Find H on the bait shop roof.';
      }
      const start=button(box?(kind==='Ice'?'Melt ice':kind==='Armored'?'Hammer strike':'Ram timber'):'Pull in & change',false,()=>{
        inspect=false;broken=false;demo=performance.now();start.disabled=true;
      });
      start.className='drive';choices.append(start);return;
    }
    const r=tab as Rack;
    const items=(g?skins:samples).filter(s=>s.rack===r&&(!g||g.s.skins.includes(s.id)));
    caption.textContent=g?items.length+' / '+skins.filter(s=>s.rack===r).length+' found · Break cargo crates to collect more.':'Try any look here. Break crates in town to keep it in game.';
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
  if(!g)find('.physics').onclick=()=>{location.hash='physics';};
  find('.exit').onclick=close;
  find('.reset').onclick=()=>{if(tab==='Odd Jobs'){odd=defaultJob;select(tab);return;}outfit={};demo=-1;select(g?'Hats':'Outfits');};
  find('.action').onclick=async()=>{
    if(g){g.s.wearing={...outfit};g.store.flush();close();g.ui.toast('Outfit saved','good');return;}
    const text=tab==='Odd Jobs'?'Odd Jobs: '+odd.name+' (oddjobs='+odd.id+')':'12 Volt · Pit Fits\n'+racks.map(r=>r+': '+(garment(outfit[r])?.name??'Original')).join('\n');
    try {await navigator.clipboard.writeText(text);caption.textContent=tab==='Odd Jobs'?'Copied '+odd.name+'.':'Look copied. Paste it into chat.';}
    catch {window.prompt('Copy your look',text);}
  };
  find('.zoom').onclick=()=>{zoom=!zoom;if(tab==='Odd Jobs'){draw();return;}find('.zoom').textContent=zoom?'Full view':'Detail';};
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
      const t=ms/1000,box=tab==='Cargo',shop=tab==='Pit Fits',driving=demo>=0;
      const f=driving?Math.min(1,(ms-demo)/1650):0;
      markers.group.visible=tab==='Odd Jobs';
      pivot.visible=!markers.group.visible;
      if(markers.group.visible){
        camera.aspect=w/h;
        const x=zoom?-6:0, d=Math.max(zoom?9:18,(zoom?9:41)/camera.aspect);
        camera.position.set(x,4+d*.22,d);camera.lookAt(x,zoom?3.87:3.1,0);camera.updateProjectionMatrix();
        markers.jobs(zoom?singleJob:jobs,camera.position,t,odd.id);
        studioLight(()=>renderer.render(scene,camera));
        frame=requestAnimationFrame(tick);
        return;
      }
      pivot.rotation.y=driving?-1.02:angle+.09*Math.sin(t*1.5);
      driver.group.visible=!box&&!shop;
      driver.group.position.y=pose===2?.397:0;
      driver.update(Math.min(.05,(ms-last)/1000));last=ms;
      gate.visible=shop;ride.visible=driving;
      const icy=box&&kind==='Ice', impact=icy?.72:.48;
      const z=icy?6.4-1.7*Math.min(1,f*4):6.2-7*f;
      ride.position.set(0,.76,z);
      tools.forEach(({holder},i)=>{
        holder.visible=box&&(inspect||driving)&&kind===kinds[i+1];
        holder.position.set(0,inspect?1.15:.86,inspect?0:z-2.06);
        holder.scale.setScalar(inspect?2.55:1);
      });
      fire.visible=driving&&icy&&f>.22&&f<impact;
      if(fire.visible) fire.children.forEach((p,i)=>{
        const u=(t*3+i/12)%1;
        p.position.set(.18*u*Math.cos(i),.89+.24*u*Math.sin(i),2.4-u*2);
        p.scale.set(.12+u*.27,.11+u*.23,.43);
      });
      if(box&&driving&&f>=impact&&!broken){
        broken=true;debris.start(new T.Vector3(),kind,t);
      }
      if(box&&driving)debris.tick(t);else debris.group.visible=false;
      gifts.forEach((m,i)=>{
        m.visible=box&&!inspect&&kinds[i]===kind&&f<impact;
        if(m.visible && icy) meltCrust(m,(f-.22)/(impact-.22));
      });
      road.visible=!shop;road.scale.setScalar(driving?4:box?1.9:1);
      camera.aspect=w/h;
      const target=shop?2.95:box?(inspect?1.15:.87):zoom?(tab==='Hats'?1.44:.84):1;
      const span=shop?7.9:driving?6:box?3.15:zoom?1.42:2.48;
      const d=Math.max(span, (shop?10:driving?9:box?3.5:zoom?1.36:1.85)/camera.aspect)*1.81;
      camera.position.set(0,target+d*.145,-d);camera.lookAt(0,target,0);camera.updateProjectionMatrix();
      studioLight(()=>renderer.render(scene,camera));
      if(driving&&f===1){
        if(box){
          const pool=samples.filter((_,i)=>crateKind(i)===kind);
          let item=pool[cursors[kind]++ % pool.length];
          if(item.id===outfit[item.rack]) item=pool[cursors[kind]++ % pool.length];
          outfit[item.rack]=item.id;select(item.rack,item.rack==='Outfits');caption.textContent='Sample unlocked · '+item.name+' · Lab only';
        }else select('Outfits');
      }
    }
    frame=requestAnimationFrame(tick);
  }
  draw();frame=requestAnimationFrame(tick);
}
