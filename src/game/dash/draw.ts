/** Shared drawing tools for the dashboards: tracks (a dial is a track, straight or curved), icons, text. Everything is in design units; the canvas is scaled to the screen, so it is sharp anywhere. */
export type C = CanvasRenderingContext2D; export interface Box { x: number; y: number; w: number; h: number }
export const clamp = (x: number, a = 0, b = 1) => x < a ? a : x > b ? b : x, lerp = (a: number, b: number, t: number) => a + (b - a) * t, TAU = Math.PI * 2, RAD = Math.PI / 180;
export const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
/** 0 to 1, the same every time for the same number */
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 3.7) * 43758.5453; return s - Math.floor(s); };
/** back-out ease: overshoots a little and settles */
export const back = (t: number, k = 1.7) => { t = clamp(t) - 1; return 1 + (k + 1) * t * t * t + k * t * t; };
/** where a reading sits on an instrument: 0 at the start, 1 at the end, `off` units outwards */
export interface Track { at(f: number, off: number): [number, number]; out(f: number): number; arc?: { x: number; y: number; r: number; a0: number; a1: number }; line?: { x0: number; y: number; x1: number }; len: number }
export const arcT = (x: number, y: number, r: number, d0: number, d1: number): Track => { const a0 = d0 * RAD, a1 = d1 * RAD; return { at: (f, o) => { const a = lerp(a0, a1, f); return [x + (r + o) * Math.cos(a), y + (r + o) * Math.sin(a)]; }, out: f => lerp(a0, a1, f), arc: { x, y, r, a0, a1 }, len: r * Math.abs(a1 - a0) }; };
/** a straight dial. Outwards is down, so numbers stand on the line and the red end sags under strain */
export const lineT = (x0: number, x1: number, y: number): Track => ({ at: (f, o) => [lerp(x0, x1, f), y + o], out: () => Math.PI / 2, line: { x0, y, x1 }, len: x1 - x0 });
/** a filled band along a track between two offsets; `bulge` pushes the outer edge out */
export function band(c: C, T: Track, f0: number, f1: number, i: number, o: number, bulge?: (f: number) => number) { const n = Math.max(2, Math.ceil(Math.abs(f1 - f0) * T.len / 7)); c.beginPath(); for (let k = 0; k <= n; k++) { const f = lerp(f0, f1, k / n), p = T.at(f, o + (bulge?.(f) ?? 0)); k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); } for (let k = n; k >= 0; k--) { const f = lerp(f0, f1, k / n), p = T.at(f, i); c.lineTo(p[0], p[1]); } c.closePath(); }
export const seg = (c: C, T: Track, f: number, i: number, o: number) => { const a = T.at(f, i), b = T.at(f, o); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); };
export const rr = (c: C, x: number, y: number, w: number, h: number, r: number | number[]) => { c.beginPath(); c.roundRect(x, y, Math.max(0, w), Math.max(0, h), r); };
export const circ = (c: C, x: number, y: number, r: number) => { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, TAU); };
export function text(c: C, s: string, x: number, y: number, font: string, fill: string | CanvasGradient, o: { a?: CanvasTextAlign; line?: string; lw?: number; b?: CanvasTextBaseline } = {}) { c.font = font; c.textAlign = o.a ?? 'center'; c.textBaseline = o.b ?? 'middle'; c.lineJoin = 'round'; if (o.line) { c.strokeStyle = o.line; c.lineWidth = o.lw ?? 5; c.strokeText(s, x, y); } c.fillStyle = fill; c.fillText(s, x, y); }
export const grad = (c: C, x0: number, y0: number, x1: number, y1: number, s: (string | number)[]) => { const g = c.createLinearGradient(x0, y0, x1, y1); for (let i = 0; i < s.length; i += 2) g.addColorStop(s[i] as number, s[i + 1] as string); return g; };
export const radial = (c: C, x: number, y: number, r0: number, r1: number, s: (string | number)[]) => { const g = c.createRadialGradient(x, y, r0, x, y, r1); for (let i = 0; i < s.length; i += 2) g.addColorStop(s[i] as number, s[i + 1] as string); return g; };
/** #rrggbb and an opacity */
export const al = (hex: string, a: number) => hex + Math.round(clamp(a) * 255).toString(16).padStart(2, '0');
/** soft light behind something lit. Drawn as a gradient, which costs far less than a canvas shadow */
export function glow(c: C, x: number, y: number, r: number, hex: string, a: number) { if (a < .01) return; c.fillStyle = radial(c, x, y, 0, r, [0, al(hex, a), .45, al(hex, a * .38), 1, al(hex, 0)]); c.fillRect(x - r, y - r, r * 2, r * 2); }
// ---- icons, as lines on a 24 by 24 square, so that each style can stamp them, bend them or draw them badly
type Line = [pts: number[], closed: boolean]; const ring = (x: number, y: number, r: number, n = 22): Line => [Array.from({ length: n * 2 }, (_, i) => i % 2 ? y + r * Math.sin((i >> 1) / n * TAU) : x + r * Math.cos((i >> 1) / n * TAU)), true];
export interface Icon { /** solid shapes; holes are cut where they overlap */ solid: Line[]; lines: Line[] }
export const ICONS: Record<string, Icon> = {
  gas: { solid: [[[4, 3.4, 4.8, 2.4, 13.2, 2.4, 14, 3.4, 14, 20, 15.4, 20, 15.4, 22.2, 2.6, 22.2, 2.6, 20, 4, 20], true], [[6.2, 4.8, 11.8, 4.8, 11.8, 9.8, 6.2, 9.8], true]], lines: [[[14, 12, 16.6, 12, 17.4, 12.9, 17.4, 17.3, 18.6, 18.6, 20, 17.6, 20.4, 16.6, 20.4, 8.6, 17.2, 4.8], false]] },
  check: { solid: [[[7.4, 7.4, 9.7, 7.4, 9.7, 5.8, 7.4, 5.8, 7.4, 3.6, 15, 3.6, 15, 5.8, 12.7, 5.8, 12.7, 7.4, 15.6, 7.4, 17.9, 9.8, 17.9, 11.4, 19.3, 11.4, 19.3, 9.4, 22.4, 9.4, 22.4, 18.4, 19.3, 18.4, 19.3, 16.4, 17.9, 16.4, 17.9, 19.6, 10, 19.6, 7.4, 17, 5, 17, 5, 13.9, 3.6, 13.9, 3.6, 17, 1.4, 17, 1.4, 8.6, 3.6, 8.6, 3.6, 11.6, 5, 11.6, 5, 9.6], true]], lines: [] },
  tire: { solid: [ring(12, 12, 10.6), ring(12, 12, 7)], lines: [[[7.4, 7.4, 16.6, 16.6], false], [[16.6, 7.4, 7.4, 16.6], false]] },
  charge: { solid: [[[1.6, 7, 4, 7, 4, 4.6, 8, 4.6, 8, 7, 16, 7, 16, 4.6, 20, 4.6, 20, 7, 22.4, 7, 22.4, 19.6, 1.6, 19.6], true], [[13, 8.6, 7.6, 14.2, 11.2, 14.2, 10.2, 18.2, 16.2, 12.4, 12.4, 12.4], true]], lines: [] },
  hurt: { solid: [[[6.7, 2.8, 17.3, 2.8, 22.6, 12, 17.3, 21.2, 6.7, 21.2, 1.4, 12], true], ring(12, 12, 4.4)], lines: [] },
  heat: { solid: [[[12.6, 1.4, 14.2, 6.2, 18.4, 10.2, 19.6, 15, 17.6, 19.8, 13.8, 22.4, 9.6, 22.4, 5.8, 19.6, 4.4, 15, 6, 10.6, 8, 12.6, 9.4, 6.4], true], [[12, 13, 14.6, 16.6, 13.8, 20, 10.4, 20, 9.4, 16.6], true]], lines: [] },
  nitro: { solid: [[[13.8, 1.2, 4, 13.6, 10.6, 13.6, 8.6, 22.8, 20, 9.6, 13, 9.6], true]], lines: [] },
};
/** draw an icon centred at x,y, `s` units across */
export function icon(c: C, id: string, x: number, y: number, s: number, col: string, wob?: (i: number) => number) { const I = ICONS[id], k = s / 24, W = wob ?? (() => 0); let n = 0; const run = ([p, z]: Line) => { for (let i = 0; i < p.length; i += 2) { const X = x + (p[i] - 12 + W(n++)) * k, Y = y + (p[i + 1] - 12 + W(n++)) * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } if (z) c.closePath(); }; c.beginPath(); I.solid.forEach(run); c.fillStyle = col; c.fill('evenodd'); if (I.lines.length) { c.beginPath(); I.lines.forEach(run); c.strokeStyle = col; c.lineWidth = 2 * k; c.lineCap = c.lineJoin = 'round'; c.stroke(); } }
/** the outline of an icon only, for pens */
export function iconLines(c: C, id: string, x: number, y: number, s: number, wob: (i: number) => number) { const I = ICONS[id], k = s / 24; let n = 0; c.beginPath(); for (const [p, z] of [...I.solid, ...I.lines]) { for (let i = 0; i < p.length; i += 2) { const X = x + (p[i] - 12 + wob(n++)) * k, Y = y + (p[i + 1] - 12 + wob(n++)) * k; i ? c.lineTo(X, Y) : c.moveTo(X, Y); } if (z) c.closePath(); } }
/** a starburst path */
export function star(c: C, x: number, y: number, r0: number, r1: number, n: number, rot = 0, jit = 0, seed = 0) { c.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i / n * Math.PI, r = (i % 2 ? r0 : r1) * (1 + jit * (hash(seed + i) - .5)); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } c.closePath(); }
/** seven-segment digits, for things that beep */
const SEG = [0x3f, 6, 0x5b, 0x4f, 0x66, 0x6d, 0x7d, 7, 0x7f, 0x6f]; export const ALPHA: Record<string, number> = { E: 0x79, r: 0x50, '-': 0x40, ' ': 0, o: 0x5c, F: 0x71, n: 0x54, d: 0x5e };
export function seven(c: C, s: string, x: number, y: number, h: number, on: string, off: string) { const w = h * .52, g = h * .2, t = h * .115; for (let i = 0; i < s.length; i++) { const m = SEG[+s[i]] !== undefined && s[i] !== ' ' ? SEG[+s[i]] : ALPHA[s[i]] ?? 0, X = x + i * (w + g); const B: [number, number, number, number][] = [[0, 0, w, 0], [w, 0, w, h / 2], [w, h / 2, w, h], [0, h, w, h], [0, h / 2, 0, h], [0, 0, 0, h / 2], [0, h / 2, w, h / 2]]; B.forEach((b, k) => { const lit = m >> k & 1; if (!lit && off === 'none') return; c.strokeStyle = lit ? on : off; c.lineWidth = t; c.lineCap = 'butt'; const dx = Math.sign(b[2] - b[0]) * t * .62, dy = Math.sign(b[3] - b[1]) * t * .62; c.beginPath(); c.moveTo(X + b[0] + dx, y + b[1] + dy); c.lineTo(X + b[2] - dx, y + b[3] - dy); c.stroke(); }); } }
export const sevenW = (n: number, h: number) => n * h * .72 - h * .2;
