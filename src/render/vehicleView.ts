/** Draws a design or a living vehicle as one mesh (plus glass): every part and every moving bit is a "bone" in a small float texture,
 *  so a two-hundred part contraption is still two draw calls, and bits can fly off without rebuilding anything. */
import * as T from 'three';
import { partMesh, splitGlass, PartMesh, AnimNode, matColour } from './partMeshes';
import { GB, M } from './kit';
import { Trim, trims, trimMatrix, disposeTrims } from './cosmetics';
import { uber } from './material';
import { ORI, clamp, lerp } from '../core/math';
import { PART, CELL, PartDef } from '../sim/parts';
import { Design, Placed, centre, PALETTE } from '../sim/design';
import { Vehicle, PartRt, RIDE } from '../sim/vehicle';
import { Character, CharId } from './characters';
import { onStyle } from '../core/style';
import { SEATY, SEATZ, seatOff } from '../sim/riders';

const HEAD = `attribute float bone;uniform highp sampler2D uBones;varying vec4 vSt;vec4 Rx,Ry,Rz;`;
const NORM = `{int b=int(bone+.5);ivec2 u=ivec2((b%64)*4,b/64);Rx=texelFetch(uBones,u,0);Ry=texelFetch(uBones,u+ivec2(1,0),0);Rz=texelFetch(uBones,u+ivec2(2,0),0);vSt=texelFetch(uBones,u+ivec2(3,0),0);objectNormal=normalize(vec3(dot(Rx.xyz,objectNormal),dot(Ry.xyz,objectNormal),dot(Rz.xyz,objectNormal)));}`;
const BODY = `{vec3 q=transformed;float dm=vSt.y;if(dm>.02){vec3 w=sin(q.zxy*9.+q.yzx*5.3);q+=w*dm*.055;q.y-=dm*.03*abs(w.x);}vec4 h=vec4(q,1.);transformed=vec3(dot(Rx,h),dot(Ry,h),dot(Rz,h));}`;
const FRAG = `
if(uPat>0.&&(code==7.)){vec3 pq=vL/.7;float k=0.;vec2 s=(an.y>an.x&&an.y>an.z)?pq.xz:(an.x>an.z?pq.zy:pq.xy);
if(uPat<1.5)k=step(.82,abs(fract(s.x*1.5)-.5)*2.);else if(uPat<2.5)k=step(length(fract(s*1.3)-.5),.26);else if(uPat<3.5)k=smoothstep(.0,.06,(-pq.z*.22+.1)-abs(sin(s.y*4.+sin(s.x*3.)*.6))*.55);else if(uPat<4.5)k=mod(floor(s.x*2.)+floor(s.y*2.),2.);else if(uPat<5.5){vec3 h=texture2D(uNoise,s*.09).rgb;k=step(.52,h.r);}else if(uPat<6.5)k=step(.5,fract((s.x+s.y)*.8));else if(uPat<7.5)k=step(vL.y,.86);else k=.5*step(.5,fract(s.x*1.5))+.5*step(.5,fract(s.y*1.5));
vec3 c2=uPatC;col=mix(col,col*0.+c2*(dd/(alb+.02)*shade*.9+.35),clamp(k,0.,1.)*.92);}
if(uHeatM<=0.)col=mix(col,col*vec3(.16,.14,.15),clamp(vSt.z,0.,1.)*(.55+.45*step(.45,nz.r)));
if(vSt.x>1.5&&vSt.x<2.5)col=mix(col,vec3(.62,.86,1.)*(dot(col,vec3(.33))+.35),.75);
if(vSt.x>2.5&&vSt.x<3.5){float sr=.35+.65*pow(1.-nv,1.6);col=mix(col,vec3(.1,.85,1.)*1.5,sr*(.55+.2*sin(uTime*6.)));}
if(vSt.x>3.5&&vSt.x<4.5)col=mix(col,vec3(1.,.85,.35)*1.35,.18+.5*pow(1.-nv,2.));
if(uHeatM>0.){float l0=dot(col,vec3(.33));vec3 hc=vSt.z<.5?mix(vec3(.15,.75,.35),vec3(1.,.8,.1),vSt.z*2.):mix(vec3(1.,.8,.1),vec3(1.,.12,.05),vSt.z*2.-1.);col=mix(vec3(l0),hc*(l0+.35),.8);}
col+=vec3(1.4,1.1,.8)*clamp(vSt.w,0.,1.)*(vSt.x>0.?1.:1.);
if(uGhost>0.){col=mix(col,uGhostC*(.55+.75*pow(1.-nv,1.5)),uGhostMix);diffuseColor.a*=uGhost;}
if(uXray>0.&&vSt.x<2.5)diffuseColor.a*=mix(.14,.6,pow(1.-nv,2.));`;
export const PATS = ['', 'pat_stripes', 'pat_dots', 'pat_flames', 'pat_checks', 'pat_hedge', 'pat_hazard', 'pat_twotone', 'pat_gingham'];

interface Baked { pos: Float32Array; nor: Int8Array; col: Uint8Array; ix: Uint32Array }
interface Piece { solid: Baked | null; glass: Baked | null; nodes: { n: AnimNode; solid: Baked | null; glass: Baked | null }[]; fx: NonNullable<PartMesh['fx']>; tris: number }
const cache = new Map<string, Piece>(); onStyle('wheels', () => { for (const k of cache.keys()) if (PART[k.split('|')[0]].wheel) cache.delete(k); }); const q0 = new T.Quaternion(), v0 = new T.Vector3(), v1 = new T.Vector3(), m0 = new T.Matrix4(), m1 = new T.Matrix4(), m2 = new T.Matrix4(), kc = new T.Color();
function bake(g: GB, q: T.Quaternion | null, paint: number, x = 0, y = 0, z = 0): Baked | null {
  if (!g.ix.length) return null; const n = g.p.length / 3; const pos = new Float32Array(n * 3), nor = new Int8Array(n * 4), col = new Uint8Array(n * 4); let pr = 0, pg = 0, pb = 0; if (paint) { pr = (paint >> 16 & 255); pg = paint >> 8 & 255; pb = paint & 255; }
  for (let i = 0; i < n; i++) { v0.set(g.p[i * 3] - x, g.p[i * 3 + 1] - y, g.p[i * 3 + 2] - z); v1.set(g.n[i * 3], g.n[i * 3 + 1], g.n[i * 3 + 2]); if (q) { v0.applyQuaternion(q); v1.applyQuaternion(q); } pos[i * 3] = v0.x; pos[i * 3 + 1] = v0.y; pos[i * 3 + 2] = v0.z; nor[i * 4] = v1.x * 127; nor[i * 4 + 1] = v1.y * 127; nor[i * 4 + 2] = v1.z * 127; const k = i * 4, code = Math.round(g.c[k + 3]); if (paint && code === M.PAINT) { col[k] = pr; col[k + 1] = pg; col[k + 2] = pb; } else { col[k] = g.c[k]; col[k + 1] = g.c[k + 1]; col[k + 2] = g.c[k + 2]; } col[k + 3] = (code === M.PAINT2 ? M.PAINT2 : code) * 16; }
  return { pos, nor, col, ix: Uint32Array.from(g.ix) };
}
function piece(q: Placed): Piece {
  const paint = q.c ? PALETTE[q.c] : 0; const mat = PART[q.id].mats ? (q.m ?? 'ply') + (paint ? '+p' : '') : 'ply'; const k = `${q.id}|${mat}|${q.o}|${paint}`; let r = cache.get(k); if (r) return r; const pm = partMesh(q.id, mat); const s = splitGlass(pm.base); const o = ORI[q.o]; let tris = pm.base.ix.length / 3;
  r = { solid: bake(s.solid, o, paint), glass: bake(s.glass, o, paint), fx: pm.fx ?? [], tris: 0, nodes: pm.nodes.map(n => { const g = splitGlass(n.g); tris += n.g.ix.length / 3; return { n, solid: bake(g.solid, null, paint), glass: bake(g.glass, null, paint) }; }) }; r.tris = tris; if (cache.size > 900) cache.clear(); cache.set(k, r); return r;
}
export const pieceTris = (q: Placed) => piece(q).tris;
/** node geometry is drawn around its own pivot */
interface NodeRt { part: number; n: AnimNode; bone: number; ang: number; prev: T.Quaternion }
const ONES = new T.Vector3(1, 1, 1);
export class VehicleView {
  group = new T.Group(); solid!: T.Mesh; glass: T.Mesh | null = null; tex!: T.DataTexture; data!: Float32Array; nodes: NodeRt[] = []; pieces: Piece[] = []; mat: T.Material; gmat: T.Material; depth: T.Material; U: Record<string, any>; tris = 0; driver: Character | null = null; pax: Character[] = []; flash = new Float32Array(256); private hp: Float32Array = new Float32Array(256); t = Math.random() * 9; extra: T.Object3D | null = null; cen: T.Vector3[] = []; private seatOf = new Map<Character, PartRt>(); private placeOf = new Map<Character, number>(); design!: Design; ghost = false; explode = 0; hideSet: Set<number> | null = null; mark = new Map<number, number>(); heat: number[] | null = null; pop = new Float32Array(256);
  constructor(d: Design, public v: Vehicle | null = null, opt: { ghost?: boolean; driver?: CharId | null; pax?: CharId[] } = {}) {
    this.ghost = !!opt.ghost; this.U = { uBones: { value: null }, uPat: { value: 0 }, uPatC: { value: new T.Color(1, 1, 1) }, uGhost: { value: opt.ghost ? .55 : 0 }, uGhostC: { value: new T.Color(.3, 1, .4) }, uGhostMix: { value: .6 }, uXray: { value: 0 }, uHeatM: { value: 0 } };
    const fh = 'uniform float uPat,uGhost,uGhostMix,uXray,uHeatM;uniform vec3 uPatC,uGhostC;varying vec4 vSt;'; const mk = (tr: boolean) => { const m = uber({ sway: false, detail: .5, key: 'veh' + (tr ? 't' : ''), transparent: tr, depthWrite: !tr || !!opt.ghost, vertexHead: HEAD, normalBody: NORM, vertexBody: BODY, fragBody: FRAG, uniforms: this.U }); const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f.call(m, s, r); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + fh); }; return m; };
    this.mat = mk(!!opt.ghost); this.gmat = mk(true); const dm = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); dm.onBeforeCompile = s => { s.uniforms.uBones = this.U.uBones; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 objectNormal=vec3(0.,1.,0.);${NORM}${BODY}`); }; dm.customProgramCacheKey = () => 'vehdepth'; this.depth = dm;
    this.off = onStyle('wheels', () => this.rewheel()); this.build(d); if (opt.driver !== null && v) { this.driver = new Character(opt.driver ?? 'player'); this.driver.wheel = false; this.driver.helm = this.helm(v.root); this.group.add(this.driver.group); this.seatOf.set(this.driver, v.root); }
    if (v && opt.pax) { const seats: PartRt[] = []; for (const p of v.parts) for (let i = 0; i < (p.d.seat?.pax ?? 0); i++) seats.push(p); opt.pax.forEach((id, i) => { if (!seats[i]) return; const c = new Character(id); c.wheel = false; this.pax.push(c); this.group.add(c.group); this.seatOf.set(c, seats[i]); }); }
  }
  /** somebody climbs aboard: from now on the vehicle carries and poses them. Whoever handed them over still owns them. */
  seat(c: Character, p: PartRt, k: number) { c.wheel = false; c.helm = null; this.group.add(c.group); this.seatOf.set(c, p); this.placeOf.set(c, k); }
  unseat(c: Character) { if (!this.placeOf.delete(c)) return; this.seatOf.delete(c); c.group.removeFromParent(); }
  /** the seat's own steering wheel, seen from the driver's hips */
  private helm(p: PartRt) { const k = SEATK[p.d.id] ?? 1, at = v0.set(0, SEATY[p.d.id] ?? -.12, SEATZ[p.d.id] ?? .08); if (p.d.id === 'gunner') return { p: new T.Vector3(0, .075, -.3).sub(at), r: .25, tilt: 0, still: true }; const w = partMesh(p.d.id, 'ply').nodes.find(n => n.name === 'wheel' && n.anim === 'steer'); if (!w) return null; let r = 0; for (let i = 0; i < w.g.p.length; i += 3) r = Math.max(r, w.g.p[i]); return { p: new T.Vector3(...w.pivot).sub(at).divideScalar(k), r: (r - .026) / k, tilt: Math.asin(w.axis[1]) }; }
  private off: () => void;
  /** new wheel style: same bones, new shapes. The pose is kept, so it also works while the game is paused */
  private rewheel() { if (!this.design.parts.some(q => PART[q.id].wheel)) return; const d = this.data.slice(), a = this.nodes.map(n => n.ang); this.build(this.design); if (d.length === this.data.length && a.length === this.nodes.length) { this.data.set(d); this.nodes.forEach((n, i) => n.ang = a[i]); this.tex.needsUpdate = true; }  }
  /** (re)assemble the mesh for a design. Fast enough to do on every placement. */
  build(d: Design) {
    this.design = d; this.pieces = d.parts.map(piece); this.cen = d.parts.map(q => centre(q)); this.nodes = []; const n = d.parts.length; let bones = n; const sol: [Baked, number, T.Vector3 | null][] = [], gls: typeof sol = []; this.tris = 0;
    this.pieces.forEach((P, i) => { this.tris += P.tris; if (P.solid) sol.push([P.solid, i, this.cen[i]]); if (P.glass) gls.push([P.glass, i, this.cen[i]]); for (const k of P.nodes) { const b = bones++; this.nodes.push({ part: i, n: k.n, bone: b, ang: 0, prev: new T.Quaternion() }); if (k.solid) sol.push([k.solid, b, null]); if (k.glass) gls.push([k.glass, b, null]); } });
    const h = Math.max(1, Math.ceil(bones / 64)); if (!this.data || this.data.length < h * 64 * 16) { this.tex?.dispose(); const H = Math.max(4, h + 2); this.data = new Float32Array(H * 64 * 16); this.tex = new T.DataTexture(this.data, 256, H, T.RGBAFormat, T.FloatType); this.tex.minFilter = this.tex.magFilter = T.NearestFilter; this.U.uBones.value = this.tex; }
    const geo = (L: typeof sol) => { let nv = 0, ni = 0; for (const [b] of L) { nv += b.pos.length / 3; ni += b.ix.length; } const pos = new Float32Array(nv * 3), nor = new Int8Array(nv * 4), col = new Uint8Array(nv * 4), bo = new Float32Array(nv), ix = new Uint32Array(ni); let v = 0, k = 0; for (const [b, id, c] of L) { const m = b.pos.length / 3; if (c) for (let j = 0; j < m * 3; j += 3) { pos[v * 3 + j] = b.pos[j] + c.x; pos[v * 3 + j + 1] = b.pos[j + 1] + c.y; pos[v * 3 + j + 2] = b.pos[j + 2] + c.z; } else pos.set(b.pos, v * 3); nor.set(b.nor, v * 4); col.set(b.col, v * 4); bo.fill(id, v, v + m); for (let j = 0; j < b.ix.length; j++) ix[k + j] = b.ix[j] + v; v += m; k += b.ix.length; }
      const G = new T.BufferGeometry(); G.setAttribute('position', new T.BufferAttribute(pos, 3)); G.setAttribute('normal', new T.BufferAttribute(nor, 4, true)); G.setAttribute('color', new T.BufferAttribute(col, 4, true)); G.setAttribute('bone', new T.BufferAttribute(bo, 1)); G.setIndex(new T.BufferAttribute(ix, 1)); G.boundingSphere = new T.Sphere(new T.Vector3(0, 2, 0), 26); return G; };
    const gs = geo(sol); if (this.solid) { this.solid.geometry.dispose(); this.solid.geometry = gs; } else { this.solid = new T.Mesh(gs, this.mat); this.solid.castShadow = !this.ghost; this.solid.receiveShadow = !this.ghost; this.solid.customDepthMaterial = this.depth; this.group.add(this.solid); } this.solid.visible = n > 0;
    if (gls.length) { const g = geo(gls); if (this.glass) { this.glass.geometry.dispose(); this.glass.geometry = g; this.glass.visible = true; } else { this.glass = new T.Mesh(g, this.gmat); this.glass.renderOrder = 3; this.group.add(this.glass); } } else if (this.glass) this.glass.visible = false;
    const pi = PATS.indexOf(d.pat ?? ''); this.U.uPat.value = Math.max(0, pi); const pc = [0xffffff, 0xffffff, 0xfff4d0, 0xffc21f, 0x26222c, 0x2f6b2a, 0x26222c, 0xfff4e0, 0xfffaf0][Math.max(0, pi)]; this.U.uPatC.value.set(pc); if (n > this.flash.length) { this.flash = new Float32Array(n + 64); this.hp = new Float32Array(n + 64); } this.dress(d); this.pose(0);
  }
  private put(b: number, m: T.Matrix4, s0: number, s1: number, s2: number, s3: number) { const D = this.data, o = b * 16, e = m.elements; const a = s0 > 0 ? 1 : 0; D[o] = e[0] * a; D[o + 1] = e[4] * a; D[o + 2] = e[8] * a; D[o + 3] = e[12]; D[o + 4] = e[1] * a; D[o + 5] = e[5] * a; D[o + 6] = e[9] * a; D[o + 7] = e[13]; D[o + 8] = e[2] * a; D[o + 9] = e[6] * a; D[o + 10] = e[10] * a; D[o + 11] = e[14]; D[o + 12] = s0; D[o + 13] = s1; D[o + 14] = s2; D[o + 15] = s3; }
  /** builder mode: no simulation, optional exploded view */
  pose(dt: number) {
    this.t += dt; const mid = MID0; if (this.explode) this.mid(mid); const k = this.explode * .9; this.U.uHeatM.value = this.heat ? 1 : 0; if (this.pop.length < this.pieces.length) { const n = new Float32Array(this.pieces.length + 64); n.set(this.pop); this.pop = n; }
    const place = (i: number, m: T.Matrix4) => { const q = this.cen[i], pp = this.pop[i]; if (pp > 0) { const s = 1 + Math.sin(pp * 9) * pp * .28; m2.makeTranslation(q.x, q.y, q.z).scale(v1.set(2 - s, s, 2 - s)); m0.makeTranslation(-q.x, -q.y, -q.z); m2.multiply(m0); m.premultiply(m2); } if (this.explode) { const e = m.elements; e[12] += (q.x - mid.x) * k; e[13] += Math.max(0, q.y - mid.y + 1) * k * .8; e[14] += (q.z - mid.z) * k; } return m; };
    for (let i = 0; i < this.pieces.length; i++) this.put(i, place(i, m1.identity()), this.hideSet?.has(i) ? 0 : this.mark.get(i) ?? 1, 0, this.heat?.[i] ?? 0, this.flash[i]);
    for (const N of this.nodes) { const D = PART[this.design.parts[N.part].id]; const idle = N.n.anim === 'bob' ? Math.sin(this.t * 2) * (N.n.amp ?? .05) * .5 : 0; this.nodeMat(N, D, this.design.parts[N.part].o, this.cen[N.part], 0, idle, D.wheel ? -RIDE : 0, 0, N.n.anim === 'open' && (N.n.name === 'canopy' || N.n.name === 'bag') ? -.02 : 1); this.put(N.bone, place(N.part, m1), this.hideSet?.has(N.part) ? 0 : this.mark.get(N.part) ?? 1, 0, this.heat?.[N.part] ?? 0, this.flash[N.part]); }
    for (let i = 0; i < this.pieces.length; i++) { if (this.flash[i] > 0) this.flash[i] = Math.max(0, this.flash[i] - dt * 4); if (this.pop[i] > 0) this.pop[i] = Math.max(0, this.pop[i] - dt * 3); }
    for (const t of this.trim) { trimMatrix(t, t.o.matrix, 0, 0, this.t); place(t.part, t.o.matrix); t.o.visible = this.explode < .05 || !t.glow; } this.tex.needsUpdate = true; }
  mid(out = new T.Vector3()) { out.set(0, 0, 0); for (const c of this.cen) out.add(c); return this.cen.length ? out.divideScalar(this.cen.length) : out.set(0, .7, 0); }
  /** result in m1: node pose in the design frame */
  private nodeMat(N: NodeRt, D: PartDef, o: number, c: T.Vector3, ang: number, slide: number, dy = 0, steer = 0, sc = 1) {
    const n = N.n; q0.identity(); v0.fromArray(n.pivot); v1.fromArray(n.axis); if (steer) q0.setFromAxisAngle(UP, steer); if (ang) { Q1.setFromAxisAngle(v1, ang); q0.multiply(Q1); } if (slide) v0.addScaledVector(v1, slide); if (dy) v0.y += dy; if (sc < 0) SC.setScalar(-sc); else if (sc !== 1) SC.set(v1.x ? sc : 1, v1.y ? sc : 1, v1.z ? sc : 1); else SC.set(1, 1, 1); m1.compose(v0, q0, SC); m2.compose(c, ORI[o], ONES); m1.premultiply(m2);
  }
  /** follow the simulation. a = interpolation between the last two fixed steps */
  update(dt: number, a: number, prev?: Map<number, { p: T.Vector3; q: T.Quaternion }>) {
    const v = this.v!; if (v.dead) return; this.t += dt; const spd = v.vel.dot(v.fwd); this.group.position.copy(v.pos); const org = this.group.position; if (prev) { const q = prev.get(v.root.g); const g = v.grp[v.root.g]; if (q) org.lerpVectors(q.p, g.p, a); else org.copy(g.p); }
    GM.length = 0; for (const g of v.grp) { const m = new T.Matrix4(); if (!g.dead) { const q = prev?.get(g.i); if (q) { v0.lerpVectors(q.p, g.p, a).sub(org); q0.slerpQuaternions(q.q, g.q, a); } else { v0.copy(g.p).sub(org); q0.copy(g.q); } m.compose(v0, q0, ONES); } GM.push(m); }
    for (let i = 0; i < v.parts.length; i++) { const p = v.parts[i], G = v.grp[p.g]; const live = !G.dead; const h = clamp(p.hp / p.max); if (h < this.hp[i] - .004) this.flash[i] = Math.min(1, .5 + (this.hp[i] - h) * 3); this.hp[i] = h; const fl = this.flash[i] = Math.max(0, this.flash[i] - dt * 5); let dmg = p.alive ? (1 - h) * .9 : 1; const burn = p.fire > 0 ? .8 : p.alive ? (1 - h) * .45 : .5; const jt = p.fire > 0 ? .02 : 0; const flat = p.popped && p.d.id === 'blimp'; /* a burst blimp sags; party balloons just vanish, below */ if (flat) { dmg = 1; m1.makeTranslation(p.c.x, p.c.y - p.hs.y * .4, p.c.z).scale(v1.set(.9, .45, .95)); m1.multiply(m0.makeTranslation(-p.c.x, -p.c.y, -p.c.z)).premultiply(GM[p.g]); } this.put(i, flat ? m1 : GM[p.g], live ? (p.frozen > 0 ? 2 : 1) : 0, dmg + jt * Math.sin(this.t * 40), burn, fl * .8); }
    for (const N of this.nodes) {
      const p = v.parts[N.part], n = N.n, D = p.d, G = v.grp[p.g]; if (G.dead || p.popped && n.name === 'balloons') { this.put(N.bone, m0.identity(), 0, 0, 0, 0); continue; } let ang = 0, slide = 0, dy = 0, st = 0, sc = 1, xf = p.g; const amp = n.amp, rate = n.rate ?? 1; const works = v.works(p), run = D.engine ? works && v.fuel + v.charge > 0 || !!D.engine && works : works; const busy = v.btn(p) || p.on;
      switch (n.anim) {
        case 'wheel': { v1.fromArray(n.axis).applyQuaternion(ORI[p.q.o]); ang = (v1.x > .1 || v1.z > .5 ? -1 : 1) * p.spin * rate; dy = -RIDE + clamp(p.comp, 0, .3) - (p.hs.y > .4 && D.wheel ? Math.max(0, p.hs.y - D.wheel.r) * .9 : 0); st = Math.abs(v1.x) > .5 || Math.abs(v1.z) > .5 ? -p.steer : 0; break; }
        case 'steer': ang = (D.wheel || D.water ? -p.steer : -v.ctl.steer) * (amp ?? 1); if (D.wheel) dy = -RIDE + clamp(p.comp, 0, .3); break;
        case 'spin': { let w: number; if (D.prop) w = 0; else if (D.engine) w = run ? 4 + v.rpm * 26 : 0; else if (D.wheel || D.joint) w = p.spinV; else if (D.weapon) w = busy ? 22 : 0; else w = busy || !D.act ? 9 : 0; if (D.prop) ang = p.spin * rate * (rate > 0 && Math.abs(rate) < 3 ? 1 : .4); else { N.ang += w * rate * dt; if (N.ang > 6283) N.ang -= 6283.185; ang = N.ang; } break; }
        case 'shake': { const k = D.engine ? (run && !v.empty ? .006 + .016 * v.load + (v.power < .6 ? .015 : 0) : 0) : busy ? .015 : 0; slide = Math.sin(this.t * (34 + v.rpm * 60) * rate + N.part) * k * (amp ? amp / .02 : 1); ang = 0; break; }
        case 'piston': if (n.stretch) { const tr = p.jg >= 0 ? travel(v, p) : D.joint?.kind === 'spring' ? p.x * .3 : 0; sc = Math.max(.2, (n.stretch + tr) / n.stretch); } else if (n.name === 'stage' && p.jg >= 0) slide = travel(v, p) * .5; else if (!D.engine) slide = (D.weapon ? Math.max(0, p.t) : D.water?.kind === 'anchor' ? (p.hook ? 1 : 0) : p.x) * (amp ?? .3); else slide = run ? Math.sin(this.t * (6 + v.rpm * 34) * rate) * (amp ?? .05) : 0; break;
        case 'joint': if (!D.joint) ang = clamp(v.ctl.up - (v.flying ? v.vel.y * .02 : 0), -1, 1) * (amp ?? .5); else if (p.jg >= 0 && v.grp[p.jg] && !v.grp[p.jg].dead) xf = p.jg; else if (D.joint.kind === 'spring') slide = p.x * .3; break;
        case 'fold': case 'open': { const k = p.x || (D.util?.kind === 'claw' ? (p.hook || busy ? 1 : 0) : !D.wing && !D.def && busy && !D.util ? 1 : 0); N.ang = lerp(N.ang, k, 1 - Math.exp(-dt * 10)); if (n.name === 'canopy' || n.name === 'bag') sc = -Math.max(.001, N.ang); else ang = N.ang * (amp ?? 1); break; }
        case 'bob': slide = (run ? Math.sin(this.t * 7 * rate + N.part) : 0) * (amp ?? .04) * (D.engine ? .4 + v.rpm : .6 + clamp(v.speed / 10)); break;
        case 'leg': ang = Math.sin(p.spin * 1.6 * rate + (N.bone & 1) * 3.1) * (amp ?? .5); dy = -RIDE + clamp(p.comp, 0, .3); break;
        case 'flag': ang = Math.sin(this.t * (5 + v.speed * .7) * rate) * (amp ?? .2) * clamp(.25 + v.speed / 14); break;
        case 'needle': ang = -clamp(v.speed / 45) * (amp ?? 3) + Math.sin(this.t * 30) * .02 * v.rpm; break;
        case 'swing': { if (D.weapon && p.hook) sc = -.0001; const s = spd * 0 + v.right.y * -1; N.ang = lerp(N.ang, s + Math.sin(this.t * 3.1) * .06 * clamp(v.speed / 5), .12); ang = N.ang * (amp ?? 1); break; }
      }
      this.nodeMat(N, D, p.q.o, this.cen[N.part], ang, slide, dy, st, sc); m1.premultiply(GM[xf]); const o = N.part * 16 + 12; this.put(N.bone, m1, this.data[o], this.data[o + 1], this.data[o + 2], this.data[o + 3]);
    }
    if (this.trim.length) { const r = v0.copy(this.acc).applyQuaternion(Q1.copy(v.grp[v.root.g].q).invert()); this.nx = lerp(this.nx, clamp(r.x * .05, -.6, .6), .2); this.nz = lerp(this.nz, clamp(-r.z * .05, -.6, .6), .2); for (const t of this.trim) { const p = v.parts[t.part]; const G = p && v.grp[p.g]; t.o.visible = !!p && p.alive && !G.dead; if (t.o.visible) { trimMatrix(t, t.o.matrix, this.nx, this.nz, this.t); t.o.matrix.premultiply(GM[p.g]); } } }
    this.tex.needsUpdate = true; this.folk(dt);
  }
  private folk(dt: number) {
    const v = this.v!; for (const [c, p] of this.seatOf) { const G = v.grp[p.g]; if (G.dead || v.ejected && c === this.driver || this.placeOf.has(c) && !p.alive) { c.group.visible = false; continue; } c.group.visible = !this.hideFolk; m1.compose(v0.copy(p.c), ORI[p.q.o], ONES).premultiply(GM[p.g]); const off = seatOff(p, this.placeOf.get(c) ?? (c === this.driver ? 0 : this.pax.indexOf(c) % (p.d.seat?.pax || 1))); m2.makeTranslation(off, SEATY[p.d.id] ?? -.12, SEATZ[p.d.id] ?? .08); m1.multiply(m2); m1.decompose(c.group.position, c.group.quaternion, v1); c.group.scale.setScalar(SEATK[p.d.id] ?? 1);
      const ax = v0.copy(v.vel).sub(this.lv); if (dt > 0) ax.divideScalar(dt); this.acc.lerp(ax.clampLength(0, 40), .12); if (c === this.driver) { c.steer = v.ctl.steer; c.speed = v.speed; } q0.copy(c.group.quaternion).invert(); c.lean.copy(this.acc).multiplyScalar(-.03).applyQuaternion(q0); const air = v.grounded < .05 && !v.flying && v.wetT <= 0 && v.airT > .5; const bad = v.wrecked || v.jolt > 14 || v.up.y < .1 || v.parts[0]?.fire > 0; this.fear = Math.max(0, this.fear - dt); if (bad) this.fear = 1.2; if (v.jolt > 9) this.fear = Math.max(this.fear, .7); if (this.joy > 0) this.joy -= dt; c.pose = this.joy > 0 ? 'cheer' : this.fear > .1 || (air && v.vel.y < -9) ? 'panic' : c === this.driver && p.d.seat?.driver ? 'drive' : 'sit'; c.mood = this.joy > 0 ? 'happy' : this.fear > 0 || air ? 'scared' : v.speed > 24 ? 'happy' : 'neutral'; c.update(dt); }
    this.lv.copy(v.vel);
  }
  private trim: Trim[] = []; private trimK = ''; private nx = 0; private nz = 0;
  private dress(d: Design) { const k = this.ghost ? '' : (d.cos ?? []).join() + (d.plate ?? '') + (d.cos?.length ? d.parts.map(q => q.id + q.p + q.o).join() : ''); if (k === this.trimK) return; this.trimK = k; disposeTrims(this.trim); this.trim = k ? trims(d) : []; for (const t of this.trim) this.group.add(t.o); }
  hideFolk = false; private lv = new T.Vector3(); private acc = new T.Vector3(); fear = 0; joy = 0;
  /** world position and direction of a part's effect points */
  fxAt(i: number, kind: string, out: { p: T.Vector3; d: T.Vector3 }[]) { const p = this.v!.parts[i]; const F = this.pieces[i].fx; let n = 0; for (const f of F) if (f.kind === kind) { const o = out[n] ?? (out[n] = { p: new T.Vector3(), d: new T.Vector3() }); this.v!.wp(p, v0.fromArray(f.p).applyQuaternion(ORI[p.q.o]).add(p.c), o.p); this.v!.wd(p, v0.fromArray(f.d).applyQuaternion(ORI[p.q.o]), o.d); n++; } return n; }
  dispose() { this.off(); disposeTrims(this.trim); this.group.removeFromParent(); this.solid.geometry.dispose(); this.glass?.geometry.dispose(); this.tex.dispose(); this.mat.dispose(); this.gmat.dispose(); this.depth.dispose(); this.driver?.dispose(); this.pax.forEach(c => c.dispose()); }
}
const GM: T.Matrix4[] = []; /** how far the moving side of a sliding joint has come out, measured rather than assumed */
function travel(v: Vehicle, p: PartRt) { const a = v.grp[p.g], b = v.grp[p.jg]; if (!b || b.dead || b.chunk !== a.chunk) return 0; TA.copy(p.c).applyQuaternion(b.q).add(b.p); TB.copy(p.c).applyQuaternion(a.q).add(a.p); return TA.sub(TB).length(); }
const SC = new T.Vector3(1, 1, 1), TA = new T.Vector3(), TB = new T.Vector3(); const MID0 = new T.Vector3(); const UP = new T.Vector3(0, 1, 0), Q1 = new T.Quaternion();
/** where the sitter's hips go, relative to the part's middle */
/** sealed seats: the sitter is drawn a little smaller, so that the hat stays under the glass */
const SEATK: Record<string, number> = { fishbowl: .66 };
/** one rendered picture of a design, for blueprint cards. Returns a data URL. */
export function thumbnail(r: T.WebGLRenderer, d: Design, px = 220): HTMLCanvasElement {
  const view = new VehicleView(d.cos?.some(c => c.startsWith('glow_')) ? { ...d, cos: d.cos.filter(c => !c.startsWith('glow_')) } : d); const sc = new T.Scene(); const sun = new T.DirectionalLight(0xfff0d0, 3.4); sun.position.set(-4, 8, -5); sc.add(sun, new T.HemisphereLight(0xcfe4ff, 0xa08a60, 1.7), view.group); const box = new T.Box3(); if (d.parts.length === 1) { const pm = partMesh(d.parts[0].id, d.parts[0].m); const add = (P: ArrayLike<number>, o: T.Vector3) => { for (let i = 0; i < P.length; i += 3) box.expandByPoint(TA.set(P[i], P[i + 1], P[i + 2]).add(o)); }; add((pm.base as any).p ?? (pm.base as any).ps, view.cen[0]); for (const n of pm.nodes) if (!(n.anim === 'open' && (n.name === 'canopy' || n.name === 'bag'))) add((n.g as any).p, TB.set(...n.pivot).add(view.cen[0])); } else d.parts.forEach((q, i) => { const s = PART[q.id].size; const h = Math.max(...s) * CELL * .42; box.expandByPoint(TA.copy(view.cen[i]).addScalar(h)); box.expandByPoint(TA.copy(view.cen[i]).addScalar(-h)); }); if (box.isEmpty()) box.expandByPoint(new T.Vector3()); const s = box.getBoundingSphere(new T.Sphere()); const cam = new T.PerspectiveCamera(28, 1.35, .1, 200); const D = s.radius / Math.sin(14 * Math.PI / 180) * .92; cam.position.set(s.center.x - D * .62, s.center.y + D * .42, s.center.z - D * .68); cam.lookAt(s.center);
  const w = Math.round(px * 1.35); const rt = new T.WebGLRenderTarget(w * 2, px * 2, { colorSpace: T.NoColorSpace }); const old = r.getRenderTarget(); const cc = new T.Color(); r.getClearColor(cc); const al = r.getClearAlpha(); r.setClearColor(0, 0); r.setRenderTarget(rt); r.clear(); const sh = r.shadowMap.enabled; const ac = r.autoClear; r.autoClear = true; r.shadowMap.enabled = false; r.render(sc, cam); r.shadowMap.enabled = sh; r.autoClear = ac; const buf = new Uint8Array(w * 2 * px * 2 * 4); r.readRenderTargetPixels(rt, 0, 0, w * 2, px * 2, buf); r.setRenderTarget(old); r.setClearColor(cc, al); rt.dispose(); view.dispose();
  const c = document.createElement('canvas'); c.width = w * 2; c.height = px * 2; const g = c.getContext('2d')!, im = g.createImageData(w * 2, px * 2); const e = (x: number) => { x /= 255; x = x * 1.15; return 255 * (x <= .0031308 ? 12.92 * x : 1.055 * Math.pow(Math.min(1, x), 1 / 2.4) - .055); }; for (let y = 0; y < px * 2; y++) for (let x = 0; x < w * 2; x++) { const i = ((px * 2 - 1 - y) * w * 2 + x) * 4, o = (y * w * 2 + x) * 4; im.data[o] = e(buf[i]); im.data[o + 1] = e(buf[i + 1]); im.data[o + 2] = e(buf[i + 2]); im.data[o + 3] = buf[i + 3]; } g.putImageData(im, 0, 0); return c;
}
void kc; void matColour;
