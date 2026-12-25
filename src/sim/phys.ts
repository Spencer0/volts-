/** The physical world: Rapier wrapper, terrain/water/surface queries, loose props, ground zones (ice, grease, glue...), explosions, event list for sound and effects. */
import RAPIER from '@dimforge/rapier3d-compat';
import { Vector3 } from 'three';
import { Layout, Surf, HALF, PropType } from '../world/types';
import { Rng, clamp } from '../core/math';
import { GRAV } from './design';
import type { Vehicle, PartRt } from './vehicle';
import { stepShots } from './combat';
export { RAPIER };
export const DT = 1 / 60;
export const CG = { WORLD: 1, PROP: 2, VEH: 4, FOOT: 8, PROJ: 16 };
export const groups = (m: number, f: number) => ((m & 0xffff) << 16 | (f & 0xffff)) >>> 0;
export interface WorldFns { heightAt(L: Layout, x: number, z: number): number; surfAt(L: Layout, x: number, z: number): Surf; waterLevel(L: Layout, x: number, z: number): number }
export interface Thing { body: RAPIER.RigidBody; col: RAPIER.Collider; id: string; mass: number; steel: boolean; hx: number; hy: number; hz: number; float: number; prop: number; type: PropType | null; ttl: number; tag: string; dead: boolean; held: any; hp: number; fragile: number; anchored: boolean; data: any; round?: string; sound: string; inWater: number; /** delivered: hooks leave it alone */ home?: boolean }
export interface Ev { t: string; x: number; y: number; z: number; k?: string; m?: number; a?: any; nx?: number; ny?: number; nz?: number }
export interface Info { veh?: Vehicle; part?: PartRt; thing?: Thing; surf: Surf; tag?: string; steel?: boolean }
export interface Zone { x: number; y: number; z: number; r: number; k: 'ice' | 'grease' | 'glue' | 'brick' | 'smoke' | 'fire' | 'hedge'; t: number; col?: RAPIER.Collider; own?: any }
export interface Hit { t: number; nx: number; ny: number; nz: number; info: Info; col: RAPIER.Collider; body: RAPIER.RigidBody | null }
const GROUND: Info = { surf: Surf.Grass };
const NOP = () => { /* it is gone */ }; const BURIED: Record<string, any> = { setTranslation: NOP, setRotation: NOP, setLinvel: NOP, setAngvel: NOP, applyImpulse: NOP, applyImpulseAtPoint: NOP, applyTorqueImpulse: NOP, addForce: NOP, setBodyType: NOP, setLinearDamping: NOP, setAngularDamping: NOP, setGravityScale: NOP, setEnabled: NOP, wakeUp: NOP, sleep: NOP, mass: () => 1, isSleeping: () => true, isEnabled: () => false, isValid: () => false };
export class Phys {
  w: RAPIER.World; eq = new RAPIER.EventQueue(true); info = new Map<number, Info>(); things: Thing[] = []; zones: Zone[] = []; ev: Ev[] = []; time = 0; tick = 0; wind = new Vector3(3, 0, 1.5); rain = 0; rng = new Rng(7); vehicles: Vehicle[] = []; ground!: RAPIER.Collider;
  foci: { x: number; z: number; r?: number }[] = []; propLive = new Map<number, Thing>(); propGone = new Set<number>(); propPos: Float32Array; private grid = new Map<number, number[]>(); private slots = 0; onPropMove: ((i: number, t: Thing | null) => void) | null = null; dmgScale = 1; L_day = () => 1; onHit: ((a: Info, b: Info, J: number) => void) | null = null;
  private ray0 = new RAPIER.Ray({ x: 0, y: 0, z: 0 }, { x: 0, y: -1, z: 0 }); private hit: Hit = { t: 0, nx: 0, ny: 1, nz: 0, info: GROUND, col: null as any, body: null };
  constructor(public L: Layout, public fn: WorldFns) {
    const w = this.w = new RAPIER.World({ x: 0, y: -GRAV, z: 0 }); w.timestep = DT; w.numSolverIterations = 6; w.maxCcdSubsteps = 1;
    const n = L.n, H = new Float32Array(n * n); for (let z = 0; z < n; z++) for (let x = 0; x < n; x++) H[x * n + z] = L.heights[z * n + x];
    this.ground = w.createCollider(RAPIER.ColliderDesc.heightfield(n - 1, n - 1, H, { x: HALF * 2, y: 1, z: HALF * 2 }, RAPIER.HeightFieldFlags.FIX_INTERNAL_EDGES).setFriction(.7).setCollisionGroups(groups(CG.WORLD, 0xffff))); this.info.set(this.ground.handle, GROUND);
    const G = groups(CG.WORLD, 0xffff);
    for (const b of L.boxes) { const d = RAPIER.ColliderDesc.cuboid(b.hx, b.hy, b.hz).setTranslation(b.x, b.y, b.z).setFriction(.5).setCollisionGroups(G); if (b.q) d.setRotation({ x: b.q[0], y: b.q[1], z: b.q[2], w: b.q[3] }); else if (b.yaw) d.setRotation({ x: 0, y: Math.sin(b.yaw / 2), z: 0, w: Math.cos(b.yaw / 2) }); this.info.set(w.createCollider(d).handle, { surf: b.surf ?? Surf.Concrete, steel: b.surf === Surf.Steel }); }
    for (const c of L.cyls) this.info.set(w.createCollider(RAPIER.ColliderDesc.cylinder(c.hy, c.r).setTranslation(c.x, c.y, c.z).setFriction(.5).setCollisionGroups(G)).handle, { surf: c.surf ?? Surf.Concrete, steel: c.surf === Surf.Steel });
    for (const m of L.meshes) this.info.set(w.createCollider(RAPIER.ColliderDesc.trimesh(m.v, m.i, RAPIER.TriMeshFlags.FIX_INTERNAL_EDGES).setFriction(.6).setCollisionGroups(G)).handle, { surf: m.surf, steel: m.surf === Surf.Steel });
    for (const [x, z, hx, hz] of [[HALF, 0, 1, HALF], [-HALF, 0, 1, HALF], [0, HALF, HALF, 1], [0, -HALF, HALF, 1]]) this.info.set(w.createCollider(RAPIER.ColliderDesc.cuboid(hx, 300, hz).setTranslation(x, 200, z).setFriction(0).setCollisionGroups(G)).handle, { surf: Surf.Concrete });
    this.propPos = new Float32Array(L.props.length * 7); L.props.forEach((p, i) => { const s = Math.sin(p.yaw / 2), c = Math.cos(p.yaw / 2); this.propPos.set([p.x, p.y, p.z, 0, s, 0, c], i * 7); const k = this.gk(p.x, p.z); (this.grid.get(k) ?? this.grid.set(k, []).get(k)!).push(i); }); w.step();
  }
  private gk(x: number, z: number) { return Math.floor(x / 24) * 4096 + Math.floor(z / 24); }
  slot() { for (let i = 0; i < 11; i++) if (!(this.slots & 1 << i)) { this.slots |= 1 << i; return 32 << i; } return 0; }
  freeSlot(b: number) { if (b) this.slots &= ~(b >> 5); }
  emit(t: string, x: number, y: number, z: number, k?: string, m?: number, a?: any) { if (this.ev.length < 400) this.ev.push({ t, x, y, z, k, m, a }); }
  /** ray query. excl = body to skip. mask = collision groups to hit. Returns a shared object: copy what you need. */
  cast(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number, max: number, mask = 0xffff, excl?: RAPIER.RigidBody | null): Hit | null {
    const r = this.ray0; r.origin.x = ox; r.origin.y = oy; r.origin.z = oz; r.dir.x = dx; r.dir.y = dy; r.dir.z = dz; const h = this.w.castRayAndGetNormal(r, max, true, RAPIER.QueryFilterFlags.EXCLUDE_SENSORS, groups(0xffff, mask), undefined, excl ?? undefined); if (!h) return null;
    const o = this.hit; o.t = h.timeOfImpact; o.nx = h.normal.x; o.ny = h.normal.y; o.nz = h.normal.z; o.col = h.collider; o.info = this.info.get(h.collider.handle) ?? GROUND; o.body = h.collider.parent(); return o;
  }
  height(x: number, z: number) { return this.fn.heightAt(this.L, x, z); }
  water(x: number, z: number) { return this.fn.waterLevel(this.L, x, z); }
  /** water surface height with gentle waves, or -Infinity */
  surface(x: number, z: number) { const l = this.fn.waterLevel(this.L, x, z); return l > -1e5 ? l + Math.sin(x * .16 + this.time * 1.1) * .06 + Math.sin(z * .21 - this.time * 1.4) * .05 : l; }
  surfAt(x: number, z: number, info: Info): Surf { return info === GROUND ? this.fn.surfAt(this.L, x, z) : info.surf; }
  zoneAt(x: number, y: number, z: number, k: string) { for (const q of this.zones) if (q.k === k) { const dx = q.x - x, dz = q.z - z; if (dx * dx + dz * dz < q.r * q.r && Math.abs(q.y - y) < 2.5) return q; } return null; }
  addZone(k: Zone['k'], x: number, y: number, z: number, r: number, t: number, own?: any) { const near = this.zones.find(q => q.k === k && Math.hypot(q.x - x, q.z - z) < r * .45 && Math.abs(q.y - y) < 2); if (near) { near.t = Math.max(near.t, t); return near; } if (this.zones.length > 90) this.dropZone(this.zones[0]); const q: Zone = { k, x, y, z, r, t, own }; const wl = this.water(x, z); if (k === 'ice' && wl > -1e5 && Math.abs(y - wl) < 1.2) { q.y = wl; q.col = this.w.createCollider(RAPIER.ColliderDesc.cylinder(.2, r).setTranslation(x, wl - .12, z).setFriction(.05).setCollisionGroups(groups(CG.WORLD, 0xffff))); this.info.set(q.col.handle, { surf: Surf.Ice }); } this.zones.push(q); this.emit('zone', q.x, q.y, q.z, k, r, q); return q; }
  dropZone(q: Zone) { const i = this.zones.indexOf(q); if (i >= 0) this.zones.splice(i, 1); if (q.col) { this.info.delete(q.col.handle); this.w.removeCollider(q.col, true); q.col = undefined; } this.emit('zoneoff', q.x, q.y, q.z, q.k, 0, q); }
  /** spawn a loose object */
  thing(o: { id: string; x: number; y: number; z: number; hx: number; hy: number; hz: number; mass: number; yaw?: number; q?: { x: number; y: number; z: number; w: number }; round?: string; steel?: boolean; float?: number; bounce?: number; fric?: number; ttl?: number; tag?: string; fragile?: number; anchored?: boolean; sleep?: boolean; sound?: string; type?: PropType; prop?: number; data?: any; hp?: number; ccd?: boolean; hollow?: boolean }): Thing {
    const d = (o.anchored ? RAPIER.RigidBodyDesc.fixed() : RAPIER.RigidBodyDesc.dynamic()).setTranslation(o.x, o.y, o.z).setLinearDamping(.05).setAngularDamping(o.round ? .9 : .5).setCcdEnabled(!!o.ccd); if (o.q) d.setRotation(o.q); else if (o.yaw) d.setRotation({ x: 0, y: Math.sin(o.yaw / 2), z: 0, w: Math.cos(o.yaw / 2) }); if (o.sleep) d.setSleeping(true); const body = this.w.createRigidBody(d); const V = 8 * o.hx * o.hy * o.hz;
    const c = (o.round === 'ball' ? RAPIER.ColliderDesc.ball(o.hx) : o.round === 'cyl' ? RAPIER.ColliderDesc.cylinder(o.hy, Math.max(o.hx, o.hz)) : RAPIER.ColliderDesc.cuboid(o.hx, o.hy, o.hz)).setMass(o.mass).setFriction(o.fric ?? .6).setRestitution(o.bounce ?? .15).setCollisionGroups(groups(CG.PROP, 0xffff)).setActiveEvents(RAPIER.ActiveEvents.CONTACT_FORCE_EVENTS).setContactForceEventThreshold(Math.max(400, o.mass * GRAV * 3)); const col = this.w.createCollider(c, body);
    const t: Thing = { body, col, id: o.id, mass: o.mass, steel: !!o.steel, hx: o.hx, hy: o.hy, hz: o.hz, float: o.float ?? (o.mass / V < 700 ? 1 : 0), prop: o.prop ?? -1, type: o.type ?? null, ttl: o.ttl ?? Infinity, tag: o.tag ?? '', dead: false, held: null, hp: o.hp ?? 1, fragile: o.fragile ?? 0, anchored: !!o.anchored, data: o.data ?? null, round: o.round, sound: o.sound ?? o.type?.sound ?? 'wood', inWater: 0 }; this.info.set(col.handle, { surf: o.steel ? Surf.Steel : Surf.Concrete, thing: t, steel: o.steel }); this.things.push(t); return t;
  }
  /** takes the body out of the world and leaves a harmless one behind: whoever still holds the thing (a contact from this very step, a kernel, a hook) reads where it last was. Touching a freed body kills the whole wasm module. */
  private bury(t: Thing) { const B = t.body as any, p = { ...t.body.translation() }, q = { ...t.body.rotation() }, z = { x: 0, y: 0, z: 0 }; this.w.removeRigidBody(t.body); for (const k in BURIED) B[k] = BURIED[k]; B.translation = () => ({ ...p }); B.rotation = () => ({ ...q }); B.linvel = B.angvel = () => ({ ...z }); const C = t.col as any; for (const k of ['setCollisionGroups', 'setSensor', 'setEnabled', 'setDensity', 'setMass', 'setFriction', 'setRestitution', 'setActiveEvents']) C[k] = NOP; }
  kill(t: Thing) { if (t.dead) return; t.dead = true; this.info.delete(t.col.handle); this.bury(t); const i = this.things.indexOf(t); if (i >= 0) this.things.splice(i, 1); if (t.prop >= 0) { this.propLive.delete(t.prop); this.propGone.add(t.prop); this.onPropMove?.(t.prop, null); } }
  release(t: Thing) { if (!t.anchored || t.dead) return; t.anchored = false; t.body.setBodyType(RAPIER.RigidBodyType.Dynamic, true); }
  private streamProps() {
    const want = new Set<number>(); for (const f of this.foci) { const R = f.r ?? 42; for (let gx = Math.floor((f.x - R) / 24); gx <= Math.floor((f.x + R) / 24); gx++) for (let gz = Math.floor((f.z - R) / 24); gz <= Math.floor((f.z + R) / 24); gz++) for (const i of this.grid.get(gx * 4096 + gz) ?? []) { if (this.propGone.has(i)) continue; const dx = this.propPos[i * 7] - f.x, dz = this.propPos[i * 7 + 2] - f.z; if (dx * dx + dz * dz < R * R) want.add(i); } }
    let n = 0; for (const i of want) { if (this.propLive.has(i)) continue; if (++n > 24) break; const P = this.propPos, k = i * 7, ty = this.L.propTypes[this.L.props[i].t]; const t = this.thing({ id: ty.id, type: ty, prop: i, x: P[k], y: P[k + 1] + ty.hy + .01, z: P[k + 2], q: { x: P[k + 3], y: P[k + 4], z: P[k + 5], w: P[k + 6] }, hx: ty.hx, hy: ty.hy, hz: ty.hz, mass: ty.mass, round: ty.round, steel: ty.steel, anchored: !!ty.anchor, sleep: true, bounce: ty.bounce, float: ty.float ?? 1 }); this.propLive.set(i, t); }
    for (const [i, t] of this.propLive) { if (want.has(i) || t.held) continue; const p = t.body.translation(), q = t.body.rotation(); let far = true; for (const f of this.foci) if (Math.hypot(p.x - f.x, p.z - f.z) < (f.r ?? 42) + 14) far = false; if (!far) continue; const P = this.propPos, k = i * 7, ok = this.gk(P[k], P[k + 2]), nk = this.gk(p.x, p.z); P[k] = p.x; P[k + 1] = p.y - t.hy; P[k + 2] = p.z; P[k + 3] = q.x; P[k + 4] = q.y; P[k + 5] = q.z; P[k + 6] = q.w; if (ok !== nk) { const a = this.grid.get(ok)!; a.splice(a.indexOf(i), 1); (this.grid.get(nk) ?? this.grid.set(nk, []).get(nk)!).push(i); } this.propLive.delete(i); t.dead = true; this.info.delete(t.col.handle); this.bury(t); this.things.splice(this.things.indexOf(t), 1); }
  }
  /** put one prop back where it was laid out */
  resetProp(i: number) { const t = this.propLive.get(i), P = this.propPos, k = i * 7, p = this.L.props[i]; if (t?.held) return; if (t) { t.dead = true; this.info.delete(t.col.handle); this.bury(t); this.things.splice(this.things.indexOf(t), 1); this.propLive.delete(i); } const o = this.grid.get(this.gk(P[k], P[k + 2])), j = o ? o.indexOf(i) : -1; if (j >= 0) o!.splice(j, 1); this.propGone.delete(i); this.propPos.set([p.x, p.y, p.z, 0, Math.sin(p.yaw / 2), 0, Math.cos(p.yaw / 2)], k); const g = this.gk(p.x, p.z); (this.grid.get(g) ?? this.grid.set(g, []).get(g)!).push(i); this.onPropMove?.(i, null); }
  /** put every prop back (new day, bots, mission reset) */
  resetProps() { for (const t of [...this.propLive.values()]) { t.dead = true; this.info.delete(t.col.handle); this.bury(t); this.things.splice(this.things.indexOf(t), 1); } this.propLive.clear(); this.propGone.clear(); this.grid.clear(); this.L.props.forEach((p, i) => { this.propPos.set([p.x, p.y, p.z, 0, Math.sin(p.yaw / 2), 0, Math.cos(p.yaw / 2)], i * 7); const k = this.gk(p.x, p.z); (this.grid.get(k) ?? this.grid.set(k, []).get(k)!).push(i); this.onPropMove?.(i, null); }); }
  explode(x: number, y: number, z: number, r: number, dmg: number, imp: number, src?: Vehicle | null) {
    this.emit('boom', x, y, z, r > 4 ? 'big' : 'small', r); for (const v of [...this.vehicles]) v.blast(x, y, z, r, dmg, imp, src ?? null);
    for (const t of [...this.things]) { const p = t.body.translation(), dx = p.x - x, dy = p.y - y, dz = p.z - z, d = Math.hypot(dx, dy, dz); if (d > r) continue; const k = 1 - d / r; if (t.anchored) this.release(t); const J = Math.min(imp * k, t.mass * 16); t.body.applyImpulse({ x: dx / (d + .1) * J, y: (dy / (d + .1) + .6) * J, z: dz / (d + .1) * J }, true); if (t.type?.breaks && imp * k > t.type.breaks) this.shatter(t); else if (t.fragile) this.hurtThing(t, dmg * k); }
    for (const q of [...this.zones]) if (q.k === 'smoke' && Math.hypot(q.x - x, q.z - z) < r) this.dropZone(q);
  }
  shatter(t: Thing) { const p = t.body.translation(); this.emit('shatter', p.x, p.y, p.z, t.sound, Math.max(t.hx, t.hy, t.hz), t); this.kill(t); }
  hurtThing(t: Thing, d: number) { if (t.fragile <= 0 || t.dead) return; t.hp -= d * t.fragile / 100; if (t.hp <= 0) { t.hp = 0; this.emit('broken', ...this.at(t), t.id, 1, t); } }
  at(t: Thing): [number, number, number] { const p = t.body.translation(); return [p.x, p.y, p.z]; }
  step() {
    this.time += DT; this.tick++; if (this.tick % 6 === 0) this.streamProps();
    for (const v of this.vehicles) v.pre(DT);
    // anchored street furniture gives way before it can stop something heavy and quick
    if (this.tick % 2 === 0) for (const t of this.propLive.values()) if (t.anchored) { const p = t.body.translation(); for (const v of this.vehicles) { const s = v.speed; if (s < 3.5) continue; const R = v.radius + t.hx + s * DT * 3; const dx = p.x - v.pos.x, dz = p.z - v.pos.z; if (dx * dx + dz * dz > R * R || Math.abs(p.y - v.pos.y) > v.radius + t.hy) continue; if ((dx * v.vel.x + dz * v.vel.z) > 0 && s * v.mass > t.type!.anchor! * t.mass) { this.release(t); } } }
    for (const t of this.things) { if (t.ttl !== Infinity) t.ttl -= DT; if (t.body.isSleeping() || t.anchored) continue; const p = t.body.translation(); const wl = this.water(p.x, p.z); if (wl > -1e5 && p.y - t.hy < wl + .1) { const sub = clamp((wl + .08 * Math.sin(this.time * 1.3 + p.x) - (p.y - t.hy)) / (2 * t.hy)); const v = t.body.linvel(); if (!t.inWater) this.emit('splash', p.x, wl, p.z, '', Math.min(3, t.mass / 60 * Math.abs(v.y) * .3)); t.inWater = 1; const up = t.mass * GRAV * sub * (t.float ? 1.9 * t.float : .35), k = Math.min(.9, sub * DT * 1.6) * t.mass; t.body.applyImpulse({ x: -v.x * k, y: up * DT - v.y * k * 1.6, z: -v.z * k }, true); const w = t.body.angvel(); t.body.setAngvel({ x: w.x * .97, y: w.y * .97, z: w.z * .97 }, true); } else t.inWater = 0; if (p.y < -60 || p.y > 900) { if (t.tag) { t.body.setTranslation({ x: p.x, y: this.height(p.x, p.z) + 3, z: p.z }, true); t.body.setLinvel({ x: 0, y: 0, z: 0 }, true); } else t.ttl = -1; } }
    for (let i = this.things.length - 1; i >= 0; i--) { const t = this.things[i]; if (t && t.ttl < 0 && !t.held) { this.emit('poof', ...this.at(t), t.id, t.hx); this.kill(t); } }
    for (let i = this.zones.length - 1; i >= 0; i--) { const q = this.zones[i]; if ((q.t -= DT) < 0) this.dropZone(q); }
    stepShots(this); for (const v of this.vehicles) v.brace(); this.w.step(this.eq);
    this.eq.drainContactForceEvents(e => { const a = this.info.get(e.collider1()), b = this.info.get(e.collider2()); if (!a || !b) return; const J = e.totalForceMagnitude() * DT; this.contact(a, b, J); });
    for (const v of this.vehicles) v.post();
  }
  private contact(a: Info, b: Info, J: number) {
    this.onHit?.(a, b, J); if (a.part) a.veh!.impact(a.part, J, b); if (b.part) b.veh!.impact(b.part, J, a);
    for (const [s, o] of [[a, b], [b, a]] as const) { const t = s.thing; if (!t || t.dead) continue; const q = J / t.mass; if (t.anchored) { if (J > t.type!.anchor! * t.mass) this.release(t); continue; } if (q > 2.2 && this.ev.length < 60) this.emit('bump', ...this.at(t), t.sound, Math.min(1.5, q / 12 * Math.min(1.5, t.mass / 25)), t); if (t.fragile && J > 0) { const soft = o.part?.d.util?.kind === 'padded' || o.part?.d.def?.kind === 'airbag' || o.part?.d.id === 'recliner' ? .15 : 1; if (q > 3) this.hurtThing(t, (q - 3) * 9 * soft); } if (t.type?.breaks && J > t.type.breaks && t.type.id !== 'crate') { const at = this.at(t); this.shatter(t); if (o.veh) this.emit("smash", ...at, t.id, t.type.pay ?? 0, o.veh); } }
  }
}
