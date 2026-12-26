import { B, mix, type Sk } from './characters_kit';
import { M } from './kit';
import { garment, type Lookbook } from '../sim/wardrobe';

export let wearing:Lookbook = {};
export function changeLook(next:Lookbook) { wearing={...next}; }

const ink=0x201d36, gold=0xffbd37, ivory=0xfff1ce, hide=0x763630;
const sides=[-1,1], tau=2*Math.PI;
type Piece=NonNullable<ReturnType<typeof garment>>;

// Hat coordinates start at the brow, facing -Z. All three use the helmet spring.
export function headwear(k:Sk) {
  const hat=garment(wearing.Hats);
  if(!hat) return false;
  k.bone(B.s0).push().at(0,k.hc+.135,0,0,0,0,[k.B.hw/.25,1,k.B.hd/.235]);
  hats[hat.model](k,hat);
  k.pop();
  return true;
}

function dome(k:Sk,c:number){
  k.col(c,M.CLOTH).loft([[-.005,.332,.322],[.102,.335,.319],[.211,.295,.28],
    [.272,.211,.204],[.302,.115,.106],[.31,0,0]],24,2.65);
}

function band(k:Sk,c:number,y:number,h:number,r:number){
  k.col(c,M.CLOTH).loft([[y-h/2,r,r*.97],[y+h/2,r,r*.97]],24,2.65);
}

// Two pincers and stalk eyes rise above the rolled brim. The rear carries a
// scalloped carapace, so the same creature reads in the chase camera.
function corsair(k:Sk,{color,trim}:Piece){
  dome(k,color);
  band(k,ink,.019,.083,.351);
  band(k,trim,.05,.022,.354);
  for(const s of sides){
    k.col(color,M.PLASTIC).rod([s*.226,.12,0],[s*.392,.223,0],.054,8);
    k.in(s*.422,.264,0,0,0,-s*.26,()=>{
      k.col(color,M.PLASTIC).blob(.13,.117,.093,0,0,0,12,7);
      k.in(s*.092,.083,0,0,0,s*.16,()=>k.blob(.055,.132,.069,0,0,0,10,7));
      k.in(-s*.075,.058,0,0,0,-s*.16,()=>k.blob(.046,.098,.064,0,0,0,10,7));
      k.col(0xff9871,M.MATTE).blob(.034,.018,.009,s*.046,.024,-.09);
    });
    k.col(color,M.PLASTIC).rod([s*.108,.207,-.169],[s*.129,.338,-.199],.043);
    k.col(ink).sphere(.081,s*.129,.336,-.2);
    k.col(ivory).sphere(.074,s*.129,.337,-.23);
    k.col(ink).sphere(.042,s*.12,.337,-.281);
    k.col(0xffffff).sphere(.014,s*.12+.011,.352,-.319,1,1,1,6,4);
    for(let i=0;i<3;i++){
      k.col(mix(color,ivory,.45),M.MATTE).blob(.019,.015,.01,s*(.12+.038*i),.122+.012*(i%2),-.307+.015*i);
      k.col(mix(color,ink,.27),M.CLOTH).tube([[s*.028,.293,.06],[s*(.081+i*.063),.213,.212-i*.023],[s*(.11+i*.073),.071,.32-i*.045]],.013,5);
    }
  }
  k.col(ink).tube([[-.055,.146,-.327],[-.026,.122,-.332],[.026,.122,-.332],[.055,.146,-.327]],.009,6);
  k.col(trim,M.METAL).extrude([[-.052,0],[0,-.051],[.052,0],[0,.051]],.034,.006,0,.026,-.358);
}

function aviator(k:Sk,{color,trim}:Piece){
  dome(k,color);
  band(k,ink,.061,.075,.35);
  band(k,ivory,.062,.016,.354);
  k.col(hide,M.CLOTH).box(.19,.05,.049,0,.125,-.332,.012);
  for(const s of sides){
    // Swept pinions, glass lenses, chunky headphone housings.
    for(let i=0;i<3;i++){
      k.in(s*.294,.105-i*.056,.027,0,-s*.42,s*(.64-i*.18),()=>{
        const l=.27-i*.048;
        const fin=[[0,-.044],[l*.72,-.024],[l,.07],[l*.5,.045],[0,.038]].map(([x,y])=>[s*x,y]);
        k.col(i===1?ivory:trim,M.CLOTH).extrude(s<0?fin.reverse():fin,.044,.009);
      });
    }
    k.col(ink,M.PLASTIC).cyl(.114,.062,s*.323,-.039,0,'x',12);
    k.col(trim,M.METAL).cyl(.085,.033,s*.36,-.039,0,'x',12);
    k.col(ivory,M.CLOTH).cyl(.045,.021,s*.383,-.039,0,'x',12);
    k.in(s*.136,.115,-.305,-.13,-s*.28,0,()=>{
      k.col(ink,M.CLOTH).cyl(.121,.084,0,0,0,'z',16,.012);
      k.col(gold,M.METAL).cyl(.107,.052,0,0,-.042,'z',16,.008);
      k.col(0x183050,M.GLASS).blob(.088,.088,.035,0,0,-.07,16,8);
      k.col(0x69eaff,M.PLASTIC).blob(.063,.023,.012,0,-.044,-.096);
      k.col(ivory).blob(.025,.018,.013,.032,.038,-.102);
    });
  }
  k.col(trim,M.CLOTH).in(0,.245,0,0,Math.PI/2,0,g=>
    g.extrude([[-.197,-.082],[.077,.081],[.17,.11],[.037,-.07]],.058,.012));
  k.col(gold,M.METAL).box(.12,.083,.035,0,.06,.346,.012);
  k.col(hide).box(.076,.041,.024,0,.06,.365,.005);
}

function toadstool(k:Sk,{color,trim}:Piece){
  k.col(ivory,M.CLOTH).loft([[-.015,.325,.315],[.029,.434,.421],[.084,.454,.445]],24);
  k.col(mix(color,0x61ed60,.22),M.CLOTH).loft([[.067,.454,.445],[.116,.46,.45],[.21,.376,.366],
    [.305,.25,.24],[.356,.123,.121],[.37,0,0]],24);
  for(let i=0;i<10;i++){
    const a=i*tau/10,r=i%2?.302:.412,h=i%2?.277:.184;
    k.in(0,0,0,0,a,0,()=>k.in(0,h,-r,.84,0,0,()=>{
      const size=i%2?.052:.081;
      k.col(i%2?trim:ivory,M.CLOTH).blob(size,size,.022,0,0,0,10,6);
    }));
  }
  k.col(ink,M.LEAF).tube([[0,.34,0],[-.025,.414,.01],[.018,.49,.012]],.016,6);
  for(const s of sides)k.in(s*.079,.437+s*.019,0,0,0,s*.45,()=>{
    k.col(s>0?0xaded46:0x54b044,M.LEAF).blob(.109,.052,.038);
    k.col(0x357d45,M.LEAF).box(.146,.009,.009,0,0,-.035);
  });
  // Off-centre daisy sewn onto the brim.
  k.in(-.254,.129,-.408,.33,.57,0,()=>{
    for(let i=0;i<6;i++)k.in(0,0,0,0,0,i*tau/6,()=>k.col(ivory,M.CLOTH).blob(.032,.055,.028,0,.059,0));
    k.col(gold,M.PLASTIC).sphere(.044,0,0,-.023);
  });
}

const hats={tide:corsair,sky:aviator,grove:toadstool};

// A top supplies the front and collar. Gear supplies the belt, silhouette
// and a back piece fixed to the chest rather than the driver's head.
export function uniform(k:Sk) {
  const suit=garment(wearing.Outfits), shirt=garment(wearing.Shirts)??suit;
  if(!shirt) return false;
  const {color,trim,model}=shirt;
  const {hip,neck,depth}=k.B;
  const panel=(c:number,pts:number[][],lift=.023)=>k.col(c,M.CLOTH).app(pts,lift);
  const patch=(c:number,x:number,y:number,w:number,h:number,lift=.023)=>
    panel(c,[[x,y],[x+w,y],[x+w,y+h],[x,y+h]],lift);
  if(model==='tide'){
    for(let i=0;i<4;i++) patch(ivory,-.105,.098+.067*i,.21,.034);
    for(const s of sides){
      panel(ink,[[s*.058,.061],[s*.167,.08],[s*.169,.378],[s*.112,.403]],.029);
      panel(trim,[[s*.052,.06],[s*.07,.06],[s*.122,.4],[s*.104,.4]],.034);
      for(let j=0;j<3;j++) k.stud(s*(.101+.012*j),.143+.071*j,.017,gold,M.METAL,.045);
      k.bone(s<0?B.armL:B.armR).col(trim,M.CLOTH).blob(.102,.047,.109,s*k.B.sw,hip+k.B.sh-.035,0);
    }
    k.bone(B.chest).col(color,M.CLOTH).blob(.088,.054,.046,0,hip+.325,-depth-.044);
  }else if(model==='sky'){
    patch(ink,-.019,.069,.038,.272);
    for(let i=0;i<7;i++)patch(ivory,-.011,.117+.03*i,.022,.012,.03);
    for(const s of sides)panel(ivory,[[s*.023,.188],[s*.143,.28],[s*.143,.326],[s*.023,.242]]);
    k.bone(B.chest).col(trim,M.CLOTH).blob(.226,.067,.219,0,hip+neck-.074,0,14);
    k.blob(.073,.061,.056,.096,hip+.344,-.185);
    k.in(.115,hip+.231,-.205,0,0,.23,g=>{
      g.box(.084,.197,.035,0,0,0,.012);
      g.col(ivory,M.CLOTH).box(.085,.024,.037,0,-.051,0);
    });
  }else{
    for(const s of sides){
      panel(mix(color,ink,.38),[[s*.02,.27],[s*.151,.095],[s*.165,.355],[s*.105,.392]]);
      panel(trim,[[0,.279],[s*.15,.111],[s*.15,.14],[0,.31]],.03);
    }
    k.bone(B.chest);
    for(let i=0;i<9;i++){
      k.in(0,hip+neck-.066,0,0,i*tau/9,0,()=>{
        k.col(i%2?0x9ad839:0x6ab637,M.LEAF).blob(.092,.082,.066,0,-.015,-.164);
      });
    }
    k.col(gold,M.METAL).torus(.044,.011,0,hip+.295,-.232,'z',12,5);
    k.col(trim,M.PLASTIC).sphere(.034,0,hip+.295,-.235);
  }
  if(!suit)return true;
  k.bone(B.pelvis).col(hide,M.CLOTH).box(.424,.081,.39,0,hip+.057,0,.022);
  k.col(gold,M.METAL).box(.116,.088,.033,0,hip+.058,-.203,.014);
  k.col(ink).box(.073,.047,.027,0,hip+.058,-.22,.005);
  k.col(gold).box(.04,.011,.02,.017,hip+.058,-.234);
  k.bone(B.chest).push().at(0,hip+.216,depth+.04);
  packs[suit.model](k,suit);
  k.pop();
  return true;
}

function lifering(k:Sk,{color}:Piece){
  // Rope binding around a striped life preserver.
  k.col(ivory,M.CLOTH).torus(.148,.056,0,0,.062,'z',24,8);
  for(let i=0;i<4;i++)k.in(0,0,.062,0,0,i*tau/4,g=>{
    g.col(color,M.CLOTH).torus(.148,.06,0,0,0,'z',6,8,.71);
  });
  k.col(gold,M.CLOTH).torus(.216,.012,0,0,.062,'z',20,5);
  for(const s of sides){
    k.col(hide,M.CLOTH).box(.051,.126,.081,s*.212,-.114,.025,.014);
    k.col(gold,M.METAL).cyl(.028,.116,s*.212,-.055,.025,'x',8);
  }
}

function wings(k:Sk,{trim,color}:Piece){
  for(const s of sides){
    for(let i=0;i<3;i++){
      k.in(s*.08,.064-i*.059,.079,0,-s*.21,s*(.42-i*.21),()=>{
        const l=.318-i*.055;
        k.col(i===1?trim:ivory,M.CLOTH).blob(l/2,.048,.033,s*l/2,0,0);
      });
    }
  }
  k.col(ink,M.METAL).box(.22,.306,.169,0,-.012,.071,.039);
  k.col(color,M.PLASTIC).box(.179,.21,.127,0,.016,.118,.034);
  k.col(gold,M.METAL).cyl(.076,.041,0,.03,.19,'z',12);
  k.col(ink).cyl(.058,.043,0,.03,.201,'z',12);
  for(let i=0;i<3;i++)k.in(0,.03,.23,0,0,i*tau/3,()=>k.col(ivory).blob(.018,.045,.013,.007,.035,0));
  k.col(trim).sphere(.024,0,.03,.244);
  k.col(steel,M.METAL).cyl(.071,.075,0,-.161,.093,'y',10,.01,.055);
}
const steel=0x586580;

function satchel(k:Sk,{trim,color}:Piece){
  k.col(hide,M.CLOTH).box(.36,.299,.212,0,-.041,.072,.046);
  k.col(trim,M.CLOTH).box(.345,.156,.096,0,.024,.147,.027);
  k.col(color,M.CLOTH).cyl(.065,.417,0,.133,.095,'x',12,.016);
  for(const s of sides){
    k.col(hide,M.CLOTH).cyl(.069,.034,s*.117,.133,.095,'x',12,.003);
    k.col(ivory,M.CLOTH).torus(.039,.009,s*.21,.133,.095,'x',12,4);
    k.col(0xbd6731,M.CLOTH).box(.045,.182,.024,s*.11,-.066,.197,.005);
    k.col(gold,M.METAL).box(.053,.043,.02,s*.11,-.062,.212,.005);
  }
  k.col(ivory,M.CLOTH).box(.145,.09,.018,0,-.007,.203,.006);
  for(const s of sides)k.col(hide).rod([s*.067,.031,.215],[0,-.012,.215],.005,5);
  k.col(0xc53931).cyl(.021,.016,0,-.01,.221,'z',8);
}
const packs={tide:lifering,sky:wings,grove:satchel};
