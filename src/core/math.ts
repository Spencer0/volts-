import { Vector3, Quaternion } from 'three';
export const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a: number, b: number, k: number, dt: number) => lerp(a, b, 1 - Math.exp(-k * dt));
export const sgn = (x: number) => x < 0 ? -1 : 1;
export const angDiff = (a: number, b: number) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
export const TAU = Math.PI * 2;
/** Small deterministic RNG (mulberry32). Everything random in the simulation uses one of these. */
export class Rng {
  s: number; constructor(seed = 1) { this.s = seed >>> 0; }
  next() { let t = this.s += 0x6D2B79F5; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  range(a: number, b: number) { return a + (b - a) * this.next(); }
  int(a: number, b: number) { return Math.floor(this.range(a, b + 1)); }
  pick<T>(a: readonly T[]): T { return a[Math.floor(this.next() * a.length)]; }
  chance(p: number) { return this.next() < p; }
  shuffle<T>(a: T[]) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.next() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
}
export const hash2 = (x: number, y: number) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
export function noise2(x: number, y: number) { const xi = Math.floor(x), yi = Math.floor(y), u = x - xi, v = y - yi, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(xi, yi), hash2(xi + 1, yi), a), lerp(hash2(xi, yi + 1), hash2(xi + 1, yi + 1), a), b); }
export const fbm = (x: number, y: number, o = 4) => { let s = 0, a = .5, f = 1; for (let i = 0; i < o; i++) { s += a * noise2(x * f + i * 17.3, y * f - i * 9.1); a *= .5; f *= 2.03; } return s; };
export const v3 = (x = 0, y = 0, z = 0) => new Vector3(x, y, z);
/** The 24 axis-aligned orientations. Index 0 is identity; 0..3 are yaw turns. */
export const ORI: Quaternion[] = (() => {
  const out: Quaternion[] = [], seen = new Set<string>(); const X = v3(1), Y = v3(0, 1), Z = v3(0, 0, 1), h = Math.PI / 2;
  const add = (q: Quaternion) => { const a = v3(0, 0, -1).applyQuaternion(q).round(), b = v3(0, 1).applyQuaternion(q).round(); const k = [a.x, a.y, a.z, b.x, b.y, b.z].map(n => n + 0).join(); if (!seen.has(k)) { seen.add(k); out.push(q.clone()); } };
  const tilt = [new Quaternion(), new Quaternion().setFromAxisAngle(X, h), new Quaternion().setFromAxisAngle(X, 2 * h), new Quaternion().setFromAxisAngle(X, -h), new Quaternion().setFromAxisAngle(Z, h), new Quaternion().setFromAxisAngle(Z, -h)];
  for (const t of tilt) for (let i = 0; i < 4; i++) add(new Quaternion().setFromAxisAngle(Y, -i * h).multiply(t));
  return out;
})();
export const oriKey = (q: Quaternion) => { let best = 0, bd = -1; for (let i = 0; i < 24; i++) { const d = Math.abs(ORI[i].dot(q)); if (d > bd) { bd = d; best = i; } } return best; };
/** ORI_MUL[a][b] = orientation of a*b */
export const oriMul = (a: number, b: number) => oriKey(ORI[a].clone().multiply(ORI[b]));
