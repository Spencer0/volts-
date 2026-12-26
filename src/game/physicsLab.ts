import * as T from 'three';
import { Phys, RAPIER } from '../sim/phys';
import { flat } from '../sim/testworld';
import { BLUE } from '../sim/blueprints';
import { Vehicle } from '../sim/vehicle';
import { impacts, strikeArmor, type Strike } from '../sim/impact';
import { VehicleView } from '../render/vehicleView';
import { studioLight, studioScene } from '../render/characters';
import { cargo, Fragments } from '../render/freight';
import { impactChoice, useImpact } from './impactChoice';
import css from './physicsLab.css';

// A short metallic transient with a separate low thump on a successful break.
function clang(ctx:AudioContext,hit:Strike){
  const t=ctx.currentTime;
  for(const [freq,level,decay] of [[99,.22,.22],[523,.06,.38],[1127,.04,.25],[2410,.025,.15]]){
    const tone=ctx.createOscillator(),amp=ctx.createGain();
    tone.type=freq<100?'triangle':'sine';
    tone.frequency.value=freq*hit.style.pitch;
    tone.frequency.exponentialRampToValueAtTime(tone.frequency.value*(freq<100?.35:.98),t+decay);
    amp.gain.value=level*(hit.broken?1:.62);
    amp.gain.exponentialRampToValueAtTime(.0001,t+decay);
    tone.connect(amp).connect(ctx.destination);tone.start(t);tone.stop(t+decay);
  }
}

export async function physicsLab(){
  await RAPIER.init();
  const {L,fn}=flat(),ph=new Phys(L,fn);
  const root=document.createElement('div');
  root.id='impactLab';
  root.innerHTML=`<style>${css}</style><main>
    <header><div><small>ROADUNWORTHY / ARMOR</small><h1>Physics & Interaction Lab</h1></div><a href="#mobile">Style Lab</a></header>
    <section><canvas></canvas><output aria-live="polite"></output><button class="slow">½ speed</button></section>
    <nav></nav><p></p>
    <label>Speed <input type="range" min="15" max="65" step="5" value="40"><b></b></label>
    <footer><button>Ram bare</button><button>Hammer hit</button></footer>
    <button class="apply"></button>
  </main>`;
  const canvas=root.querySelector('canvas')!;
  const renderer=new T.WebGLRenderer({canvas,antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=studioScene(), camera=new T.PerspectiveCamera(36,1,.1,105);
  scene.background=new T.Color(0x98e4ef);
  scene.fog=new T.Fog(0xb6e6eb,24,68);
  const crate=cargo('Armored'),debris=new Fragments(scene);
  scene.add(crate);
  const unit=new T.BoxGeometry(),mats=new Map<number,T.MeshStandardMaterial>();
  function block(color:number,x:number,y:number,z:number,w:number,h:number,d:number){
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}));
    const mesh=new T.Mesh(unit,mats.get(color));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);scene.add(mesh);
  }
  block(0x4d526e,0,-.11,0,100,.2,120);
  block(0x726f83,0,-.055,0,9,.11,90);
  for(const s of [-1,1]){
    block(0xffca48,4*s,.002,0,.105,.006,90);
    for(let i=-18;i<=18;i++){
      block(0xffefcc,s*2.12,.004,i*2,.091,.01,.86);
      block(i%2?0xec5142:0xffebc3,s*4.42,.03,i*2,.66,.06,1.99);
      if(s<0)block(i%2?0x25365a:0xffc457,-5,.4,i*2, .46,.8,1.98);
    }
  }
  for(let i=-10;i<=10;i++)block(i%3?0x67879f:0x465975,-12,-.1,i*4,5,3+(i*i%7),3.9);
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x231934,transparent:true,opacity:.46}));
  shadow.rotation.x=-Math.PI/2;shadow.scale.set(1.31,2.31,1);scene.add(shadow);
  const target=shadow.clone();target.scale.set(1.36,1.36,1);target.position.y=.018;scene.add(target);
  const nav=root.querySelector('nav')!,status=root.querySelector('output')!,speed=root.querySelector('input')!;
  const apply=root.querySelector<HTMLButtonElement>('.apply')!,slow=root.querySelector<HTMLButtonElement>('.slow')!;
  let style=impactChoice(),half=false,active=false,elapsed=0,contact=0,carry=0;
  let car:Vehicle,view:VehicleView,hit:Strike|null=null,sound:AudioContext|undefined;
  function reset(hammer:boolean,launch:boolean){
    view?.dispose();car?.remove();
    const d=structuredClone(BLUE.first.d);
    if(hammer)d.parts.push({id:'hammer',p:[8,0,10],o:0});
    car=new Vehicle(ph,d,0,0,launch?8:5,0);
    for(let i=0;i<30;i++)ph.step();
    view=new VehicleView(d,car);scene.add(view.group);
    if(launch)for(const g of car.grp)g.body.setLinvel({x:0,y:0,z:-Number(speed.value)/3.6},true);
    active=launch;hit=null;elapsed=carry=0;
    status.textContent=launch?(hammer?'Hammer armed':'Bare bumper'):'Choose a test';
    crate.visible=target.visible=true;debris.group.visible=false;
    crate.rotation.set(0,0,0);crate.position.y=0;
    apply.textContent=style===impactChoice()?'Play in town · '+style.name:'Use '+style.name+' in town';
    root.querySelector('p')!.textContent=style.note;
    [...nav.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(style===impacts[i])));
  }
  impacts.forEach((s,i)=>{
    const b=document.createElement('button');b.textContent=(i+1)+' '+s.name;
    b.style.setProperty('--tint','#'+s.color.toString(16));
    b.onclick=()=>{style=s;reset(false,false);};nav.append(b);
  });
  root.querySelectorAll('footer button').forEach((b,i)=>b.addEventListener('click',()=>{
    if(window.AudioContext){
      sound??=new AudioContext();void sound.resume();
    }
    reset(i===1,true);
  }));
  apply.onclick=()=>{
    if(useImpact(style.name))location.hash='';
    else status.textContent='Enable storage to use in town';
  };
  speed.oninput=()=>{root.querySelector('b')!.textContent=speed.value+' km/h';};
  speed.dispatchEvent(new Event('input'));
  slow.onclick=()=>{half=!half;slow.setAttribute('aria-pressed',String(half));};
  document.body.append(root);document.getElementById('boot')?.remove();
  reset(false,false);
  const origin=new T.Vector3();
  let last=performance.now();
  function frame(now:number){
    const dt=Math.min(.1,(now-last)/1000)*(half?.5:1);last=now;
    if(active)carry+=dt;
    while(active&&carry>=1/60){
      carry-=1/60;elapsed+=1/60;
      ph.step();ph.ev.length=0;
      if(!hit){
        hit=strikeArmor(car,origin,style);
        if(hit){
          contact=elapsed;
          crate.visible=target.visible=!hit.broken;
          debris.start(origin,'Armored',elapsed,hit);
          if(sound)clang(sound,hit);
          status.textContent=(hit.broken?'SMASH':'BOUNCE')+' · '+Math.round(hit.speed*3.6)+' km/h';
        }
      }
      if(hit?elapsed-contact>1.25:elapsed>3)active=false;
    }
    const age=elapsed-contact;
    if(hit){
      debris.tick(elapsed);
      crate.rotation.x=.17*Math.sin(age*32)*Math.max(0,1-age*2.2);
      crate.position.y=Math.abs(crate.rotation.x)*.93;
    }
    view.update(dt,1);
    shadow.position.set(car.pos.x,.02,car.pos.z);
    shadow.material.opacity=.44/Math.max(1,car.pos.y);
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w&&h){
      if(canvas.width!==Math.floor(w*renderer.getPixelRatio())||canvas.height!==Math.floor(h*renderer.getPixelRatio()))renderer.setSize(w,h,false);
      camera.aspect=w/h;
      // Follow fast launches once both objects no longer fit a readable shot.
      const separation=Math.min(9,Math.abs(car.pos.z));
      const z=car.pos.z-Math.sign(car.pos.z)*separation*.47,x=car.pos.x*.55;
      const dist=Math.max(8.8,(separation+5)*1.62/camera.aspect);
      const shake=hit ? .14*Math.sin(age*90)*Math.max(0,1-age*4):0;
      camera.position.set(x+dist*.86,1+dist*.45+shake,z-dist*.32);
      camera.lookAt(x,1.14+shake,z);camera.updateProjectionMatrix();
      studioLight(()=>renderer.render(scene,camera));
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
