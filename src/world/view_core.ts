/** Shared view machinery: geometry builder with sign UVs and baked AO, the world material, and typed-array chunks. */
import * as T from 'three';
import { GB, M } from '../render/kit';
import { uber, MatOpts } from '../render/material';
import { clamp } from '../core/math';
/** extra surface codes only the world shader knows: SIGN matte by day, lit at night. WINDOW: dark glass by day, vertex colour at night */
export const SIGNM = 14, NEON = 15, WINDOW = M.NIGHTGLOW;
export interface UV { u0: number; v0: number; u1: number; v1: number; a: number }
export class WB extends GB {
  uv: number[] = []; cu = 0; cv = 0; base = 0; ao = true; aoH = 2.6;
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, shade = 1) {
    const i = super.v(x, y, z, nx, ny, nz, shade); while (this.uv.length < i * 2) this.uv.push(0, 0); this.uv.push(this.cu, this.cv);
    if (this.ao && this.a !== M.GLOW && this.a !== NEON) { const h = this.p[i * 3 + 1] - this.base; let k = h < this.aoH ? .7 + .3 * Math.max(0, h) / this.aoH : 1 + Math.min(.07, (h - this.aoH) * .006); if (this.n[i * 3 + 1] < -.5) k *= .84; const c = i * 4; for (let j = 0; j < 3; j++) this.c[c + j] = Math.min(255, this.c[c + j] * k); }
    return i;
  }
  // the builder passes itself, so town kits can use the extra shapes inside a local transform
  in(x: number, y: number, z: number, rx: number, ry: number, rz: number, fn: (g: WB) => void, s: number | [number, number, number] = 1): this { return super.in(x, y, z, rx, ry, rz, fn as (g: GB) => void, s) as this; }
  /** unbevelled box standing on y0, bottom face skipped */
  bx(w: number, h: number, d: number, x = 0, y0 = 0, z = 0, sh = 1, bottom = false) { const a = x - w / 2, b = x + w / 2, c = y0, e = y0 + h, f = z - d / 2, k = z + d / 2; this.quad([b, c, f], [a, c, f], [a, e, f], [b, e, f], sh).quad([a, c, k], [b, c, k], [b, e, k], [a, e, k], sh).quad([a, c, f], [a, c, k], [a, e, k], [a, e, f], sh).quad([b, c, k], [b, c, f], [b, e, f], [b, e, k], sh).quad([a, e, k], [b, e, k], [b, e, f], [a, e, f], sh * 1.06); if (bottom) this.quad([a, c, f], [b, c, f], [b, c, k], [a, c, k], sh); return this; }
  /** bevelled box standing on y0 */
  bb(w: number, h: number, d: number, x = 0, y0 = 0, z = 0, bev = .12, taper: [number, number] = [1, 1]) { return this.box(w, h, d, x, y0 + h / 2, z, bev, taper) as this; }
  /** rectangle facing -Z */
  pane(x: number, y0: number, w: number, h: number, z = 0, top = 1, bot = 1) { const i = [this.v(x + w / 2, y0, z, 0, 0, -1, bot), this.v(x - w / 2, y0, z, 0, 0, -1, bot), this.v(x - w / 2, y0 + h, z, 0, 0, -1, top), this.v(x + w / 2, y0 + h, z, 0, 0, -1, top)]; this.quadI(i[0], i[1], i[2], i[3]); return this; }
  /** flat quad on the ground */
  floor(x: number, z: number, w: number, d: number, y = .04) { return this.quad([x - w / 2, y, z + d / 2], [x + w / 2, y, z + d / 2], [x + w / 2, y, z - d / 2], [x - w / 2, y, z - d / 2]); }
  /** textured sign face looking at -Z, centred x, base y0 */
  sign(uv: UV | undefined, x: number, y0: number, w: number, h: number, z: number, lit = true) { if (!uv) return this; const r = this.r, g = this.g, b = this.b, a = this.a, ao = this.ao; this.ao = false; this.col(0xffffff, lit ? SIGNM : M.MATTE); const P: [number, number, number, number][] = [[x + w / 2, y0, uv.u0, uv.v0], [x - w / 2, y0, uv.u1, uv.v0], [x - w / 2, y0 + h, uv.u1, uv.v1], [x + w / 2, y0 + h, uv.u0, uv.v1]]; const i = P.map(p => { this.cu = p[2]; this.cv = p[3]; return this.v(p[0], p[1], z, 0, 0, -1); }); this.quadI(i[0], i[1], i[2], i[3]); this.cu = this.cv = 0; this.r = r; this.g = g; this.b = b; this.a = a; this.ao = ao; return this; }
  /** typed arrays for a chunk */
  pack(): Pack { const nv = this.p.length / 3; while (this.uv.length < nv * 2) this.uv.push(0, 0); const n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), u = new Uint16Array(nv * 2); for (let i = 0; i < nv; i++) { n[i * 4] = this.n[i * 3] * 127; n[i * 4 + 1] = this.n[i * 3 + 1] * 127; n[i * 4 + 2] = this.n[i * 3 + 2] * 127; c[i * 4] = this.c[i * 4]; c[i * 4 + 1] = this.c[i * 4 + 1]; c[i * 4 + 2] = this.c[i * 4 + 2]; c[i * 4 + 3] = Math.min(255, Math.round(this.c[i * 4 + 3] * 16)); u[i * 2] = this.uv[i * 2] * 65535; u[i * 2 + 1] = this.uv[i * 2 + 1] * 65535; } return { p: new Float32Array(this.p), n, c, u, i: new Uint32Array(this.ix) }; }
  reset() { this.p.length = this.n.length = this.c.length = this.ix.length = this.uv.length = 0; this.st.length = 0; this.m.identity(); this.up(); this.warp = null; return this; }
}
export interface Pack { p: Float32Array; n: Int8Array; c: Uint8Array; u: Uint16Array; i: Uint32Array }
/** Copy a prototype to a world position (cheap: used for trees and other repeats) */
export function stamp(o: Pack, x: number, y: number, z: number, yaw: number, s: number, sy = s, tint = 1): Pack { const c = Math.cos(yaw), q = Math.sin(yaw), nv = o.p.length / 3, p = new Float32Array(o.p.length), n = new Int8Array(o.n.length); for (let i = 0; i < nv; i++) { const a = o.p[i * 3] * s, b = o.p[i * 3 + 2] * s; p[i * 3] = x + a * c + b * q; p[i * 3 + 1] = y + o.p[i * 3 + 1] * sy; p[i * 3 + 2] = z - a * q + b * c; const na = o.n[i * 4], nb = o.n[i * 4 + 2]; n[i * 4] = na * c + nb * q; n[i * 4 + 1] = o.n[i * 4 + 1]; n[i * 4 + 2] = -na * q + nb * c; } let cc = o.c; if (tint !== 1) { cc = new Uint8Array(o.c); for (let i = 0; i < nv * 4; i += 4) { cc[i] = Math.min(255, cc[i] * tint); cc[i + 1] = Math.min(255, cc[i + 1] * (1 + (tint - 1) * .6)); cc[i + 2] = Math.min(255, cc[i + 2] * tint); } } return { p, n, c: cc, u: o.u, i: o.i }; }
export function join(L: Pack[], bound = true): T.BufferGeometry { let nv = 0, ni = 0; for (const q of L) { nv += q.p.length / 3; ni += q.i.length; } const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), u = new Uint16Array(nv * 2), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0; for (const q of L) { p.set(q.p, a * 3); n.set(q.n, a * 4); c.set(q.c, a * 4); u.set(q.u, a * 2); for (let k = 0; k < q.i.length; k++) ix[b + k] = q.i[k] + a; a += q.p.length / 3; b += q.i.length; } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('normal', new T.BufferAttribute(n, 4, true)); G.setAttribute('color', new T.BufferAttribute(c, 4, true)); G.setAttribute('uv', new T.BufferAttribute(u, 2, true)); G.setIndex(new T.BufferAttribute(ix, 1)); if (bound) G.computeBoundingSphere(); return G; }
/** uber() plus the world-only surface codes. frag runs right after the vertex colour is applied (diffuseColor, vW, code available); head goes into the fragment header. */
export function worldMat(o: MatOpts & { frag?: string; head?: string; late?: string; vhead?: string; vbody?: string } = {}) {
  const m = uber({ ...o, vertexHead: o.vhead, vertexBody: o.vbody }); const base = m.onBeforeCompile; const K = m.customProgramCacheKey; m.customProgramCacheKey = () => K() + 'W' + (o.key ?? '');
  m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (o.head ?? ''));
    s.fragmentShader = s.fragmentShader.replace('vec3 an=abs(vWN);', `float wl=0.;if(code==11.){float fl=.82+.18*fract(sin(dot(floor(vW.xz*.23+vW.y*.19),vec2(12.9,78.2)))*437.);diffuseColor.rgb=mix(vec3(.055,.10,.17)*(1.+.5*diffuseColor.rgb),diffuseColor.rgb*fl,uNight);}\nvec3 an=abs(vWN);`)
      .replace('float wet=uWet*up', `if(code==14.){emi=uNight*.42;gl=.16;}else if(code==15.){emi=.16+uNight*1.0;gl=.3;}else if(code==11.){emi=uNight*.62;}\nfloat wet=uWet*up`);
    if (o.frag) s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_fragment>', o.frag + '\n#include <lights_lambert_fragment>'); if (o.late) s.fragmentShader = s.fragmentShader.replace('vec3 outgoingLight=applyFog', o.late + '\nvec3 outgoingLight=applyFog');
    // batched instances
    s.vertexShader = s.vertexShader.replace('#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;', '#ifdef USE_BATCHING\nwP=batchingMatrix*wP;wN=mat3(batchingMatrix)*wN;\n#endif\n#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;'); };
  return m;
}
export const shadeHex = (h: number, k: number) => { const f = (v: number) => clamp(Math.round(v * k), 0, 255); return f(h >> 16 & 255) << 16 | f(h >> 8 & 255) << 8 | f(h & 255); };
export const mixHex = (a: number, b: number, t: number) => { const f = (s: number) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return f(16) << 16 | f(8) << 8 | f(0); };
