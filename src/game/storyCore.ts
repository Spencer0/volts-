/** Jobs, crates and residents: everything between the open town and a mission in progress. */
import { inSnow } from '../world/snow';
import { impactChoice } from './impactChoice';
import { strikeArmor } from '../sim/impact';
import { breach, openFreight, meltTicks, hints } from '../sim/freight';
import { boxes, stall, unlock, skins } from '../sim/wardrobe';
import { Fragments } from '../render/freight';
import { BoutiqueView } from '../render/boutique';
import { fittingRoom } from './fitting';
import { partSites, pickupProgress, touchesPickup } from '../sim/pickups';
import { PickupView } from '../render/pickups';
import { Ending } from './ending';
import * as T from 'three';
import type { Game, Use } from './game';
import { el, html, esc, volts, mmss } from './ui';
import { MISSIONS, MISSION, unlocked, makeRun, MissionRun, MissionDef, Marker, Medal } from './missionsLink';
import type { Pin } from './hud';
import type { Vehicle } from '../sim/vehicle';
import type { Thing } from '../sim/phys';
import { Design, clone, stats } from '../sim/design';
import { PART } from '../sim/parts';
import { crateLoot } from '../sim/economy';
import { Roads } from '../sim/driver';
import { MarkerView } from '../render/markers';
import { SCOUT } from '../data/scout';
import { FOES } from '../data/foes';
import { Ghost } from './ghost';
import { DecalView } from '../render/decals';
import { RiderView } from '../render/riders';
import { Character } from '../render/characters';
import { NAMES_OF } from '../data/cast';
import { ODILE, MAB, CRATE_LINES, HOA_LETTERS, CONSPIRACY, COSMETICS } from '../data/text';
import { CHATTER } from '../data/chatter';
import { clamp } from '../core/math';
const pick = <X>(a: X[]) => a[Math.floor(Math.random() * a.length)];
const MN = ['Not yet', 'Bronze', 'Silver', 'Gold'], MC = ['#b9c2c9', '#c97f45', '#b9c2c9', '#f7b32b'];
export interface HudObj { title: string; goal: string; timer?: { t: number; down?: boolean }; pace?: string; count?: { n: number; of: number; what: string }; place?: [number, number]; bars: { name: string; v: number; foe?: boolean }[]; note?: string; big?: string }
/** what the arch behind the garage charges, once */
export const ARCH = 1000;
export class Story {
  run: MissionRun | null = null; pending: MissionDef | null = null; private mv: MarkerView; private dv: DecalView; private gh: Ghost; private crates = new Map<string, Thing>(); private folk = new Map<string, Character>(); private t = 0; private rt: [number, number][] | null = null; private rtT = 0; private roads: Roads; private endT = -1; private endDone = false; private way: { x: number; y?: number; z: number; label?: string } | null = null; /** the job last picked on the map */ private tracked: MissionDef | null = null; private cnt = ''; private lastFail = 0; private bannerEl: HTMLElement | null = null; private openCache: MissionDef[] = []; private openN = -1; private hintCd = 0; carrying: Thing | null = null; private dropped = false; private failLine = '';
  private rv = new RiderView();
  private splinters:Fragments;
  private freightHint=0;
  private impact=impactChoice();
  private gifts: ReturnType<typeof boxes>;
  private boutique:BoutiqueView;
  private pickups: ReturnType<typeof partSites>;
  private pickupView = new PickupView();
  constructor(public g: Game) { this.mv = new MarkerView(); this.gh = new Ghost(g.gfx.scene); this.dv = new DecalView((x, z) => g.ph.height(x, z)); g.gfx.scene.add(this.mv.group, this.dv.group, this.rv.group); this.roads = new Roads(g.L); this.pickups = partSites(this.roads); this.gifts=boxes(this.roads); this.boutique=new BoutiqueView(g.gfx.scene); this.splinters=new Fragments(g.gfx.scene); }
  get s() { return this.g.s; }
  mainWins() { let n = 0; for (const id in this.s.won) if (this.s.won[id] > 0 && MISSION[id] && MISSION[id].kind !== 'side' && !MISSION[id].snow) n++; return n; }
  /** medals from this time round and any earlier one */
  ever(): Record<string, number> { const r: Record<string, number> = { ...this.s.won }; for (const k in this.s.ghosts) if (k.startsWith('won_')) r[k.slice(4)] = Math.max(r[k.slice(4)] ?? 0, this.s.ghosts[k]); return r; }
  trophies() { const W = this.ever(); return MISSIONS.filter(m => W[m.id]).map(m => ({ id: m.id, m: W[m.id], boss: m.kind === 'boss' || m.kind === 'finale' })); }
  open(): MissionDef[] { const n = Object.keys(this.s.won).length; if (n !== this.openN) { this.openN = n; this.openCache = unlocked(this.s.won as any).filter(m => !this.s.won[m.id] && (!m.snow || !!this.s.flags.portal)); } return this.openCache; }
  first() { return this.open().filter(m => m.kind !== 'side' && !m.snow).sort((a, b) => a.n - b.n)[0] ?? null; }
  /** the arch has been paid for: twenty more jobs exist */
  reopen() { this.openN = -1; }
  active() { return this.run; } busy() { return !!this.run && this.run.state !== 'won' && this.run.state !== 'lost'; } locked() { return this.run?.state === 'count'; } noFoot() { return !!this.run; } owns(v: Vehicle) { return !!this.run && (this.run.player === v || this.run.actors.some(a => a.v === v)); }
  private spot(id: string) { return this.g.L.spots.find(s => s.id === id); }
  // ---------- crates
  private crateTick() {
    const g = this.g, p = g.pos(); for (const c of g.L.crates) { if (this.s.crates.includes(c.id)) continue; const have = this.crates.get(c.id); const d = Math.hypot(c.x - p.x, c.z - p.z); if (!have && d < 110) { const t = g.ph.thing({ id: 'rwcrate', x: c.x, y: c.y, z: c.z, hx: .48, hy: .48, hz: .48, mass: 38, yaw: c.x % 3, float: c.how === 'deep' ? 0 : 1, sound: 'wood', tag: 'crate', sleep: true } as any); t.data = { id: c.id, stage: c.stage, x: c.x, y: c.y, z: c.z }; this.crates.set(c.id, t); } else if (have && (have.dead || d > 150 && !have.held)) { const q = have.dead ? null : have.body.translation(); if (have.dead || Math.hypot(q!.x - p.x, q!.z - p.z) > 150) { if (!have.dead) g.ph.kill(have); this.crates.delete(c.id); } } }
    const dep = g.L.spots.filter(s => s.id.startsWith('depot_') || s.id === 'garage' || s.id === 'buildpad'); for (const [id, t] of this.crates) { if (t.dead) continue; const q = t.body.translation(), v = t.body.linvel(); if (Math.hypot(v.x, v.y, v.z) > 6) continue; for (const s of dep) if (Math.hypot(s.x - q.x, s.z - q.z) < (s.r ?? 5) + 4 && Math.abs(s.y - q.y) < 7) { this.openCrate(id, t); return; } const near = Math.hypot(q.x - p.x, q.z - p.z) < 9; const moved = Math.hypot(q.x - t.data.x, q.z - t.data.z) > 4; if (near && moved && this.hintCd <= 0 && (this.s.seen.crateHint ?? 0) < 3) { this.hintCd = 60; this.s.seen.crateHint = (this.s.seen.crateHint ?? 0) + 1; const n = this.depot(q.x, q.z); g.ui.toast(`Get it to the garage or a Parcel Purgatory. Nearest is ${Math.round(Math.hypot(n.x - q.x, n.z - q.z))} m away.`, '', 5000); this.setWay({ x: n.x, z: n.z }); } }
  }
  /** the first time there is enough in the tin, Odile mentions the arch */
  private archTick() { const g = this.g, S = this.s; if (S.flags.portal || S.volts < ARCH || S.seen.arch || g.ui.saying || this.way) return; S.seen.arch = 1; g.scr.say('odile', 'You have a thousand volts. There is an arch behind the garage that takes exactly that. It leads to weather.'); const s = this.spot('portal')!; this.setWay({ x: s.x, y: s.y + 6, z: s.z, label: 'The arch' }); }
  private depot(x: number, z: number) { return this.g.L.spots.filter(s => s.id.startsWith('depot_') || s.id === 'garage').sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; }
  private openCrate(id: string, t: Thing) { const g = this.g, q = t.body.translation(); if (g.foot.carry === t) g.foot.drop(); if (t.held?.hook) t.held.hook = null; const st = t.data.stage; this.crates.delete(id); g.ph.kill(t); const S = this.s; const L = crateLoot({ volts: S.volts, owned: new Set(S.owned), mats: new Set(S.mats), cos: new Set(S.cos), won: S.won, crates: new Set(S.crates) }, st, g.stage, COSMETICS.map(c => c.id)); S.crates.push(id); g.sfx('crate_get', q.x, q.y, q.z); g.audio.sting('crate'); g.fx.confetti(q.x, q.y + .5, q.z, 34); g.fx.part(0, q.x, q.y, q.z, { n: 9, s: .7, v: 4, up: 2, life: .7, col: 0xffffff }); g.pay(L.volts); if (L.part) { g.give(L.part); this.card(L.part); } if (L.cos) { S.cos.push(L.cos); g.ui.toast('Also in there: ' + esc(COSMETICS.find(c => c.id === L.cos)!.name), 'gold', 3800); } g.scr.say('odile', pick(CRATE_LINES)); if (S.crates.length >= g.L.crates.length) g.deeds.ach('all_crates'); g.store.mark(); }
  /** the "you got a part" slip */
  card(id: string, ms = 5200) { const P = PART[id]; const c = html('gotp', ''); c.append(this.g.icons.part(id), html('', `<small>New part</small><b>${esc(P.name)}</b><span>${esc(P.job)}</span>`)); this.g.ui.root.append(c); requestAnimationFrame(() => c.classList.add('in')); setTimeout(() => { c.classList.remove('in'); setTimeout(() => c.remove(), 300); }, ms); }
  crateHints() { const L = this.g.L.crates.filter(c => !this.s.crates.includes(c.id) && c.stage <= this.g.stage + 1); const r: string[] = []; for (let i = 0; i < 4 && L.length; i++) r.push(L.splice((this.s.crates.length * 7 + i * 13) % L.length, 1)[0].hint); return r; }
  notes() { return Math.min(CONSPIRACY.length, Math.floor(this.mainWins() / 2) + (this.s.flags.otis ?? 0)); }
  // ---------- residents standing about
  private folkTick(dt: number) {
    const g = this.g, p = g.gfx.cam.position; for (const s of g.L.spots) { if (!s.id.startsWith('npc_')) continue; const id = s.id.slice(4); if (!NAMES_OF[id]) continue; let c = this.folk.get(id); const d = Math.hypot(s.x - p.x, s.z - p.z); if (d < 80) { if (!c) { c = new Character(id as any); c.group.position.set(s.x, s.y, s.z); c.group.rotation.y = s.yaw; g.gfx.scene.add(c.group); this.folk.set(id, c); } const q = g.pos(); const near = Math.hypot(q.x - s.x, q.z - s.z); c.look = near < 14 ? new T.Vector3(q.x, q.y + 1.2, q.z) : null; c.pose = g.ui.saying === id ? 'talk' : near < 12 && (g.time % 9) < 1.6 ? 'wave' : 'idle'; if (near < 6) { const w = Math.atan2(-(q.x - s.x), -(q.z - s.z)); let a = w - c.group.rotation.y; a = Math.atan2(Math.sin(a), Math.cos(a)); c.group.rotation.y += a * Math.min(1, dt * 5); } { const P = c.group.position, v = g.v; let bx = s.x - P.x, bz = s.z - P.z; if (v && !v.dead) { const dx = P.x - v.pos.x, dz = P.z - v.pos.z, e = Math.hypot(dx, dz) || .1, R = v.radius + 1.1; if (e < R && Math.abs(P.y - v.pos.y) < 4) { bx = dx / e * 9; bz = dz / e * 9; c.pose = 'run'; } else if (Math.hypot(s.x - v.pos.x, s.z - v.pos.z) < R + 1) bx = bz = 0; } const k = Math.min(1, dt * (c.pose === 'run' ? 1 : 2)); P.x += bx * k; P.z += bz * k; if (Math.hypot(bx, bz) > .05) P.y = g.ph.height(P.x, P.z) > s.y - .6 ? Math.max(s.y, g.ph.height(P.x, P.z)) : s.y; } c.group.visible = true; c.update(dt); } else if (c) c.group.visible = false; }
  }
  chat(id: string) { const L = CHATTER[id]; const k = Math.min(4, this.g.stage); if (id === 'mab') { this.g.scr.say('mab', pick(MAB.greet), { now: true }); return; } if (id === 'odile') { this.g.scr.say('odile', pick(ODILE.idle), { now: true }); return; } if (!L) return; const n = this.s.seen['c_' + id + k] ?? 0; const A = L[Math.min(k, L.length - 1)]; this.s.seen['c_' + id + k] = n + 1; this.g.scr.say(id, A[n % A.length], { now: true }); }
  uses(): Use[] {
    if (this.run) return [];
    const L: Use[] = [{id:'fits',label:'Pit Fits · Change outfit',x:stall.x,y:stall.y,z:stall.z,r:5,go:()=>fittingRoom(this.g)}]; for (const m of this.open()) { const s = this.spot(m.spot); if (s) L.push({ id: 'm_' + m.id, label: (m.kind==='side'?'Odd job: ':'Job: ') + m.name, x: s.x, y: s.y, z: s.z, r: 7, go: () => this.brief(m) }); } { const m = this.again_(), s = m && this.spot(m.spot); if (m && s) L.push({ id: 'm_' + m.id, label: 'Do again: ' + m.name, x: s.x, y: s.y, z: s.z, r: 7, go: () => this.brief(m) }); } for (const s of this.g.L.spots) if (s.id.startsWith('npc_') && s.id !== 'npc_odile' && NAMES_OF[s.id.slice(4)]) { const id = s.id.slice(4); L.push({ id: s.id, label: 'Talk to ' + NAMES_OF[id], x: s.x, y: s.y, z: s.z, r: 3.6, go: () => id === 'mab' ? this.g.scr.shop() : this.chat(id) }); } return L;
  }
  /** a finished job that has been picked on the map, to do over */
  private again_() { const m = this.tracked; return m && this.s.won[m.id] ? m : null; }
  private marked() { const m = this.again_(); return m ? [...this.open(), m] : this.open(); }
  // ---------- map things
  pins(all = false, far = this.g.far): Pin[] { return this.allPins(all).filter(p => inSnow(p.x) === far); }
  private allPins(all: boolean): Pin[] {
    const L: Pin[] = []; if (this.run) { const t = this.run.target(); if (t) L.push({ x: t.x, z: t.z, k: 'goal' }); for (const a of this.run.actors) if (a.foe && !a.v.dead) L.push({ x: a.v.pos.x, z: a.v.pos.z, k: 'foe' }); return L; } const g = this.g; L.push({ x: -250, z: 130, k: 'garage' }); for (const [id, k] of [['shop', 'shop'], ['snowshop', 'shop'], ['snowshed', 'garage'], ['portal', 'portal'], ['snow_portal', 'portal']] as const) { const s = this.spot(id); if (s) L.push({ x: s.x, z: s.z, k }); } for (const m of this.open()) { const s = this.spot(m.spot); if (s) L.push({ x: s.x, z: s.z, k: m.kind === 'side' ? 'side' : m.kind === 'main' ? 'main' : 'boss', id: m.id }); } if (all) { for (const m of MISSIONS) if (this.s.won[m.id]) { const s = this.spot(m.spot); if (s) L.push({ x: s.x, z: s.z, k: 'done', id: m.id }); } } for (const s of g.L.spots) if (s.id.startsWith('depot_')) L.push({ x: s.x, z: s.z, k: 'depot' }); if (this.way) L.push({ x: this.way.x, z: this.way.z, k: 'way' }); for (const [, t] of this.crates) { if (t.dead) continue; const q = t.body.translation(), p = g.pos(); if (Math.hypot(q.x - p.x, q.z - p.z) < 45) L.push({ x: q.x, z: q.z, k: 'crate' }); }
    for(const {skin,pos,kind} of this.gifts) if(!this.s.skins.includes(skin.id)) L.push({x:pos.x,z:pos.z,k:kind});
    L.push({x:stall.x,z:stall.z,k:'fits'});
    for (const { id, pos } of this.pickups) if (!this.s.owned.includes(id)) L.push({ x: pos.x, z: pos.z, k: id==='hammer'||id==='thaw'?id:'pickup' });
    return L;
  }
  setWay(w: { x: number; y?: number; z: number; label?: string } | null) { this.later = null; if (w && inSnow(w.x) !== this.g.far) { /* the other side of the arch: go there first */ this.later = w; const s = this.spot(this.g.far ? 'snow_portal' : 'portal')!; w = { x: s.x, y: s.y + 6, z: s.z, label: 'Through the arch' }; } this.way = w; this.g.scr.way = w; this.rtT = 2; if (!w) { this.rt = null; return; } this.plan(w); }
  /** somewhere to be on the far side */ private later: { x: number; y?: number; z: number; label?: string } | null = null;
  /** we have just gone through the arch */
  crossed() { const w = this.later; this.setWay(w); if (!w) this.rt = null; }
  private plan(dst: { x: number; z: number }) { const p = this.g.pos(); if (this.g.far) { this.rt = [[p.x, p.z], [dst.x, dst.z]]; return; } try { const r = this.roads.route(p.x, p.z, dst.x, dst.z) as any[]; this.rt = [[p.x, p.z], ...r.map(q => [q.x ?? q[0], q.z ?? q[2] ?? q[1]] as [number, number]), [dst.x, dst.z]]; } catch { this.rt = [[p.x, p.z], [dst.x, dst.z]]; } }
  /** show the way to a job. You still have to get there. */
  track(m: MissionDef) { const s = this.spot(m.spot); if (!s) return; this.tracked = m; this.setWay({ x: s.x, y: s.y, z: s.z, label: m.name }); }
  untrack() { this.tracked = null; this.setWay(null); }
  waypoints(): { x: number; y: number; z: number; label?: string; foe?: boolean }[] { const g = this.g; if (this.run) { if (this.run.state !== 'run' && this.run.state !== 'count') return []; const t = this.run.target(); return t ? [{ x: t.x, y: t.y + 2.4, z: t.z, foe: t.kind === 'shoot' }] : []; } if (this.way) { return [{ x: this.way.x, y: (this.way.y ?? g.ph.height(this.way.x, this.way.z)) + 4, z: this.way.z, label: this.way.label }]; } if (this.s.flags.learnt === undefined || Object.keys(this.s.won).length < 1) { const m = this.first(); const s = m && this.spot(m.spot); if (s && this.s.flags.drove) return [{ x: s.x, y: s.y + 3, z: s.z, label: 'First job' }]; } return []; }
  route() { return this.rt; }
  private routeTick(dt: number) { this.rtT -= dt; const g = this.g; const dst = this.run ? null : this.way ?? null; const p = g.pos(); if (dst && Math.hypot(dst.x - p.x, dst.z - p.z) < 14) { if (this.later) return; this.setWay(null); g.ui.sfx('checkpoint'); return; } if (!dst) { this.rt = null; return; } if (this.rtT > 0 && this.rt) return; this.rtT = 2; this.plan(dst); }
  jobList(side: HTMLElement, onSel: (id: string) => void, far = false) {
    const g = this.g; const box = el('div', 'jobs'); side.append(box); const mine = MISSIONS.filter(m => !!m.snow === far); const L = this.open().filter(m => !!m.snow === far).sort((a, b) => (a.kind === 'side' ? 1 : 0) - (b.kind === 'side' ? 1 : 0) || a.n - b.n); const done = mine.filter(m => this.s.won[m.id]); const row = (m: MissionDef) => { const w = this.s.won[m.id] ?? 0; const b = html('job', `<i style="background:${w ? MC[w] : m.kind === 'side' ? '#37b8dc' : m.kind === 'main' ? '#f7b32b' : '#e5402f'}"></i><b>${esc(m.name)}</b><span>${esc(m.brief.goal)}</span>`, 'button'); b.dataset.id = m.id; b.onclick = () => { this.track(m); onSel(m.id); for (const k of box.querySelectorAll('.jd')) k.remove(); const d = el('div', 'jd'); d.append(html('', `${NAMES_OF[m.giver] ? esc(NAMES_OF[m.giver]) + '. ' : ''}Bronze pays ${volts(m.volts[0])}, gold pays ${volts(m.volts[2])}.${this.s.best[m.id] ? ' Best ' + mmss(this.s.best[m.id]) + '.' : ''}`, 'p')); d.append(html('', this.run ? 'Marked. The pointer shows up once this job is over.' : 'Marked on your map. Follow the pointer and drive in to take it on.', 'p'), el('div', 'row', g.ui.btn('Clear marker', () => { this.untrack(); d.remove(); onSel(''); }, { cls: 'plain small' }))); b.after(d); }; return b; }; for (const m of L) box.append(row(m)); if (!L.length) box.append(html('', 'Nobody needs anything. Suspicious.', 'p')); if (done.length) { box.append(html('', `Done (${done.length} of ${mine.length})`, 'h3')); for (const m of done) box.append(row(m)); } }
  // ---------- starting
  brief(m: MissionDef) {
    const g = this.g; if (g.mode === 'garage') g.toBuild(false); const seen = !!this.s.seen['i_' + m.id]; const e = el('div', 'screen dim'), c = html('card brief', ''); const w = this.s.won[m.id] ?? 0; const d = m.lend ?? (g.b.on ? g.b.d : g.design); const bad = !m.lend && m.rule ? m.rule.check(d, stats(d)) : null; const L = el('div', 'bl'), R = el('div', 'br'); if (NAMES_OF[m.giver]) L.append(g.scr.face(m.giver)); L.append(html('', NAMES_OF[m.giver] ?? 'The town', 'b')); const lines = m.intro.filter(l => l.who === m.giver || !seen).slice(0, 5); R.append(html('', `${m.kind === 'boss' ? '<span class="tag">Serious</span> ' : m.kind === 'side' ? '<span class="tag g">Odd job</span> ' : ''}${esc(m.name)}`, 'h2')); if (!seen) for (const l of lines) R.append(html('ln', `${l.who !== m.giver ? `<b>${esc(NAMES_OF[l.who] ?? 'Someone')}:</b> ` : ''}${esc(l.text)}`, 'p')); const tb = el('div', 'facts'); for (const [k, v] of [['Job', m.brief.goal], ['Ground', m.brief.terrain], ['Conditions', m.brief.conditions], ['Trouble', m.brief.opposition]]) if (v) tb.append(html('', `<b>${k}</b><span>${esc(v)}</span>`)); if (m.rule) tb.append(html(bad ? 'badr' : '', `<b>Rule</b><span>${esc(m.rule.text)}</span>`)); if (m.lend) tb.append(html('', `<b>Vehicle</b><span>Provided: ${esc(m.lend.name)}. No refunds.</span>`)); const who = SCOUT[m.id]; if (who) { const sc = el('div', 'scout'); for (const id of who) if (FOES[id]) sc.append(el('div', '', g.icons.design(FOES[id]), html('', esc(FOES[id].name), 'small'))); R.append(sc); } R.append(tb); const md = el('div', 'meds'); m.medals.forEach((t, i) => md.append(html('med' + (w > i ? ' got' : ''), `<i style="background:${MC[i + 1]}"></i><b>${MN[i + 1]}</b><span>${esc(t)}</span><em>${volts(m.volts[i])}</em>`))); R.append(md); if (!w && m.parts.length) { const p = el('div', 'prize', html('', 'First win:', 'b')); for (const x of m.parts) p.append(g.icons.part(x), html('', esc(PART[x].name), 'span')); R.append(p); } if (bad) R.append(html('badr', esc(bad), 'p'));
    const row = el('div', 'row end'); row.append(g.ui.btn('Another time', () => g.ui.close(e), { cls: 'plain' })); if (!m.lend) row.append(g.ui.btn('Change vehicle', () => { g.ui.closeAll(); this.pending = m; this.banner(); if (g.mode !== 'build') g.toBuild(); }, { cls: bad ? 'red' : 'plain', first: !!bad })); if (!bad) row.append(g.ui.btn(m.lend ? 'Hand me the keys' : `Take ${esc(d.name.slice(0, 22))}`, () => { g.ui.closeAll(); if (m.kind === 'finale') { g.keepDesign(); this.cast(m); } else this.start(m, m.lend ?? d); }, { cls: 'red', first: true })); R.append(row); c.append(L, R); e.append(c); g.ui.open(e); if (!seen && m.intro[0]) g.audio.voice(m.intro[0].who, m.intro[0].text); if (m.act >= 1) this.post(m.act);
  }
  private post(act: number) { HOA_LETTERS.forEach((l, i) => { if (!this.s.letters.includes(i) && (l.act < act || l.act === act && i < this.mainWins() / 2.6 + 1)) { this.s.letters.push(i); this.g.store.mark(); } }); }
  /** the little slip in the workshop that says a job is waiting */
  /** the slip in the workshop follows the build: what is still wrong, or that it will do */
  private ruleTick() { const n = this.bannerEl!.querySelector('.ru') as HTMLElement | null, d = this.g.b.d; if (!n) return; const bad = d.parts.length ? this.pending!.rule!.check(d, stats(d)) : this.pending!.rule!.text, t = bad ?? 'That will do. In you go.'; if (n.dataset.t === t) return; n.dataset.t = t; n.textContent = t; n.classList.toggle('ok', !bad); }
  private banner() { this.bannerEl?.remove(); this.bannerEl = null; if (!this.pending) return; const b = html('jobslip', `<small>Job waiting</small><b>${esc(this.pending.name)}</b><span>${esc(this.pending.brief.goal)}</span>${this.pending.rule ? `<span class="ru">${esc(this.pending.rule.text)}</span>` : ''}`); b.append(this.g.ui.btn('Drop it', () => { this.pending = null; this.banner(); }, { cls: 'plain small' })); this.g.ui.root.append(b); this.bannerEl = b; b.onpointerenter = () => this.g.b.overUi = true; b.onpointerleave = () => this.g.b.overUi = false; }
  /** called when the workshop doors open; true if a job took over */
  begin(d: Design): boolean { const m = this.pending; if (!m) return false; const bad = m.rule?.check(d, stats(d)); if (bad) { this.g.ui.toast(esc(bad), 'bad', 4200); this.g.sfx('ui_deny'); this.g.toBuild(false); return true; } this.pending = null; this.banner(); if (m.kind === 'finale') { this.cast(m); return false; } this.start(m, d); return true; }
  start(m: MissionDef, d: Design) {
    const g = this.g; const t0 = performance.now(); g.ui.closeAll(); this.quit(true); g.keepDesign(); g.dropVehicle(); g.foot.leave(); g.town.clear(); this.rv.clear(); if (m.hour !== undefined) g.gfx.hour = m.hour; if (m.weather) (g.gfx as any).weather = m.weather; const r = makeRun(g.ph, m, clone(d), { assist: g.set.diff + (this.s.flags.ng ? .25 : 0), carry: m.kind === 'finale' ? { ...this.lineup(), from: this.from } as any : null }); this.run = r; this.s.tries[m.id] = (this.s.tries[m.id] ?? 0) + 1; this.adopt(); this.haunt(); this.endT = -1; this.endDone = false; this.cnt = ''; this.untrack(); g.town.setBusy(m.kind === 'main' || m.kind === 'side' ? .14 : 0); g.audio.sting('start'); if (!this.s.seen['i_' + m.id]) { this.s.seen['i_' + m.id] = 1; } g.ui.fade(true, 0); setTimeout(() => g.ui.fade(false, 200), 60); this.music(); if (performance.now() - t0 > 400) console.log('slow mission start', m.id, performance.now() - t0);
  }
  /** which garage vehicle drives which movement of the last job */
  order: number[] = [0, 1, 2, 3, 4];
  lineup() { this.g.keepDesign(); const L = this.s.bays.map((b, i) => ({ b, i })).filter(x => x.b?.parts.some(q => PART[q.id].seat)); const designs = L.map(x => clone(x.b!)); if (!designs.length) designs.push(clone(this.g.design)); return { designs, order: this.order.map((o, k) => { const j = L.findIndex(x => x.i === o); return j >= 0 ? j : k % designs.length; }) }; }
  /** movement already reached in the last job, so a rebuild does not start it from the top */
  from = 0;
  /** the five bays are the cast of the last job: pick who goes on when */
  private cast(m: MissionDef) {
    const g = this.g; const LG: { name: string; needs: string; hint: string }[] = (m as any).legs ?? ['Speed', 'Strength', 'Water', 'Air', 'Everything'].map(n => ({ name: n, needs: n, hint: '' })); const ok = this.s.bays.map(b => !!b?.parts.some(q => PART[q.id].seat)); if (!ok.some(Boolean)) { g.ui.toast('All five bays are empty. The garage would like a word.', 'bad', 4000); return; } this.from = Math.max(this.from, this.s.flags.finale && !this.s.flags.ng ? 0 : this.s.flags.leg ?? 0); this.order = LG.map((_, k) => ok[this.order[k] ?? k] ? this.order[k] ?? k : ok.indexOf(true));
    const e = el('div', 'screen dim'), c = html('card lineup', `<h2>${esc(m.name)}</h2><p>Five movements, five bays. Damage follows a vehicle from one movement to the next. Pick who goes on when.</p>`); const rows = el('div', 'lrows'); c.append(rows); 
    const draw = () => { const at = document.activeElement?.getAttribute('data-k'); rows.replaceChildren(...LG.map((l, k) => { const i = this.order[k], d = this.s.bays[i]!; const done = k < this.from; const step = (n: number) => { let j = i; do j = (j + n + 5) % 5; while (!ok[j]); this.order[k] = j; draw(); }; const b = (n: number, t: string) => { const q = g.ui.btn(t, () => step(n), { cls: 'plain small', off: done, tip: n < 0 ? 'Previous vehicle' : 'Next vehicle' }); q.setAttribute('data-k', k + ':' + n); return q; }; return el('div', 'lrow' + (done ? ' done' : ''), html('ln0', done ? '✓' : String(k + 1), 'b'), html('lw', `<b>${esc(l.name)}</b><em>${esc(l.needs)}</em><span>${esc(done ? 'Dealt with. It stays dealt with.' : l.hint)}</span>`), b(-1, '‹'), el('div', 'lpic', g.icons.design(d), html('', `Bay ${i + 1}. ${esc(d.name)}`, 'small')), b(1, '›')); })); if (at) (rows.querySelector(`[data-k="${at}"]`) as HTMLElement | null)?.focus(); };
    draw(); c.append(el('div', 'row end', g.ui.btn('Not yet', () => g.ui.close(e), { cls: 'plain' }), this.from ? g.ui.btn('From the top', () => { this.from = 0; this.s.flags.leg = 0; draw(); }, { cls: 'plain' }) : null, g.ui.btn('Garage', () => { g.ui.closeAll(); this.pending = m; this.banner(); g.toGarage(); }, { cls: 'plain' }), g.ui.btn('Go and meet it', () => { g.ui.closeAll(); this.start(m, clone(this.s.bays[this.order[this.from]] ?? g.design)); }, { cls: 'red', first: true }))); e.append(c); g.ui.open(e);
  }
  /** round again: jobs reopen and pay half as much again, the inspectors are meaner, everything you own stays yours */
  again() { const g = this.g, S = this.s; this.quit(true); S.flags.ng = (S.flags.ng ?? 0) + 1; for (const k in S.won) S.ghosts['won_' + k] = Math.max(S.ghosts['won_' + k] ?? 0, S.won[k]); S.won = {}; S.seen = Object.fromEntries(Object.entries(S.seen).filter(([k]) => !k.startsWith('i_'))); this.openN = -1; this.from = 0; S.flags.leg = 0; g.store.flush(); g.ui.closeAll(); g.ui.stamp('Re-test', 'Same town. Less patience.', '', 3200); this.world(); g.toBuild(); }
  private adopt() { const g = this.g, v = this.run!.player; g.parked = null; g.own(v); g.setMode('drive'); const yaw = Math.atan2(-v.fwd.x, -v.fwd.z); g.cam.snap(yaw); g.cam.ty = v.pos.y; if (!inSnow(v.pos.x)) g.world.warm(12, v.pos); }
  /** races and timed runs bring back your best attempt, see-through */
  private haunt() { const r = this.run!; this.gh.begin(this.g.set.ghost && r.hud.timer?.par ? this.s.runs[r.def.id] : undefined); }
  restart(): boolean { const r = this.run; if (!r) return false; const g = this.g; g.ui.closeAll(); this.dv.clear(); this.rv.clear(); r.restart(); this.s.tries[r.def.id] = (this.s.tries[r.def.id] ?? 0) + 1; this.endT = -1; this.endDone = false; this.cnt = ''; g.ui.hushAll(); this.adopt(); this.haunt(); g.ui.fade(true, 0); setTimeout(() => g.ui.fade(false, 150), 40); return true; }
  toWorkshop() { const g = this.g; if (this.run) { const m = this.run.def; const go = this.run.state !== 'won' && !m.lend; this.quit(true); this.pending = go ? m : null; this.banner(); } g.toBuild(); }
  quit(quiet = false) { const r = this.run, g = this.g; if (!r) { return; } this.run = null; const p = g.v?.pos.clone(), d = g.design; const was = r.player; r.dispose(); this.gh.end(); this.mv.clear(); this.dv.clear(); this.rv.clear(); g.town.setBusy(1); g.nextSky = 0; if (g.v === was) g.v = null; if (!quiet && p) { const s = this.spot(r.def.spot) ?? { x: p.x, y: p.y, z: p.z, yaw: 0 }; g.enter(d, s.x, s.y, s.z, s.yaw); } }
  // ---------- during
  foci(F: { x: number; z: number; r?: number }[]) { const r = this.run; if (!r) return; for (const a of r.actors) { if (F.length > 5 || a.v.dead) break; const p = this.g.pos(); if (Math.hypot(a.v.pos.x - p.x, a.v.pos.z - p.z) > 40) F.push({ x: a.v.pos.x, z: a.v.pos.z, r: 22 }); } }
  private collectParts() {
    const g = this.g, v = g.v;
    if (!v || g.mode !== 'drive') return;
    for(const box of this.gifts) {
      const {skin,pos,kind}=box;
      if(this.s.skins.includes(skin.id)) continue;
      const armored=kind==='Armored';
      const hit=armored?strikeArmor(v,pos,this.impact):null;
      const opened=armored ? hit?.broken : openFreight(v,box);
      if(!opened){
        if(box.heat) continue;
        const bump=this.t-box.bumped>.4 && (armored?(hit?.speed??0)>1:breach(v,pos,'Bump'));
        if(bump){
          box.bumped=this.t;
          if(hit){
            this.splinters.start(pos,kind,this.t,hit);
            g.fx.addShake(Math.min(.6,hit.speed*.04),pos.x,pos.y,pos.z);
            g.sfx('crash_metal',pos.x,pos.y+1,pos.z,.55,hit.style.pitch);
          }
          g.sfx(kind==='Armored'?'part_clunk':kind==='Ice'?'crash_stone':'crash_small',pos.x,pos.y+.8,pos.z,.7);
          g.input.buzz(.18,.25,80);
        }
        if(this.t>this.freightHint && (bump || (v.speed<5 && v.pos.distanceToSquared(pos)<49))){
          this.freightHint=this.t+4;
          g.ui.toast(hints[kind],'',3100);
        }
        continue;
      }
      if(!unlock(this.s,skin.id)) continue;
      this.splinters.start(pos,kind,this.t,hit??undefined);
      if(hit){
        g.fx.addShake(Math.min(.95,.38+hit.speed*.03),pos.x,pos.y,pos.z);
        g.sfx('crash_big',pos.x,pos.y+1,pos.z,.85,hit.style.pitch);
      }
      g.sfx(kind==='Armored'?'crash_metal':kind==='Ice'?'crash_glass':'crash_wood');
      g.input.buzz(.55,.8,190);
      if(kind==='Armored') g.fx.sparks(pos.x,pos.y+1,pos.z,24);
      g.store.flush();
      g.audio.sting('unlock');
      g.fx.confetti(pos.x,pos.y+1.4,pos.z,54);
      g.ui.stamp('Skin unlocked',skin.name+' · '+this.s.skins.length+' / '+skins.length+'<br>Wear it at Pit Fits by the garage','good',3000);
    }
    for (const { id, pos } of this.pickups) {
      if (this.s.owned.includes(id) || !touchesPickup(v, pos) || !g.give(id)) continue;
      g.store.flush();
      g.audio.sting('unlock');
      g.fx.confetti(pos.x, pos.y + 1.6, pos.z, 64);
      const tool=id==='hammer'||id==='thaw';
      const tip=tool?'<br>Fit it facing forward in Garage → Weapons':'';
      g.ui.stamp('Part unlocked', esc(PART[id].name) + '<br>' + pickupProgress(this.s.owned)+tip, 'good', tool?4200:3100);
    }
  }
  step() { const r = this.run; if (!r) this.collectParts(); if (r) { r.step(); if (r.player !== this.g.v && this.g.mode === 'drive' && !r.player.dead) { this.g.own(r.player); } } }
  music() { const r = this.run; if (!r) return false; if (this.ending.on) return true; const g = this.g; const foe = r.actors.filter(a => a.foe && !a.v.dead && !a.v.wrecked).length; const t = r.def.kind === 'finale' ? 'final' : r.def.kind === 'boss' ? 'boss' : /race|speed|chase/.test(r.def.tag) ? 'race' : /combat|fight|defen|destroy/.test(r.def.tag) || foe > 1 ? 'fight' : r.def.district; g.audio.music(t, r.state === 'run' ? clamp(.45 + (r.t / 160) * .4 + foe * .08) : .3, r.state === 'run'); return true; }
  private _end: Ending | null = null; get ending() { return this._end ??= new Ending(this.g); }
  /** where the ending is looking from, so the town can be there when it is */ get eye() { return this.ending.on ? this.ending.at : null; }
  camera(dt: number, a: number) { void a; return this.ending.camera(dt); }
  /** a job has just been lost and is waiting for: again, workshop or leave it */ get lost() { return this.run?.state === 'lost' && this.endT > .5; }
  hud(): HudObj | null {
    const r = this.run; if (!r || r.state === 'won') return null; const h = r.hud; let pace = ''; if (h.timer?.par && r.state === 'run') { const best = this.s.best[r.def.id]; pace = `Par ${mmss(h.timer.par)}${best ? `, best ${mmss(best)}` : ''}`; } return { title: r.def.name, goal: h.goal, timer: h.timer, pace, count: h.count, bars: h.bars, place: h.place, note: h.note, big: this.cnt };
  }
  wrecked() { const r = this.run; if (!r) { this.g.ui.stamp('Written off', pick(ODILE.wreck), '', 2600); } }
  frame(dt: number) {
    const g = this.g; this.t += dt; this.hintCd -= dt; const live = (g.mode === 'drive' || g.mode === 'foot') && !g.paused; const eye = g.gfx.cam.position;
    this.splinters.tick(this.t);
    const explore = !this.run && ['drive','foot','photo'].includes(g.mode);
    for(const {skin,pos,kind,heat,bumped} of this.gifts) {
      const show=explore && pos.distanceToSquared(eye)<145**2 && !this.s.skins.includes(skin.id);
      this.boutique.update(skin.id,kind,pos,show,heat/meltTicks,this.t-bumped);
    }
    for (const { id, pos } of this.pickups) {
      const show = !this.run && (g.mode === 'drive' || g.mode === 'foot' || g.mode === 'photo') &&
        pos.distanceToSquared(eye) < 180 ** 2 && !this.s.owned.includes(id);
      this.pickupView.update(g.gfx.scene, id, pos, show, this.t, g.gfx.cam);
    }
    if (g.frames % 20 === 0 && live && !this.run) { this.crateTick(); this.archTick(); } if (g.mode !== 'build' && g.mode !== 'garage') this.folkTick(dt); if (g.mode !== 'build' && this.bannerEl && !this.pending) this.banner(); if (this.bannerEl) { this.bannerEl.style.display = g.mode === 'build' ? '' : 'none'; if (g.mode === 'build' && this.pending?.rule && g.frames % 15 === 0) this.ruleTick(); } if (live) this.routeTick(dt); const r = this.run; if (!r) { this.mv.jobs(live || g.mode === 'title' ? this.marked().map(m => ({ m, s: this.spot(m.spot)! })).filter(x => x.s) : [], g.gfx.cam.position, this.t); return; }
    this.mv.show(r.markers, this.t, g.gfx.cam.position); this.dv.update(r, dt); this.rv.update(r, g.views, dt); if (r.state === 'run') this.gh.tick(r.t, r.player); if (r.def.kind === 'finale') { const l = (r as any).leg ?? 0; if (r.state === 'won') this.from = 0; else if (l > this.from) { this.from = l; g.store.s.flags.leg = l; g.store.mark(); } } for (const e of r.ev) this.missionEv(e, r); r.ev.length = 0; if ((r.state === 'won' || r.state === 'lost') && this.endT < 0) { this.endT = 0; this.finish(r); } if (this.endT >= 0) { this.endT += dt; if (r.state === 'lost' && !this.endDone && this.endT > .5) { const I = g.input; if (I.press('recover')) { this.restart(); return; } if (I.press('use')) { this.quit(); return; } } if (r.state === 'won' && !this.endDone && this.endT > 1.7) { this.endDone = true; this.results(r); } }
  }
  private missionEv(e: MissionRun['ev'][0], r: MissionRun) {
    const g = this.g; switch (e.t) { case 'count': this.cnt = e.text ?? (e.v ? String(e.v) : 'Go'); g.sfx(e.v ? 'countdown' : 'go'); if (!e.v) setTimeout(() => { this.cnt = ''; }, 700); break; case 'say': if (e.text) g.scr.say(e.who ?? 'ped', e.text); break; case 'gate': g.sfx('checkpoint'); if (e.x !== undefined) g.fx.ring(e.x, e.y! + 1, e.z!, 3, 0xffe14a); break; case 'score': g.sfx('ding'); if (e.text) g.ui.toast(esc(e.text), 'good', 1500); break; case 'warn': g.sfx('timer_tick'); if (e.text) g.ui.toast(esc(e.text), 'bad', 2200); break; case 'phase': g.audio.sting('phase'); if (e.text) g.ui.stamp(esc(e.text), '', 'slim', 2000); break; case 'break': g.sfx('crash_big', e.x, e.y, e.z); if (e.x !== undefined) { g.fx.boom(e.x, e.y!, e.z!, 5); } break; case 'lost': this.failLine = e.text ?? ''; break; } void r;
  }
  private finish(r: MissionRun) {
    const g = this.g, m = r.def, S = this.s; if (r.state === 'lost') { g.audio.sting('fail'); g.ui.stamp('Failed', esc(r.why || this.failLine), '', 2300); if (this.t - this.lastFail > 9 && m.fail.length) { this.lastFail = this.t; g.scr.say(m.giver, pick(m.fail)); } return; }
    g.slow(.9, .3); g.audio.sting('win'); const p = g.pos(); g.fx.confetti(p.x, p.y + 1, p.z, 70); g.input.buzz(.6, .8, 400); g.ui.stamp('Passed', MN[r.medal], 'good', 2000); const w = S.won[m.id] ?? 0; const first = !w; const pay = first ? m.volts[r.medal - 1] : Math.max(Math.round(m.volts[r.medal - 1] * .2), r.medal > w ? m.volts[r.medal - 1] - m.volts[w - 1] : 0); (r as any)._pay = pay * (S.flags.ng ? 1.5 : 1) | 0; (r as any)._first = first; S.won[m.id] = Math.max(w, r.medal); if (!S.best[m.id] || r.t < S.best[m.id]) { (r as any)._pb = !!S.best[m.id]; S.best[m.id] = r.t; if (r.hud.timer?.par) { const q = this.gh.take(r.design, r.t); if (q) S.runs[m.id] = q; } } g.deeds.won(m.tag); if (first) for (const x of m.parts) g.give(x); g.scr.delivery(); if (m.kind === 'boss' && !m.snow) g.deeds.news('boss' + MISSIONS.filter(q => q.kind === 'boss' && !q.snow && S.won[q.id]).length); if (m.snow && first && MISSIONS.every(q => !q.snow || S.won[q.id])) g.deeds.ach('all_snow'); if (m.kind === 'finale') { g.deeds.news('final_win'); g.deeds.ach('final_win'); S.flags.finale = 1; S.flags.leg = 0; } this.openN = -1; this.post(m.act); if (first && m.kind !== 'side' && !m.snow) this.world(); g.store.mark(); g.store.flush();
  }
  /** story changes the town keeps */
  world() { const w = this.g.world, S = this.ever(), n = this.mainWins(); if (S.lawn_enforcement) w.setState('lawnsMown', true); if (Object.keys(S).some(k => MISSION[k]?.tag === 'billboards')) w.setState('billboardsDown', true); if (Object.keys(S).some(k => /plug/.test(k))) w.setState('lakeDrained', false); const fin = !!this.s.flags.finale; w.setState('tarmac1', n >= 12 && !fin); w.setState('tarmac2', n >= 19 && !fin); w.setState('tarmac3', n >= 26 && !fin); w.setState('bannerWin', fin); }
  private results(r: MissionRun) {
    const g = this.g, m = r.def, X = r as any; if (m.kind === 'finale' && !X._end) { X._end = 1; g.hud.show(false); this.ending.play((r as any).variance ?? null, () => { g.hud.show(true); g.pay(X._pay); g.ui.closeAll(); this.after(r); }); return; } g.pay(X._pay); const e = el('div', 'screen dim'), c = html('card res', ''); c.append(html('bigm', `<i style="background:${MC[r.medal]}">${r.medal === 3 ? '★' : r.medal === 2 ? '✓✓' : '✓'}</i><div><h2>${esc(m.name)}</h2><p>${MN[r.medal]}${r.t ? `, ${mmss(r.t)}` : ''}${X._pb ? '. Your best yet.' : ''}</p></div><b>+${volts(X._pay)}</b>`)); const wl = m.win[0]; if (wl) { const w = el('div', 'said', NAMES_OF[wl.who] ? g.scr.face(wl.who, 'happy') : null, html('', m.win.slice(0, 3).map(l => `<p>${l.who !== wl.who ? `<b>${esc(NAMES_OF[l.who] ?? '')}:</b> ` : ''}${esc(l.text)}</p>`).join(''))); c.append(w); g.audio.voice(wl.who, wl.text, 'happy'); } if (X._first && m.parts.length) { const p = el('div', 'prize'); for (const x of m.parts) p.append(g.icons.part(x), html('', `<b>${esc(PART[x].name)}</b><small>${esc(PART[x].job)}</small>`, 'span')); c.append(html('', 'Yours now', 'h3'), p); } if (r.medal < 3) c.append(html('snote', `${MN[r.medal + 1]}: ${esc((m.medals as string[])[r.medal])}`)); if (m.others.length) c.append(html('others', `<b>Other people did it like this</b>${m.others.slice(0, 2).map(o => `<span>${esc(o)}</span>`).join('')}`)); c.append(el('div', 'row end', g.ui.btn('Do it again', () => { g.ui.closeAll(); this.restart(); }, { cls: 'plain' }), g.ui.btn('Workshop', () => { g.ui.closeAll(); this.toWorkshop(); }, { cls: 'plain' }), g.ui.btn('Carry on', () => { g.ui.closeAll(); this.after(r); }, { cls: 'red', first: true }))); e.append(c); g.ui.open(e, () => { g.ui.closeAll(); this.after(r); });
  }
  private after(r: MissionRun) { const g = this.g; const p = g.pos().clone(), y = Math.atan2(-(g.v?.fwd.x ?? 0), -(g.v?.fwd.z ?? -1)); const m = r.def; this.quit(true); const safe = g.ph.water(p.x, p.z) > g.ph.height(p.x, p.z) + .5 || p.y - g.ph.height(p.x, p.z) > 6 ? this.spot(m.spot) : null; if (safe) g.enter(g.design, safe.x, safe.y, safe.z, safe.yaw); else g.enter(g.design, p.x, p.y + .3, p.z, y); const n = this.open().filter(q => q.kind !== 'side').length; if (n && this.mainWins() === 1) g.ui.toast('More jobs on the map now. Any order you like.', '', 4500); }
}
export type { Marker, Medal };
