/** Builder for text-carrying, instanced vehicles: GB + lofts + a label atlas + per-vertex wheel/lamp flags. */
import { BufferAttribute, BufferGeometry, CanvasTexture, SRGBColorSpace, Texture } from 'three';
import { GB, M } from './kit';
import { Sk } from './characters_kit';
export interface Label { t: string; /** aspect: width / height */ w: number; h: number; bg: string; fg: string; font?: string; border?: string; /** second line, smaller */ s?: string; tilt?: number; pad?: number }
/** Packs labels into one canvas. Everything without a label samples a white corner. */
export class Atlas {
  rect: Record<string, number[]> = {}; tex: Texture | null = null;
  constructor(public defs: Record<string, Label>, public size = 1024) {
    let x = 40, y = 4, row = 0; for (const [k, d] of Object.entries(defs).sort((a, b) => b[1].h - a[1].h)) { if (x + d.w + 4 > size) { x = 4; y += row + 4; row = 0; } this.rect[k] = [x, y, d.w, d.h]; x += d.w + 4; row = Math.max(row, d.h); } if (y + row > size) console.warn('atlas overflow', y + row);
  }
  texture() {
    if (this.tex) return this.tex; if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = this.size; const g = c.getContext('2d')!, paint = () => {
      g.fillStyle = '#fff'; g.fillRect(0, 0, this.size, this.size); for (const [k, d] of Object.entries(this.defs)) {
        const [x, y, w, h] = this.rect[k]; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.fillStyle = d.bg; g.fillRect(x, y, w, h); if (d.border) { g.strokeStyle = d.border; const b = Math.max(3, h * .07); g.lineWidth = b; g.strokeRect(x + b * .8, y + b * .8, w - b * 1.6, h - b * 1.6); } g.translate(x + w / 2, y + h / 2); if (d.tilt) g.rotate(d.tilt); g.fillStyle = d.fg; g.textAlign = 'center'; g.textBaseline = 'middle'; const lines = d.t.split('|'), n = lines.length + (d.s ? .55 : 0), f = d.font ?? 'Lilita One', pad = d.pad ?? .1; let fs = h * (1 - pad * 1.6) / n * .96; g.font = `${fs}px '${f}', sans-serif`; for (const l of lines) fs = Math.min(fs, fs * w * (1 - pad) / g.measureText(l).width); let yy = -(n * fs * 1.0) / 2 + fs / 2; for (const l of lines) { g.font = `${fs}px '${f}', sans-serif`; g.fillText(l, 0, yy + fs * .04); yy += fs * 1.0; } if (d.s) { let q = Math.min(fs * .55, h * .3); g.font = `800 ${q}px Nunito, sans-serif`; q = Math.min(q, q * w * (1 - pad) / g.measureText(d.s).width); g.font = `800 ${q}px Nunito, sans-serif`; g.fillText(d.s, 0, yy - fs * .22); } g.restore();
      }
    }; paint(); const t = this.tex = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.flipY = false; t.anisotropy = 4; const F = (document as any).fonts; if (F?.load) Promise.all(["40px 'Lilita One'", "800 40px Nunito", "40px 'Permanent Marker'"].map(x => F.load(x))).then(() => { paint(); t.needsUpdate = true; }).catch(() => { }); return t;
  }
}
export class TB extends GB {
  uv: number[] = []; aw: number[] = []; fl = [0, 0, 0]; U: number[][] | null = null; ui = 0; /** boxes thinner than this lose their chamfer */ thin = .062;
  declare loft: Sk['loft']; declare blob: Sk['blob'];
  constructor(public atlas: Atlas) { super(); }
  fill(n: number) { const e = 12 / this.atlas.size; while (this.aw.length < n * 3) { this.aw.push(...this.fl); this.uv.push(e, e); } }
  /** small parts skip the chamfer: nobody sees it at 13 m/s */
  override box(w: number, h: number, d: number, x = 0, y = 0, z = 0, bev = .035, taper: [number, number] = [1, 1]) { return super.box(w, h, d, x, y, z, Math.min(w, h, d) < this.thin || w * h * d < .014 ? 0 : bev, taper); }
  /** flag following vertices: 1 = spins about X at (y, z), 2 = brake lamp, 3+ = caller's own */
  flag(f = 0, y = 0, z = 0) { this.fill(this.p.length / 3); this.fl = [y, z, f]; return this; }
  override v(x: number, y: number, z: number, nx: number, ny: number, nz: number, sh = 1) { this.fill(this.p.length / 3); const i = super.v(x, y, z, nx, ny, nz, sh); if (this.U) { const u = this.U[this.ui++ % 4]; this.aw.push(...this.fl); this.uv.push(u[0], u[1]); } else this.fill(i + 1); return i; }
  /** a printed label, centred at x,y,z, facing local +Z after rotation */
  label(k: string, w: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, mat: number = M.PLASTIC, h?: number) { const r = this.atlas.rect[k], s = this.atlas.size; if (!r) throw Error('no label ' + k); h ??= w * r[3] / r[2]; const a = (r[0] + 2) / s, b = (r[1] + 2) / s, c = (r[0] + r[2] - 2) / s, d = (r[1] + r[3] - 2) / s; this.in(x, y, z, rx, ry, rz, g => { this.col(0xffffff, mat); this.U = [[a, d], [c, d], [c, b], [a, b]]; this.ui = 0; g.quad([-w / 2, -h! / 2, 0], [w / 2, -h! / 2, 0], [w / 2, h! / 2, 0], [-w / 2, h! / 2, 0]); this.U = null; }); return this; }
  /** a label wrapped round a cone or cylinder about local Y, centred on azimuth az (0 = +X, PI/2 = +Z) */
  wrap(k: string, r0: number, r1: number, y0: number, y1: number, az: number, arc: number, n = 5, mat: number = M.PLASTIC) { const r = this.atlas.rect[k], s = this.atlas.size, a = (r[0] + 2) / s, b = (r[1] + 2) / s, c = (r[0] + r[2] - 2) / s, d = (r[1] + r[3] - 2) / s; this.col(0xffffff, mat); for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, A = az + arc * (.5 - t0), C = az + arc * (.5 - t1), u0 = a + (c - a) * t0, u1 = a + (c - a) * t1, P = (q: number, R: number, y: number) => [Math.cos(q) * R, y, Math.sin(q) * R]; this.U = [[u0, d], [u1, d], [u1, b], [u0, b]]; this.ui = 0; this.quad(P(A, r0, y0), P(C, r0, y0), P(C, r1, y1), P(A, r1, y1)); } this.U = null; return this; }
  geom(): BufferGeometry { this.fill(this.p.length / 3); const g = this.build(); g.setAttribute('uv', new BufferAttribute(new Float32Array(this.uv), 2)); g.setAttribute('aW', new BufferAttribute(new Float32Array(this.aw), 3)); return g; }
}
TB.prototype.loft = Sk.prototype.loft; TB.prototype.blob = Sk.prototype.blob;
