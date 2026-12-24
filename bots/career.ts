/** The story at the pace of an imagined player: how long is it, and how long between new things? Every human number is an assumption, listed in HUMAN and printed in the report. */
import fs from 'fs';
import { MISSIONS } from '../src/data/missions';
import { MATS, PART } from '../src/sim/parts';
import { Purse, stageOf, startParts, shelves, catalogue, crateLoot, matsFor } from '../src/sim/economy';
import type { Layout } from '../src/world/types';
import type { Result } from './lib';
export const HUMAN = { slower: 1.5, rideSpeed: 13, roads: 1.35, brief: .6, design: 4.5, reuse: 1.5, reusable: .35, tweak: 1.6, shop: .8, crateEvery: 1, crateMin: 1.4, cratesToFind: .7, sidesDone: .6, wander: 1.2, minP: .25, maxP: .92 };
export interface Career { minutes: number; main: number; side: number; unlocks: number; gap: number; longest: number; longAt: string; perAct: number[]; attempts: number; broke: number; rows: { id: string; at: number; p: number; min: number; got: string[] }[] }
export function career(books: Record<string, { runs: Record<string, Result> }>, L: Layout, H = HUMAN): Career {
  const P: Purse = { volts: 60, owned: new Set(startParts()), mats: new Set(['ply']), cos: new Set(), won: {}, crates: new Set() }; let T = 0, last = 0, longest = 0, longAt = '', n = 0, visit = 0, attempts = 0, broke = 0, pos = { x: 0, z: 0 }; const perAct = [0, 0, 0, 0, 0], rows: Career['rows'] = []; const crates = [...L.crates].sort((a, b) => a.stage - b.stage), maxCr = crates.length * H.cratesToFind;
  const wins = () => MISSIONS.filter(m => m.kind !== 'side' && P.won[m.id]).length, stage = () => stageOf(wins(), P.crates.size); const got = (what: string, g: string[]) => { const gap = T - last; if (gap > longest) { longest = gap; longAt = rows[rows.length - 1]?.id ?? 'start'; } if (gap > .5) n++; last = T; g.push(what); };
  const sides = MISSIONS.filter(m => m.kind === 'side'), main = MISSIONS.filter(m => m.kind !== 'side'); let owe = 0, st0 = 0;
  const open = (m: typeof MISSIONS[0]) => !P.won[m.id] && wins() >= (m.afterCount ?? 0) && m.after.every(a => P.won[a]) && (!m.afterAny?.length || m.afterAny.some(a => P.won[a]));
  for (let guard = 0; guard < 200; guard++) {
    let m = main.find(open); owe += main.length ? sides.length * H.sidesDone / main.length : 0; if (owe >= 1) { const s = sides.find(open); if (s) { m = s; owe--; } } if (!m) break; const g: string[] = []; const t0 = T;
    const R = Object.values(books[m.id]?.runs ?? {}).filter(r => ['blueprint', 'engineer', 'specialist', 'hero', 'scientist'].includes(r.arch) && r.state !== 'refused'), W = R.filter(r => r.medal > 0), mean = (l: Result[]) => l.length ? l.reduce((a, r) => a + r.t, 0) / l.length / 60 : 1.5; const p = Math.min(H.maxP, Math.max(H.minP, R.length ? W.length / R.length : .5)), tries = 1 / p; attempts += tries;
    const s = L.spots.find(s => s.id === m!.spot) ?? pos; T += Math.hypot(s.x - pos.x, s.z - pos.z) * H.roads / H.rideSpeed / 60 + H.wander; pos = s;
    if (P.crates.size < maxCr) for (let i = 0; i < H.crateEvery; i++) { const c = crates[P.crates.size]; if (!c || c.stage > stage() + 1) break; T += H.crateMin; const l = crateLoot(P, c.stage, stage(), []); P.crates.add(c.id); P.volts += l.volts; if (l.part) { P.owned.add(l.part); got('crate: ' + PART[l.part].name, g); } }
    T += H.brief + H.reusable * H.reuse + (1 - H.reusable) * H.design + (tries - 1) * (H.tweak + mean(R.filter(r => r.medal === 0)) * .7) + mean(W) * H.slower; P.won[m.id] = 2; P.volts += m.volts[1]; for (const id of m.parts) if (!P.owned.has(id)) { P.owned.add(id); got('reward: ' + PART[id].name, g); } const st = stage(); if (st > st0) { st0 = st; got('stage ' + st, g); }
    T += H.shop; visit++; let bought = 0; const shelf = [...shelves(P, st, visit)].sort((a, b) => b.price - a.price); for (const o of shelf) if (o.price <= P.volts * .75 && bought < 2 && !P.owned.has(o.id)) { P.volts -= o.price; P.owned.add(o.id); bought++; got('bought: ' + PART[o.id].name, g); } const mt = matsFor(P, st).find(q => q.price <= P.volts * .5); if (mt) { P.volts -= mt.price; P.mats.add(mt.id); got('material: ' + mt.name, g); } if (!bought && !shelf.some(o => o.price <= P.volts)) broke++; void catalogue; void MATS;
    perAct[m.act - 1] += T - t0; rows.push({ id: m.id, at: T, p, min: T - t0, got: g });
  }
  return { minutes: T, main: main.filter(m => P.won[m.id]).length, side: sides.filter(m => P.won[m.id]).length, unlocks: n, gap: n ? T / n : 0, longest, longAt, perAct, attempts, broke, rows };
}
export const readBooks = (dir: string) => { const B: Record<string, { hint?: any; rev?: string; runs: Record<string, Result> }> = {}; for (const m of MISSIONS) try { B[m.id] = JSON.parse(fs.readFileSync(`${dir}/${m.id}.json`, 'utf8')); } catch { /* not run yet */ } return B; };
