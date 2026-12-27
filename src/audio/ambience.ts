/** What the place sounds like when you have stopped. Beds are loops; the rest is small things going on without you. */
import { clamp } from '../core/math';
import { LoopV } from './vehicle';
import type { Bank } from './bank';
/** loop: [day, night]; events: [name, average seconds between, when, gain, pitch] */
type Amb = { beds: Record<string, [number, number]>; ev: [string, number, 'day' | 'night' | 'any', number, number?][] };
const D: Record<string, Amb> = {
  estates: { beds: { a_leaves: [.5, .45], a_traffic: [.18, .1], a_crickets: [0, .7] }, ev: [['_bird', 4, 'day', .8], ['_mower_far', 22, 'day', .9], ['bark', 38, 'any', .09, .9], ['doorbell', 70, 'day', .07], ['_owl', 30, 'night', .6], ['timer_tick', 18, 'any', .3]] },
  strip: { beds: { a_traffic: [.8, .6], a_neon: [.1, .7] }, ev: [['_pass', 8, 'any', .8], ['_farhorn', 13, 'any', .9], ['siren', 95, 'any', .05], ['_tannoy', 40, 'day', .4], ['_bip', 34, 'any', .2]] },
  toomuch: { beds: { a_store: [.6, .6], a_traffic: [.4, .2], a_wind: [.35, .45] }, ev: [['_trolley', 11, 'any', .8], ['_tannoy', 24, 'any', .8], ['_farhorn', 26, 'day', .7], ['thunder', 48, 'any', .16], ['seagull', 40, 'day', .25]] },
  lake: { beds: { a_lap: [.95, .9], a_leaves: [.3, .2], a_crickets: [0, .45] }, ev: [['seagull', 9, 'day', .4], ['goose', 21, 'any', .16], ['bell', 34, 'any', .13], ['horn5', 85, 'any', .06], ['_bubble', 14, 'any', .5]] },
  knot: { beds: { a_highway: [1, .85], a_wind: [.3, .35] }, ev: [['_pass', 4, 'any', 1.1], ['_farhorn', 7, 'any', 1.1], ['siren', 60, 'any', .05], ['bell', 75, 'any', .06]] },
  heap: { beds: { a_wind: [.8, .9], a_traffic: [.12, .08] }, ev: [['_clank', 8, 'any', 1.1], ['seagull', 8, 'day', .32], ['_mower_far', 50, 'day', .5], ['crash_metal', 46, 'any', .06, .7]] },
  layover: { beds: { a_wind: [.9, .8], a_leaves: [.2, .15], a_crickets: [0, .3] }, ev: [['_plane', 32, 'any', 1.2], ['_tannoy', 40, 'any', .6], ['_bird', 11, 'day', .6], ['_clank', 30, 'any', .4]] },
  snow: { beds: { a_wind: [.95, 1], a_leaves: [.1, .05] }, ev: [['bell', 26, 'any', .1, 1.3], ['_bird', 34, 'day', .3], ['_owl', 40, 'night', .5], ['_clank', 44, 'any', .3], ['whistle', 70, 'day', .04]] },
  downtown: { beds: { a_traffic: [.75, .5], a_wind: [.35, .4] }, ev: [['_farhorn', 10, 'any', 1], ['bell', 45, 'any', .2], ['_pass', 9, 'any', .7], ['siren', 80, 'any', .05], ['whistle', 37, 'day', .08]] },
};
const BEDS = ['a_wind', 'a_leaves', 'a_traffic', 'a_highway', 'a_crickets', 'a_lap', 'a_store', 'a_neon', 'a_room', 'a_rain', 'a_roof', 'a_under'];
export class Ambience {
  d = ''; night = 0; rain = 0; wind = .3; ind = 0; uw = 0; private l: Record<string, LoopV> = {}; private t: number[] = []; private thr = 20;
  constructor(ctx: BaseAudioContext, bank: Bank, dest: AudioNode, private shot: (n: string, g: number, p: number, pan: number) => void) { for (const b of BEDS) this.l[b] = new LoopV(ctx, bank, 'l:' + b, dest); }
  set(d: string, night: number, rain: number, wind: number, ind: number, uw: number) { if (d !== this.d) { this.d = d; this.t = (D[d]?.ev ?? []).map(e => e[1] * (.2 + Math.random())); } this.night = clamp(night); this.rain = clamp(rain); this.wind = clamp(wind); this.ind = clamp(ind); this.uw = clamp(uw); }
  update(dt: number) {
    const a = D[this.d], n = this.night, o = (1 - this.ind * .82) * (1 - this.uw * .92); for (const b of BEDS) { const g = a?.beds[b]; let v = g ? (g[0] + (g[1] - g[0]) * n) * o : 0; if (b === 'a_wind') v = Math.max(v, .1 * o) * (.45 + 1.1 * this.wind); if (b === 'a_leaves') v *= .4 + 1.2 * this.wind; if (b === 'a_rain') v = this.rain * o * .95; if (b === 'a_roof') v = this.rain * this.ind * .8 * (1 - this.uw); if (b === 'a_room') v = this.ind * .9 * (1 - this.uw); if (b === 'a_under') v = this.uw; if (this.d === '' && b !== 'a_under' && b !== 'a_rain' && b !== 'a_roof' && b !== 'a_room') v = 0; if (b === 'a_crickets') v *= 1 - this.rain; this.l[b].set(v, b === 'a_wind' ? .85 + .35 * this.wind : 1, dt, .5); }
    if (a) a.ev.forEach((e, i) => { if ((this.t[i] -= dt) > 0) return; this.t[i] = e[1] * (.45 + 1.1 * Math.random()); if (e[2] === 'day' && n > .6 || e[2] === 'night' && n < .5 || this.rain > .5 && e[0] === '_bird') return; const g = e[3] * o * (.6 + .5 * Math.random()); if (g > .01) this.shot(e[0], g, (e[4] ?? 1) * (.92 + .16 * Math.random()), Math.random() * 1.5 - .75); });
    if (this.rain > .55 && this.uw < .5 && (this.thr -= dt) < 0) { this.thr = 14 + Math.random() * 30; this.shot('thunder', .5 * (1 - this.ind * .6), .85 + Math.random() * .3, Math.random() - .5); }
    if (this.uw > .5 && Math.random() < dt * .5) this.shot('_bubble', .7, .8 + Math.random() * .4, Math.random() - .5);
  }
}
