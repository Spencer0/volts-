import { GB, M } from './kit';

const ink=0x212039,blue=0x1259a1,cyan=0x1caacb,mint=0x55c9b9,cream=0xb4ac97,pink=0xff4659,gold=0xe09828;
const sides=[-1,1];
function line(g:GB,c:number,x:number,y:number,u:number,v:number,r:number,z:number){
  const a=[x,y,z],b=[u,v,z];
  g.col(c,M.GLOW).rod(a,b,r,8).sphere(r,x,y,z,1,1,1,8,4).sphere(r,u,v,z,1,1,1,8,4);
}
function clipboard(g:GB){
  g.col(ink,M.PLASTIC).box(1.61,2.01,.23,0,0,0,.1);
  g.col(cyan,M.GLOW).box(1.49,1.89,.1,0,0,.12,.045);
  g.col(cream,M.GLOW).box(1.23,1.58,.06,0,-.02,.19,.02);
  g.col(ink,M.METAL).box(.81,.3,.15,0,.78,.23,.055);
  g.col(gold,M.GLOW).box(.69,.18,.09,0,.78,.31,.03).torus(.138,.057,0,1,.16,'z',12,5);
  for(let i=0;i<3;i++){
    const y=.39-i*.43;
    g.col(ink,M.PLASTIC).box(.56-i*.066,.106,.05,.15,y,.24,.02);
    if(i===2)g.col(pink,M.GLOW).pipe(.122,.067,.05,-.356,y,.252,'z',12);
    else{
      line(g,blue,-.51,y,-.4,y-.093,.049,.264);
      line(g,blue,-.4,y-.093,-.235,y+.119,.049,.264);
    }
  }
}
function toolbox(g:GB){
  g.col(ink,M.RUBBER).box(.95,.17,.28,0,.91,0,.06);
  for(const s of sides)g.box(.16,.39,.24,s*.396,.75,0);
  g.col(gold,M.GLOW).box(.63,.14,.31,0,.91,0);
  g.col(ink,M.METAL).box(2.14,1.39,.83,0,-.045,0,.12);
  g.col(blue,M.PLASTIC).box(2.03,.77,.87,0,-.27,0,.086);
  g.col(cyan,M.GLOW).box(2.06,.41,.9,0,.355,0,.089);
  for(const s of sides){
    g.col(ink,M.METAL).box(.31,.49,.11,s*.684,.094,.46);
    g.col(gold,M.GLOW).box(.19,.35,.07,s*.684,.094,.54);
  }
  g.in(0,-.24,.494,0,0,.49,q=>{
    q.col(cream,M.GLOW).box(.69,.126,.086);
    q.pipe(.147,.072,.089,-.342,0,0,'z',10);
    for(const s of sides)q.box(.22,.103,.091,.394,s*.107,0);
    q.box(.123,.25,.1,.296,0,0);
  });
}
function hotline(g:GB){
  g.col(ink,M.PLASTIC).box(1.25,1.95,.33,0,0,0,.15);
  g.col(cyan,M.GLOW).box(1.12,1.82,.16,0,0,.16,.07);
  g.col(ink,M.PLASTIC).box(.94,1.39,.1,0,.035,.244,.045);
  g.col(cream,M.GLOW).box(.41,.058,.055,0,.813,.252);
  g.col(pink,M.GLOW).cyl(.086,.062,0,-.774,.255,'z',12);
  g.in(0,.054,.34,0,0,.71,q=>{
    q.col(mint,M.GLOW).box(.152,.856,.139,-.11,0,0,.07);
    for(const s of sides)q.box(.38,.231,.176,.011,.392*s,0,.08);
  });
  for(const s of sides)for(const r of [.88,1.16]){
    line(g,mint,s*(r-.103),.419,s*r,0,.057,0);
    line(g,mint,s*(r-.103),-.419,s*r,0,.057,0);
  }
}
function letter(g:GB){
  for(const s of sides)for(let i=0;i<3;i++){
    g.in(s*.79,.29-i*.233,0,0,0,s*(.37-.09*i),q=>{
      const len=.89-i*.169;
      q.col(i===1?cyan:cream,M.GLOW).box(len,.192,.176,s*len*.5,0,0,.078);
    });
  }
  g.col(ink,M.PLASTIC).box(1.92,1.4,.29,0,0,.07,.096);
  g.col(cream,M.GLOW).box(1.77,1.23,.118,0,0,.23,.046);
  for(const s of sides){
    line(g,blue,s*.827,.534,0,-.132,.045,.306);
    line(g,blue,s*.805,-.54,s*.298,.026,.026,.298);
  }
  g.col(pink,M.GLOW).cyl(.232,.098,0,-.1,.356,'z',12);
  g.col(gold,M.GLOW).cyl(.115,.065,0,-.1,.414,'z',4);
}
function payday(g:GB){
  g.col(ink,M.METAL).cyl(1.024,.38,0,0,0,'z',20,.07);
  g.col(gold,M.GLOW).torus(.881,.105,0,0,.19,'z',24,6);
  g.col(blue,M.PLASTIC).cyl(.79,.1,0,0,.195,'z',24);
  for(const s of sides)g.col(cyan,M.GLOW).cyl(.075,.045,s*.593,0,.27,'z',6);
  g.col(cream,M.GLOW).extrude([[-.424,-.074],[.06,-.074],[.356,.655],[-.047,.655]],.084,.015,0,0,.31);
  g.extrude([[-.326,-.665],[.426,.114],[-.014,.114]],.084,.014,0,0,.322);
  for(let i=0;i<16;i++)g.in(0,0,0,0,0,i*Math.PI/8,q=>q.col(gold,M.METAL).box(.119,.059,.164,0,1,0,.018));
}
function speech(g:GB){
  g.col(ink,M.PLASTIC).box(2.12,1.71,.42,0,.152,0,.202);
  g.extrude([[-.646,-1.073],[.148,-.523],[-.545,-.481]],.253,.042);
  g.col(cyan,M.GLOW).box(1.941,1.526,.192,0,.152,.201,.089);
  g.col(ink,M.PLASTIC).box(1.737,1.327,.112,0,.152,.293,.051);
  const pts=[[-.332,.458],[-.219,.601],[.142,.601],[.311,.475],[.311,.302],[0,.112],[0,.037]];
  pts.slice(1).forEach(([x,y],i)=>line(g,mint,pts[i][0],pts[i][1],x,y,.094,.401));
  g.col(gold,M.GLOW).cyl(.119,.108,0,-.249,.407,'z',12);
}
export const oddModels:Record<string,(g:GB)=>void>={clipboard,toolbox,hotline,letter,payday,speech};
