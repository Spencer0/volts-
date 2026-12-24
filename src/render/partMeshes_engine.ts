/** Power and fuel. Engines sit on the family mount; their block is a 'shake' node, pulleys and fans 'spin'. */
import { PB, PM, C, M, Maker, round } from './partMeshes_kit';
const PI = Math.PI, R: Record<string, Maker> = {};
export default R;
/** pulley or fan disc facing d */
const fan = (g: PB, r: number, n: number, col: number, w = .07, tw = .5) => { g.col(col, M.PLASTIC); for (let i = 0; i < n; i++) g.in(0, 0, 0, 0, 0, i / n * PI * 2, () => g.in(0, r * .58, 0, 0, tw, 0, () => g.bx(w, r * .8, .018))); };
const plug = (g: PB, x: number, y: number, z: number) => g.col(C.cream, M.PLASTIC).cy(.026, .07, x, y, z, 'y', 6, .02, 2).col(C.dark).knob(.034, .05, x, y + .03, z, '+y', 6);
R.mower = (p, b) => {
  b.mount(.6, .6); b.col(C.grey3, M.METAL).cyl(.2, .1, 0, -.25, 0, 'y', 10, .02);
  p.node('block', 'shake', [0, -.2, 0], [0, 1, 0], g => {
    g.col(C.grey1, M.METAL).box(.4, .22, .36, 0, .06, .02, .03); for (let i = 0; i < 5; i++) g.col(i % 2 ? C.grey2 : C.grey1, M.METAL).bx(.38, .2, .028, 0, .06, -.2 - i * .034); plug(g, .0, .19, -.28);
    g.paint(C.red).lathe([[.27, .15], [.29, .18], [.28, .33], [.22, .39], [.15, .395]], 14).col(C.dark, M.PLASTIC).lathe([[.15, .385], [0, .385]], 12); g.paint(C.red); for (let i = 0; i < 6; i++) g.in(0, .4, 0, 0, i * PI / 6, 0, () => g.bx(.3, .02, .022));
    g.paint2(C.cream).rb(.2, .16, .34, .26, .16, .08, .05).col(C.dark, M.PLASTIC).knob(.055, .035, .26, .24, .08, '+y', 8); g.col(C.steel, M.METAL).box(.12, .15, .24, -.27, .07, .06, .03).col(C.dark, M.METAL); for (const z of [0, .06, .12]) g.on('-x', -.33, .07, z, q => q.q(0, 0, .025, .1));
    g.on('+x', .36, .16, .08, q => q.col(C.ink, M.PLASTIC).text('3RD PULL', 0, 0, .045, .008, 1.1)); }, .008);
  p.node('fan', 'spin', [0, .188, 0], [0, 1, 0], g => g.in(0, 0, 0, PI / 2, 0, 0, () => fan(g, .15, 4, C.mustard, .06, .3)), 1, 1);
  p.node('cord', 'bob', [-.2, .08, .18], [0, 0, 1], g => { g.col(C.dark, M.CLOTH).bend([[0, 0, 0], [-.07, .03, .1], [-.05, -.12, .14]], .016, 4); g.col(C.mustard, M.PLASTIC).cyl(.03, .16, -.05, -.14, .14, 'x', 6, .01); }, .3);
  b.col(C.leaf, M.LEAF); for (const [x, z, r] of [[.24, .22, .4], [-.18, .25, 1.6], [.22, -.2, 2.4], [-.25, -.12, 3]]) b.in(x, -.29, z, 0, r, .3, () => b.quad([-.02, 0, 0], [.02, 0, 0], [.03, .13, .03], [.02, .13, .03]).quad([.02, 0, 0], [-.02, 0, 0], [.02, .13, .03], [.03, .13, .03])); p.at('exhaust', [-.35, -.13, .06], [-1, .2, 0]);
};
R.commute4 = (p, b) => {
  b.mount(.62, 1.24); for (const s of [-1, 1]) b.col(C.slate, M.PLASTIC).box(.07, .16, .22, s * .27, -.22, .1, .02);
  p.node('block', 'shake', [0, -.1, 0], [0, 1, 0], g => {
    g.col(C.grey2, M.METAL).box(.42, .28, 1.08, 0, 0, .03, .03).col(C.grey1).box(.36, .13, 1.04, 0, .19, .03, .02); g.paint(0x3d8fb8).rb(.3, .11, .98, 0, .3, .03, .045); g.on('+y', .0, .355, .1, q => { q.col(C.cream, M.PLASTIC); q.in(0, 0, 0, 0, 0, -PI / 2, () => q.text('SENSIBLE', 0, 0, .1, .008, 1.05, .56)); });
    for (let i = 0; i < 4; i++) { const z = -.32 + i * .24; g.col(C.dark, M.PLASTIC).bend([[-.1, .35, z], [-.22, .4, z], [-.26, .25, z + .03]], .018, 4); g.col(C.copper, M.METAL).bend([[.16, .16, z], [.29, .15, z], [.29, .0, z + (.1 - z) * .55], [.27, -.12, .12 + z * .3]], .04, 6); }
    g.col(C.mustard, M.PLASTIC).knob(.055, .04, 0, .34, -.36, '+y', 8); g.paint2(C.cream).rb(.18, .17, .5, -.24, .1, .1, .04).col(C.dark, M.PLASTIC); for (const z of [-.06, .1, .26]) g.on('-x', -.33, .1, z, q => q.q(0, 0, .03, .11)); g.col(C.dark, M.METAL).cy(.05, .3, .27, -.16, .42, 'z', 8);
  }, .006);
  p.node('fan', 'spin', [0, -.02, -.56], [0, 0, -1], g => { fan(g, .24, 6, C.red, .09); g.col(C.steel, M.METAL).knob(.07, .06, 0, 0, .02, '-z', 8); }, 1, 1); b.col(C.dark, M.RUBBER).tube([[-.13, -.2, -.5], [.13, -.2, -.5], [.15, -.15, -.5], [.05, .06, -.5], [-.05, .06, -.5], [-.15, -.15, -.5], [-.13, -.2, -.5]], .02, 4, true);
  p.at('exhaust', [.27, -.26, .6], [0, 0, 1]);
};
R.v8 = (p, b) => {
  b.mount(1.1, 1.16); for (const s of [-1, 1]) b.col(C.slate, M.PLASTIC).box(.14, .2, .3, s * .34, -.2, 0, .03);
  p.node('block', 'shake', [0, -.1, 0], [0, 1, 0], g => {
    g.col(C.grey3, M.METAL).box(.5, .28, 1.0, 0, -.03, .04, .04); for (const s of [-1, 1]) g.in(s * .25, .13, .04, 0, 0, -s * .72, () => {
      g.col(C.grey2, M.METAL).box(.27, .28, .98, 0, 0, 0, .025); g.paint(C.red).rb(.25, .1, .96, 0, .18, 0, .04); g.col(C.steel, M.CHROME); for (let i = 0; i < 5; i++) g.bx(.028, .02, .82, -.08 + i * .04, .235, 0); g.col(C.brass, M.METAL).knob(.045, .035, 0, .23, s * .43, '+y', 7);
      for (let i = 0; i < 4; i++) { const z = -.35 + i * .235; g.col(C.steel, M.CHROME).bend([[s * .12, -.05, z], [s * .27, -.04, z], [s * .3, -.22, z + .06]], .045, 6); }
    });
    for (const s of [-1, 1]) g.col(C.steel, M.CHROME).cy(.065, 1.06, s * .5, -.17, .1, 'z', 8).col(C.dark, M.METAL).on('+z', s * .5, -.17, .63, q => q.disc(.045, 0, 0, .008, 8));
    // blower and a scoop with opinions
    g.col(C.steel, M.CHROME).box(.3, .16, .62, 0, .27, .08, .03); g.col(C.grey2, M.METAL); for (let i = 0; i < 5; i++) g.bx(.32, .1, .03, 0, .28, -.14 + i * .11); g.paint2(C.mustard).box(.34, .16, .36, 0, .43, .08, .04, [.85, .8]); for (const x of [-.095, 0, .095]) g.col(C.dark, M.METAL).on('-z', x, .42, -.09, q => q.in(0, 0, .004, -.2, 0, 0, () => q.disc(.04, 0, 0, .01, 8)));
    g.on('+z', 0, .42, .245, q => q.in(0, 0, .0, -.2, 0, 0, () => q.col(C.red, M.PLASTIC).text('V8', 0, 0, .09, .012, 1.4)));
  }, .014);
  p.node('pulley', 'spin', [0, .08, -.52], [0, 0, -1], g => { g.col(C.steel, M.CHROME).cyl(.15, .07, 0, 0, 0, 'z', 12, .02); g.col(C.dark, M.METAL); for (let i = 0; i < 4; i++) g.on('-z', Math.cos(i * PI / 2) * .085, Math.sin(i * PI / 2) * .085, -.036, q => q.disc(.03, 0, 0, .006, 6)); }, 1, 1);
  b.col(C.dark, M.RUBBER).cy(.2, .05, 0, -.18, -.52, 'z', 10).col(C.red, M.PLASTIC).knob(.07, .03, 0, -.18, -.545, '-z', 6); b.col(C.dark, M.RUBBER).bx(.03, .3, .045, .17, -.05, -.52).bx(.03, .3, .045, -.17, -.05, -.52);
  for (const s of [-1, 1]) p.at('exhaust', [s * .5, -.27, .66], [0, 0, 1]);
};
R.diesel = (p, b) => {
  const y = 0xf6b21b; b.mount(1.2, 1.2);
  p.node('block', 'shake', [0, -.1, 0], [0, 1, 0], g => {
    g.paint(y).box(1.0, .46, 1.12, 0, .07, .06, .06).box(.72, .14, 1.0, 0, .35, .06, .05, [.8, .9]); for (const h of [-.08, .02, .12]) g.col(C.dark, M.PLASTIC).bx(1.03, .028, 1.0, 0, h, .06);
    g.col(C.dark, M.METAL).box(.78, .46, .07, 0, .07, -.52, .025); g.col(C.steel, M.CHROME); for (const s of [-1, 1]) g.bx(.8, .035, .09, 0, .07 + s * .22, -.52).bx(.035, .44, .09, s * .39, .07, -.52);
    for (const s of [-1, 1]) g.col(C.grey1, M.METAL).cyl(.07, .05, s * .45, .16, -.51, 'z', 8, .015).col(C.glow, M.NIGHTGLOW).on('-z', s * .45, .16, -.535, q => q.disc(.05, 0, 0, .008, 8));
    g.on('+z', 0, .07, .62, q => { q.col(C.dark, M.PLASTIC).q(0, .1, .62, .13, .008).col(y).text('SCHOOL RUN', 0, .1, .075, .014, 1.05, .56); q.col(C.grey3, M.METAL).box(.5, .13, .05, 0, -.1, .02, .015); }); g.bolts([[.3, .42, -.3], [-.3, .42, -.3], [.3, .42, .4], [-.3, .42, .4]], '+y', .045);
    g.col(C.steel, M.METAL).cyl(.075, .38, .38, .36, .4, 'y', 8, .02).col(C.dark, M.METAL).cy(.08, .1, .38, .29, .4, 'y', 8, .08, 0);
  }, .012);
  p.node('flap', 'bob', [.38, .46, .47], [1, 0, 0], g => g.col(C.grey2, M.METAL).cyl(.08, .02, 0, .0, -.07, 'y', 8, .006), .7); p.node('fan', 'spin', [0, -.03, -.6], [0, 0, -1], g => { fan(g, .2, 5, C.red, .1); g.col(C.steel, M.METAL).knob(.05, .04, 0, 0, .0, '-z', 6); }, 1, .6);
  p.node('stop', 'bob', [-.53, .08, -.2], [0, 1, 0], g => g.on('-x', 0, 0, 0, q => q.col(C.white, M.PLASTIC).knob(.185, .025, 0, 0, 0, '+z', 8).col(C.red).disc(.16, 0, 0, .031, 8).col(C.white).text('STOP', 0, 0, .085, .038, 1.2, .24)), .25); p.at('exhaust', [.38, .5, .4], [0, 1, 0]);
};
R.escoot = (p, b) => {
  b.mount(.5, .62); b.paint(C.mint).rb(.24, .1, .66, 0, -.22, .0, .035).col(C.dark, M.RUBBER).bx(.18, .012, .42, 0, -.166, .1); for (const s of [-1, 1]) b.col(C.slate, M.PLASTIC).box(.05, .3, .1, s * .15, -.06, -.12, .015); b.paint(C.mint).in(0, .02, -.12, 0, 0, 0, () => b.to('+x', 0, 0, 0, () => b.lathe([[.29, -.09], [.3, -.07], [.3, .07], [.29, .09]], 9, 0, 0, 0, false, PI * .8)));
  p.node('hub', 'spin', [0, .02, -.12], [1, 0, 0], g => { g.col(C.rubber, M.RUBBER).to('+x', 0, 0, 0, () => g.lathe([[.17, -.07], [.235, -.075], [.255, -.04], [.255, .04], [.235, .075], [.17, .07]], 14, 0, 0, 0, true)); g.col(C.steel, M.CHROME).cyl(.18, .15, 0, 0, 0, 'x', 12, .03); for (const s of ['+x', '-x'] as const) for (let i = 0; i < 5; i++) { const t = i / 5 * PI * 2; g.on(s, s === '+x' ? .075 : -.075, Math.cos(t) * .11, Math.sin(t) * .11, q => q.col(C.dark, M.METAL).disc(.026, 0, 0, .006, 5)); } }, 1, 1);
  b.col(C.steel, M.METAL).in(0, 0, .3, -.22, 0, 0, () => { b.cy(.04, .5, 0, .06, 0, 'y', 8); b.col(C.dark, M.PLASTIC).box(.13, .16, .08, 0, .23, -.02, .025); b.on('+z', 0, .23, .02, g => g.col(C.leaf, M.GLOW).q(0, .03, .08, .045).col(C.white, M.PLASTIC).q(0, -.035, .06, .06).col(C.dark).q(-.015, -.02, .022, .022, .014).q(.015, -.05, .022, .022, .014).q(.015, -.02, .012, .012, .014)); });
  b.col(C.orange, M.PLASTIC).bend([[.08, -.18, .22], [.2, -.05, .16], [.18, .02, -.08]], .02, 5); b.on('+x', .12, -.22, .12, g => g.col(C.ink, M.PLASTIC).text('PLEASE RETURN', 0, 0, .042, .008, 1.1, .36));
};
R.hush = (p, b) => {
  b.mount(.6, 1.2); b.col(C.slate, M.PLASTIC).box(.4, .12, .9, 0, -.24, 0, .03);
  p.node('body', 'shake', [0, -.0, 0], [0, 1, 0], g => { const w = 0xf3f6f4; g.paint(w).to('+z', 0, 0, 0, () => { g.lathe([[.26, .1], [.29, .12], [.29, .56], [.24, .63], [.12, .65], [0, .65]], 16).lathe([[0, -.6], [.2, -.6], [.27, -.56], [.29, -.5], [.29, -.3], [.26, -.28]], 16); }); g.col(C.mint, M.GLOW).cy(.294, .025, 0, 0, .46, 'z', 16, .294, 0).cy(.294, .025, 0, 0, -.42, 'z', 16, .294, 0);
    g.col(C.steel, M.METAL); for (let i = 0; i < 4; i++) { const t = i * PI / 2 + PI / 4; g.bx(.05, .05, .42, Math.cos(t) * .27, Math.sin(t) * .27, -.09); } g.on('+z', 0, 0, .65, q => { q.col(C.teal, M.PLASTIC).disc(.15, 0, 0, .008, 14).col(C.white).text('SHH', 0, 0, .1, .016, 1.1); }); for (const s of ['+x', '-x'] as const) g.on(s, s === '+x' ? .28 : -.28, 0, .3, q => q.col(C.teal, M.PLASTIC).q(0, 0, .16, .025, .016).q(0, .06, .16, .025, .012).q(0, -.06, .16, .025, .012));
    g.col(C.teal, M.PAINT2).box(.22, .09, .24, 0, .29, .32, .03); g.col(C.orange, M.PLASTIC).bend([[.05, .3, .22], [.05, .37, .05], [.05, .3, -.16], [.05, .24, -.22]], .025, 5); }, .002);
  p.node('rotor', 'spin', [0, 0, -.09], [0, 0, 1], g => { g.col(C.dark, M.METAL).cy(.17, .4, 0, 0, 0, 'z', 10, .17, 0); g.col(C.copper, M.CHROME); for (let i = 0; i < 6; i++) g.in(0, 0, 0, 0, 0, i / 6 * PI * 2, () => g.rb(.13, .08, .34, 0, .19, 0, .03)); }, 1, .8); b.col(C.steel, M.CHROME).cy(.05, .12, 0, 0, -.64, 'z', 8);
};
R.pedals = (p, b) => {
  b.mount(.56, .62); b.paint(C.navy).tube([[0, -.28, .22], [0, .02, .02], [0, .24, -.16]], .05, 6).tube([[0, -.28, -.2], [0, .02, .02]], .045, 6); b.col(C.navy, M.PAINT).cy(.09, .12, 0, .02, .02, 'x', 10); b.col(C.dark, M.PLASTIC).in(0, .27, -.19, .5, 0, 0, () => { b.rb(.26, .17, .07, 0, 0, 0, .025); b.on('-z', 0, 0, -.035, g => g.col(C.mustard, M.PLASTIC).text('UPHILL', 0, .025, .045, .008, 1.2, .2).q(0, -.035, .18, .018, .008)); b.on('+z', 0, 0, .035, g => g.col(0xb9e29a, M.GLOW).q(0, .02, .2, .08).col(C.ink, M.PLASTIC).text('0 CAL', 0, .02, .045, .014, 1.1).col(C.red).q(-.05, -.055, .05, .025).col(C.mustard).q(.05, -.055, .05, .025)); });
  p.node('flywheel', 'spin', [0, -.05, -.2], [1, 0, 0], g => { g.paint2(C.red).to('+x', 0, 0, 0, () => g.lathe([[0, -.03], [.18, -.03], [.2, -.05], [.24, -.05], [.24, .05], [.2, .05], [.18, .03], [0, .03]], 16)); g.col(C.steel, M.CHROME).cyl(.05, .12, 0, 0, 0, 'x', 8, .015); g.col(C.white, M.PLASTIC); for (const s of ['+x', '-x'] as const) for (let i = 0; i < 3; i++) g.on(s, s === '+x' ? .03 : -.03, 0, 0, q => q.q(Math.cos(i * 2.09) * .11, Math.sin(i * 2.09) * .11, .035, .1, .006, i * 2.09 - PI / 2)); }, 1, 2);
  p.node('crank', 'spin', [0, .02, .02], [1, 0, 0], g => { g.col(C.steel, M.CHROME).cy(.03, .34, 0, 0, 0, 'x', 7).to('+x', .1, 0, 0, () => g.lathe([[.0, -.012], [.13, -.012], [.13, .012], [0, .012]], 12)); for (const s of [-1, 1]) { g.col(C.steel, M.CHROME).bx(.035, .2, .05, s * .17, s * .085, 0); g.paint2(C.mustard).box(.14, .045, .12, s * .24, s * .175, 0, .012); g.col(C.dark, M.CLOTH).bx(.05, .06, .13, s * .24, s * .195, 0); } }, 1, 1);
  b.col(C.white, M.CLOTH).in(-.09, .2, -.08, .5, 0, .1, () => b.bx(.13, .015, .22, 0, 0, 0).bx(.13, .12, .015, 0, -.06, .11));
};
R.windup = (p, b) => {
  b.mount(.58, .58); b.col(C.brass, M.METAL); for (const x of [-.29, .29]) b.box(.05, .56, .42, x, .03, -.1, .015); for (const [y, z] of [[.24, .05], [.24, -.25], [-.2, .05], [-.2, -.25]]) b.col(C.copper, M.METAL).cy(.03, .6, 0, y, z, 'x', 6, .03, 0).col(C.steel, M.METAL).bolt(.315, y, z, '+x', .04).bolt(-.315, y, z, '-x', .04);
  p.node('drum', 'spin', [0, .02, -.1], [1, 0, 0], g => { g.paint(C.teal).to('+x', 0, 0, 0, () => g.lathe([[.0, -.23], [.21, -.23], [.21, -.16], [.17, -.16], [.17, .16], [.21, .16], [.21, .23], [0, .23]], 14)); g.col(C.steel, M.CHROME); for (const x of [-.07, .07]) g.cy(.195, .07, x, 0, 0, 'x', 14, .195, 0); g.col(C.mustard, M.PLASTIC); for (let i = 0; i < 4; i++) g.on('+x', .232, 0, 0, q => q.q(Math.cos(i * PI / 2) * .12, Math.sin(i * PI / 2) * .12, .035, .12, .006, i * PI / 2 - PI / 2)); }, 1, 1);
  b.col(C.brass, M.METAL).knob(.09, .08, 0, .02, .1, '+z', 8).bx(.6, .12, .03, 0, .02, .1);
  p.node('key', 'spin', [0, .02, .2], [0, 0, 1], g => { g.col(C.steel, M.CHROME).cy(.035, .14, 0, 0, .0, 'z', 7); g.paint2(C.red); for (const s of [-1, 1]) g.torus(.095, .04, s * .12, 0, .1, 'z', 10, 5); g.rb(.1, .09, .08, 0, 0, .1, .02); }, 1, -.25);
  b.on('-z', 0, .02, -.31, g => g.col(C.cream, M.PLASTIC).q(0, 0, .3, .11, .02).col(C.ink).text('WIND ME', 0, 0, .06, .026, 1.05)); b.col(C.brass, M.METAL).bx(.5, .16, .03, 0, .02, -.305);
};
R.leafblower = (p, b) => {
  b.col(C.slate, M.PLASTIC).box(.4, .07, .42, 0, -.315, -.06, .02).box(.12, .14, .2, 0, -.24, -.06, .02).bolts([[.15, -.28, .1], [-.15, -.28, .1], [.15, -.28, -.22], [-.15, -.28, -.22]]);
  b.paint(C.orange).to('+x', 0, .0, -.1, () => b.lathe([[0, -.15], [.18, -.15], [.23, -.1], [.23, .1], [.18, .15], [.14, .15]], 14)); b.col(C.dark, M.PLASTIC).to('+x', 0, 0, -.1, () => b.lathe([[.14, .14], [0, .14]], 12)); b.col(C.slate, M.PLASTIC); for (let i = 0; i < 3; i++) b.in(.158, 0, -.1, i * PI / 3, 0, 0, () => b.bx(.018, .3, .022));
  p.node('fan', 'spin', [.147, 0, -.1], [1, 0, 0], g => { g.in(0, 0, 0, 0, PI / 2, 0, () => fan(g, .12, 4, C.mustard, .06, .2)); }, 1, 2);
  b.paint(C.orange).in(0, -.08, .12, 0, 0, 0, () => b.box(.2, .2, .14, 0, 0, 0, .03)); b.col(0x33343d, M.PLASTIC).to('+z', 0, -.08, .18, () => b.lathe([[.1, 0], [.1, .08], [.085, .1], [.085, .2]], 10)); b.col(C.dark, M.PLASTIC).in(0, -.08, .37, 0, 0, 0, () => { b.box(.28, .11, .08, 0, 0, -.02, .015); b.on('+z', 0, 0, .02, g => g.col(C.slate, M.PLASTIC).q(0, 0, .22, .06, .008)); });
  b.paint2(C.cream).bend([[0, .18, -.25], [0, .33, -.2], [0, .33, .08], [0, .06, .12]], .035, 6).col(C.dark, M.RUBBER).cy(.045, .15, 0, .325, -.06, 'z', 7); b.col(C.red, M.PLASTIC).bx(.03, .05, .05, 0, .275, .0); b.on('-x', -.15, 0, -.1, g => g.col(C.cream, M.PLASTIC).disc(.13, 0, 0, .008, 12).col(C.red).text('NOT MINE', 0, 0, .05, .014, 1.1, .22));
  b.col(C.leaf, M.LEAF).in(.1, -.02, .4, .3, .4, 1, () => b.quad([0, 0, 0], [.05, .03, 0], [.1, 0, 0], [.05, -.03, 0]).quad([0, 0, 0], [.05, -.03, 0], [.1, 0, 0], [.05, .03, 0])).col(0xe8a23a).in(-.12, -.05, .41, 0, .4, 2, () => b.quad([0, 0, 0], [.05, .035, 0], [.1, 0, 0], [.05, -.035, 0]).quad([0, 0, 0], [.05, -.035, 0], [.1, 0, 0], [.05, .035, 0]));
  p.at('jet', [0, -.08, .42], [0, 0, 1]);
};
R.jet = (p, b) => {
  b.mount(.5, .9); b.col(C.slate, M.PLASTIC).box(.16, .14, .7, 0, -.24, 0, .03);
  b.paint(C.white).to('-z', 0, .02, 0, () => { b.lathe([[.21, -.72], [.27, -.6], [.31, -.2], [.33, .4], [.33, .85], [.31, .97], [.28, 1.02], [.255, .97], [.25, .8]], 18, 0, 0, 0, true); }); b.paint2(C.red).to('-z', 0, .02, 0, () => b.lathe([[.336, .5], [.339, .5], [.339, .68], [.336, .68]], 18)).col(C.dark, M.METAL).to('-z', 0, .02, 0, () => b.lathe([[.25, .72], [0, .72]], 14));
  b.col(C.steel, M.METAL).to('+z', 0, .02, 0, () => b.lathe([[.26, .68], [.255, .8], [.2, .98], [.16, .98], [.17, .8], [.17, .72], [0, .72]], 16)).col(C.copper, M.METAL).to('+z', 0, .02, 0, () => b.lathe([[.1, .74], [.09, .92], [0, 1.03]], 10)); b.col(0x5b4a78, M.METAL).to('+z', 0, .02, 0, () => b.lathe([[.258, .8], [.232, .88]], 16));
  p.node('fan', 'spin', [0, .02, -.92], [0, 0, -1], g => { fan(g, .25, 9, C.steel, .085, .7); g.col(C.dark, M.PLASTIC).to('-z', 0, 0, 0, () => g.lathe([[.085, 0], [.06, .09], [0, .13]], 10)); g.col(C.white, M.PLASTIC).to('-z', 0, 0, 0, () => g.tube([[.085, .02, 0], [.0, .05, .08], [-.066, .08, 0], [0, .11, -.035]], .012, 4)); }, 1, 2);
  for (const f of ['+x', '-x'] as const) b.on(f, f === '+x' ? .318 : -.318, .02, -.1, g => { g.col(C.navy, M.PLASTIC).box(.56, .17, .04, 0, 0, .012, .012).col(C.white).text('PITCH DRY', 0, 0, .09, .04, 1.15, .5); }); b.col(C.steel, M.METAL).box(.14, .07, .5, 0, .33, -.1, .02); b.col(C.grey3, M.METAL).bend([[.2, -.2, -.3], [.28, -.24, 0], [.22, -.18, .4]], .025, 5); p.at('jet', [0, .02, 1.0], [0, 0, 1]);
};
R.rocket = (p, b) => {
  const pal = [C.red, C.sky, C.mustard, C.leaf, C.pink, C.orange, C.plum]; b.col(C.wood, M.WOOD).bx(.6, .06, .16, 0, -.32, -.3).bx(.6, .06, .16, 0, -.32, .32).bx(.08, .05, 1.3, 0, -.3, 0); b.bolts([[.25, -.29, -.3], [-.25, -.29, -.3], [.25, -.29, .32], [-.25, -.29, .32]]);
  for (let i = 0; i < 7; i++) { const t = i * PI / 3 + PI / 6, x = i ? Math.cos(t) * .2 : 0, y = .01 + (i ? Math.sin(t) * .2 : 0), z = i % 2 ? .0 : -.05; b.col(pal[i], i ? M.PLASTIC : M.PAINT).cy(.097, .95, x, y, z + .06, 'z', 8, .097, 2); b.col(C.white, M.PLASTIC).cy(.1, .12, x, y, z - .1, 'z', 8, .1, 0); b.col(pal[(i + 2) % 7], M.PLASTIC).to('-z', x, y, z - .41, () => b.lathe([[.125, 0], [0, .24]], 8)); b.col(C.cream, M.CLOTH).tube([[x, y, z + .52], [x * 1.05, y + .02, z + .6], [x * .9 + .03, y + .05, z + .64]], .013, 3); }
  b.col(0xd8b27a, M.CLOTH); for (const z of [-.25, .28]) b.torus(.3, .03, 0, .01, z, 'z', 12, 4); b.on('+y', 0, .31, .02, g => { g.col(C.cream, M.PLASTIC).q(0, 0, .2, .34, .012, .06).col(C.red); g.in(0, 0, 0, 0, 0, .06 + PI / 2, () => g.text('RETIRE', 0, 0, .085, .018, 1.2, .29)); });
  for (const s of [-1, 1]) p.at('jet', [s * .1, .01, .62], [0, 0, 1]);
};
R.sail = (p, b) => {
  b.mount(.56, .62, -1.4, .08); b.col(C.white, M.PLASTIC).lathe([[.17, -1.32], [.13, -1.24], [.07, -1.2]], 10); for (const s of [-1, 1]) b.col(C.steel, M.CHROME).cy(.03, .2, s * .15, -1.22, 0, 'x', 6).to('+y', s * .25, -1.25, 0, () => b.lathe([[.06, 0], [.045, .07], [0, .07]], 6)).col(s > 0 ? C.sky : C.red, M.PLASTIC).knob(.028, .012, s * .25, -1.18, 0, '+y', 6);
  b.col(C.steel, M.CHROME).cy(.05, 2.5, 0, -.0, 0, 'y', 8, .045, 0).bend([[0, 1.2, 0], [0, 1.36, 0], [0, 1.36, .12]], .045, 6).to('+z', 0, 1.3, .13, () => b.lathe([[.05, -.02], [.13, .06], [.13, .09], [0, .09]], 10));
  p.node('sail', 'flag', [0, .1, 0], [0, 1, 0], g => {
    g.col(C.steel, M.CHROME).cy(.032, 1.42, 0, 1.0, 0, 'z', 7).cy(.028, 1.34, 0, -.78, 0, 'z', 6); g.col(C.mustard, M.PLASTIC); for (const s of [-1, 1]) g.sphere(.055, 0, 1.0, s * .7, 1, 1, 1, 7, 4);
    const nz = 7, ny = 4, X = (u: number, v: number) => .02 + .17 * Math.sin(v * PI) * (1 - (2 * u - 1) ** 2) + .035 * Math.cos(u * PI * 7) * (.3 + .7 * v), P = (i: number, j: number) => { const u = i / nz, v = j / ny; return [X(u, v), -.76 + v * 1.7, (u - .5) * (1.26 + .06 * Math.sin(v * PI))]; };
    for (let i = 0; i < nz; i++) for (let j = 0; j < ny; j++) { const a = P(i, j), c = P(i + 1, j), d = P(i + 1, j + 1), e = P(i, j + 1); g.col(j === 0 ? C.sky : (i + j) % 2 ? 0xdff4f4 : 0xf6fbf7, j === 0 ? M.PAINT2 : M.PAINT); g.quad(a, e, d, c).quad(a, c, d, e); }
    for (let i = 0; i <= nz; i++) { const q = P(i, ny); g.col(C.steel, M.CHROME).torus(.045, .01, q[0] * .5, 1.0, q[2], 'z', 6, 3); }
    g.col(C.mustard, M.PLASTIC); for (const [u, v] of [[.25, .42], [.72, .35], [.3, .82], [.78, .74], [.5, .6]]) for (const s of [1, -1]) g.in(X(u, v) + s * .03, -.76 + v * 1.7, (u - .5) * 1.28, 0, s * PI / 2, 0, () => { g.col(C.mustard, M.PLASTIC).disc(.13, 0, 0, .004, 7, .08).disc(.07, .09, .1, .006, 6).col(C.orange).pg([[.14, .12], [.14, .07], [.22, .09]], .008); });
  }, .5);
};
R.reactor = (p, b) => {
  b.mount(.6, .6, -.35, .05); b.paint(C.cream).box(.68, .56, .6, 0, -.01, .02, .035); b.col(C.grey2, M.METAL).box(.7, .04, .56, 0, .29, .02, .012);
  b.on('-z', 0, 0, -.28, g => { g.col(C.grey1, M.PLASTIC).box(.46, .46, .05, .1, -.01, .02, .015).col(C.dark).q(.1, -.01, .37, .35, .05).col(0x2c7a26, M.GLOW).q(.1, -.01, .31, .28, .056).col(0x57c23c).disc(.1, .1, -.01, .062, 9).col(0xa6f56a).disc(.05, .1, -.01, .068, 7); g.col(C.dark, M.PLASTIC).box(.04, .34, .05, -.105, -.01, .07, .012); g.col(C.dark, M.PLASTIC).q(-.23, .17, .15, .09, .008).col(0xe8452a, M.GLOW).text('0.14', -.23, .17, .05, .014, 1.2).col(C.grey2, M.PLASTIC); for (let i = 0; i < 6; i++) g.q(-.27 + (i % 3) * .036, .07 - Math.floor(i / 3) * .05, .026, .034, .01); g.col(C.red).knob(.045, .035, -.235, -.13, 0, '+z', 8); });
  p.node('plate', 'spin', [-.1, -.01, -.3], [0, 0, 1], g => g.col(C.dark, M.PLASTIC).bx(.2, .03, .02, 0, 0, -.045).bx(.03, .2, .018, 0, 0, -.045), 1, .2);
  b.on('+z', 0, 0, .32, g => { g.col(C.mustard, M.PLASTIC).pg([[-.17, -.14], [.17, -.14], [0, .17]], .01).col(C.dark); for (let i = 0; i < 3; i++) g.in(0, -.035, 0, 0, 0, i * 2.094 + PI / 2, () => g.pg([[.03, -.015], [.085, -.05], [.1, 0], [.085, .05], [.03, .015]], .016)); g.disc(.02, 0, -.035, .016, 6); });
  for (const s of ['+x', '-x'] as const) b.on(s, s === '+x' ? .34 : -.34, .06, .06, g => { g.col(0xb9ff7a, M.GLOW); for (let i = 0; i < 4; i++) g.q(0, .1 - i * .06, .26, .025); }); b.col(C.grey3, M.METAL).cy(.09, .06, .18, .33, .12, 'y', 8).col(C.orange, M.PLASTIC).bend([[-.2, .3, .22], [-.12, .4, .1], [.05, .38, .1], [.18, .36, .12]], .025, 5);
  b.on('+x', .34, -.17, .0, g => g.col(C.ink, M.PLASTIC).text('STIR', 0, 0, .06, .008, 1.1)); p.at('light', [0, 0, -.36], [0, 0, -1]).at('steam', [.18, .36, .12], [0, 1, 0]);
};
R.espresso = (p, b) => {
  b.mount(.6, .6, -.7, .07); b.paint(C.red).box(.58, .2, .56, 0, -.53, 0, .04); b.col(C.steel, M.CHROME).box(.34, .05, .16, 0, -.6, -.3, .015);
  p.node('boiler', 'shake', [0, 0, 0], [0, 1, 0], g => { g.col(C.copper, M.CHROME).lathe([[.27, -.43], [.29, -.38], [.29, .28], [.25, .4], [.15, .48], [.06, .5]], 16, 0, 0, 0, false); g.col(C.brass, M.METAL); for (const y of [-.36, .0, .27]) g.lathe([[.29, y - .03], [.315, y - .02], [.315, y + .02], [.29, y + .03]], 16); g.paint(C.red).lathe([[.293, .045], [.3, .06], [.3, .2], [.293, .215]], 16); g.col(C.brass, M.METAL).lathe([[.1, .49], [.1, .53], [.04, .56], [.05, .61], [0, .67]], 8, 0, 0, 0, true); for (let i = 0; i < 8; i++) { const t = i / 8 * PI * 2; g.bolt(Math.cos(t) * .315, .27, Math.sin(t) * .315, '+y', .022, .03); } }, .008);
  b.on('-z', 0, .13, -.29, g => { g.col(C.brass, M.METAL).knob(.13, .05, 0, 0, 0, '+z', 12).col(C.white, M.PLASTIC).disc(.1, 0, 0, .056, 12).col(C.red).pg([[.04, -.06], [.085, -.03], [.09, .03], [.05, .02]], .06).col(C.ink); for (const t of [3.4, 2.4, 1.57, .7]) g.q(Math.cos(t) * .08, Math.sin(t) * .08, .03, .012, .062, t); });
  p.node('needle', 'needle', [0, .13, -.358], [0, 0, 1], g => g.col(C.ink, M.PLASTIC).on('-z', 0, 0, 0, q => q.pg([[-.012, -.02], [.012, -.02], [0, .08]], .002)), 2.4);
  // group head, cup, and a wand with a temper
  b.col(C.steel, M.CHROME).cyl(.1, .1, 0, -.22, -.28, 'y', 10, .02).col(C.dark, M.WOOD).in(0, -.27, -.33, -.15, 0, 0, () => b.cyl(.032, .2, 0, 0, -.03, 'z', 7, .012)); b.col(C.white, M.PLASTIC).to('+y', 0, -.57, -.29, () => b.lathe([[.04, 0], [.075, .1], [.06, .1], [0, .08]], 9)).torus(.032, .012, .085, -.52, -.29, 'z', 6, 3);
  b.col(C.steel, M.CHROME).bend([[.29, -.1, -.05], [.38, -.1, -.08], [.36, -.3, -.16], [.33, -.46, -.18]], .022, 5).col(C.dark, M.RUBBER).cy(.032, .1, .355, -.26, -.14, 'y', 6); b.col(C.leaf, M.PAINT2).knob(.05, .045, .3, -.03, -.05, '+x', 6); b.on('-z', 0, -.52, -.28, g => g.col(C.cream, M.PLASTIC).text('NOT YET', 0, .06, .055, .008, 1.1)); p.at('steam', [0, .68, 0], [0, 1, 0]).at('steam', [.33, -.48, -.18], [0, -1, 0]);
};
// ---------------------------------------------------------------- fuel
R.jerry = (p, b) => {
  b.paint(C.red).rb(.38, .52, .62, 0, -.09, 0, .055); for (const s of ['+x', '-x'] as const) b.on(s, s === '+x' ? .19 : -.19, -.09, 0, g => { g.col(0xb92c1e, M.PAINT); g.in(0, 0, .0, 0, 0, .67, () => g.bx(.56, .05, .03, 0, 0, .005)); g.in(0, 0, 0, 0, 0, -.67, () => g.bx(.56, .05, .03, 0, 0, .004)); g.col(C.cream, M.PLASTIC).box(.3, .13, .03, 0, -.02, .02, .01).col(C.ink).text('JERRY', 0, -.02, .07, .042, 1.1); });
  b.paint(C.red); for (const x of [-.11, 0, .11]) b.bend([[x, .16, -.12], [x, .29, -.1], [x, .29, .2], [x, .16, .22]], .028, 5); b.col(C.steel, M.METAL).in(0, .18, -.22, -.5, 0, 0, () => b.cyl(.075, .12, 0, .03, 0, 'y', 8, .02).col(C.mustard, M.PLASTIC).cyl(.09, .06, 0, .11, 0, 'y', 8, .018).col(C.dark).bx(.03, .03, .12, 0, .15, .02)); b.mount(.5, .6, -.35, .05);
  b.col(C.mustard, M.PLASTIC).on('-z', 0, -.12, -.31, g => g.in(0, 0, 0, 0, 0, PI / 4, () => g.q(0, 0, .16, .16, .008)).col(C.dark).pg([[-.02, -.05], [.03, -.05], [.05, -.01], [0, .07], [-.045, -.0]], .014));
};
R.keg = (p, b) => {
  const n = 16, P = (t: number, r: number, y: number) => [Math.cos(t) * r, y, Math.sin(t) * r]; b.col(C.slate, M.PLASTIC).lathe([[0, -.35], [.52, -.35], [.54, -.33], [.52, -.29]], n); for (let i = 0; i < n; i++) { const a = i / n * PI * 2, c = (i + 1) / n * PI * 2; b.col(i % 2 ? C.red : C.cream, i % 2 ? M.PAINT : M.PLASTIC).quad(P(c, .51, -.3), P(a, .51, -.3), P(a, .65, .1), P(c, .65, .1)); }
  b.col(C.white, M.PLASTIC).lathe([[.65, .06], [.695, .08], [.695, .13], [.65, .15], [.6, .13], [.56, .19], [0, .2]], n); b.col(C.grey1, M.PLASTIC).knob(.09, .025, .2, .19, .1, '+y', 8);
  for (let i = 0; i < 5; i++) b.col(i % 2 ? C.white : C.red, M.PLASTIC).tube([[[.2, .19, .1], [.2, .36, .1]], [[.2, .36, .1], [.15, .4, .09]], [[.15, .4, .09], [-.02, .4, .06]], [[-.02, .4, .06], [-.2, .4, .03]], [[-.2, .4, .03], [-.4, .4, 0]]][i], .062, 7);
  for (const [f, z] of [['-z', -1], ['+z', 1]] as const) b.on(f, 0, -.09, z * .565, g => g.in(0, 0, .0, -.34, 0, 0, () => { g.col(C.mustard, M.PLASTIC).box(.58, .24, .07, 0, 0, .03, .02).col(C.ink).text('MEDIUM', 0, 0, .13, .07, 1.15, .48); })); b.on('+y', -.28, .195, .22, g => g.col(C.red, M.PLASTIC).disc(.09, 0, 0, .008, 9).col(C.white).disc(.04, 0, -.02, .013, 7).pg([[-.036, -.005], [.036, -.005], [0, .06]], .013));
};
R.droptank = (p, b) => {
  b.col(C.slate, M.PLASTIC).box(.3, .09, .6, 0, .305, 0, .025).box(.14, .12, .4, 0, .22, 0, .02); b.col(C.mustard, M.PLASTIC); for (const s of [-1, 1]) b.box(.06, .1, .09, s * .17, .22, 0, .015); b.bolts([[.1, .26, .25], [-.1, .26, .25], [.1, .26, -.25], [-.1, .26, -.25]], '-y');
  b.col(C.steel, M.METAL).to('-z', 0, -.03, 0, () => b.lathe([[0, -.66], [.07, -.62], [.2, -.4], [.255, -.12], [.26, .14]], 14, 0, 0, 0, true)); b.paint(C.orange).to('-z', 0, -.03, 0, () => b.lathe([[.264, .13], [.25, .3], [.17, .52], [.06, .66], [0, .68]], 14, 0, 0, 0, true)); b.col(C.dark, M.METAL).cy(.268, .03, 0, -.03, -.13, 'z', 14, .268, 0).cy(.262, .025, 0, -.03, .16, 'z', 14, .262, 0);
  b.paint2(C.orange); for (const t of [0, PI / 2, PI, -PI / 2]) b.in(0, -.03, 0, 0, 0, t + PI / 4, () => b.solid([[-.02, .08, .4], [.02, .08, .4], [.02, .08, .66], [-.02, .08, .66], [-.02, .3, .6], [.02, .3, .6], [.02, .3, .7], [-.02, .3, .7]], [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]], .008));
  for (const s of ['+x', '-x'] as const) b.on(s, s === '+x' ? .255 : -.255, -.03, .03, g => g.col(C.cream, M.PLASTIC).box(.42, .13, .03, 0, 0, .01, .01).col(C.ink).text('LITTER', 0, 0, .08, .032, 1.2, .36)); b.col(C.slate, M.PLASTIC).box(.24, .05, .3, 0, -.325, 0, .015);
};
R.battery = (p, b) => {
  b.col(C.slate, M.PLASTIC).box(.66, .07, .56, 0, -.315, 0, .02); b.col(0x3d3e4a, M.PLASTIC).box(.6, .38, .46, 0, -.1, 0, .03); b.paint(C.teal).box(.62, .1, .48, 0, .12, 0, .025); b.col(0x33343e, M.PLASTIC); for (let i = 0; i < 3; i++) b.knob(.05, .03, -.14 + i * .14, .165, .11, '+y', 7);
  for (const [x, c] of [[-.2, C.red], [.2, 0x2b2b33]]) b.col(C.steel, M.CHROME).cyl(.055, .12, x, .22, -.1, 'y', 8, .015).col(c, M.PLASTIC).box(.14, .07, .17, x, .24, -.1, .02).cy(.028, .2, x * 1.35, .235, -.02, 'x', 5); b.col(C.dark, M.CLOTH).bend([[-.31, .06, .0], [-.33, .3, .03], [.33, .3, .03], [.31, .06, 0]], .028, 5);
  for (const f of ['-z', '+z'] as const) b.on(f, 0, -.1, f === '-z' ? -.23 : .23, g => { g.col(C.mustard, M.PLASTIC).q(0, 0, .46, .25, .008).col(C.dark).zap(0, 0, .22, .014).col(C.red).text('+', -.16, 0, .11, .014, 1.3).col(C.dark).text('-', .16, 0, .11, .014, 1.3); }); p.at('spark', [-.2, .3, -.1], [0, 1, 0]);
};
R.powerwall = (p, b) => {
  b.col(C.slate, M.PLASTIC).box(.62, .08, 1.3, 0, -.66, 0, .02); b.paint(0xf7f5ee).rb(.6, 1.26, 1.32, 0, .0, 0, .12); b.col(C.grey2, M.METAL).box(.5, .07, 1.1, 0, .655, 0, .02);
  for (const f of ['+x', '-x'] as const) b.on(f, f === '+x' ? .3 : -.3, 0, 0, g => { g.col(0xe3e0d5, M.PAINT).box(.86, .92, .05, 0, .02, .01, .02); g.col(0x7dffb4, M.GLOW).bx(.05, .62, .02, .32, .02, .04); g.col(C.leaf, M.PLASTIC).pg([[-.13, -.1], [.03, -.14], [.13, 0], [.12, .16], [-.05, .12], [-.14, .0]], .046).col(C.white).pg([[-.11, -.09], [-.095, -.105], [.09, .11], [.075, .12]], .052); g.col(C.ink).text('SMUG', -.0, -.29, .1, .046, 1.1); g.col(0xc9c5b8); for (let i = 0; i < 3; i++) g.q(0, -.44 - i * .045 - .035, .6, .02, .012); });
  b.col(C.orange, M.PLASTIC).bend([[-.12, .62, .45], [-.12, .74, .3], [.1, .74, .2], [.12, .66, .1]], .03, 5); for (const z of [-.4, .4]) b.on(z > 0 ? '+z' : '-z', 0, .1, z > 0 ? .66 : -.66, g => g.col(C.mint, M.GLOW).q(0, .2, .2, .03, .008).col(C.grey3, M.PLASTIC).box(.3, .1, .05, 0, -.3, .02, .02));
};
R.solar = (p, b) => {
  b.paint(0x9a4b3c).box(1.3, .1, 1.3, 0, -.3, 0, .02); for (let i = 0; i < 4; i++) for (const s of [0, 1]) b.col([0xb75a45, 0xa34f3f, 0xc06a50][(i + s) % 3], M.PAINT).in(-.33 + s * .66, -.215 + i * .012, -.48 + i * .32, -.1, 0, 0, () => b.bx(.64, .045, .34));
  b.col(C.steel, M.METAL); for (const x of [-.45, .45]) { b.box(.06, .16, .06, x, -.12, -.48, .01).box(.06, .3, .06, x, -.05, .48, .01); }
  b.in(0, .1, 0, -.13, 0, 0, () => { b.col(C.grey1, M.METAL).box(1.4, .08, 1.38, 0, 0, 0, .02); b.on('+y', 0, .04, 0, g => { g.col(0x1d3f7d, M.GLASS).col(0x20468c, M.CHROME).q(0, 0, 1.28, 1.26, .01); g.col(0x8fb4e6, M.PLASTIC); for (let i = -1; i <= 1; i++) g.q(i * .32, 0, .018, 1.26, .018).q(0, i * .315, 1.28, .018, .018); g.col(0x3a66b4, M.CHROME); for (let i = 0; i < 16; i += 1) if ((i + (i >> 2)) % 2) g.q(-.48 + (i % 4) * .32, -.4725 + (i >> 2) * .315, .22, .21, .015); g.col(C.white, M.PLASTIC).disc(.05, .38, .3, .022, 7).col(C.grey3).disc(.02, .39, .3, .026, 5); }); });
  b.on('+z', 0, -.3, .65, g => g.col(C.cream, M.PLASTIC).text('41 YEARS TO GO', 0, 0, .06, .008, 1.1)); b.col(C.orange, M.PLASTIC).bend([[.4, .0, .5], [.55, -.15, .62], [.6, -.28, .5]], .022, 4);
};
R.fryer = (p, b) => {
  b.mount(1.2, .58, -.35, .06); b.col(C.steel, M.METAL).box(1.34, .46, .64, 0, -.06, 0, .035); b.col(C.grey1, M.METAL).box(1.36, .08, .12, 0, .2, .27, .02).bx(1.36, .07, .06, 0, .195, -.29).bx(.08, .07, .5, -.63, .195, 0).bx(.08, .07, .5, .63, .195, 0).bx(.06, .06, .5, 0, .19, 0);
  b.col(0xe7a21d, M.PLASTIC).on('+y', 0, .165, -.02, g => g.q(-.31, 0, .58, .48, .012).q(.31, 0, .58, .48, .012).col(0xffd45e).disc(.05, -.5, .15, .018, 6).disc(.035, .1, -.18, .018, 6).disc(.04, .5, -.1, .018, 6)); b.paint(C.red).box(1.2, .24, .05, 0, -.1, -.33, .02); b.on('-z', 0, -.1, -.355, g => { g.col(C.cream, M.PLASTIC).text('FRESH OIL', 0, .035, .09, .01, 1.1); for (const s of [-1, 1]) g.col(C.dark, M.PLASTIC).knob(.05, .045, s * .45, 0, 0, '+z', 8).col(C.white).q(s * .45, .015, .015, .05, .052); g.col(C.mustard).text('SINCE 2009', 0, -.065, .045, .01, 1.1); });
  for (const s of [-1, 1]) p.node('basket' + (s > 0 ? 1 : 0), 'bob', [s * .31, .2, .1], [1, 0, 0], g => { g.col(C.grey2, M.METAL); g.box(.44, .12, .36, 0, .03, -.1, .0, [1.1, 1.1]); g.col(C.steel, M.CHROME).rod([0, .06, .08], [0, .14, .22], .02, 5).col(C.dark, M.PLASTIC).cyl(.035, .15, 0, .16, .28, 'z', 6, .012); for (let i = 0; i < 9; i++) g.col(i % 3 ? 0xffc93f : 0xf0ad28, M.MATTE).in(-.16 + (i % 3) * .16 + (i % 2) * .03, .11, -.21 + Math.floor(i / 3) * .11, .5 - i * .12, i, .5 - (i % 4) * .33, () => g.bx(.04, .19, .04)); }, .12, 6);
  p.at('steam', [0, .25, 0], [0, 1, 0]);
};
R.dynamo = (p, b) => {
  b.mount(.58, .5); b.paint(C.mint).rb(.6, .1, .34, 0, -.24, 0, .03); b.paint2(C.pink).box(.07, .5, .14, -.29, -.02, 0, .02, [1, .7]); b.col(C.steel, M.CHROME).cy(.03, .16, -.2, .03, 0, 'x', 6);
  p.node('wheel', 'spin', [.03, .03, 0], [1, 0, 0], g => { g.col(C.mustard, M.PLASTIC); for (const x of [-.15, .17]) g.to('+x', x, 0, 0, () => g.lathe([[.275, -.018], [.31, -.018], [.31, .018], [.275, .018], [.275, -.018]], 14)); g.col(C.white, M.METAL); round(g, 14, () => g.bx(.32, .018, .03, .01, .292, 0)); g.col(C.mustard, M.PLASTIC); round(g, 3, () => g.bx(.022, .29, .035, -.15, .145, 0)); }, 1, 1);
  p.node('hamster', 'bob', [.05, -.14, 0], [1, 0, 0], g => { g.col(0xe7a45a, M.CLOTH).sphere(.115, 0, .0, .04, .9, .85, 1.2, 9, 6).sphere(.085, 0, .06, -.12, 1, .95, 1, 8, 5); g.col(C.cream, M.CLOTH).sphere(.045, 0, .035, -.185, 1.1, .8, .8, 6, 4).sphere(.08, 0, -.045, .02, .8, .6, 1.1, 7, 4); for (const s of [-1, 1]) g.col(0xd98a48, M.CLOTH).knob(.032, .03, s * .055, .12, -.1, '+y', 5).col(C.dark, M.PLASTIC).sphere(.017, s * .055, .085, -.185, 1, 1, 1, 5, 3).col(C.pink, M.CLOTH).bx(.035, .03, .05, s * .06, -.1, -.08); g.col(C.pink, M.PLASTIC).sphere(.014, 0, .05, -.22, 1, 1, 1, 5, 3); }, .04, 9);
  b.col(C.glow, M.GLOW).sphere(.05, -.29, .29, 0, 1, 1.1, 1, 7, 4).col(C.brass, M.METAL).cy(.035, .04, -.29, .23, 0, 'y', 6, .035, 0); b.on('-z', 0, -.24, -.17, g => g.col(C.white, M.PLASTIC).q(.05, 0, .3, .075, .008).col(C.ink).text('WATT', .05, 0, .05, .014, 1.1)); p.at('spark', [-.29, .3, 0], [0, 1, 0]);
};
