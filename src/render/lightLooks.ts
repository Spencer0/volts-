/** Light looks for the Style Lab. The colour script in gfx.ts gives the hour and the weather; a look bends it, sets how surfaces take light, and finishes the picture. */
import { style } from '../core/style';
type C3 = [number, number, number];
/** what the colour script came up with for this moment. day: 1 in full daylight, 0 at night */
export interface Env { sun: C3; si: number; sky: C3; hor: C3; hem: C3; gnd: C3; hi: number; fog: number; exp: number; night: number; grade: C3; sat: number; bloom: number; vig: number; day: number; cloud: number; wet: number; shade: number }
export interface LightLook {
  id: string; env?(e: Env): void;
  /** surfaces: ramp [start, end] of the shadow edge; bands 0 = smooth; spec, rim: strength; albedo [saturation, lift towards white] */
  ramp: [number, number]; bands: number; spec: number; rim: number; alb: [number, number];
  /** sky: 0 soft clouds, 1 flat with crisp clouds, 2 glowing dusk bands, 3 watercolour */ dome: number; /** sun never climbs above this height (1 = as normal) */ sunTop: number;
  /** picture: contact shade, ink lines, pencil (0 black lines .. 1 lines in the colour of what they surround), shallow focus, paper grain, film grain, printed dots, contrast, toe lift */
  ao: number; ink: number; pencil: number; dof: number; paper: number; grain: number; dots: number; con: number; lift: number; lo: C3; hi: C3; bloomAt: number;
}
const rgb = (h: number): C3 => { const f = (v: number) => { v /= 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return [f(h >> 16 & 255), f(h >> 8 & 255), f(h & 255)]; };
const mix = (a: C3, b: C3, t: number): C3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const base: Omit<LightLook, 'id'> = { ramp: [-.12, .62], bands: 0, spec: 1, rim: 1, alb: [1, 0], dome: 0, sunTop: 1, ao: 0, ink: 0, pencil: 0, dof: 0, paper: 0, grain: 0, dots: 0, con: 0, lift: 0, lo: [1, 1, 1], hi: [1, 1, 1], bloomAt: .95 };
const L = (id: string, o: Partial<LightLook>): LightLook => ({ ...base, ...o, id });
const GOLD = rgb(0xffb45e), PEACH = rgb(0xffc98a), TEAL = rgb(0x7f9fd8), DUSK = { sky: rgb(0x1f2a80), hor: rgb(0xe07a9c), sun: rgb(0xff9a62), hem: rgb(0x6f9cf6), gnd: rgb(0x4a4478) }, MILK = rgb(0xfff0e4), LILAC = rgb(0x8fbcf2), ROSE = rgb(0xffd9d0);
export const LIGHTS: Record<string, LightLook> = {
  postcard: L('postcard', {}),
  // the sun stays low, shadows are long and blue, highlights bleed a little
  film: L('film', { sunTop: .46, ao: .75, grain: .035, con: .22, lift: .012, lo: [.93, .99, 1.07], hi: [1.045, 1.0, .93], rim: 1.7, bloomAt: 1.05,
    env(e) { const d = e.day * (1 - e.cloud * .7); e.sun = mix(e.sun, GOLD, .55 * d); e.si *= 1 + .22 * d; e.hor = mix(e.hor, PEACH, .55 * d); e.sky = mix(e.sky, rgb(0x3f78c8), .35 * d); e.hem = mix(e.hem, TEAL, .4 * d); e.hi *= 1 - .22 * d; e.fog *= 1 + .1 * d; e.bloom *= .8; e.vig += .06; e.exp *= .97; } }),
  // a model on a table under a studio lamp: hard clear light, deep contact shade, everything beyond the subject slightly soft
  table: L('table', { ramp: [.0, .42], ao: 1, dof: 1, con: .3, spec: 1.5, rim: .7, lift: .004, alb: [1.08, 0], bloomAt: 1.2,
    env(e) { const d = e.day; e.si *= 1 + .1 * d; e.hi *= 1 - .16 * d; e.sun = mix(e.sun, rgb(0xfff4e0), .6 * d); e.sky = mix(e.sky, rgb(0x2a7fe8), .4 * d); e.hor = mix(e.hor, rgb(0xb4dcf6), .4 * d); e.fog *= 1 - .45 * d; e.bloom *= .5; e.vig += .1; e.exp *= .96; e.grade = mix(e.grade, [1, 1, 1], .6); e.shade *= .3; } }),
  // two flat tones per surface and a pen line round everything
  comic: L('comic', { ramp: [.16, .2], bands: 1, spec: .12, rim: 0, dome: 1, ink: 1, dots: 1, con: .12, alb: [1.16, .03], bloomAt: 1.6,
    env(e) { e.hi *= 1.12; e.fog *= .7; e.bloom *= .25; e.vig *= .35; e.sat *= 1.06; e.shade = 0; e.hem = mix(e.hem, rgb(0xa8a4f0), .3 * e.day); e.sky = mix(e.sky, rgb(0x35a4f4), .6 * e.day * (1 - e.cloud * .6)); e.hor = mix(e.hor, rgb(0xcdeffc), .6 * e.day * (1 - e.cloud * .6)); if (e.night > .5) { e.hi *= 1.15; e.sky = mix(e.sky, rgb(0x232c78), .5); } } }),
  // it is always nearly dark: windows and signs stay lit, streets shine
  neon: L('neon', { ao: .7, dome: 2, con: .26, spec: 1.35, rim: 2.1, lo: [.98, .93, 1.12], hi: [1.03, .98, 1.03], alb: [1.06, 0], sunTop: .34, bloomAt: .85, grain: .02,
    env(e) { const d = e.day; e.sun = mix(e.sun, DUSK.sun, .55 * d); e.si *= 1 - .46 * d; e.sky = mix(e.sky, DUSK.sky, .84 * d); e.hor = mix(e.hor, mix(DUSK.hor, rgb(0x6a5a9c), e.cloud * .75), .8 * d); e.hem = mix(e.hem, DUSK.hem, .72 * d); e.gnd = mix(e.gnd, DUSK.gnd, .5 * d); e.hi *= 1 - .02 * d; e.night = Math.max(e.night, .62); e.wet = Math.max(e.wet, .4); e.fog *= 1 + .25 * d; e.bloom += .22; e.vig += .1; e.grade = mix(e.grade, [1.0, .96, 1.05], .7); e.sat *= 1.08; e.shade *= .5; e.exp *= 1.04; } }),
  // washes of thin colour on paper with a pencil line
  pastel: L('pastel', { ramp: [-.45, .9], spec: .25, rim: .5, alb: [.98, .11], dome: 3, ao: .5, ink: .85, pencil: 1, paper: .8, lift: .012, con: 0, lo: [1.05, .99, 1.06], hi: [1.02, 1.0, .97], bloomAt: 1.1,
    env(e) { const d = e.day; e.sun = mix(e.sun, rgb(0xffe2bc), .6 * d); e.si *= 1 - .06 * d; e.sky = mix(e.sky, LILAC, .6 * d * (1 - e.cloud * .5)); e.hor = mix(e.hor, MILK, .7 * d * (1 - e.cloud * .4)); e.hem = mix(e.hem, rgb(0xe0dcfa), .5 * d); e.gnd = mix(e.gnd, ROSE, .4 * d); e.hi *= 1.16; e.exp *= 1.05; e.sat *= 1.05; e.bloom *= .5; e.vig *= .1; e.shade *= .35; if (e.night > .5) e.hi *= 1.12; } }),
};
export const lightLook = () => LIGHTS[style('light')] ?? LIGHTS.postcard;
