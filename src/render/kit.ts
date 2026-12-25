/** Geometry kit: every mesh in the game is made from these chunky, chamfered, vertex-coloured pieces so everything looks like one toy box.
 *  Colour alpha carries the surface code (see M). */
import { BufferGeometry, BufferAttribute, Matrix4, Vector3, Matrix3, Euler, Quaternion } from 'three';
/** Surface codes. PAINT is replaced by the vehicle's paint colour when a vehicle mesh is assembled. */
export const M = { MATTE: 0, PLASTIC: 1, METAL: 2, CHROME: 3, RUBBER: 4, GLASS: 5, GLOW: 6, PAINT: 7, WOOD: 8, CLOTH: 9, LEAF: 10, NIGHTGLOW: 11, GROUND: 12, PAINT2: 13 } as const;
const _v = new Vector3(), _n = new Vector3(), _e = new Euler(), _q = new Quaternion(), _s = new Vector3(), _p = new Vector3();
export const hex = (h: number) => [(h >> 16 & 255), (h >> 8 & 255), h & 255];
const lin = new Float32Array(256).map((_, i) => { const c = i / 255; return 255 * (c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4)); });
export class GB {
  p: number[] = []; n: number[] = []; c: number[] = []; ix: number[] = [];
  m = new Matrix4(); nm = new Matrix3(); st: Matrix4[] = []; flip = false; /** draws nothing while set */ mute = false;
  r = 200; g = 200; b = 200; a = 0; warp: ((v: Vector3) => void) | null = null;
  /** set current colour (sRGB hex) and surface code */
  col(h: number, mat?: number) { this.r = h >> 16 & 255; this.g = h >> 8 & 255; this.b = h & 255; if (mat !== undefined) this.a = mat; return this; }
  mat(mat: number) { this.a = mat; return this; }
  push() { this.st.push(this.m.clone()); return this; }
  pop() { this.m.copy(this.st.pop()!); this.up(); return this; }
  up() { this.nm.getNormalMatrix(this.m); this.flip = this.m.determinant() < 0; return this; }
  /** translate, then rotate (XYZ euler radians), then scale: applies to everything until pop() */
  at(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s: number | [number, number, number] = 1) { _q.setFromEuler(_e.set(rx, ry, rz)); if (typeof s === 'number') _s.set(s, s, s); else _s.set(...s); this.m.multiply(new Matrix4().compose(_p.set(x, y, z), _q, _s)); return this.up(); }
  /** run fn in a local transform */
  in(x: number, y: number, z: number, rx: number, ry: number, rz: number, fn: (g: GB) => void, s: number | [number, number, number] = 1) { this.push().at(x, y, z, rx, ry, rz, s); fn(this); return this.pop(); }
  /** shade: multiplies colour (use for baked AO / edge wear) */
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, shade = 1) {
    _v.set(x, y, z).applyMatrix4(this.m); if (this.warp) this.warp(_v); _n.set(nx, ny, nz).applyMatrix3(this.nm).normalize();
    this.p.push(_v.x, _v.y, _v.z); this.n.push(_n.x, _n.y, _n.z);
    this.c.push(Math.min(255, this.r * shade), Math.min(255, this.g * shade), Math.min(255, this.b * shade), this.a);
    return this.p.length / 3 - 1;
  }
  tri(a: number, b: number, c: number) { if (this.mute) return this; if (this.flip) this.ix.push(a, c, b); else this.ix.push(a, b, c); return this; }
  quadI(a: number, b: number, c: number, d: number) { return this.tri(a, b, c).tri(a, c, d); }
  /** flat quad from 4 points (counter-clockwise seen from the front) */
  quad(a: number[], b: number[], c: number[], d: number[], sh = 1) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const i = [a, b, c, d].map(q => this.v(q[0], q[1], q[2], nx, ny, nz, sh)); return this.quadI(i[0], i[1], i[2], i[3]); }
  tri3(a: number[], b: number[], c: number[], sh = 1) { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = c[0] - a[0], wy = c[1] - a[1], wz = c[2] - a[2]; const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx; const i = [a, b, c].map(q => this.v(q[0], q[1], q[2], nx, ny, nz, sh)); return this.tri(i[0], i[1], i[2]); }
  /** chamfered box centred at x,y,z. taper: [x,z] scale of the top face. Edges are baked a little lighter (toy-plastic wear). */
  box(w: number, h: number, d: number, x = 0, y = 0, z = 0, bev = .035, taper: [number, number] = [1, 1]) {
    w /= 2; h /= 2; d /= 2; const b = Math.min(bev, w * .49, h * .49, d * .49);
    const P = (sx: number, sy: number, sz: number, ax: number) => { const tx = sy > 0 ? taper[0] : 1, tz = sy > 0 ? taper[1] : 1; return [x + sx * (w - (ax === 0 ? 0 : b)) * tx, y + sy * (h - (ax === 1 ? 0 : b)), z + sz * (d - (ax === 2 ? 0 : b)) * tz]; };
    const E = 1.13;
    if (b <= .001) { this.poly6(P); return this; }
    this.poly6(P);
    for (const s of [-1, 1]) for (const t of [-1, 1]) { // edges
      this.edge(P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2), 0, s, t, E); this.edge(P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2), s, 0, t, E); this.edge(P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1), s, t, 0, E);
      for (const q of [-1, 1]) { const A = P(s, t, q, 0), B = P(s, t, q, 1), C = P(s, t, q, 2); const i = this.v(A[0], A[1], A[2], s, t, q, E), j = this.v(B[0], B[1], B[2], s, t, q, E), k = this.v(C[0], C[1], C[2], s, t, q, E); s * t * q > 0 ? this.tri(i, j, k) : this.tri(i, k, j); }
    }
    return this;
  }
  private edge(a: number[], b: number[], c: number[], d: number[], nx: number, ny: number, nz: number, sh: number) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], wx = d[0] - a[0], wy = d[1] - a[1], wz = d[2] - a[2]; const f = (uy * wz - uz * wy) * nx + (uz * wx - ux * wz) * ny + (ux * wy - uy * wx) * nz;
    const i = [a, b, c, d].map(q => this.v(q[0], q[1], q[2], nx, ny, nz, sh)); f > 0 ? this.quadI(i[0], i[1], i[2], i[3]) : this.quadI(i[0], i[3], i[2], i[1]);
  }
  private poly6(P: (a: number, b: number, c: number, ax: number) => number[]) {
    for (const s of [-1, 1]) {
      const f = (q: number[][]) => s > 0 ? this.quad(q[0], q[1], q[2], q[3]) : this.quad(q[3], q[2], q[1], q[0]);
      f([P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)]); f([P(-1, s, -1, 1), P(-1, s, 1, 1), P(1, s, 1, 1), P(1, s, -1, 1)]); f([P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)]);
    }
  }
  /** surface of revolution around local Y. prof = [[radius,y],...] bottom to top. smooth=false gives faceted-by-ring hard edges. */
  lathe(prof: number[][], seg = 14, x = 0, y = 0, z = 0, smooth = false, arc = Math.PI * 2) {
    for (let k = 0; k < prof.length - 1; k++) {
      const [r0, y0] = prof[k], [r1, y1] = prof[k + 1]; let ny = r0 - r1, nr = y1 - y0; const L = Math.hypot(ny, nr) || 1; ny /= L; nr /= L;
      const nk = (i: number) => { const a = prof[Math.max(0, i - 1)], b = prof[Math.min(prof.length - 1, i + 1)]; const e = Math.hypot(a[0] - b[0], b[1] - a[1]) || 1; return [(b[1] - a[1]) / e, (a[0] - b[0]) / e]; };
      const [n0r, n0y] = smooth ? nk(k) : [nr, ny], [n1r, n1y] = smooth ? nk(k + 1) : [nr, ny]; let pa = -1, pb = -1;
      for (let i = 0; i <= seg; i++) { const t = i / seg * arc, c = Math.cos(t), s = Math.sin(t); const a = this.v(x + c * r0, y + y0, z + s * r0, c * n0r, n0y, s * n0r), b = this.v(x + c * r1, y + y1, z + s * r1, c * n1r, n1y, s * n1r); if (i) { if (r0 > 1e-5) this.tri(pa, b, a); if (r1 > 1e-5) this.tri(pa, pb, b); } pa = a; pb = b; }
    }
    return this;
  }
  /** chamfered cylinder. axis 'x'|'y'|'z' */
  cyl(r: number, h: number, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 14, bev = .025, r2 = r) { const b = Math.min(bev, r * .4, h * .4); return this.in(x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0, g => g.lathe([[0, -h / 2], [r - b, -h / 2], [r, -h / 2 + b], [r2, h / 2 - b], [Math.max(0, r2 - b), h / 2], [0, h / 2]], seg)); }
  /** hollow tube along axis */
  pipe(ro: number, ri: number, h: number, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 14) { return this.in(x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0, g => g.lathe([[ri, -h / 2], [ro, -h / 2], [ro, h / 2], [ri, h / 2], [ri, -h / 2]], seg)); }
  sphere(r: number, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1, seg = 12, rings = 8, from = -Math.PI / 2, to = Math.PI / 2) { const pr: number[][] = []; for (let i = 0; i <= rings; i++) { const t = from + (to - from) * i / rings; pr.push([Math.max(0, Math.cos(t) * r), Math.sin(t) * r]); } return this.in(x, y, z, 0, 0, 0, g => g.lathe(pr, seg, 0, 0, 0, true), [sx, sy, sz]); }
  torus(R: number, r: number, x = 0, y = 0, z = 0, axis: 'x' | 'y' | 'z' = 'y', seg = 16, s2 = 8, arc = Math.PI * 2) {
    return this.in(x, y, z, axis === 'z' ? Math.PI / 2 : 0, 0, axis === 'x' ? -Math.PI / 2 : 0, g => { const id: number[][] = []; for (let i = 0; i <= seg; i++) { const t = i / seg * arc; id[i] = []; for (let j = 0; j <= s2; j++) { const u = j / s2 * Math.PI * 2, c = Math.cos(u), s = Math.sin(u); id[i][j] = g.v(Math.cos(t) * (R + r * c), r * s, Math.sin(t) * (R + r * c), Math.cos(t) * c, s, Math.sin(t) * c); } } for (let i = 0; i < seg; i++) for (let j = 0; j < s2; j++) g.quadI(id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]); });
  }
  /** round tube through points */
  tube(pts: number[][], r: number, seg = 7, closed = false) { if (this.mute) return this;
    const n = pts.length, V = pts.map(p => new Vector3(p[0], p[1], p[2])), id: number[][] = []; const up = new Vector3(0, 1, 0); let N = new Vector3();
    for (let i = 0; i < n; i++) { const T = V[Math.min(n - 1, i + 1)].clone().sub(V[Math.max(0, i - 1)]).normalize(); if (closed && (i === 0 || i === n - 1)) T.copy(V[1]).sub(V[n - 2]).normalize(); if (i === 0) { N.crossVectors(T, Math.abs(T.y) > .9 ? new Vector3(1, 0, 0) : up).normalize(); } else N.addScaledVector(T, -N.dot(T)).normalize(); const B = new Vector3().crossVectors(T, N); id[i] = []; for (let j = 0; j <= seg; j++) { const u = j / seg * Math.PI * 2, c = Math.cos(u), s = Math.sin(u), nx = N.x * c + B.x * s, ny = N.y * c + B.y * s, nz = N.z * c + B.z * s; id[i][j] = this.v(V[i].x + nx * r, V[i].y + ny * r, V[i].z + nz * r, nx, ny, nz); } }
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) this.quadI(id[i][j], id[i][j + 1], id[i + 1][j + 1], id[i + 1][j]);
    if (!closed) for (const e of [0, n - 1]) { const T = V[Math.min(n - 1, e + 1)].clone().sub(V[Math.max(0, e - 1)]).normalize().multiplyScalar(e ? 1 : -1); const c = this.v(V[e].x, V[e].y, V[e].z, T.x, T.y, T.z); const ring = id[e].map((_, j) => { const k = id[e][j]; this.p.push(this.p[k * 3], this.p[k * 3 + 1], this.p[k * 3 + 2]); const q = c; this.n.push(this.n[q * 3], this.n[q * 3 + 1], this.n[q * 3 + 2]); this.c.push(this.c[k * 4], this.c[k * 4 + 1], this.c[k * 4 + 2], this.c[k * 4 + 3]); return this.p.length / 3 - 1; }); for (let j = 0; j < seg; j++) e ? this.ix.push(c, ring[j], ring[j + 1]) : this.ix.push(c, ring[j + 1], ring[j]); }
    return this;
  }
  /** straight rod between two points */
  rod(a: number[], b: number[], r: number, seg = 7) { return this.tube([a, b], r, seg); }
  /** extrude a convex/simple 2D outline [[x,y]..] (counter-clockwise) along Z, centred, with chamfer */
  extrude(o: number[][], d: number, bev = .02, x = 0, y = 0, z = 0) {
    let cx = 0, cy = 0; for (const q of o) { cx += q[0]; cy += q[1]; } cx /= o.length; cy /= o.length; const n = o.length, h = d / 2;
    const inset = o.map((q, i) => { const a = o[(i + n - 1) % n], c = o[(i + 1) % n]; let ax = q[1] - a[1], ay = a[0] - q[0], bx = c[1] - q[1], by = q[0] - c[0]; const la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1; ax /= la; ay /= la; bx /= lb; by /= lb; const k = 1 / Math.max(.35, 1 + ax * bx + ay * by); return [q[0] - (ax + bx) * bev * k, q[1] - (ay + by) * bev * k]; });
    return this.in(x, y, z, 0, 0, 0, g => {
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = o[i], B = o[j]; g.quad([A[0], A[1], h - bev], [A[0], A[1], -h + bev], [B[0], B[1], -h + bev], [B[0], B[1], h - bev]); if (bev > 0) { const a = inset[i], b = inset[j]; g.quad([a[0], a[1], h], [A[0], A[1], h - bev], [B[0], B[1], h - bev], [b[0], b[1], h], 1.13); g.quad([b[0], b[1], -h], [B[0], B[1], -h + bev], [A[0], A[1], -h + bev], [a[0], a[1], -h], 1.13); } }
      for (let i = 1; i < n - 1; i++) { const a = inset[0], b = inset[i], c = inset[i + 1]; g.tri3([a[0], a[1], h], [b[0], b[1], h], [c[0], c[1], h]); g.tri3([a[0], a[1], -h], [c[0], c[1], -h], [b[0], b[1], -h]); }
    });
  }
  /** puffy blob: sphere with lumps, for clouds and foliage */
  puff(r: number, x: number, y: number, z: number, seed = 1, lump = .16, seg = 9, rings = 6, sy = .85) {
    const id: number[][] = [], h = (i: number, j: number) => { const s = Math.sin(i * 127.1 + j * 311.7 + seed * 74.7) * 43758.5453; return s - Math.floor(s); };
    for (let i = 0; i <= rings; i++) { id[i] = []; const t = -Math.PI / 2 + Math.PI * i / rings; for (let j = 0; j <= seg; j++) { const u = j / seg * Math.PI * 2, k = r * (1 + lump * ((i === 0 || i === rings ? .5 : h(i, j % seg)) * 2 - 1)), c = Math.cos(t), nx = c * Math.cos(u), ny = Math.sin(t), nz = c * Math.sin(u); id[i][j] = this.v(x + nx * k, y + ny * k * sy, z + nz * k, nx, ny, nz, .72 + .34 * (ny * .5 + .5)); } }
    for (let i = 0; i < rings; i++) for (let j = 0; j < seg; j++) this.quadI(id[i][j], id[i + 1][j], id[i + 1][j + 1], id[i][j + 1]);
    return this;
  }
  get tris() { return this.ix.length / 3; }
  add(o: GB) { const b = this.p.length / 3; for (let i = 0; i < o.p.length; i += 3) { const k = i / 3 * 4; this.r = o.c[k]; this.g = o.c[k + 1]; this.b = o.c[k + 2]; this.a = o.c[k + 3]; this.v(o.p[i], o.p[i + 1], o.p[i + 2], o.n[i], o.n[i + 1], o.n[i + 2]); } for (let i = 0; i < o.ix.length; i += 3) this.tri(b + o.ix[i], b + o.ix[i + 1], b + o.ix[i + 2]); return this; }
  build(): BufferGeometry {
    const G = new BufferGeometry(), nv = this.p.length / 3; const c = new Uint8Array(nv * 4); for (let i = 0; i < nv * 4; i += 4) { c[i] = this.c[i]; c[i + 1] = this.c[i + 1]; c[i + 2] = this.c[i + 2]; c[i + 3] = Math.round(this.c[i + 3] * 16); }
    const n = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { n[i * 4] = this.n[i * 3] * 127; n[i * 4 + 1] = this.n[i * 3 + 1] * 127; n[i * 4 + 2] = this.n[i * 3 + 2] * 127; }
    G.setAttribute('position', new BufferAttribute(new Float32Array(this.p), 3)); G.setAttribute('normal', new BufferAttribute(n, 4, true)); G.setAttribute('color', new BufferAttribute(c, 4, true)); G.setIndex(nv > 65535 ? new BufferAttribute(new Uint32Array(this.ix), 1) : new BufferAttribute(new Uint16Array(this.ix), 1)); return G;
  }
}
