/** A minute-long flight over the town at four levels of detail, so a real computer can say what it can do. */
import * as T from 'three'; import type { Game } from './game'; import { knobs } from '../render/governor'; import { html } from './ui'; import { heightAt } from '../world/layout';
const LEVELS = [.22, .5, .75, 1], EACH = 13, SETTLE = 3;
/** low along the main streets, then up for the long view: the worst cases on purpose */
const PATH = new T.CatmullRomCurve3([[-250, 9, 150], [-120, 7, 60], [40, 9, 0], [180, 24, -120], [260, 60, -320], [40, 90, -420], [-260, 60, -260], [-420, 22, -40], [-380, 10, 110]].map(p => new T.Vector3(...p as [number, number, number])), true, 'centripetal');
interface Row { l: number; f: number[]; cpu: number; gpu: number; g: number; n: number; tris: number; draws: number; res: string }
export class Bench {
  private t = 0; private k = -1; rows: Row[] = []; private a = new T.Vector3(); private b = new T.Vector3(); private say: HTMLElement; private hour: number;
  constructor(private g: Game, private done: (text: string) => void) { this.say = html('benchsay', '', 'div'); document.body.append(this.say); this.hour = g.gfx.hour; g.gfx.hour = 13; }
  /** called with every frame's real length */
  frame(raw: number, cpu: number) {
    const g = this.g, x = g.gfx; if (raw > .5) return; this.t += raw; const k = Math.floor(this.t / (EACH + SETTLE)); if (k !== this.k) { this.k = k; if (k >= LEVELS.length) { this.end(); return; } const n = knobs(LEVELS[k], devicePixelRatio, innerWidth * innerHeight); x.apply(n); g.world.setDetail(n); g.tv.setDetail(n.folk); g.world.warm(400, x.cam.position); this.rows.push({ l: LEVELS[k], f: [], cpu: 0, gpu: 0, g: 0, n: 0, tris: 0, draws: 0, res: `${x.w}x${x.h}` }); }
    g.world.spare = 4; const r = this.rows[k], u = this.t - k * (EACH + SETTLE); this.say.textContent = `Testing this computer: ${Math.max(0, Math.ceil(LEVELS.length * (EACH + SETTLE) - this.t))} seconds left`; if (u < SETTLE) return; const i = x.r.info.render; r.f.push(raw * 1000); r.cpu += cpu; r.n++; r.tris = Math.max(r.tris, i.triangles); r.draws = Math.max(r.draws, i.calls); if (x.gpuNew) { r.gpu += x.gpuMs; r.g++; x.gpuNew = false; }
  }
  pose(c: T.PerspectiveCamera) { const u = (this.t % (EACH + SETTLE)) / (EACH + SETTLE); PATH.getPointAt(u, this.a); PATH.getPointAt((u + .035) % 1, this.b); this.a.y += Math.max(0, heightAt(this.g.L, this.a.x, this.a.z)); this.b.y += Math.max(0, heightAt(this.g.L, this.b.x, this.b.z)); c.position.copy(this.a); c.up.set(0, 1, 0); c.lookAt(this.b); c.updateMatrixWorld(); }
  stop() { this.say.remove(); this.g.gfx.hour = this.hour; this.g.bench = null; this.g.detail(true); }
  private end() { this.stop(); this.done(this.text()); }
  text() {
    const gl = this.g.gfx.r.getContext(), e = gl.getExtension('WEBGL_debug_renderer_info'); const gpu = e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : 'not reported'; const P = (f: number[], q: number) => { const s = [...f].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(s.length * q))] ?? 0; };
    return ['Roadunworthy picture test', `Graphics: ${gpu}`, `Screen: ${innerWidth}x${innerHeight} at ${devicePixelRatio}, about ${Math.round(1 / this.g.gov.refresh)} Hz, ${navigator.hardwareConcurrency ?? '?'} threads`, 'detail | drawn at | average fps | slowest 1% | graphics ms | processor ms | triangles | draws', ...this.rows.map(r => { const n = Math.max(1, r.f.length), av = r.f.reduce((a, b) => a + b, 0) / n; return `${Math.round(r.l * 100)}% | ${r.res} | ${(1000 / av).toFixed(1)} | ${P(r.f, .99).toFixed(1)} ms | ${r.g ? (r.gpu / r.g).toFixed(1) : '-'} | ${(r.cpu / n).toFixed(1)} | ${(r.tris / 1e6).toFixed(2)}M | ${r.draws}`; }), `Automatic picture had settled at ${Math.round(this.g.gov.level * 100)}%`].join('\n');
  }
}
