/** The workshop dresses itself for whatever is on the pad. One entry per thing it can do: when it comes out is decided here,
 *  what it looks like is in world/view_garage.ts. */
import { Design, Stats, stats } from '../sim/design';
import { PART, PartDef } from '../sim/parts';
/** what a rule may ask about the car: what is bolted on, and the numbers the builder shows */
export interface Car { design: Design; has(f: (p: PartDef) => unknown): boolean; readonly stats: Stats }
export const carFacts = (design: Design): Car => { let s: Stats | null = null; return { design, has: f => design.parts.some(q => !!f(PART[q.id])), get stats() { return s ??= stats(design); } }; };
export const GARAGE = {
  /** spikes under the roof, for anything carrying balloons or a blimp */
  spikes: (c: Car) => c.has(p => p.balloon),
} satisfies Record<string, (c: Car) => boolean>;
export type RigId = keyof typeof GARAGE;
