/** What floats at the 82 hiding places round town. A place always holds the same thing, so what you see is what you get. */
import type { CrateSpot } from '../world/types';
import { PARTS } from './parts';
export interface Find { id: string; x: number; y: number; z: number; stage: number; hint: string; /** null = a bag of volts */ part: string | null; volts: number }
/** Parts are spread evenly over the places, easy ones in easy places. Old saves emptied places in another order: a part whose place is already empty moves to one that is not. */
export function finds(spots: CrateSpot[], taken: string[], owned: string[]): Find[] {
  const L = [...spots].sort((a, b) => a.stage - b.stage || (a.id < b.id ? -1 : 1)), P = PARTS.filter(p => p.src === 'crate' && !p.snow).sort((a, b) => a.stage - b.stage || a.n - b.n), at = new Map<string, string>(), gone = new Set(taken), have = new Set(owned);
  P.forEach((p, i) => at.set(L[Math.floor((i + .5) * L.length / P.length)].id, p.id));
  const lost = [...at].filter(([k, p]) => gone.has(k) && !have.has(p)).map(q => q[1]), free = L.filter(s => !gone.has(s.id) && (!at.has(s.id) || have.has(at.get(s.id)!))); lost.forEach((p, i) => { if (free[i]) at.set(free[i].id, p); });
  return L.filter(s => !gone.has(s.id)).map(s => { const p = at.get(s.id), part = p && !have.has(p) ? p : null; return { id: s.id, x: s.x, y: s.y - .6, z: s.z, stage: s.stage, hint: s.hint, part, volts: (25 + s.stage * 20) * (part ? 1 : 4) }; });
}
