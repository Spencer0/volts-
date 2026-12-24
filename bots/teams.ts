/** Garages for the finale: five vehicles and who drives which movement. Speed, strength, water, air, everything at once. */
import { encode, Design } from '../src/sim/design';
import { BLUE } from '../src/sim/blueprints';
import { Rng } from '../src/core/math';
import { Ctx, car, boat, frame, legal } from './archetypes';
export interface Team { arch: 'blueprint' | 'engineer' | 'specialist' | 'horsepower'; k: number; name: string; codes: string[]; order: number[]; skill: number }
/** who a sensible player would send to each movement: stock blueprints, and vehicles built for it */
export function CAST(x: Ctx): { stock: Design[][]; made: Design[][] } {
  const fast = [car(x, 'Quick', { w: 1, len: 6, wh: 'knobbly', kw: 80, tail: ['spoiler'] }), car(x, 'Quicker', { w: 1, len: 5, wh: 'knobbly', kw: 100, tail: ['spoiler'], top: ['gyro'] }), car(x, 'Low', { w: 1, len: 6, wh: 'commuter', kw: 80, tail: ['spoiler'] })];
  const strong = [car(x, 'Shove', { w: 2, len: 6, wh: 'track', kw: 170, mat: 'steel', nose: ['plough', 'gnome'] }), car(x, 'Heave', { w: 2, len: 7, wh: 'track', kw: 220, mat: 'steel', nose: ['plough', 'gnome', 'gnome'], side: ['fridge'] }), car(x, 'Ho', { w: 2, len: 6, wh: 'knobbly', rows: 4, kw: 200, mat: 'steel', nose: ['plough', 'gnome'] })];
  const wet = [boat(x, 'Wetter', { len: 7, kw: 120, top: ['egger', 'egger', 'ducttape'] }), boat(x, 'Wettest', { len: 7, kw: 150, nose: ['gnome'], top: ['egger', 'firework'] }), boat(x, 'Damp', { len: 6, kw: 90, top: ['egger', 'egger', 'slushie', 'ducttape'] })];
  const high = [frame(x, 'gunship', 'Flock', [['egger', 1, 1, -1], ['ducttape', 0, 2, 0]]), frame(x, 'copter', 'Hum', [['egger', 1, 1, -1], ['egger', -1, 1, -1], ['ducttape', 0, 2, 0]]), frame(x, 'gunship', 'Flock II', [['firework', 1, 1, -1], ['egger', 0, 0, -1], ['ducttape', 0, 2, 0]])];
  const all = [car(x, 'All Of It', { w: 1, len: 6, wh: 'track', kw: 200, mat: 'steel', nose: ['fridge'], top: ['ducttape'], side: ['fridge'] }), car(x, 'And More', { w: 2, len: 6, wh: 'knobbly', rows: 4, kw: 200, mat: 'steel', top: ['ducttape', 'ducttape'], side: ['tyrewall', 'tyrewall'], fuel: 2 }), car(x, 'And So On', { w: 1, len: 8, wh: 'monster', kw: 170, mat: 'steel', nose: ['trimmer', 'gnome', 'gnome'], top: ['egger', 'egger', 'firework', 'parasol2', 'battery', 'ducttape'], side: ['fridge'], fuel: 2 })];
  const B = (...i: string[]) => i.map(n => BLUE[n].d), ok = (L: (Design | null | undefined)[]) => L.filter((d): d is Design => !!d && legal(d, x));
  return { stock: [B('racer', 'buggy', 'hoverer', 'van'), B('tank', 'shover', 'tower'), B('boat', 'duck', 'sub'), B('copter', 'gunship', 'airship', 'plane'), B('tank', 'gunship', 'shover', 'copter')], made: [ok(fast), ok(strong), ok(wet), ok(high), ok(all)] };
}
/** 25 line-ups of each sort, dealt from the cast, every skill from .5 to .9 five times, every one with its own seed */
export function teams(x: Ctx): Team[] {
  const T: Team[] = [], C = CAST(x), r = new Rng(41); for (const kind of ['stock', 'made'] as const) for (let i = 0; i < 25; i++) { const D = C[kind].map(L => L[Math.floor(r.next() * L.length)]); if (kind === 'stock' && i % 25 === 4) ['racer', 'tank', 'boat', 'copter', 'gunship'].forEach((b, j) => D[j] = BLUE[b].d); T.push({ arch: kind === 'stock' ? 'blueprint' : 'engineer', k: i, name: `${kind === 'stock' ? 'showroom' : 'garage'} ${i + 1}`, codes: D.map(d => encode(d)), order: [0, 1, 2, 3, 4], skill: +(.5 + (i % 5) * .1).toFixed(1) }); } return T;
}
