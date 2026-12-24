/** One bot, one vehicle, one job: runs it headless and says what happened, honestly. Shared by the suite and the smoke test. */
import RAPIER from '@dimforge/rapier3d-compat';
import { Phys, DT } from '../src/sim/phys';
import { buildLayout, heightAt, surfAt, waterLevel } from '../src/world/layout';
import { MissionRun, MissionDef, Carry } from '../src/sim/mission';
import { Bot } from '../src/sim/driver';
import { resetIds } from '../src/sim/vehicle';
import { Design, encode, stats } from '../src/sim/design';
import { BLUE } from '../src/sim/blueprints';
import { Rng } from '../src/core/math';
import { Hint, typeOf } from './archetypes';
export { DT };
/** rapier re-scans every collider after each step to look for soft bodies. There are none, and with 8000 fixed colliders that is a quarter of the bill. */
export const quick = (ph: Phys) => { const w = ph.w as any; if (typeof w.mapNewSoftBodies === 'function') w.mapNewSoftBodies = () => { }; return ph; };
let ready: Promise<Phys> | null = null;
export const world = () => ready ??= (async () => { await RAPIER.init(); const L = buildLayout(); return quick(new Phys(L, { heightAt, surfAt, waterLevel })); })();
export interface Result {
  m: string; arch: string; k: number; name: string; type: string; state: 'won' | 'lost' | 'refused' | 'stuck' | 'timeout' | 'threw' | 'hung'; medal: number; t: number; score: number; why: string; hp: number; vmax: number;
  /** anything that should never happen */ bad: string[]; n: number; kg: number; parts: string[]; code: string; ms: number; steps: number; rev: string; leg?: number; team?: string[]; /** where it ended, for the heat map */ at?: [number, number];
}
export const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = (h * 33 ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
/** changes when a mission is retuned, so stale results are thrown away by themselves */
export const revOf = (d: MissionDef) => hash(d.setup.toString() + JSON.stringify([d.par, d.stage, d.lend ?? 0, d.weather ?? 0]) + (d.rule?.text ?? ''));
const count = (ph: Phys) => [ph.things.filter(t => t.prop < 0).length, ph.vehicles.length, ph.zones.length, ph.w.bodies.len() - ph.propLive.size];
export function focus(ph: Phys, m: MissionRun) { const v = m.player; ph.foci = [{ x: v.pos.x, z: v.pos.z }]; for (const a of m.actors) { if (ph.foci.length > 4) break; if (!a.v.dead) ph.foci.push({ x: a.v.pos.x, z: a.v.pos.z, r: 22 }); } }
const under = new WeakMap<object, number>();
/** NaN, absurd speed, under the ground for more than half a second (the sim puts a vehicle back sooner than that), out of the map */
export function wrong(ph: Phys, m: MissionRun, bad: Set<string>) { for (const v of ph.vehicles) { if (v.dead) continue; const who = v === m.player ? '' : ' (npc)', p = v.pos; if (!Number.isFinite(p.x + p.y + p.z + v.vel.x)) { bad.add('NaN' + who); continue; } if (v.speed > 200) bad.add('speed ' + v.speed.toFixed(0) + who); const u = under.get(v) ?? 0; if (p.y < ph.height(p.x, p.z) - 2.5) { under.set(v, u + 1); if (u === 5) bad.add(`under ground${who} at ${p.x.toFixed(0)},${p.z.toFixed(0)}`); } else if (u) under.delete(v); if (Math.abs(p.x) > 3000 || Math.abs(p.z) > 3000) bad.add('left the map' + who); } }
export interface Opt { skill: number; cap?: number; wall?: number; carry?: Carry | null; trace?: number; /** finale: stop when the movement it starts with is done */ one?: boolean; /** another roll of the same dice: random streams, driver habits and a nudge at the start */ seed?: number }
export function play(ph: Phys, def: MissionDef, d: Design, o: Opt): Omit<Result, 'arch' | 'k' | 'rev' | 'm' | 'name' | 'type' | 'code' | 'n' | 'kg' | 'parts'> {
  const T0 = performance.now(), no = o.carry ? null : MissionRun.refuse(def, d); const R = { state: 'refused' as Result['state'], medal: 0, t: 0, score: 0, why: no ?? '', hp: 0, vmax: 0, bad: [] as string[], ms: 0, steps: 0, leg: undefined as number | undefined, at: undefined as [number, number] | undefined }; if (no && !def.lend) return R;
  resetIds(1 + (o.seed ?? 0) * 40); const c0 = count(ph), bad = new Set<string>(); let m: MissionRun | null = null;
  try {
    m = new MissionRun(ph, def, d, { bot: true, carry: o.carry ?? null }); const b = new Bot(m, o.skill), cap = (o.cap ?? 260) * 60, wall = o.wall ?? 45000; if (o.seed) { const r = new Rng(o.seed * 6151 + 5); m.rng = new Rng(o.seed * 104729 + def.n); ph.rng = new Rng(o.seed * 31 + def.n); m.player.recover(m.player.pos.x + r.range(-.6, .6), undefined, m.player.pos.z + r.range(-.6, .6), Math.atan2(-m.player.fwd.x, -m.player.fwd.z) + r.range(-.05, .05)); } let ax = 0, az = 0, mark = '', still = 0, ls = 0; R.state = 'timeout'; ph.ev.length = 0;
    while (m.state === 'count' || m.state === 'run') {
      focus(ph, m); if (m.state === 'run') b.update(DT); ph.step(); m.step(); ph.ev.length = 0; m.ev.length = 0; R.steps++; const v = m.player;
      if (v.speed > 45 && ls < 20) bad.add(`flung ${ls.toFixed(0)} -> ${v.speed.toFixed(0)} m/s in one step`); ls = v.speed; if (v.speed > R.vmax) R.vmax = v.speed; if (R.steps % 6 === 0) { wrong(ph, m, bad); if (bad.has('NaN')) break; }
      if (o.one && m.leg > (o.carry?.from ?? 0)) { R.state = 'won'; break; }
      if (R.steps % 60 === 0) { const s = (m.hud.count?.n ?? 0) + '|' + Math.round(m.score) + '|' + m.hud.bars.map(b => b.v.toFixed(1)).join() + m.leg; const k = m.target()?.kind; if (s !== mark || Math.hypot(v.pos.x - ax, v.pos.z - az) > 9 || k === 'hold' || k === 'land') { mark = s; ax = v.pos.x; az = v.pos.z; still = 0; } else if (++still > 45) { R.state = 'stuck'; break; } if (R.steps > cap || performance.now() - T0 > wall) break; if (o.trace && R.steps % (60 * o.trace) === 0) { const g = m.target(); console.log(m.t.toFixed(0).padStart(4), 'pos', v.pos.x.toFixed(0), v.pos.y.toFixed(1), v.pos.z.toFixed(0), 'v', v.speed.toFixed(1), 'up', v.up.y.toFixed(2), 'hp', v.health.toFixed(2), '->', g?.kind, g?.x.toFixed(0), g?.y.toFixed(0), g?.z.toFixed(0), JSON.stringify(m.hud.count ?? ''), m.hud.note ?? '', b.d.loco, b.d.goal.k, s, v.parts.filter(p => p.hook).map(p => p.d.id + ':' + m!.items.indexOf(p.hook.th)).join(), 'thr', v.ctl.thr.toFixed(2)); } }
    }
    if (m.state === 'won' || m.state === 'lost') { R.state = m.state; R.medal = m.state === 'won' ? m.medal : 0; } R.t = +m.t.toFixed(1); R.score = +m.score.toFixed(1); R.why = R.state === 'stuck' ? 'no progress for 45 s' : m.why; R.hp = +m.player.health.toFixed(2); R.vmax = +R.vmax.toFixed(1); R.at = [Math.round(m.player.pos.x), Math.round(m.player.pos.z)]; if (def.kind === 'finale') R.leg = m.leg;
  } catch (e) { R.state = 'threw'; R.why = (e as Error).stack?.split('\n').filter(l => !l.includes('wasm://')).slice(0, 9).map(l => l.replace(/\(.*\//, '(')).join(' | ') ?? String(e); bad.add('threw'); }
  try { m?.dispose(); const c1 = count(ph); ['things', 'vehicles', 'zones', 'bodies'].forEach((n, i) => { if (c1[i] > c0[i]) bad.add(`leaked ${c1[i] - c0[i]} ${n}`); }); ph.resetProps(); } catch (e) { bad.add('dispose threw ' + (e as Error).message); } R.bad = [...bad]; R.ms = Math.round(performance.now() - T0); return R;
}
export const describe = (d: Design) => ({ name: d.name, type: typeOf(d), n: d.parts.length, kg: Math.round(stats(d).mass), parts: [...new Set(d.parts.map(q => q.id))], code: encode(d) });
/** look at a job the way a player does on arrival: is there water, height, somebody unfriendly? */
export function hint(ph: Phys, def: MissionDef): Hint {
  const h: Hint = { wet: false, deep: false, high: 0, foes: 0, items: 0, kg: 0, far: 0 }; if (def.kind === 'finale') return h; let m: MissionRun | null = null;
  try { m = new MissionRun(ph, def, def.lend ?? BLUE.first.d, { bot: true }); for (let i = 0; i < 160; i++) { focus(ph, m); ph.step(); m.step(); } const p = m.player.pos; const see = (x: number, y: number, z: number) => { const w = ph.water(x, z), g = ph.height(x, z); if (w - g > 1.3 && y < w + 4) { h.wet = true; if (y < w - 2.5) h.deep = true; } h.high = Math.max(h.high, y - Math.max(g, w)); h.far = Math.max(h.far, Math.hypot(x - p.x, z - p.z)); }; see(p.x, p.y, p.z); for (const k of m.markers) see(k.x, k.y, k.z); for (const t of m.items) { const q = m.at(t); see(q.x, q.y, q.z); h.kg = Math.max(h.kg, t.mass); } h.items = m.items.length; h.foes = m.actors.filter(a => a.foe).length; const g = m.target(); if (g) see(g.x, g.y ?? p.y, g.z); }
  catch { /* the runs themselves will report it */ } finally { m?.dispose(); ph.resetProps(); ph.ev.length = 0; } return h;
}
/** the flat test yard, for things that need no mission */
export async function yard() { await RAPIER.init(); const { flat } = await import('../src/sim/testworld'); const { L, fn } = flat(); return quick(new Phys(L, fn)); }
