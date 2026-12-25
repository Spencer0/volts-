/** Shared view machinery: geometry builder with sign UVs and baked AO, the world material, and typed-array chunks. */
import * as T from 'three';
import { GB, M } from '../render/kit';
import { uber, MatOpts } from '../render/material';
import { clamp } from '../core/math'; import type { Item } from './layout_core';
/** extra surface codes only the world shader knows: SIGN matte by day, lit at night. WINDOW: dark glass by day, vertex colour at night */
export const SIGNM = 14, NEON = 15, WINDOW = M.NIGHTGLOW;
export interface UV { u0: number; v0: number; u1: number; v1: number; a: number }
export class WB extends GB {
  uv: number[] = []; cu = 0; cv = 0; base = 0; ao = true; aoH = 2.6;
  /** what is being drawn, and the surface pattern of its walls and roof (0 plain; see SKIN). pat: pattern for whatever comes next */ it: Item | null = null; wall = 0; wallA: number = M.MATTE; roof = 0; pat = 0;
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, shade = 1) {
    const i = super.v(x, y, z, nx, ny, nz, shade); while (this.uv.length < i * 2) this.uv.push(0, 0); this.uv.push(this.cu, this.cv);
    if (this.it) { const ny = Math.abs(this.n[i * 3 + 1]), k = this.pat || (this.wall && this.a === this.wallA && !this.cu && ny < .4 ? this.wall : 0); if (k) { /* the pattern runs along the wall: measured here, where the normal is exact, and kept in the unused uv */ this.c[i * 4 + 3] += k / 16; const a = this.n[i * 3], b = this.n[i * 3 + 2], h = Math.hypot(a, b) || 1; this.uv[i * 2] = clamp(((this.p[i * 3 + 2] - this.it.z) * a - (this.p[i * 3] - this.it.x) * b) / h / 256 + .5); } }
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
  reset() { this.p.length = this.n.length = this.c.length = this.ix.length = this.uv.length = 0; this.st.length = 0; this.m.identity(); this.up(); this.warp = null; this.it = null; this.wall = this.roof = this.pat = 0; return this; }
}
export interface Pack { p: Float32Array; n: Int8Array; c: Uint8Array; u: Uint16Array; i: Uint32Array }
/** Copy a prototype to a world position (cheap: used for trees and other repeats) */
export function stamp(o: Pack, x: number, y: number, z: number, yaw: number, s: number, sy = s, tint = 1): Pack { const c = Math.cos(yaw), q = Math.sin(yaw), nv = o.p.length / 3, p = new Float32Array(o.p.length), n = new Int8Array(o.n.length); for (let i = 0; i < nv; i++) { const a = o.p[i * 3] * s, b = o.p[i * 3 + 2] * s; p[i * 3] = x + a * c + b * q; p[i * 3 + 1] = y + o.p[i * 3 + 1] * sy; p[i * 3 + 2] = z - a * q + b * c; const na = o.n[i * 4], nb = o.n[i * 4 + 2]; n[i * 4] = na * c + nb * q; n[i * 4 + 1] = o.n[i * 4 + 1]; n[i * 4 + 2] = -na * q + nb * c; } let cc = o.c; if (tint !== 1) { cc = new Uint8Array(o.c); for (let i = 0; i < nv * 4; i += 4) { cc[i] = Math.min(255, cc[i] * tint); cc[i + 1] = Math.min(255, cc[i + 1] * (1 + (tint - 1) * .6)); cc[i + 2] = Math.min(255, cc[i + 2] * tint); } } return { p, n, c: cc, u: o.u, i: o.i }; }
export function join(L: Pack[], bound = true): T.BufferGeometry { let nv = 0, ni = 0; for (const q of L) { nv += q.p.length / 3; ni += q.i.length; } const p = new Float32Array(nv * 3), n = new Int8Array(nv * 4), c = new Uint8Array(nv * 4), u = new Uint16Array(nv * 2), ix = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let a = 0, b = 0; for (const q of L) { p.set(q.p, a * 3); n.set(q.n, a * 4); c.set(q.c, a * 4); u.set(q.u, a * 2); for (let k = 0; k < q.i.length; k++) ix[b + k] = q.i[k] + a; a += q.p.length / 3; b += q.i.length; } const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(p, 3)); G.setAttribute('normal', new T.BufferAttribute(n, 4, true)); G.setAttribute('color', new T.BufferAttribute(c, 4, true)); G.setAttribute('uv', new T.BufferAttribute(u, 2, true)); G.setIndex(new T.BufferAttribute(ix, 1)); if (bound) G.computeBoundingSphere(); return G; }
/** Surface patterns drawn by the shader, kept in the low bits of the surface code: they cost no triangles, follow walls and slopes at any angle, and melt into their average with distance so nothing shimmers. */
export const SKIN = { NONE: 0, BRICK: 1, BOARDS: 2, STONE: 3, PLASTER: 4, SCALLOP: 5, SEAM: 6, SLATE: 7 } as const;
const courses = (q: string, W: number, H: number) => `vec2 ${q}b=vec2(pu/${W.toFixed(2)}+.5*mod(floor(pv/${H.toFixed(2)}),2.),pv/${H.toFixed(2)}),${q}i=floor(${q}b),${q}f=fract(${q}b);float ${q}m=smoothstep(0.,${(.04 / W).toFixed(3)}+pw/${W.toFixed(2)},min(${q}f.x,1.-${q}f.x))*smoothstep(0.,${(.033 / H).toFixed(3)}+pw/${H.toFixed(2)},min(${q}f.y,1.-${q}f.y)),${q}r=H1(${q}i);`;
const SKIN_GLSL = `\n#ifdef USE_MAP\nif(vSub>.5&&code<2.5){float sb=floor(vSub+.5);vec3 pn=normalize(vWN);float hz=max(length(pn.xz),.2);float pu=vMapUv.x*256.-128.,pv=vW.y/hz,pw=max(fwidth(pu),fwidth(pv));vec3 k=vec3(1.),kv=vec3(1.);float per=.3;vec2 big=texture2D(uNoise,vec2(pu,pv)*.021+sb*.13).rb;
#define H1(p) fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453)
if(sb<1.5||sb>3.5&&sb<4.5){${courses('a', .8, .3)}vec3 bk=mix(vec3(.60),vec3(.86+.30*ar)*(1.-.12*smoothstep(.35,.0,af.y)+.10*smoothstep(.7,1.,af.y)),am);bk*=mix(vec3(1.),vec3(1.06,.93,.88),step(.8,fract(ar*7.)));kv=vec3(.93);
 if(sb>3.){float n=big.x*.75+big.y*.25+.05*(nzb.r-.5),e=smoothstep(.605,.625,n);vec3 cr=bk*vec3(.80,.47,.36);k=mix(vec3(.95+.10*nzb.g)*(1.-.35*smoothstep(.57,.605,n)*(1.-e)),cr,e);kv=mix(vec3(1.),vec3(.76,.45,.35),e);}else k=bk;}
else if(sb<2.5){per=.36;float f=fract(pv/.36),r=H1(vec2(floor(pv/.36),3.));float j=smoothstep(0.,.03+pw*.3,abs(fract(pu/5.2+r)-.5));k=vec3(mix(.50,.90+.17*f,smoothstep(0.,.13+pw/.36,f))*(.94+.12*r)*(.72+.28*j));kv=vec3(.95);}
else if(sb<3.5){per=.8;${courses('a', 1.55, .8)}k=mix(vec3(.62),vec3(.82+.30*ar)*(.95+.12*nzb.g)*(1.-.10*smoothstep(.2,.0,af.y)+.10*smoothstep(.84,1.,af.y)),am);kv=vec3(.95);}
else if(sb<5.5){per=.55;float row=floor(pv/.55);vec2 b=vec2(pu/.52+.5*mod(row,2.),pv/.55),f=fract(b);float x=(f.x-.5)*2.,e=.42*x*x*x*x+.10*x*x;float lo=step(f.y,e);vec2 id=floor(b);if(lo>.5)id=vec2(floor(b.x+.5)+.5,row-1.);k=vec3((.80+.34*H1(id))*mix(1.-.42*smoothstep(.0,.5,1.-(e-f.y)*2.2),.86+.22*smoothstep(e,e+.25,f.y)*(1.-.35*f.y),1.-lo));kv=vec3(.92);}
else if(sb<6.5){per=.45;float f=fract(pu/.9),w=pw/.9;k=vec3(.97+.03*nzb.r)*(1.+.26*smoothstep(.06+w,.0,abs(f-.10))-.34*smoothstep(.06+w,.0,abs(f-.2)));kv=vec3(.98);}
else{per=.46;${courses('a', .62, .46)}k=mix(vec3(.55),vec3(.78+.36*ar)*(.90+.16*smoothstep(.0,.5,af.y)),am);k*=mix(vec3(1.),vec3(.92,1.,1.1),step(.6,fract(ar*5.)));kv=vec3(.92);}
if(sb<1.5||sb>2.5&&sb<4.5)k*=1.05-.17*texture2D(uNoise,vec2(pu*.09,pv*.012)).b;diffuseColor.rgb*=mix(k,kv,smoothstep(.22,.62,pw/per));}\n#endif\n`;
/** uber() plus the world-only surface codes. frag runs right after the vertex colour is applied (diffuseColor, vW, code available); head goes into the fragment header. */
export function worldMat(o: MatOpts & { frag?: string; head?: string; late?: string; vhead?: string; vbody?: string } = {}) {
  const m = uber({ ...o, vertexHead: o.vhead, vertexBody: o.vbody }); const base = m.onBeforeCompile; const K = m.customProgramCacheKey; m.customProgramCacheKey = () => K() + 'W' + (o.key ?? '');
  m.onBeforeCompile = (s, r) => { base.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + (o.head ?? ''));
    s.vertexShader = s.vertexShader.replace('varying float vCode;', 'varying float vCode;varying float vSub;').replace('vCode=floor(color.a*255./16.+.5);', 'vCode=floor(color.a*255./16.+.03);vSub=floor(color.a*255.-vCode*16.+.5);'); s.fragmentShader = s.fragmentShader.replace('varying float vCode;', 'varying float vCode;varying float vSub;').replace('#include <map_fragment>', '#ifdef USE_MAP\ndiffuseColor*=mix(texture2D(map,vMapUv),vec4(1.),step(.5,vSub));\n#endif').replace('vec3 an=abs(vWN);', `vec3 nzb=texture2D(uNoise,vL.xz*.37+vL.y*.29).rgb;${SKIN_GLSL}\nfloat wl=0.;if(code==11.){float fl=.82+.18*fract(sin(dot(floor(vW.xz*.23+vW.y*.19),vec2(12.9,78.2)))*437.);diffuseColor.rgb=mix(vec3(.055,.10,.17)*(1.+.5*diffuseColor.rgb),diffuseColor.rgb*fl,uNight);}\nvec3 an=abs(vWN);`)
      .replace('float wet=uWet*up', `if(code==14.){emi=uNight*.42;gl=.16;}else if(code==15.){emi=.16+uNight*1.0;gl=.3;}else if(code==11.){emi=uNight*.62;}\nfloat wet=uWet*up`);
    if (o.frag) s.fragmentShader = s.fragmentShader.replace('#include <lights_lambert_fragment>', o.frag + '\n#include <lights_lambert_fragment>'); if (o.late) s.fragmentShader = s.fragmentShader.replace('vec3 outgoingLight=applyFog', o.late + '\nvec3 outgoingLight=applyFog');
    // batched instances
    s.vertexShader = s.vertexShader.replace('#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;', '#ifdef USE_BATCHING\nwP=batchingMatrix*wP;wN=mat3(batchingMatrix)*wN;\n#endif\n#ifdef USE_INSTANCING\nwP=instanceMatrix*wP;'); };
  return m;
}
export const shadeHex = (h: number, k: number) => { const f = (v: number) => clamp(Math.round(v * k), 0, 255); return f(h >> 16 & 255) << 16 | f(h >> 8 & 255) << 8 | f(h & 255); };
export const mixHex = (a: number, b: number, t: number) => { const f = (s: number) => Math.round((a >> s & 255) * (1 - t) + (b >> s & 255) * t); return f(16) << 16 | f(8) << 8 | f(0); };
