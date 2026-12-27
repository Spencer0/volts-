/** Who gets what, when, and for how much. Pure data work so the bots can play the same economy. */
import { PARTS, PART, MATS, START_PARTS } from './parts';
import { Rng, clamp } from '../core/math';
export interface Purse { volts: number; owned: Set<string>; mats: Set<string>; cos: Set<string>; won: Record<string, number>; crates: Set<string> }
/** parts stage reached: 0 at the start, 5 at the finale. Driven by main wins, softened by crates so wandering also moves you on. */
export function stageOf(mainWins: number, crates = 0): number { const s = mainWins + crates * .22; return s >= 24 ? 5 : s >= 16.5 ? 4 : s >= 10 ? 3 : s >= 5 ? 2 : s >= 1 ? 1 : 0; }
export const startParts = () => [...START_PARTS];
const shopParts = () => PARTS.filter(p => p.src === 'shop' && !p.snow);
/** the Winter Annexe: small stock, fixed prices, everything it will ever have is already on the shelf */
export const annexe = (P: Purse) => PARTS.filter(p => p.snow && p.src === 'shop' && !P.owned.has(p.id)).map(p => ({ id: p.id, price: p.price, tag: 'shelf' as const }));
/** what is on Mab's shelves right now. Changes after every mission; dearest wanted thing can always be ordered. */
export function shelves(P: Purse, stage: number, visit: number): { id: string; price: number; tag: 'shelf' | 'bargain' }[] {
  const r = new Rng(visit * 7919 + 31); const L = shopParts().filter(p => !P.owned.has(p.id) && p.stage <= Math.max(1, stage)); L.sort((a, b) => a.stage - b.stage || a.price - b.price); const n = Math.min(7, L.length); const pick: typeof L = []; const pool = [...L]; /* always two of the cheapest so nothing is ever out of reach */ for (let i = 0; i < 2 && pool.length; i++) pick.push(pool.shift()!); while (pick.length < n && pool.length) pick.push(pool.splice(Math.floor(r.next() * pool.length), 1)[0]);
  const bar = pick.length > 2 ? Math.floor(r.next() * pick.length) : -1; return pick.map((p, i) => ({ id: p.id, price: i === bar ? Math.round(p.price * .6 / 5) * 5 : p.price, tag: i === bar ? 'bargain' as const : 'shelf' as const }));
}
/** anything she can get in: one stage ahead, at a premium, arrives after the next job */
export function catalogue(P: Purse, stage: number) { return shopParts().filter(p => !P.owned.has(p.id) && p.stage <= stage + 1).sort((a, b) => a.stage - b.stage || a.price - b.price).map(p => ({ id: p.id, price: Math.round(p.price * 1.2 / 5) * 5 })); }
export const matsFor = (P: Purse, stage: number) => MATS.filter(m => !P.mats.has(m.id) && m.stage <= stage);
export interface Loot { part?: string; volts: number; cos?: string; mat?: string }
/** what is inside a crate. Not gambling: the box always holds the next best thing you do not have. */
export function crateLoot(P: Purse, crateStage: number, stage: number, cosPool: string[]): Loot {
  const n = P.crates.size; const L = PARTS.filter(p => p.src === 'crate' && !p.snow && !P.owned.has(p.id) && p.stage <= Math.max(1, stage + 1)); const want = clamp(crateStage, 0, stage + 1); L.sort((a, b) => Math.abs(a.stage - want) - Math.abs(b.stage - want) || a.n - b.n); const cos = cosPool.filter(c => !P.cos.has(c)); const r = new Rng(n * 101 + crateStage * 7 + 5); const extra = n % 3 === 2 && cos.length ? cos[Math.floor(r.next() * cos.length)] : undefined; const v = 25 + crateStage * 20; if (L.length) return { part: L[0].id, volts: v, cos: extra }; return { volts: v * 4, cos: cos.length ? cos[Math.floor(r.next() * cos.length)] : undefined };
}
/** the parts a careful player could own when they reach a stage (used by the bots: everything earlier, plus what that stage sells) */
export function ownable(stage: number, extra: string[] = []): Set<string> { return new Set([...PARTS.filter(p => !p.snow && (p.src === 'start' || p.stage < stage || p.stage === stage && p.src === 'shop')).map(p => p.id), ...extra]); }
export const priceOf = (id: string) => PART[id].price;
