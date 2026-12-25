/** Where the jobs really take people: replays recorded winning runs and writes down every 4 m square used by the player, the rivals, the goods and the markers, with the lowest height used.
 *  New scenery must stay clear of these. node tools/run.mjs tools/lanes.ts   (writes .tmp/lanes.json, read by tools/site.ts) */
import fs from 'fs';
import { world, play } from '../bots/lib';
import { MISSIONS, MissionRun } from '../src/data/missions';
import { decode } from '../src/sim/design';
const cells = new Map<string, [number, string]>(); let on = '', n = 0;
const hit = (x: number, y: number, z: number, r: number) => { for (let i = Math.floor((x - r) / 4); i <= Math.floor((x + r) / 4); i++) for (let j = Math.floor((z - r) / 4); j <= Math.floor((z + r) / 4); j++) { const k = i + ',' + j, c = cells.get(k); if (!c) cells.set(k, [y, on]); else if (y < c[0]) c[0] = y; } };
const P = MissionRun.prototype as any, step = P.step; P.step = function (this: any) { step.call(this); if (n++ % 6) return; const p = this.player.pos; hit(p.x, p.y, p.z, 2.6); for (const a of this.actors) if (!a.v.dead) hit(a.v.pos.x, a.v.pos.y, a.v.pos.z, 2.6); if (n % 60 === 1) { for (const t of this.items) { const q = this.at(t); hit(q.x, q.y, q.z, 3); } for (const k of this.markers) hit(k.x, k.y, k.z, Math.min(k.r, 5)); } };
const clr = P.clear; P.clear = function (this: any, x: number, z: number, r: number, k: any) { hit(x, this.ph.height(x, z), z, r >= 12 ? Math.min(r, 60) : r * .45); return clr.call(this, x, z, r, k); };
const ph = await world(); const only = process.argv.slice(2);
for (const def of MISSIONS) { if (only.length && !only.includes(def.id)) continue; on = def.id; let R: any[] = []; try { R = JSON.parse(fs.readFileSync(`${process.env.RES ?? 'bots/results'}/${def.id}.json`, 'utf8')); R = Object.values((R as any).runs ?? R); } catch { } const won = R.filter(r => r.state === 'won' && r.code); const seen = new Set<string>(); const use = won.filter(r => { const t = String(r.type).split('/')[0]; if (seen.has(t) || seen.size >= 3) return false; seen.add(t); return true; }); let s = '';
  for (const r of use.length ? use : R.filter(r => r.code).slice(0, 1)) { const d = decode(r.code); if (!d) continue; n = 0; const q = play(ph, def, d, { skill: .9, cap: def.kind === 'finale' ? 300 : 240, wall: 30000 }); s += ` ${r.type}:${q.state}`; } console.log(def.id, s || 'no runs', cells.size); fs.writeFileSync('.tmp/lanes.json', JSON.stringify([...cells].map(([k, v]) => [...k.split(',').map(Number), +v[0].toFixed(1), v[1]]))); }
process.exit(0);
