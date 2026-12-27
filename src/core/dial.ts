/** The dynamic speedometer. The dial is sized for the car, so flat out sits near two thirds of the way round, and it cannot be beaten:
 *  when something shoves the car past what the dial was made for, the red end gives way. The numbers there slide back and bigger ones climb in,
 *  so the needle strains deeper into the red, always moving, never reaching the end. Every mark stays true: the needle points at the speed it shows. */
const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x;
/** how far round the red starts; how far into the red the needle may ever get */
export const RED = .8, DEEP = .945;
export interface Mark { v: number; /** 0 to 1 along the dial */ f: number; /** 0 to 1: numbers fade as they crowd */ a: number; major: boolean; red: boolean }
const STEPS = [1, 2, 5, 10, 20, 30, 40, 50, 100, 200];
/** the tidiest dial nearest to 1.5 times the normal top speed: 4 to 9 numbers in round steps */
export function tidy(want: number): { top: number; step: number } { let b = { top: 10, step: 2 }, e = 9; for (const step of STEPS) for (let n = 4; n <= 9; n++) { const q = Math.abs(Math.log(n * step / Math.max(1, want))) + Math.abs(n - 6) * .004; if (q < e) { e = q; b = { top: n * step, step }; } } return b; }
export class Dial {
  top: number; step: number; /** where the red begins, in the player's units */ R: number; /** what the end of the dial reads now */ E: number; private hold = 0; /** needle, 0 to 1, with weight */ n = 0; private dn = 0;
  /** cruise: normal unboosted top speed in m/s (0 = no engine); per: player's units per m/s */
  constructor(public cruise: number, public per: number) { const t = tidy(1.5 * Math.max(cruise > 0 ? cruise : 14, 3) * per); this.top = this.E = t.top; this.step = t.step; this.R = t.top * RED; }
  /** what the end must read for the needle to sit where it should at this speed */
  end(v: number) { const w = this.top - this.R, x = (v - this.R) / w; if (x <= .5) return this.top; const m = DEEP - .5, u = (x - .5) / m; return this.R + (v - this.R) / (.5 + m * u / (u + 1)); }
  /** where a speed sits on the dial as it is now */
  at(v: number) { return v <= this.R ? Math.max(0, v) / this.top : RED + (1 - RED) * (v - this.R) / (this.E - this.R); }
  /** 0 at rest, towards 1 as the end stretches */
  get strain() { const x = this.E / this.top - 1; return x / (x + .6); }
  /** v in the player's units. The end gives way at once and relaxes slowly after a wait, so tapping a boost does not make it flicker. `aim` overrides the needle (the start-up sweep). */
  update(v: number, dt: number, aim?: number) {
    const e = this.end(v); if (e >= this.E) { this.E = e; if (e > this.top) this.hold = 1.1; } else if ((this.hold -= dt) < 0) { this.E += (e - this.E) * (1 - Math.exp(-dt * 1.7)); if (this.E - this.top < this.top * .002) this.E = this.top; }
    const want = aim ?? this.at(v); for (let k = Math.max(1, Math.ceil(dt * 120)), h = dt / k; k > 0; k--) { this.dn += ((want - this.n) * 210 - this.dn * 16) * h; this.n += this.dn * h; } if (this.n < 0) { this.n = 0; this.dn = Math.abs(this.dn) * .25; } if (this.n > .992) { this.n = .992; this.dn = Math.min(0, this.dn); }
  }
  /** what to print: fixed below the red; in the red, steps double as it stretches, with the crowded numbers fading out */
  marks(): Mark[] {
    const L: Mark[] = [], half = this.step / 2; for (let i = 0; i * half <= this.R + 1e-6; i++) L.push({ v: i * half, f: i * half / this.top, a: 1, major: i % 2 === 0, red: false });
    let s = this.step; while ((this.E - this.R) / s > 2.4) s *= 2; const fine = s > this.step ? clamp((2.4 * s - (this.E - this.R)) / s - .25) : 0; const q = s / 2, low = Math.floor(this.R / this.step + 1e-6) * this.step / this.top; for (let v = Math.floor(this.R / q + 1 + 1e-6) * q; v <= this.E + 1e-6; v += q) { const big = Math.abs(v / s - Math.round(v / s)) < 1e-6; const f = this.at(v), room = s > this.step ? clamp((f - low - .03) / .03) : 1; L.push({ v, f, a: (big ? 1 : fine) * room, major: big || fine > .02, red: true }); } return L;
  }
}
export { clamp as clamp01 };
