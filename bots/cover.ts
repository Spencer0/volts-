/** Part coverage: takes a vehicle that already won gold somewhere and gives the neglected part its proper job on it. If it still wins gold, the part earns its place; if the part ruins it, that is a finding. */
import { PARTS, PART } from '../src/sim/parts';
import { Design, decode } from '../src/sim/design';
import { MISSIONS, MISSION } from '../src/data/missions';
import { Rig, SLOT, ctxFor, legal } from './archetypes';
import { UP } from '../src/sim/blueprints';
import type { Result } from './lib';
export function cover(books: Record<string, { runs: Record<string, Result> }>, tries = 6): { m: string; part: string; d: Design }[] {
  const runs = Object.values(books).flatMap(b => Object.values(b.runs)), gold = runs.filter(r => r.medal === 3 && r.arch !== 'beginner' && MISSION[r.m] && MISSION[r.m].kind !== 'finale' && !MISSION[r.m].lend), have = new Set(gold.flatMap(r => r.parts)), out: { m: string; part: string; d: Design }[] = [];
  for (const p of PARTS) {
    if (have.has(p.id)) continue; let n = runs.filter(r => r.arch === 'cover' && r.parts.includes(p.id)).length ? 3 : 0; const seen = new Map<string, number>(), late = MISSIONS.filter(m => m.kind !== 'finale' && ctxFor(m, MISSIONS).own.has(p.id)).length < 4; /* parts that come last get more hosts in the few jobs left */
    for (const r of [...gold].sort((a, b) => MISSION[b.m].stage - MISSION[a.m].stage || a.n - b.n)) {
      if (n >= tries + 3 || out.filter(o => o.part === p.id).length >= (late ? 12 : tries)) break; const def = MISSION[r.m], x = ctxFor(def, MISSIONS); if (!x.own.has(p.id) || (seen.get(r.m) ?? 0) >= (late ? 6 : 1)) continue; const d = decode(r.code)!; const R = new Rig(p.name.slice(0, 20) + ' ed.', x, d); let ok = false; const same = d.parts.filter(q => q.id !== p.id && (p.wheel ? !!PART[q.id].wheel && PART[q.id].size.join() === p.size.join() : p.engine ? !!PART[q.id].engine && PART[q.id].size.join() === p.size.join() : p.seat?.driver ? !!PART[q.id].seat?.driver && p.size.join() === '1,1,1' : false));
      if (same.length) { const w = PART[same[0].id]; if (!w) continue; for (const q of R.d.parts) if (same.some(s => s.p.join() === q.p.join())) q.id = p.id; ok = true; } else { const zs = d.parts.map(q => q.p[2] - 13), z0 = Math.min(...zs), z1 = Math.max(...zs), s = SLOT[p.id]; ok = s === 'nose' ? R.near(p.id, 0, 1, z0 - p.size[2], { r: 6 }) : s === 'tail' ? R.near(p.id, 0, 1, z1 + 1, { r: 6 }) : s === 'side' ? R.two(p.id, 2, 1, 0) || R.near(p.id, 2, 1, 0, { r: 6 }) : R.near(p.id, 0, 2, 0, { r: 6, o: p.id.includes('pole') ? UP : 0 }); }
      const e = R.end(); if (!ok || !e.parts.some(q => q.id === p.id) || !legal(e, x)) continue; seen.set(r.m, (seen.get(r.m) ?? 0) + 1); out.push({ m: r.m, part: p.id, d: e });
    }
  } return out;
}
