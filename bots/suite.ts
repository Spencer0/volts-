/** npm run bots -- [--missions=a,b] [--arch=engineer,hero] [--k=0,1] [--slice[=50]] [--workers=3] [--fresh] [--cover] [--again] [--list] [--trace=5] | career
 *  Every kind of player tries every job. Results go to bots/results/<mission>.json as they happen, so it can be stopped and carried on at any time;
 *  a run is only repeated when its vehicle or its mission changed. --slice stops after that many seconds and says how much is left. */
import { fork, ChildProcess } from 'child_process'; import fs from 'fs'; import path from 'path';
import { MISSIONS, MISSION } from '../src/data/missions';
import { Design, decode, encode } from '../src/sim/design';
import { ARCH, Arch, Cand, Hint, build, ctxFor, SKILL, HEROES, hero } from './archetypes';
import { teams, Team } from './teams';
import { cover } from './cover';
import { world, play, hint, describe, revOf, hash, Result } from './lib';
import { report } from './report';
process.stdout.on('error', () => { }); export const DIR = path.resolve('bots/results'); fs.mkdirSync(DIR, { recursive: true });
const A = process.argv.slice(2), opt = (n: string) => { const a = A.find(a => a === '--' + n || a.startsWith('--' + n + '=')); return a === undefined ? undefined : a.includes('=') ? a.slice(a.indexOf('=') + 1) : ''; };
interface Job { seed?: number; m: string; arch: string; k: number; skill: number; code: string; key: string; rev: string; team?: Team; trace?: number }
type Book = { hint?: Hint; rev?: string; runs: Record<string, Result> };
export const load = (id: string): Book => { try { return JSON.parse(fs.readFileSync(path.join(DIR, id + '.json'), 'utf8')); } catch { return { runs: {} }; } };
const save = (id: string, b: Book) => { const f = path.join(DIR, id + '.json'); fs.writeFileSync(f + '.tmp', JSON.stringify(b)); fs.renameSync(f + '.tmp', f); };
if (process.send && A.includes('--worker')) {
  process.on('message', async (j: Job | { hint: string }) => {
    const ph = await world(); if ('hint' in j) { process.send!({ hint: j.hint, h: hint(ph, MISSION[j.hint]) }); return; }
    const def = MISSION[j.m]; const d = j.team ? decode(j.team.codes[0])! : decode(j.code)!; const r = play(ph, def, d, { skill: j.skill, cap: def.kind === 'finale' ? 900 : Math.min(400, Math.max(260, (def.par.k === 'time' ? def.par.b ?? 330 : 0) + 8)), wall: def.kind === 'finale' ? 170000 : 50000, carry: j.team ? { designs: j.team.codes.map(c => decode(c)!), order: j.team.order } : null, trace: j.trace, seed: j.team ? j.k + 1 : j.seed });
    const s = describe(def.lend ?? d); const out: Result = { ...r, ...s, m: j.m, arch: j.arch, k: j.k, rev: j.rev, ...(j.team ? { name: j.team.name, team: j.team.codes, parts: [...new Set(j.team.codes.flatMap(c => decode(c)!.parts.map(q => q.id)))] } : {}) }; process.send!({ key: j.key, r: out });
  }); process.on('disconnect', () => process.exit(0));
} else await main();
async function main() {
  if (A.includes('career') || A.includes('report')) { report(); return; }
  const ids = opt('missions')?.split(',').filter(Boolean) ?? MISSIONS.map(m => m.id), archs = (opt('arch')?.split(',') ?? [...ARCH]) as Arch[], ks = opt('k')?.split(',').map(Number), slice = opt('slice') === undefined ? Infinity : Number(opt('slice') || 48), W = Math.min(3, Number(opt('workers') ?? 3)), T0 = Date.now(), left = () => slice - (Date.now() - T0) / 1000, bpMax = Number(opt('bp') ?? 99);
  const books: Record<string, Book> = {}; for (const id of ids) { if (!MISSION[id]) { console.log('no mission', id); continue; } books[id] = load(id); const rev = revOf(MISSION[id]); if (books[id].rev !== rev || opt('fresh') !== undefined && !ks) { const drop = opt('fresh') !== undefined ? (r: Result) => archs.includes(r.arch as Arch) : () => true; if (books[id].rev !== rev) { books[id].hint = undefined; books[id].runs = {}; } else for (const k in books[id].runs) if (drop(books[id].runs[k])) delete books[id].runs[k]; books[id].rev = rev; } }
  // ---- workers
  type W = { p: ChildProcess; n: number; busy: Job | { hint: string } | null; since: number; prev?: Job }; const ws: W[] = []; let onMsg: (w: W, x: any) => void = () => { }, onDead: (w: W, j: Job | { hint: string } | null, why: string) => void = () => { };
  const spawnW = (): W => { const p = fork(process.argv[1], ['--worker'], { stdio: ['ignore', 'inherit', 'inherit', 'ipc'] }); const w: W = { p, n: 0, busy: null, since: 0 }; p.on('message', x => { if (w.busy && 'm' in w.busy) w.prev = w.busy; w.busy = null; w.n++; onMsg(w, x); }); p.on('exit', c => { const i = ws.indexOf(w); if (i >= 0) ws.splice(i, 1); if (w.busy) onDead(w, w.busy, 'process ended with code ' + c); }); ws.push(w); return w; };
  const pump = (next: () => Job | { hint: string } | null) => new Promise<void>(done => { const go = (w: W) => { if (w.n > 60) { w.p.disconnect(); w = spawnW(); } const j = left() > 0 ? next() : null; if (!j) { if (ws.every(w => !w.busy)) done(); return; } w.busy = j; w.since = Date.now(); w.p.send(j, () => { }); }; const m0 = onMsg, d0 = onDead; onMsg = (w, x) => { m0(w, x); go(w); }; onDead = (w, j, why) => { d0(w, j, why); if (left() > 0) go(spawnW()); else if (ws.every(w => !w.busy)) done(); }; const tick = setInterval(() => { for (const w of ws) if (w.busy && Date.now() - w.since > ('hint' in w.busy ? 30000 : 190000)) w.p.kill('SIGKILL'); }, 2000); while (ws.length < W) spawnW(); for (const w of [...ws]) go(w); const d1 = done; done = () => { clearInterval(tick); onMsg = m0; onDead = d0; d1(); }; });
  const need = Object.keys(books).filter(id => !books[id].hint && MISSION[id].kind !== 'finale'); if (need.length) { onMsg = (_w, x) => { books[x.hint].hint = x.h; save(x.hint, books[x.hint]); }; onDead = (_w, j) => { if (j && 'hint' in j) books[j.hint].hint = { wet: false, deep: false, high: 0, foes: 0, items: 0, kg: 0, far: 0 }; }; await pump(() => need.length ? { hint: need.shift()! } : null); }
  // ---- jobs
  const jobs: Job[] = []; let have = 0; const dead = new Map<string, Set<string>>();
  for (const id of Object.keys(books)) {
    const def = MISSION[id], b = books[id], live = new Set<string>(); if (!b.hint && def.kind !== 'finale') continue; const push = (arch: string, k: number, skill: number, d: Design | null, team?: Team) => { const code = team ? team.codes.join() : encode(d!); const key = arch + '/' + k + '/' + hash(code + skill + (team?.order.join() ?? '') + (team ? k : '')); live.add(key); if (ks && !ks.includes(k)) return; if (b.runs[key] && !ks) { have++; return; } jobs.push({ m: id, arch, k, skill, code: team ? '' : code, key, rev: b.rev!, team, trace: opt('trace') ? Number(opt('trace')) : undefined }); };
    if (def.kind === 'finale') { for (const t of teams(ctxFor(def, MISSIONS))) if (archs.includes(t.arch as Arch)) push(t.arch, t.k, t.skill, null, t); }
    else { const x = ctxFor(def, MISSIONS); for (const a of archs) { let L: Cand[] = build(a, def, x, b.hint!); if (def.lend) L = L.slice(0, a === 'beginner' ? 1 : a === 'engineer' ? 1 : a === 'specialist' ? 1 : 0); if (a === 'blueprint') L = L.slice(0, bpMax); for (const c of L) push(a, c.k, c.skill, c.d); } }
    dead.set(id, live);
  }
  if (opt('cover') !== undefined) { jobs.length = 0; for (const c of cover(books as any)) { const code = encode(c.d), key = 'cover/' + c.part + '/' + hash(code); if (!books[c.m] || books[c.m].runs[key]) continue; jobs.push({ m: c.m, arch: 'cover', k: 0, skill: .9, code, key, rev: books[c.m].rev! }); } }
  else if (opt('again') !== undefined) { /* "can win" is about possibility: where fewer than three types won first time, the losers get two more starts */ jobs.length = 0; for (const id in books) { const def = MISSION[id], R = Object.values(books[id].runs).filter(r => r.arch !== 'cover' && r.arch !== 'again' && r.state !== 'refused'), won = new Set(R.filter(r => r.medal).map(r => r.type)); if (def.kind === 'finale' || def.lend || won.size > 2) continue; for (const r of R) if (!r.medal && !won.has(r.type)) for (const seed of [1, 2]) { const key = `again/${r.arch}/${r.k}/${seed}/${hash(r.code)}`; if (!books[id].runs[key]) jobs.push({ m: id, arch: 'again', k: r.k, skill: SKILL[r.arch as Arch] ?? .8, code: r.code, key, rev: books[id].rev!, seed }); } } }
  else for (const id in books) for (const k in books[id].runs) { const r = books[id].runs[k]; if (archs.includes(r.arch as Arch) && r.arch !== 'cover' && r.arch !== 'again' && !dead.get(id)?.has(k)) delete books[id].runs[k]; }
  // mix the missions up so a short slice says something about all of them
  if (jobs.length > 1) { const by = new Map<string, Job[]>(); for (const j of jobs) (by.get(j.m) ?? by.set(j.m, []).get(j.m)!).push(j); jobs.length = 0; const L = [...by.values()]; while (L.some(l => l.length)) for (const l of L) if (l.length) jobs.push(l.shift()!); }
  if (opt('list') !== undefined) { console.log(jobs.length, 'to run,', have, 'done'); return; } const total = jobs.length; let done = 0;
  const book = (j: Job, r: Result) => { books[j.m].runs[j.key] = r; save(j.m, books[j.m]); done++; if (opt('quiet') === undefined) console.log(`${j.m.padEnd(16)} ${(j.arch + '/' + j.k).padEnd(14)} ${r.name.slice(0, 22).padEnd(22)} ${r.type.padEnd(16)} ${r.state.padEnd(7)} ${'-BSG'[r.medal]} t ${String(r.t).padStart(5)} score ${String(r.score).padStart(6)} hp ${r.hp} ${(r.ms / 1000).toFixed(1)}s ${r.bad.length ? '!! ' + r.bad.join('; ') + ' ' : ''}${r.state === 'won' ? '' : r.why.slice(0, 90)}`); };
  onMsg = (w, x) => { if (w.prev) book(w.prev, x.r); }; onDead = (_w, j, why) => { if (!j || 'hint' in j) return; const d = j.team ? null : decode(j.code)!; book(j, { ...(d ? describe(d) : { name: j.team!.name, type: 'team', n: 0, kg: 0, parts: [], code: '' }), m: j.m, arch: j.arch, k: j.k, rev: j.rev, state: 'hung', medal: 0, t: 0, score: 0, why, hp: 0, vmax: 0, bad: ['hung'], ms: Date.now() - T0, steps: 0 }); };
  if (jobs.length) await pump(() => jobs.shift() ?? null);
  for (const w of ws) if (w.p.connected) w.p.disconnect(); for (const id in books) if (Object.keys(books[id].runs).length) save(id, books[id]); console.log(`${done} of ${total} run, ${have} already done, ${jobs.length} left, ${((Date.now() - T0) / 1000).toFixed(0)} s`); if (!jobs.length && slice === Infinity) report(); void SKILL; void HEROES; void hero;
}
