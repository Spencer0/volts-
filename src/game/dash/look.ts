import type { Dash, Moment } from './model'; import type { Box, C } from './draw';
export type Pos = 'dash' | 'corner' | 'split' | 'car' | 'visor';
export interface Piece extends Box { id: 'spd' | 'fuel' | 'lamps' | 'mini' | 'aux'; /** a straight version, for slim places */ strip?: boolean }
/** one floating panel. `at`: where the controller puts it; `aux` sheets sit beside the others */
export interface Sheet { w: number; h: number; at: 'bc' | 'br' | 'bl' | 'top' | 'car' | 'aux'; ps: Piece[] }
export interface Have { fuel: boolean; lamps: number; minis: number; aux: boolean }
export interface Look {
  id: string; /** where each instrument goes: a different arrangement for each position. W = units of width there are to fill */ plan(pos: Pos, h: Have, W: number): Sheet[];
  /** the parts that do not move, drawn once and kept */ back(c: C, sh: Sheet, S: Dash, pos: Pos): void; draw(c: C, p: Piece, S: Dash, pos: Pos): void; /** over everything on a sheet */ over?(c: C, sh: Sheet, S: Dash, pos: Pos): void;
  /** out of gas, on a stage 760 by 270 */ moment(c: C, m: Moment, S: Dash): void;
}
/** lay pieces out left to right, leaving out what this vehicle does not have */
export function flow(items: (Piece | false)[], gap: number, pad = 0): { ps: Piece[]; w: number } { let x = pad; const ps: Piece[] = []; for (const p of items) if (p) { ps.push({ ...p, x: x + p.x }); x += p.x + p.w + gap; } return { ps, w: x - gap + pad }; }
export const P = (id: Piece['id'], x: number, y: number, w: number, h: number, strip = false): Piece => ({ id, x, y, w, h, strip });
/** split a lamp or reading box into cells, along whichever way it is longer */
export const cells = (b: Box, n: number): Box[] => Array.from({ length: n }, (_, i) => b.w >= b.h ? { x: b.x + b.w / n * i, y: b.y, w: b.w / n, h: b.h } : { x: b.x, y: b.y + b.h / n * i, w: b.w, h: b.h / n });
