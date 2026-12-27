/** Fitted against 419 vehicles driven flat out for 45 seconds each: the numbers .72, .6, .3 and .6 below came from that. */
/** How fast this vehicle goes flat out on its own engines, in m/s, with nothing boosting it. The speedometer is sized from this.
 *  It balances the same forces the physics applies, so it also fits what the workshop's planning figure (stats().top) cannot: helicopters, airships, planes, boats and submarines.
 *  Rockets, nitro and anything on a button are boosts, and are left out. 0 = nothing on board can push it along. */
import { type Design, stats, graph, centre, rsize, partBuoy, GRAV } from './design';
import { PART, CELL } from './parts';
import { Vector3 } from 'three'; import { ORI } from '../core/math';
const F = new Vector3(), U = new Vector3(), C = new Vector3();
const lim = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
/** the speed where push and drag meet */
const meet = (f: (v: number) => number) => { let v = 0; while (v < 110 && f(v + .25) > 0) v += .25; return v; };
export function cruise(d: Design): number {
  const s = stats(d), g = graph(d), loose = new Set(g.loose), m = s.mass, W = m * GRAV; if (!d.parts.length || !(m > 0)) return 0;
  const front = new Map<number, [z: number, cd: number]>(); const air: number[] = [], sea: number[] = [], jets: number[] = []; let tuck = 0, tq = 0, vmax = 0, nw = 0, wing = 0, up = 0, lifter = 0, sail = 0, hover = 0, foil = 0, paddle = 0, kw = 0, low = 1; const kinds = new Set<string>(); const box: { y: number; h: number; b: number; k: number }[] = []; let sealed = false;
  d.parts.forEach((q, i) => {
    if (g.root >= 0 && loose.has(i)) return; const D = PART[q.id], z = rsize(q.id, q.o), c = centre(q, C); F.set(0, 0, -1).applyQuaternion(ORI[q.o]); U.set(0, 1, 0).applyQuaternion(ORI[q.o]);
    const cd = (D.cd ?? 1) * (D.mats ? 1 : .9); for (let x = 0; x < z[0]; x++) for (let y = 0; y < z[1]; y++) { const k = q.p[0] + x + (q.p[1] + y) * 64, o = front.get(k); if (!o || q.p[2] < o[0]) front.set(k, [q.p[2], cd]); }
    if (D.engine) { kw += D.engine.kw; if (D.engine.low) low = Math.max(low, D.engine.low); } if (D.jet && !D.jet.burn && F.z < -.5) (q.g ? jets : air).push(D.jet.n, 85, 1.2);
    if (D.prop) { const ax = D.prop.up ? U : F; if (Math.abs(ax.y) > .5) { if (D.prop.med === 'air') up += D.prop.n; } else if (Math.abs(ax.z) > .5 && D.prop.n) { if (D.prop.med === 'air') air.push(-D.prop.n, D.prop.up ? 34 : 62, 1.15); else sea.push(D.prop.n); } }
    if (D.wheel) { const w = D.wheel; if (w.tq > 0 && w.vmax) { nw++; tq += w.tq / w.r; vmax += w.vmax; if (w.kind) kinds.add(w.kind); } if (w.kind === 'paddle') paddle += 1000; else if (w.tq > 0) tuck += 130; }
    if (D.wing && !D.wing.chute && !D.wing.yaw && !D.wing.down) wing += D.wing.lift * Math.abs(U.y); if (D.balloon) lifter += D.balloon; if (D.sail) sail += D.sail; if (D.water?.kind === 'hover') hover++; if (D.water?.kind === 'foil') foil++; if (D.seat?.sealed) sealed = true;
    const vol = z[0] * z[1] * z[2] * (CELL / 2) ** 3 * 23; box.push({ y: c.y, h: z[1] * CELL, b: partBuoy(q), k: (D.water?.kind === 'float' ? .22 : cd / (D.mats ? 1 : .9)) * vol });
  });
  let a = 0; for (const v of front.values()) a += v[1]; a = Math.max(.3, a * CELL * CELL); const drag = (v: number) => .372 * a * v * v; const pf = s.needKw > 0 ? Math.min(1, kw / s.needKw) : 1, kwW = Math.max(0, kw - s.needKw), over = s.load > 0 ? Math.max(0, m / s.load - 1) : 0; let best = 0;
  /* pushing on air: props share the engine, jets bring their own */ const push = (L: number[], v: number) => { let f = 0; for (let i = 0; i < L.length; i += 3) f += Math.abs(L[i]) * (L[i] < 0 ? pf : 1) * lim(L[i + 2] - v / L[i + 1], .05, 1.1); return f; };
  const J = air.length || nw && kw || sea.length || up ? air : [...air, ...jets]; const wind = (v: number) => sail * .42 * lim(1.6 - v / 12.1); const blown = (v: number) => push(J, v) + wind(v);
  const flies = up * pf > W * 1.02 || lifter > W * .9 || up * pf + lifter > W * 1.02;
  if (nw && kw > 0) { /* on the road */ const vw = vmax / nw; best = meet(v => Math.min(kwW * 1000 / Math.max(5, v), tq * (low > 1 && v < 9 ? 1.4 : 1), W * Math.min(1.7, s.grip || 1)) * lim((vw - v) / (vw * .15)) + blown(v) - drag(v) - W * .014 * (1 + over * 6)); }
  else if ((J.length || sail) && !flies) best = meet(v => blown(v) - drag(v) - (nw || s.load ? W * .014 : wing && J.length ? 0 : W * .3)); if (hover) best = Math.max(best, meet(v => hover * Math.min(2600 * lim(pf * kw / 14, .3), m * 6) * lim(1 - v / 27) + blown(v) - drag(v)));
  if (wing && J.length) { /* on the wing: once there is enough speed to stay up, holding the weight costs drag */ const v = meet(v => { const q = wing * v * v, cl = lim(W / Math.max(1, q), 0, 1.5); return blown(v) - drag(v) - Math.min(q * (.018 + cl * cl * .035), m * 20) + (v < 24 ? 1e6 : 0); }); if (wing * v * v * 1.5 > W * .8 && push(J, 12) > drag(12)) best = nw && kw > 0 ? v : Math.max(best, v); }
  if (flies) { /* hung from a rotor or a balloon: the nose dips and it leans on the air */ const lean = up * pf > W * .2 && !wing ? m * (2.6 + GRAV * .26) : 0, gas = lifter > m * 3 && !wing ? m * .9 : 0; /* a balloon tilts and wallows, which costs it a good part of that */ const bag = lifter && !lean ? .6 : 1; if (lean || gas || J.length) best = Math.max(best, meet(v => lean + gas + blown(v) - drag(v)) * bag); }
  /* afloat: find how deep it sits, then what that much hull costs to drag */
  const swim = !nw && s.buoy > 1.02 && (J.length > 0 || sail > 0) && !flies; if ((sea.length || paddle || swim || tuck && s.buoy > 1.02 && kw > 0) && (s.buoy > .9 || sealed) && (kw > 0 || !s.needKw)) { if (swim && best > 0) best = 0; let lo = -9, hi = 99; const under = (y: number, b: { y: number; h: number }) => lim((y - (b.y - b.h / 2)) / b.h); for (let i = 0; i < 24; i++) { const y = (lo + hi) / 2; let t = 0; for (const b of box) t += b.b * under(y, b); if (t > m) hi = y; else lo = y; } let k = 0; for (const b of box) k += b.k * under(hi, b) * .72; if (foil) k *= .12; const n = sea.reduce((x, y) => x + y, 0); best = Math.max(best, meet(v => n * pf * lim(1.25 - v / 24, .1, 1.1) * .6 + (paddle * .3 + (nw && !sea.length ? tuck : 0)) * lim(1.2 - v / 13) * Math.min(1, kw / 8) + blown(v) + foil * 260 - k * (7 + 4 * v) * v - drag(v))); }
  return best;
}
