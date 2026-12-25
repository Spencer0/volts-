/** Finds the best picture this computer can draw at a steady frame rate, and keeps finding it.
 *  One number, `level` (0..1), stands for the whole picture; `knobs` turns it into distances, shadows and sharpness.
 *  Nothing in here touches WebGL, so bots/governor.ts can run it against made-up computers. */
import { clamp, lerp } from '../core/math';
export interface Knobs { /** drawn pixels per screen pixel, along one side */ res: number; /** full models reach this far, metres */ near: number; /** props and fine ground, 1 = as first shipped */ reach: number; /** detailed cars and people, metres */ folk: number; shadowR: number; shadowMap: number; /** particles */ fx: number; grass: number }
/** straight lines between points */
const curve = (p: [number, number][], x: number) => { if (x <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (x <= p[i][0]) return lerp(p[i - 1][1], p[i][1], (x - p[i - 1][0]) / (p[i][0] - p[i - 1][0])); return p[p.length - 1][1]; };
/** The town is 2.4 km wide. By .7 every building in it is a full model; blur is the last thing given up and the first got back. */
export function knobs(l: number, dpr = 1, pixels = 2e6): Knobs {
  const top = Math.min(Math.max(1.5, Math.min(dpr, 2)), Math.max(1, Math.sqrt(9e6 / pixels))); const q = (x: number, s: number) => Math.round(x / s) * s;
  return { res: q(curve([[0, .55], [.22, 1], [.72, 1], [1, top]], l), .1), near: q(curve([[0, 90], [.22, 165], [.45, 520], [.7, 2600]], l), 5), reach: curve([[0, .55], [.22, 1], [.5, 2], [.85, 5]], l), folk: curve([[0, 45], [.22, 70], [.6, 160], [1, 320]], l), shadowR: q(curve([[0, 40], [.22, 60], [.6, 95], [1, 170]], l), 5), shadowMap: l < .12 ? 1024 : l < .5 ? 2048 : 4096, fx: curve([[0, .5], [.3, 1], [1, 1.5]], l), grass: curve([[0, .4], [.3, 1], [.9, 3]], l) };
}
export const PRESET = [.08, .22, .5, 1];
export class Governor {
  level = .4; auto = true; /** frames a second to hold; 0 = whatever the screen does */ goal = 60;
  /** seconds a refresh takes on this screen, worked out from the frames */ refresh = 1 / 60; load = 0; why = 'starting'; changes = 0; late = 0;
  private ring = new Float32Array(90).fill(1 / 60); private lates = new Uint8Array(45); private n = 0; private t = 0; private calm = 0; private wait = 0; private roof = 1; private roofT = 0; private backoff = 12; private mark = 9; private run = 0; private cpu = 0; private gpu = -1; private sorted = new Float32Array(90);
  /** how long one frame may take: a whole number of refreshes, no slower than the goal */
  get budget() { const g = this.goal ? 1 / this.goal : this.refresh; return this.refresh * Math.max(1, Math.floor(g / this.refresh + .12)); }
  set(level: number) { this.level = clamp(level); this.calm = 0; this.wait = 1; this.roof = 1; this.lates.fill(0); }
  /** a stretch that says nothing about the computer: loading, a hidden tab, a menu being built */
  skip(sec = .7) { this.wait = Math.max(this.wait, sec); this.lates.fill(0); this.calm = 0; }
  /** raw = seconds since the last frame, cpu and gpu = milliseconds of work (gpu -1 when the browser will not say). True when the level moved. */
  frame(raw: number, cpu: number, gpu = -1): boolean {
    if (raw > .25) { this.skip(1); return false; } this.t += raw; const i = this.n++; this.ring[i % 90] = raw;
    if (this.n % 45 === 0) { const s = this.sorted; s.set(this.ring); s.sort(); /* a quick frame often follows a slow one, so look a little way up the list */ const r = s[18]; if (r > .003 && r < 1 / 45) this.refresh = lerp(this.refresh, r, Math.abs(r - this.refresh) > .002 ? .5 : .1); }
    const B = this.budget; this.cpu = lerp(this.cpu, cpu, .06); if (gpu >= 0) this.gpu = this.gpu < 0 ? gpu : lerp(this.gpu, gpu, .12); this.load = Math.max(this.cpu, this.gpu) / 1000 / B;
    /* late means a whole refresh was missed; a lone hitch is not the picture's fault and is outvoted */ this.lates[i % 45] = raw > B + this.refresh * .5 ? 1 : 0; let k = 0; for (let j = 0; j < 45; j++) k += this.lates[j]; this.late = k / 45;
    if (this.roofT > 0) { this.roofT -= raw; if (this.roofT <= 0 && this.roof < 1) { /* lift the lid a little at a time */ this.roof = Math.min(1, this.roof + .04); this.roofT = 2; } } if (!this.auto) return false; if (this.wait > 0) { this.wait -= raw; return false; }
    if (this.late >= (this.load > 1.5 || this.run ? .1 : .2)) return this.move(this.level - clamp((.05 + this.late * .1 + Math.max(0, this.load - 1) * .15) * (1 + this.run), .05, this.load > 1.5 ? .45 : .3), 'slow frames', true);
    if (this.gpu >= 0 && this.load > .94) return this.move(this.level - .03, 'nearly full', true);
    this.calm = this.late <= .05 ? this.calm + raw : 0; if (this.calm > 1) this.run = 0; const known = this.gpu >= 0; if (this.level >= 1) { this.why = 'flat out'; return false; } if (known && this.gpu / 1000 / B > .76 || this.cpu / 1000 / B > .88) { this.why = 'holding'; return false; }
    if (this.calm < (known ? .5 : 1)) return false; if (this.level >= this.roof - .001) { this.why = 'holding'; return false; }
    return this.move(Math.min(this.roof, this.level + (known ? clamp((.8 - this.gpu / 1000 / B) * .12, .01, .06) : .025)), 'room to spare', false);
  }
  private move(to: number, why: string, down: boolean) {
    to = clamp(to); if (to === this.level) return false; if (down) { /* remember where it broke, and leave longer between tries each time it breaks there */ this.backoff = Math.abs(this.mark - this.level) < .07 ? Math.min(240, this.backoff * 2) : 12; if (!this.run) this.mark = this.level; this.run++; this.roof = Math.max(.02, this.level - .035); this.roofT = this.backoff; }
    this.level = to; this.why = why; this.changes++; this.calm = 0; this.wait = down ? .35 : .1; this.lates.fill(0); return true;
  }
}
