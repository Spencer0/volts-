/** Seats: hips sit at y = -.12 on a one-cell seat, facing -Z. Every driver seat carries its own daft steering wheel ('steer' node). */
import { PB, PM, C, M, Maker } from './partMeshes_kit';
const PI = Math.PI, R: Record<string, Maker> = {};
export default R;
/** steering wheel on a column, tipped back towards the driver */
function helm(p: PM, x: number, y: number, z: number, r: number, rim: number, hub: number, draw?: (g: PB) => void, tilt = .55) {
  p.node('wheel', 'steer', [x, y, z], [0, Math.sin(tilt), Math.cos(tilt)], g => g.in(0, 0, 0, -tilt, 0, 0, () => { g.col(rim, M.PLASTIC).torus(r, .026, 0, 0, 0, 'z', 11, 4); g.col(hub, M.PLASTIC).knob(r * .4, .05, 0, 0, -.015, '+z', 7); g.col(C.grey3, M.METAL); for (const a of [PI / 2, PI * 7 / 6, PI * 11 / 6]) g.in(0, 0, 0, 0, 0, a, () => g.bx(r * .75, .045, .02, r * .6, 0, 0)); draw?.(g); }), 1.6);
}
R.lawnchair = (p, b) => {
  const g1 = C.leaf, al = 0xd7dee4; b.col(al, M.METAL);
  for (const s of [-1, 1]) { const x = s * .3; b.tube([[x, -.35, -.27], [x, -.06, -.24], [x, -.035, -.2], [x, -.035, .2], [x, -.35, .27]], .026, 5); b.rod([x * .98, -.24, -.29], [x * .98, -.24, .2], .024, 5); b.rod([x * .96, -.24, .18], [x * .96, .36, .33], .026, 5); b.col(C.white, M.PLASTIC).rb(.085, .035, .42, x, .0, -.02, .015).col(al, M.METAL); }
  b.rod([-.3, -.33, -.27], [.3, -.33, -.27], .022, 5).rod([-.3, .35, .33], [.3, .35, .33], .026, 6).rod([-.3, -.33, .27], [.3, -.33, .27], .022, 5);
  for (let i = 0; i < 4; i++) (i % 2 ? b.paint2(C.white) : b.paint(g1)).bx(.6, .02, .1, 0, -.215, -.23 + i * .118); for (let i = 0; i < 3; i++) (i % 2 ? b.paint(g1) : b.paint2(C.white)).bx(.09, .02, .48, -.17 + i * .17, -.202, -.05);
  b.in(0, .08, .25, .245, 0, 0, () => { for (let i = 0; i < 4; i++) (i % 2 ? b.paint2(C.white) : b.paint(g1)).bx(.58, .105, .02, 0, -.19 + i * .128, 0); for (let i = 0; i < 3; i++) (i % 2 ? b.paint(g1) : b.paint2(C.white)).bx(.09, .53, .02, -.17 + i * .17, 0, -.013); });
  b.col(al, M.METAL).torus(.055, .014, .36, .0, -.16, 'y', 8, 4).col(C.red, M.PLASTIC).cyl(.046, .14, .36, .02, -.16, 'y', 8, .012).col(C.white).cy(.047, .03, .36, .03, -.16, 'y', 8, .047, 0);
  b.col(C.slate, M.PLASTIC).rod([0, -.33, -.27], [0, .0, -.3], .026, 5); helm(p, 0, .03, -.3, .13, C.red, C.cream);
};
R.seat = (p, b) => {
  b.mount(.6, .6); b.col(C.grey3, M.PLASTIC).rb(.6, .1, .58, 0, -.25, .02, .03);
  b.paint(0x2f9fb0).rb(.36, .1, .5, 0, -.2, -.04, .04); for (const s of [-1, 1]) b.paint2(C.cream).rb(.12, .15, .52, s * .245, -.18, -.03, .05);
  b.in(0, 0, .24, .16, 0, 0, () => { b.paint(0x2f9fb0).rb(.38, .46, .11, 0, .03, -.01, .045); for (const s of [-1, 1]) b.paint2(C.cream).rb(.12, .5, .16, s * .235, .02, -.015, .05, [.8, 1]); b.col(C.grey3, M.PLASTIC).rb(.5, .5, .06, 0, .02, .055, .03, [.8, 1]); b.col(C.steel, M.CHROME).bx(.03, .1, .03, -.08, .29, .02).bx(.03, .1, .03, .08, .29, .02); b.paint(0x2f9fb0).rb(.27, .15, .11, 0, .37, .0, .045); b.col(0x25798a, M.CLOTH).bx(.3, .018, .012, 0, .09, -.066).bx(.3, .018, .012, 0, -.06, -.066); });
  b.col(C.red, M.PLASTIC).cyl(.055, .05, .31, -.25, .12, 'x', 8, .012).col(C.white).on('+x', .338, -.25, .12, g => g.q(0, 0, .015, .06, .004)); b.col(C.dark, M.CLOTH).in(-.2, -.1, .02, .2, 0, -.5, () => b.bx(.045, .015, .28, 0, 0, 0)).col(C.red, M.PLASTIC).rb(.06, .09, .05, .19, -.1, .14, .015);
  b.col(C.grey3, M.METAL).rod([0, -.3, -.28], [0, .02, -.33], .035, 6); helm(p, 0, .06, -.31, .15, C.dark, C.grey1, g => g.col(C.mustard, M.PLASTIC).disc(.03, 0, 0, .04, 6));
};
R.babyseat = (p, b) => {
  const w = 0xc8d0d8; b.col(w, M.METAL); for (const y of [-.32, .0, .3]) { const k = .24 + (y + .32) * .13; b.tube([[-k, y, -k], [k, y, -k], [k, y, k], [-k, y, k], [-k, y, -k]], y > 0 ? .028 : .02, 5, true); }
  for (const x of [-1, -.33, .33, 1]) { b.cy(.016, .64, x * .27, 0, .28, 'y', 4, .016, 0); } for (const s of [-1, 1]) for (const z of [-.24, 0]) b.cy(.016, .64, s * .285, 0, z, 'y', 4, .016, 0);
  b.col(C.red, M.PLASTIC).cyl(.045, .68, 0, .32, .31, 'x', 8, .012).col(C.white).cy(.047, .2, 0, .32, .31, 'x', 8, .047, 0);
  b.paint(C.mustard).rb(.46, .06, .42, 0, -.22, .02, .025).rb(.46, .5, .06, 0, .03, .23, .025); b.paint(C.mustard).box(.46, .3, .05, 0, -.08, -.2, .02); b.on('-z', 0, -.08, -.225, g => { g.col(C.ink, M.PLASTIC).disc(.075, -.11, -.05, .008, 10).disc(.075, .11, -.05, .008, 10).col(C.white).q(0, .1, .34, .06, .008).col(C.red).text('15 KG MAX', 0, .1, .035, .014, 1.1); });
  b.on('-z', 0, .1, .2, g => g.col(C.leaf, M.PLASTIC).q(-.09, -.06, .05, .3, .01, .35).q(.09, -.06, .05, .3, .01, -.35).col(C.dark).rb(.08, .06, .03, 0, -.17, .02, .01));
  helm(p, 0, .13, -.24, .115, C.sky, C.mustard, g => { for (const [a, c] of [[.5, C.red], [2.6, C.leaf], [4.7, C.pink]] as number[][]) g.col(c, M.PLASTIC).knob(.028, .03, Math.cos(a) * .115, Math.sin(a) * .115, .02, '+z', 5); });
};
R.fishbowl = (p, b) => {
  b.paint(C.teal).lathe([[0, -.7], [.56, -.7], [.6, -.66], [.56, -.58], [.5, -.54]], 16).col(C.brass, M.METAL).torus(.5, .035, 0, -.55, 0, 'y', 16, 5); b.bolts([[.42, -.69, .42], [-.42, -.69, .42], [.42, -.69, -.42], [-.42, -.69, -.42]], '+y');
  b.col(C.glass, M.GLASS).sphere(.7, 0, 0, 0, 1, .98, 1, 18, 7, -.92, 1.02); b.col(C.brass, M.METAL).torus(.37, .045, 0, .6, 0, 'y', 16, 6).col(C.glass, M.GLASS).lathe([[.35, .6], [.2, .68], [0, .7]], 12, 0, 0, 0, true);
  b.col(0xff9fc0, M.MATTE).lathe([[.52, -.5], [.4, -.47], [0, -.455]], 14, 0, 0, 0, true); for (const [x, z, c] of [[.3, -.25, C.sky], [-.32, -.2, C.mustard], [.25, .3, C.mint], [-.2, -.38, C.white], [.05, -.42, C.sky], [-.4, .12, C.mint]]) b.col(c, M.PLASTIC).knob(.045, .05, x, -.48, z, '+y', 5);
  // the previous occupant's castle
  b.in(.34, -.46, .16, 0, .5, 0, () => { b.col(0xc9a0dc, M.MATTE).bx(.15, .16, .12, 0, .08, 0); for (const s of [-1, 1]) b.cy(.045, .26, s * .09, .13, 0, 'y', 6, .04).col(C.plum).cy(.06, .1, s * .09, .31, 0, 'y', 6, .001, 1).col(0xc9a0dc); b.col(C.ink).on('-z', 0, .05, -.06, g => g.q(0, 0, .06, .09, .006)); }); b.col(C.leaf, M.PLASTIC); for (const [a, h] of [[-.4, .42], [0, .55], [.35, .36]]) b.in(-.36 + a * .1, -.46, .24, a * .3, 0, a * .5, () => b.quad([-.03, 0, 0], [.03, 0, 0], [.012, h, .03], [-.012, h, .03]).quad([.03, 0, 0], [-.03, 0, 0], [-.012, h, .03], [.012, h, .03]));
  b.paint2(C.red).rb(.44, .12, .4, 0, -.46, .02, .05).in(0, -.24, .24, .2, 0, 0, () => b.rb(.42, .42, .11, 0, .02, 0, .045)); b.col(C.grey3, M.METAL).rod([0, -.5, -.36], [0, -.2, -.36], .03, 6); helm(p, 0, -.17, -.34, .14, C.brass, C.teal);
  b.col(C.white, M.PLASTIC); b.in(0, 0, 0, .55, .5, 0, () => { for (let i = 0; i < 4; i++) { const t = -.35 + i * .2, u = t + .2, r = .712, a = (q: number, y: number) => [Math.sin(q) * r * Math.cos(y), Math.sin(y) * r, -Math.cos(q) * r * Math.cos(y)]; const w0 = i ? .045 : .01, w1 = i < 3 ? .045 : .01; b.quad(a(-t, .5 - w0), a(-u, .5 - w1), a(-u, .5 + w1), a(-t, .5 + w0)); } });
  p.at('steam', [0, .7, 0], [0, 1, 0]);
};
R.ejector = (p, b) => {
  b.mount(.62, .62); b.col(C.slate, M.PLASTIC); for (const s of [-1, 1]) b.box(.06, .68, .1, s * .27, .0, .29, .015);
  for (const s of [-1, 1]) { b.col(C.red, M.PLASTIC).cyl(.085, .4, s * .2, -.02, .27, 'y', 8, .02).col(C.white).cy(.087, .06, s * .2, .06, .27, 'y', 8, .087, 0).col(C.dark, M.METAL).cy(.05, .1, s * .2, -.26, .27, 'y', 8, .08); }
  b.paint(C.orange).rb(.5, .13, .48, 0, -.215, -.05, .045); b.in(0, .06, .16, .1, 0, 0, () => { b.paint(C.orange).rb(.46, .44, .1, 0, 0, 0, .04, [.82, 1]); b.col(C.dark, M.CLOTH).bx(.05, .46, .02, -.11, 0, -.052).bx(.05, .46, .02, .11, 0, -.052).col(C.steel, M.METAL).rb(.11, .09, .03, 0, -.12, -.06, .015); }); b.paint2(C.cream).rb(.3, .14, .1, 0, .35, .19, .04);
  b.on('-z', 0, -.215, -.29, g => g.hazard(.42, .08, 6)); b.col(C.steel, M.METAL).coil(.13, .1, 1.5, .02, 0, -.3, -.05, 7, 4);
  for (const s of [-1, 1]) { b.col(C.mustard, M.PLASTIC).torus(.07, .02, s * .29, -.08, -.18, 'x', 9, 5).col(C.dark).cy(.024, .05, s * .29, -.01, -.18, 'z', 5); }
  b.col(C.slate, M.PLASTIC).rod([0, -.29, -.27], [0, -.02, -.31], .03, 5); helm(p, 0, .03, -.3, .125, C.mustard, C.red); p.at('jet', [.2, -.33, .27], [0, -1, 0]).at('jet', [-.2, -.33, .27], [0, -1, 0]);
};
R.gunner = (p, b) => {
  b.col(C.steel, M.CHROME).lathe([[.32, -.35], [.32, -.325], [.1, -.3], [.07, -.27], [.07, -.2]], 14); p.node('cushion', 'steer', [0, -.22, .03], [0, 1, 0], g => { g.paint(C.red).lathe([[.02, -.03], [.24, -.03], [.275, .015], [.25, .06], [.14, .072], [0, .062]], 14, 0, 0, 0, true).col(C.steel, M.CHROME).cy(.27, .035, 0, -.02, 0, 'y', 14, .27, 1).col(C.brass, M.METAL).knob(.03, .02, 0, .055, 0, '+y', 6); }, .5);
  // bar rail, tap handle and the gun sight made from a beer glass
  b.col(C.steel, M.CHROME).torus(.2, .018, 0, -.29, .03, 'y', 12, 4); b.col(C.brass, M.METAL).bend([[-.31, -.33, -.1], [-.32, .06, -.27], [0, .1, -.33], [.32, .06, -.27], [.31, -.33, -.1]], .03, 6); b.col(C.wood, M.WOOD).cyl(.05, .3, .17, .2, -.3, 'y', 8, .02, .035).col(C.red, M.PLASTIC).sphere(.055, .17, .37, -.3, 1, 1, 1, 7, 4); b.paint2(C.mustard).box(.13, .1, .1, .17, .06, -.3, .02);
  b.col(C.dark, M.METAL).rod([-.08, .08, -.32], [-.08, .24, -.32], .022, 5).torus(.095, .018, -.08, .33, -.32, 'z', 10, 4).bx(.012, .19, .012, -.08, .33, -.32).bx(.19, .012, .012, -.08, .33, -.32).col(C.red, M.GLOW).bx(.03, .03, .03, -.08, .33, -.32);
  b.col(C.white, M.PLASTIC).on('+z', .17, .1, -.247, g => g.q(0, -.04, .08, .05, .006).col(C.red).text('XX', 0, -.04, .035, .012));
};
R.bench = (p, b) => {
  const main = 0xb0486a; b.mount(1.2, .58); b.col(C.grey3, M.PLASTIC).rb(1.32, .1, .6, 0, -.25, .01, .03);
  for (const s of [-1, 1]) { b.paint(main).rb(.62, .12, .5, s * .33, -.18, -.04, .05); b.in(0, .06, .24, .16, 0, 0, () => { b.paint(main).rb(.62, .48, .13, s * .33, 0, 0, .05); b.paint2(C.cream).rb(.4, .17, .1, s * .33, .02, -.045, .03); b.col(C.brass, M.METAL); for (const t of [-.18, .18]) b.bolt(s * .33 + t, -.13, -.066, '-z', .025, .018).bolt(s * .33 + t, .16, -.066, '-z', .025, .018); b.paint(main).rb(.26, .13, .1, s * .33, .3, .01, .04); }); }
  b.col(C.grey3, M.PLASTIC).in(0, .05, .31, .16, 0, 0, () => b.rb(1.3, .5, .05, 0, 0, 0, .02)); b.paint2(C.cream).rb(.12, .12, .36, 0, -.08, -.04, .035).col(C.dark, M.PLASTIC).knob(.04, .012, 0, -.02, -.14, '+y', 8);
  for (const s of [-1, 1]) b.col(C.dark, M.CLOTH).in(s * .33, -.11, -.02, 0, s * .3, 0, () => b.bx(.5, .02, .05, 0, 0, 0)).col(C.red, M.PLASTIC).rb(.08, .045, .07, s * .33, -.1, -.02, .015); b.col(C.mint, M.CLOTH).rb(.16, .02, .13, .5, -.115, -.17, .008);
};
R.recliner = (p, b) => {
  const lth = 0x9c5a3c, d = 0x7c4430; b.col(C.dark, M.PLASTIC).bx(1.1, .06, 1.0, 0, -.32, .12); b.paint(lth).rb(1.2, .2, 1.0, 0, -.2, .14, .06);
  for (const s of [-1, 1]) { b.paint(lth).rb(.26, .42, 1.02, s * .56, -.12, .06, .06); b.paint(lth).cyl(.15, 1.06, s * .56, .1, .06, 'z', 12, .05); b.col(C.brass, M.METAL).knob(.045, .03, s * .56, .1, -.47, '-z', 7); }
  b.paint(lth).rb(.82, .16, .74, 0, -.12, -.06, .07); b.in(0, .1, .48, .34, 0, 0, () => { b.push().at(0, 0, 0, 0, 0, 0, [1, .8, 1]); for (let i = 0; i < 3; i++) b.paint(lth).rb(.9 - i * .05, .24, .26, 0, -.16 + i * .21, .02, .09); b.col(d, M.CLOTH); for (const x of [-.2, .2]) for (const y of [-.05, .16]) b.bolt(x, y, -.105, '-z', .03, .02); b.col(C.white, M.CLOTH).rb(.42, .22, .02, 0, .27, -.115, .008); b.pop(); });
  p.node('footrest', 'open', [0, -.17, -.42], [1, 0, 0], g => { g.paint(lth).rb(.8, .13, .3, 0, .02, -.16, .055); g.col(C.dark, M.METAL).bx(.05, .03, .26, -.3, -.07, -.1).bx(.05, .03, .26, .3, -.07, -.1); }, -.55);
  b.col(C.wood, M.WOOD).rod([.7, -.12, -.12], [.72, .02, -.22], .028, 6).sphere(.045, .72, .04, -.235, 1, 1, 1, 6, 4); b.col(C.dark, M.PLASTIC).in(-.56, .265, -.18, 0, .2, 0, () => b.rb(.1, .045, .26, 0, 0, 0, .015).col(C.red).knob(.02, .012, 0, .022, -.08, '+y', 5).col(C.grey1).bx(.05, .012, .1, 0, .024, .04));
  b.in(.56, .04, -.475, 0, 0, 0, () => b.on('-z', 0, -.1, 0, g => g.col(C.mustard, M.PLASTIC).q(0, -.03, .2, .15, .022, .1).col(C.ink).text('EXHIBIT', 0, .01, .036, .028, 1.1).text('7', 0, -.055, .055, .028, 1)));
  b.col(C.slate, M.PLASTIC).rod([0, -.3, -.44], [0, .16, -.5], .03, 6); helm(p, 0, .2, -.48, .15, C.wood, C.brass);
};
