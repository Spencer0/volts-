import { WebGLRenderer } from 'three';
import { portrait, type CharId } from '../render/characters';
import { thumbnail } from '../render/vehicleView';
import { kindOf, onStyle, style, setStyle } from '../core/style';
import { MISSIONS, MISSION } from '../data/missions';
import { BLUE } from '../sim/blueprints';
import { MissionRun } from '../sim/mission';
import { el } from './ui';
import { briefing, debriefing, type BriefArt } from './briefing';
import css from './style.css';
import briefCss from './briefing.css';

function button(text:string, fn:()=>void, cls='plain'){
  const b=el('button','btn '+cls,text);
  b.onclick=fn;
  return b;
}

// Run real vehicle checks without starting a job, unlocking anything or posting dialogue.
export function previewBrief(box:HTMLElement,art:BriefArt){
  const stage=el('div','dbStage');
  const select=el('select');
  select.setAttribute('aria-label','Sample mission');
  for(const m of MISSIONS)select.add(new Option(m.name,m.id));
  select.value='snow_climb';
  const host=el('div','dbHost');
  const status=el('div','dbStatus');
  status.setAttribute('aria-live','polite');
  const cars=[BLUE.snowcar.d,BLUE.first.d,BLUE.snowtaxi.d];
  let index=0,medal=3,over=false;
  const when=button('',()=>{over=!over;draw();},'plain small');
  const draw=()=>{
    const m=MISSION[select.value],d=m.lend??cars[index];
    when.textContent=over?'Show before':'Show after a win';
    if(over){
      const actions=el('div','dbActions');
      actions.append(button('Do it again',()=>{medal=medal%3+1;draw();}),button('Workshop',()=>{over=false;draw();}),button('Carry on',()=>{over=false;draw();},'red'));
      host.replaceChildren(debriefing(m,style('briefs'),art,{medal,time:29.3,pay:m.volts[medal-1],first:medal===3,best:medal===3,won:medal,actions}));
      status.textContent='Preview · '+(medal===3?'first win':'a repeat win');
      return;
    }
    const bad=MissionRun.refuse(m,d);
    const actions=el('div','dbActions');
    actions.append(button('Later',()=>{select.selectedIndex=(select.selectedIndex+1)%select.length;draw();}));
    if(!m.lend)actions.append(button('Change vehicle',()=>{index=(index+1)%cars.length;draw();},bad?'red':'plain'));
    if(!bad)actions.append(button(m.lend?'Borrow & go':'Start',()=>{
      status.textContent='Preview only · '+d.name+' is ready to go!';
    },'red'));
    host.replaceChildren(briefing(m,style('briefs'),art,{bad,won:0,vehicle:d.name,actions}));
    status.textContent='Preview · '+d.name+(m.lend?' (loaner)':'');
  };
  select.onchange=draw;
  stage.append(el('div','dbPick',select,when),host,status);box.append(stage);
  draw();
  return onStyle('briefs',draw);
}

export function mobileBriefLab(){
  const root=document.getElementById('ui')!;
  document.head.append(el('style','',css+briefCss));
  const page=el('div','dbMobile');
  const back=el('a','','‹ Style Lab');back.href='#mobile';
  const nav=el('div','dbOptions');
  const controls=kindOf('briefs').opts.map(opt=>button(opt.name,()=>{
    setStyle('briefs',opt.id);
    highlight();
  }));
  function highlight(){
    controls.forEach((b,i)=>b.setAttribute('aria-pressed',String(kindOf('briefs').opts[i].id===style('briefs'))));
  }
  highlight();nav.append(...controls);
  const copy=button('Copy pick',async()=>{
    const opt=kindOf('briefs').opts.find(o=>o.id===style('briefs'))!;
    const text='Briefings: '+opt.name+' (briefs='+opt.id+')';
    try{await navigator.clipboard.writeText(text);copy.textContent='Copied!';}
    catch{window.prompt('Copy your pick',text);}
    setTimeout(()=>copy.textContent='Copy pick',1700);
  },'small');
  page.append(el('header','',back,el('h2','','Briefings'),copy),nav);
  root.append(page);
  let r:WebGLRenderer|undefined;
  try{r=new WebGLRenderer({alpha:true,antialias:true});}catch{}
  const blank=()=>el('canvas');
  previewBrief(page,{
    face:id=>r?portrait(r,id as CharId,'neutral',160):blank(),
    icons:{
      design:d=>r?thumbnail(r,d,150):blank()
    }
  });
  document.getElementById('boot')?.remove();
}
