/** Pursuit drivers for HOA Compliance: a small road navigator, a ground chaser (carts, blower trucks) and a flying one (the Gazebo). Real vehicles, real controls. */
import { Vector3 } from 'three';
import { Phys, CG } from './phys';
import { Vehicle } from './vehicle';
import { Layout } from '../world/types';
import { HOA_RIDES, RideKind } from '../data/hoaRides';
import { clamp } from '../core/math';
export interface Mark { x: number; y: number; z: number; vx: number; vz: number; r: number; speed: number }
/** Shortest way by road between two points: nodes are few, so plain Dijkstra on arrays is plenty. */
export class Nav {
  adj: { e: number; to: number; len: number }[][]; private D: Float64Array; private from: Int32Array; private done: Uint8Array; private grid = new Map<number, number[]>();
  constructor(public L: Layout) {
    this.adj = L.nodes.map(() => []); this.D = new Float64Array(L.nodes.length); this.from = new Int32Array(L.nodes.length); this.done = new Uint8Array(L.nodes.length);
    L.edges.forEach((e, i) => { if (e.kind === 'drain' || e.kind === 'roof') return; const c = e.len * (e.kind === 'dirt' ? 1.5 : 1); this.adj[e.a].push({ e: i, to: e.b, len: c }); this.adj[e.b].push({ e: i, to: e.a, len: c }); e.pts.forEach((p, k) => { const g = this.gk(p[0], p[2]); (this.grid.get(g) ?? this.grid.set(g, []).get(g)!).push(i * 1024 + k); }); });
  }
  private gk(x: number, z: number) { return Math.floor(x / 60) * 4096 + Math.floor(z / 60); }
  /** nearest road point: edge * 1024 + index, or -1 */
  near(x: number, z: number, max = 150): number { let b = -1, bd = max * max; const R = Math.ceil(max / 60); for (let r = 0; r <= R; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const l = this.grid.get(this.gk(x + i * 60, z + j * 60)); if (l) for (const k of l) { const p = this.L.edges[k >> 10].pts[k & 1023], d = (p[0] - x) ** 2 + (p[2] - z) ** 2; if (d < bd) { bd = d; b = k; } } } if (b >= 0 && bd < (r * 60) ** 2) break; } return b; }
  /** list of [x, z] way-points, or null when there is no road nearby */
  route(ax: number, az: number, bx: number, bz: number): number[][] | null {
    const s = this.near(ax, az), t = this.near(bx, bz); if (s < 0 || t < 0) return null; const E = this.L.edges, se = E[s >> 10], te = E[t >> 10], si = s & 1023, ti = t & 1023; const out: number[][] = [], put = (e: number, i: number, j: number) => { const P = E[e].pts; for (let k = i; i <= j ? k <= j : k >= j; k += i <= j ? 1 : -1) out.push([P[k][0], P[k][2]]); };
    if (se === te) { put(s >> 10, si, ti); return out; } const D = this.D.fill(1e9), F = this.from.fill(-1), Q = this.done.fill(0); D[se.a] = se.len * si / se.pts.length; D[se.b] = se.len * (1 - si / se.pts.length); for (; ;) { let u = -1, bd = 1e9; for (let i = 0; i < D.length; i++) if (!Q[i] && D[i] < bd) { bd = D[i]; u = i; } if (u < 0) return null; Q[u] = 1; if (Q[te.a] && Q[te.b]) break; for (const a of this.adj[u]) if (D[u] + a.len < D[a.to]) { D[a.to] = D[u] + a.len; F[a.to] = a.e * 2 + (E[a.e].b === a.to ? 1 : 0); } }
    const f = ti / te.pts.length, viaA = D[te.a] + te.len * f < D[te.b] + te.len * (1 - f); let n = viaA ? te.a : te.b; const seg: number[] = []; while (F[n] >= 0 && seg.length < 90) { seg.push(F[n]); const e = E[F[n] >> 1]; n = F[n] & 1 ? e.a : e.b; }
    put(s >> 10, si, n === se.a ? 0 : se.pts.length - 1); for (let i = seg.length - 1; i >= 0; i--) { const e = seg[i] >> 1, m = E[e].pts.length - 1; seg[i] & 1 ? put(e, 0, m) : put(e, m, 0); } put(t >> 10, viaA ? 0 : te.pts.length - 1, ti); return out;
  }
}
const TOP: Record<RideKind, number> = { cart: 22, blower: 21, gazebo: 20 }; const f0 = new Vector3();
export class Chaser {
  v: Vehicle; kind: RideKind; t = 0; id: number; /** 0..1 how hard the blowers are blowing right now */ blow = 0; beside = 0; cite = 4; drop = 2; drops = 0; lost = 0; dead = 0; leaving = false; paid = false; lx = 0; lz = 0; hops = 0; private route: number[][] | null = null; private ri = 0; private rt = 0; private los = false; private stuck = 0; private rev = 0; private flip = 0; private tries = 0; private side: number;
  constructor(public ph: Phys, public nav: Nav, kind: RideKind, x: number, y: number, z: number, yaw: number, slot: number) { this.kind = kind; this.id = slot; this.side = slot % 2 ? 1 : -1; this.v = new Vehicle(ph, HOA_RIDES[kind], x, y, z, yaw, { bot: true, team: 1, tough: kind === 'gazebo' ? 1.5 : .8 }); this.v.driver = 'goon'; this.v.ai = this; if (kind === 'gazebo') { const g = this.v; for (const q of g.grp) if (!q.dead) q.body.setLinvel({ x: 0, y: 2, z: 0 }, true); } }
  get wrecked() { return this.v.wrecked || this.v.dead; }
  /** horizontal distance to the mark, bumper to bumper-ish */
  gap(m: Mark) { return Math.hypot(this.v.pos.x - m.x, this.v.pos.z - m.z) - m.r * .6 - this.v.radius * .5; }
  update(dt: number, m: Mark) { this.t += dt; const v = this.v; if (this.wrecked) { this.dead += dt; this.blow = 0; const c = v.ctl; c.thr = 0; c.up = 0; c.act[1] = false; return; } v.fuel = v.fuelMax; if (this.kind === 'gazebo') this.fly(dt, m); else this.drive(dt, m); }
  private drive(dt: number, m: Mark) {
    const v = this.v, c = v.ctl, ph = this.ph, p = v.pos; const dx = m.x - p.x, dz = m.z - p.z, D = Math.hypot(dx, dz) || 1; const tick = ph.tick + this.id * 7; let gx: number, gz: number, want: number;
    if (tick % 15 === 0) this.los = D < 70 && !ph.cast(p.x, p.y + .9, p.z, dx / D, (m.y - p.y) / D, dz / D, D - 2, CG.WORLD);
    const direct = !this.leaving && (D < 16 || (this.los && D < 70)); this.rt -= dt; if (!direct && this.rt < 0) { this.rt = 1.4 + this.id * .13; const a = this.leaving ? p.x - dx / D * 140 : m.x + m.vx * .8, b = this.leaving ? p.z - dz / D * 140 : m.z + m.vz * .8; this.route = this.nav.route(p.x, p.z, a, b); this.ri = 0; }
    if (direct || !this.route) { // carts come alongside, blowers stand off in front and lean on you
      const lead = clamp(D / 22, 0, 1.1); gx = m.x + m.vx * lead; gz = m.z + m.vz * lead; if (m.speed > 3) { const k = 1 / m.speed, off = (this.kind === 'cart' ? m.r * .5 + 2.2 : m.r * .4 + 1) * this.side * clamp(1.4 - D / 40, .2, 1); gx += -m.vz * k * off; gz += m.vx * k * off; if (this.kind === 'blower') { gx += m.vx * k * 5; gz += m.vz * k * 5; } }
      want = m.speed + (this.gap(m) - (this.kind === 'cart' ? .8 : 2.6)) * .9; if (this.leaving) want = 14;
    } else {
      const R = this.route, look = 7 + v.speed * .55; while (this.ri < R.length - 1 && Math.hypot(R[this.ri][0] - p.x, R[this.ri][1] - p.z) < look) this.ri++; gx = R[this.ri][0]; gz = R[this.ri][1]; const q = R[Math.min(R.length - 1, this.ri + 1)], w = Math.hypot(q[0] - gx, q[1] - gz) || 1; gx += -(q[1] - gz) / w * 2; gz += (q[0] - gx) / w * 2; want = this.leaving ? 13 : TOP[this.kind];
    }
    const hx = gx - p.x, hz = gz - p.z, fw = hx * v.fwd.x + hz * v.fwd.z, rt = hx * v.right.x + hz * v.right.z; let a = Math.atan2(rt, fw); const top = TOP[this.kind] + (D > 60 ? 7 : 0); want = clamp(want * (1 - .62 * Math.min(1, Math.abs(a) / 1.3)), Math.abs(a) > .5 ? 4 : 0, top);
    // whiskers
    let st = clamp(a * 1.7, -1, 1); if (v.speed > 2 && tick % 3 === 0) { let L = 9, R = 9; const len = 3.5 + v.speed * .45, y = p.y + .35; for (const s of [-1, 1]) { const ex = v.fwd.x + v.right.x * s * .38, ez = v.fwd.z + v.right.z * s * .38, l = Math.hypot(ex, ez); const h = ph.cast(p.x + v.right.x * s * .7, y, p.z + v.right.z * s * .7, ex / l, .02, ez / l, len, CG.WORLD); if (h && h.ny < .6) { if (s < 0) L = h.t / len; else R = h.t / len; } } this.wl = L; this.wr = R; } if (this.wl < 1 || this.wr < 1) { st = clamp(st + (this.wl < this.wr ? 1 : -1) * (1.3 - Math.min(this.wl, this.wr)), -1, 1); want = Math.min(want, 8); }
    const vf = v.vel.dot(v.fwd); if (this.rev > 0) { this.rev -= dt; c.thr = -1; c.steer = -st; } else { c.thr = clamp((want - vf) * .45, -1, 1); if (want < .6 && vf < 1) c.thr = 0; c.steer = Math.abs(vf) < 0 ? -st : st; if (c.thr > .3 && v.speed < .8) this.stuck += dt; else this.stuck = Math.max(0, this.stuck - dt * 2); if (this.stuck > 1.1) { this.stuck = 0; this.rev = 1.1; this.tries++; } if (v.speed > 6) this.tries = 0; } c.brake = want < .6 && vf > .5 ? .8 : 0; c.hand = false;
    if (v.up.y < .35 || this.tries > 3) { this.flip += dt; if (this.flip > 1.6) { this.flip = 0; if (this.tries > 3 && this.route && this.route.length) { const q = this.route[Math.min(this.ri, this.route.length - 1)]; if (Math.hypot(q[0] - m.x, q[1] - m.z) > 12) v.recover(q[0], ph.height(q[0], q[1]), q[1]); else v.recover(); } else v.recover(); this.tries = 0; } } else this.flip = 0;
    if (this.kind === 'blower') { const g = this.gap(m), f = clamp((dx * v.fwd.x + dz * v.fwd.z) / D); const on = !this.leaving && g < 9 && f > .55 && v.count(d => d.id === 'leafblower') > 0; c.act[1] = on; this.blow += ((on ? f * clamp(1.25 - g / 10) : 0) - this.blow) * Math.min(1, dt * 5); }
  }
  private wl = 9; private wr = 9;
  private fly(dt: number, m: Mark) {
    const v = this.v, c = v.ctl, p = v.pos; const lead = this.leaving ? -6 : .9, gx = m.x + m.vx * lead + (this.leaving ? 200 : 0), gz = m.z + m.vz * lead; const dx = gx - p.x, dz = gz - p.z, D = Math.hypot(dx, dz); const g = Math.max(this.ph.height(p.x, p.z), m.y, this.ph.height(p.x + v.vel.x * 1.5, p.z + v.vel.z * 1.5)); if (this.ph.tick % 10 === 0) { const h = this.ph.cast(p.x + v.vel.x * .4, p.y + 14, p.z + v.vel.z * .4, 0, -1, 0, 40, CG.WORLD); this.roof = h ? p.y + 14 - h.t : -1e9; }
    const alt = Math.max(g + (this.t < 3 ? 16 : 10.5), this.roof + 8) + (this.leaving ? 25 : 0) + Math.sin(this.t * .9) * .6; c.up = clamp((alt - p.y) * .3 - v.vel.y * .12, -1, 1); const a = Math.atan2(dx * v.right.x + dz * v.right.z, dx * v.fwd.x + dz * v.fwd.z); c.steer = D > 2.5 ? clamp(a * 1.3, -1, 1) : 0; f0.copy(v.vel); const cl = D > .1 ? ((v.vel.x - m.vx) * dx + (v.vel.z - m.vz) * dz) / D : 0; c.thr = Math.abs(a) < 1 ? clamp((D - 1.5) * .16 - cl * .12, -1, 1) : clamp(-v.vel.dot(v.fwd) * .1, -.4, .4); this.drop -= dt; if (v.up.y < 0) { this.flip += dt; if (this.flip > 3) { this.flip = 0; v.recover(p.x, p.y, p.z); } } else this.flip = 0;
  }
  private roof = -1e9;
  /** the Gazebo wants to let go of something now */
  wantsDrop(m: Mark) { if (this.kind !== 'gazebo' || this.wrecked || this.leaving || this.drop > 0) return false; const p = this.v.pos; if (Math.hypot(p.x - m.x - m.vx, p.z - m.z - m.vz) > 9 || p.y < m.y + 3) return false; this.drop = 2.3; this.drops++; return true; }
  remove() { this.v.remove(); }
}
