import type { MissionDef } from '../sim/mission';
import { PART } from '../sim/parts';
import { NAMES_OF } from '../data/cast';
import { SCOUT } from '../data/scout';
import { FOES } from '../data/foes';
import { RULES } from '../data/rules';
import { el, volts } from './ui';
import type { Game } from './game';

export type BriefArt = {
  face: (id:string)=>HTMLCanvasElement;
  icons: Pick<Game['icons'],'design'>;
};
type State = { won:number; bad:string|null; vehicle:string; actions:HTMLElement };
const shortRules=new Map([
  [RULES.snow,'Snow gear on 4 corners'],
  [RULES.school,'6 spare seats'],
  [RULES.mourners,'2 spare seats'],
  [RULES.soft,'Upholstered part'],
  [RULES.noWheels,'No wheels'],
  [RULES.silent,'Silent power only'],
  [RULES.ice,'4 Ice-Pick Wheels'],
  [RULES.lobber,'Snow gear on 4 corners + snow weapon'],
  [RULES.warm,'Snow gear on 4 corners + Patio Heater'],
  [RULES.rescue,'Snow gear on 4 corners + 3 spare seats'],
  [RULES.gravity,'Snow gear on 4 corners · No power']
]);
const ranks=['Bronze','Silver','Gold'];

/** The town and both labs share the same card. Only the town supplies mission actions. */
export function briefing(m:MissionDef, look:string, art:BriefArt, state:State) {
  const {won,bad,vehicle,actions}=state;
  const card=el('div','card dossier db-'+look);
  const name=NAMES_OF[m.giver] ?? 'The town';
  const face=el('div','dbFace');
  if(NAMES_OF[m.giver])face.append(art.face(m.giver));
  const kind=m.kind==='side'?'Odd job':m.kind==='boss'?'Boss':m.kind==='finale'?'Finale':'Mission';
  const title=el('div','dbTitle',el('small','',kind+'  /  '+name),el('h2','',m.name));
  const goal=el('div','dbGoal',m.brief.goal);
  const pay=el('div','dbPay',volts(m.volts[2]),el('small','','Gold'));
  const head=el('div','dbHead',face,title);
  const prize=el('div','dbPrize');
  if(!won)for(const id of m.parts){
    // Use the larger vehicle render for the featured item.
    const picture=art.icons.design({name:PART[id].name,parts:[{id,p:[8,0,13],o:0,m:PART[id].mats?'ply':undefined}]});
    const artBox=el('div','dbArt',picture);
    const label=el('div','dbLabel',el('small','','First win unlock'),el('strong','',PART[id].name));
    prize.append(el('div','dbItem',artBox,label));
  }
  // When there is a part to win, leave the cash breakdown with the medals.
  const reward=prize.childElementCount?prize:pay;
  const medals=el('div','dbMedals');
  m.medals.forEach((text,i)=>{
    const label=el('small','',ranks[i]+(won>i?' ✓':''));
    medals.append(el('div',won>i?'earned':'',label,el('span','',text),el('b','',volts(m.volts[i]))));
  });
  const body=el('div','dbBody');
  switch(look){
    case 'radio':
      title.prepend(el('div','dbWave',...[8,16,11,23,17,8,12,6].map(h=>{
        const bar=el('i');bar.style.height=h+'px';return bar;
      })));
      body.append(el('div','dbCall',face,el('div','',title,goal)),reward);
      break;
    case 'sign': {
      const arrow=el('div','dbArrow');
      arrow.innerHTML='<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><path d="M4 31 32 3l28 28-10 10-11-11v30H25V30L14 41z"/></svg>';
      body.append(el('div','dbRoad',arrow,el('div','',title,goal)),reward);
      break;
    }
    case 'grid':
      body.append(head,goal,prize,medals);
      break;
    case 'ticket': {
      const stub=el('div','dbStub',reward);
      body.append(el('div','dbTicket',el('div','',head,goal),stub));
      break;
    }
    default:
      if(reward===pay)head.append(pay);
      body.append(head,goal,prize);
  }
  const requirement=m.rule && (shortRules.get(m.rule) ?? m.rule.text);
  if(bad)body.append(el('div','dbError',el('b','','Change vehicle'),bad));
  else if(m.lend || requirement)body.append(el('div','dbReady',m.lend?'Loaner · '+m.lend.name:'✓ '+requirement));
  const extra=el('div','dbExtra');
  extra.hidden=true;
  const more=el('button','dbMore','Details +');
  more.setAttribute('aria-expanded','false');
  more.onclick=()=>{
    extra.hidden=!extra.hidden;
    more.textContent=extra.hidden?'Details +':'Details −';
    more.setAttribute('aria-expanded',String(!extra.hidden));
    if(!extra.hidden)extra.scrollIntoView({block:'nearest'});
  };
  // Keep the full brief available even on a repeat attempt.
  if(look==='sign')extra.append(face);
  for(const line of m.intro)extra.append(el('p','',el('b','',(NAMES_OF[line.who]??name)+' '),line.text));
  const facts=el('div','facts');
  for(const [k,v] of [['Ground',m.brief.terrain],['Conditions',m.brief.conditions],['Trouble',m.brief.opposition],['Rule',m.rule?.text],['Vehicle',vehicle]]){
    if(v)facts.append(el('div','',el('b','',k),el('span','',v)));
  }
  extra.append(facts);
  if(look!=='grid')extra.append(medals);
  const scouts=el('div','scout');
  for(const id of SCOUT[m.id]??[])if(FOES[id])scouts.append(el('div','',art.icons.design(FOES[id]),el('small','',FOES[id].name)));
  if(scouts.childElementCount)extra.append(scouts);
  const footer=el('div','dbFoot',more,actions);
  card.append(body,extra,footer);
  return card;
}
