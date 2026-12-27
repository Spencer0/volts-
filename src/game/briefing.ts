import type { MissionDef } from '../sim/mission';
import { PART } from '../sim/parts';
import { NAMES_OF } from '../data/cast';
import { SCOUT } from '../data/scout';
import { FOES } from '../data/foes';
import { RULES } from '../data/rules';
import { el, volts, mmss } from './ui';
import type { Game } from './game';

export type BriefArt = {
  face: (id:string, mood?:string)=>HTMLCanvasElement;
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

/** What a win came to. `first` means the parts are being handed over now; `won` is the best medal so far, which the table ticks off. */
export type Outcome = { medal:number; time:number; pay:number; first:boolean; best:boolean; won:number; actions:HTMLElement };
type Pieces = { face:HTMLElement; title:HTMLElement; main:HTMLElement; pay:HTMLElement; prize:HTMLElement; medals:HTMLElement };

function faceBox(who:string, art:BriefArt, mood?:string) {
  const face=el('div','dbFace');
  if(NAMES_OF[who])face.append(art.face(who,mood));
  return face;
}

function prizeBox(ids:string[], note:string, art:BriefArt) {
  const prize=el('div','dbPrize');
  for(const id of ids){
    // Use the larger vehicle render for the featured item.
    const picture=art.icons.design({name:PART[id].name,parts:[{id,p:[8,0,13],o:0,m:PART[id].mats?'ply':undefined}]});
    const artBox=el('div','dbArt',picture);
    const label=el('div','dbLabel',el('small','',note),el('strong','',PART[id].name));
    prize.append(el('div','dbItem',artBox,label));
  }
  return prize;
}

function medalTable(m:MissionDef, won:number) {
  const medals=el('div','dbMedals');
  m.medals.forEach((text,i)=>{
    const label=el('small','',ranks[i]+(won>i?' ✓':''));
    medals.append(el('div',won>i?'earned':'',label,el('span','',text),el('b','',volts(m.volts[i]))));
  });
  return medals;
}

/** Each look arranges the same pieces, before a mission and after it. */
function arrange(look:string, {face,title,main,pay,prize,medals}:Pieces) {
  const body=el('div','dbBody'), head=el('div','dbHead',face,title);
  // When there is a part to show, the cash goes elsewhere.
  const reward=prize.childElementCount?prize:pay;
  switch(look){
    case 'radio':
      title.prepend(el('div','dbWave',...[8,16,11,23,17,8,12,6].map(h=>{
        const bar=el('i');bar.style.height=h+'px';return bar;
      })));
      body.append(el('div','dbCall',face,el('div','',title,main)),reward);
      break;
    case 'sign': {
      const arrow=el('div','dbArrow');
      arrow.innerHTML='<svg viewBox="0 0 64 64" fill="currentColor" aria-hidden="true"><path d="M4 31 32 3l28 28-10 10-11-11v30H25V30L14 41z"/></svg>';
      body.append(el('div','dbRoad',arrow,el('div','',title,main)),reward);
      break;
    }
    case 'grid':
      body.append(head,main,prize,medals);
      break;
    case 'ticket':
      body.append(el('div','dbTicket',el('div','',head,main),el('div','dbStub',reward)));
      break;
    default:
      if(reward===pay)head.append(pay);
      body.append(head,main,prize);
  }
  return body;
}

/** The folded half of a card, and the button that opens it. */
function details() {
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
  return {extra,more};
}

/** The town and both labs share the same card. Only the town supplies mission actions. */
export function briefing(m:MissionDef, look:string, art:BriefArt, state:State) {
  const {won,bad,vehicle,actions}=state;
  const card=el('div','card dossier db-'+look);
  const name=NAMES_OF[m.giver] ?? 'The town';
  const face=faceBox(m.giver,art), medals=medalTable(m,won);
  const body=arrange(look,{
    face,medals,
    title:el('div','dbTitle',el('small','','Mission  /  '+name),el('h2','',m.name)),
    main:el('div','dbGoal',m.brief.goal),
    pay:el('div','dbPay',volts(m.volts[2]),el('small','','Gold')),
    prize:prizeBox(won?[]:m.parts,'First win unlock',art)
  });
  const requirement=m.rule && (shortRules.get(m.rule) ?? m.rule.text);
  if(bad)body.append(el('div','dbError',el('b','','Change vehicle'),bad));
  else if(m.lend || requirement)body.append(el('div','dbReady',m.lend?'Loaner · '+m.lend.name:'✓ '+requirement));
  const {extra,more}=details();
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

/** The other half of the ticket: the same card once the mission is won. */
export function debriefing(m:MissionDef, look:string, art:BriefArt, o:Outcome) {
  const card=el('div','card dossier dbWon db-'+look);
  const who=m.win[0]?.who ?? m.giver;
  const face=faceBox(who,art,'happy'), medals=medalTable(m,o.won);
  const parts=o.first?m.parts:[];
  const cash='+'+volts(o.pay);
  const rank=el('div','dbRank m'+o.medal,
    el('i','','★'),
    el('div','',el('strong','',ranks[o.medal-1]),o.time?el('span','',mmss(o.time)+(o.best?' · Your best yet':'')):null));
  // The podium has no other place for the cash, and a new part takes the place of it in the rest.
  if(parts.length||look==='grid')rank.append(el('b','dbCash',cash));
  const main=el('div','dbGoal',rank);
  if(m.win[0])main.append(el('p','dbQuote',m.win[0].text));
  const body=arrange(look,{
    face,medals,main,
    title:el('div','dbTitle',el('small','','Mission complete'),el('h2','',m.name)),
    pay:el('div','dbPay',cash,el('small','','Paid')),
    prize:prizeBox(parts,'Yours now',art)
  });
  if(o.medal<3 && look!=='grid')body.append(el('div','dbReady',ranks[o.medal]+' next · '+m.medals[o.medal]));
  const {extra,more}=details();
  if(look==='sign')extra.append(face);
  for(const line of m.win.slice(1))extra.append(el('p','',el('b','',(NAMES_OF[line.who] ?? 'The town')+' '),line.text));
  if(parts.length){
    const facts=el('div','facts');
    for(const id of parts)facts.append(el('div','',el('b','',PART[id].name),el('span','',PART[id].job)));
    extra.append(facts);
  }
  if(look!=='grid')extra.append(medals);
  if(m.others.length)extra.append(el('div','dbOthers',el('b','','Other people did it like this'),...m.others.slice(0,2).map(t=>el('p','',t))));
  card.append(body,extra,el('div','dbFoot',more,o.actions));
  return card;
}
