/** Recorded soundtracks: files beside the page, fetched when a situation first needs them, looped on exact sample points.
    Anything that will not load is simply reported as missing, and the house band plays instead. */
import { clamp } from '../core/math';
import { db } from './dsp';
export type Slot = 'garage' | 'day' | 'night' | 'job' | 'boss' | 'final';
/** every situation, with the house band's nearest tune for it */
export const SLOTS: { id: Slot; name: string; theme: string }[] = [{ id: 'garage', name: 'Garage', theme: 'builder' }, { id: 'day', name: 'Driving, day', theme: 'strip' }, { id: 'night', name: 'Driving, night', theme: 'strip' }, { id: 'job', name: 'On a job', theme: 'race' }, { id: 'boss', name: 'Boss', theme: 'boss' }, { id: 'final', name: 'Finale', theme: 'final' }];
export interface Track { f: string; /** loop start and end, seconds */ a: number; b: number; t: string; by: string; /** the page it came from */ u: string }
/** cut, looped and levelled to -16 LUFS from the originals listed in docs/CREDITS.md */
export const TAPES: Record<string, Record<Slot, Track>> = {
  twang: {
    garage: { f: 'twang-garage.mp3', a: 7.0628, b: 67.87, t: 'Big Sky Spy', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/studio-city/big-sky-spy/' },
    day: { f: 'twang-day.mp3', a: 0.06, b: 90.4129, t: 'Surf Shimmy', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Surf%20Shimmy.mp3' },
    night: { f: 'twang-night.mp3', a: 0.06, b: 61.9954, t: 'Sock Hop', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Sock%20Hop.mp3' },
    job: { f: 'twang-job.mp3', a: 5.8858, b: 60.4313, t: 'Twango', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/streamliner/twango/' },
    boss: { f: 'twang-boss.mp3', a: 0.06, b: 67.012, t: 'Quarterly Pursuit', by: 'Lemon Knife', u: 'https://freemusicarchive.org/music/lemon-knife/lemon-knife-instrumentals/quarterly-pursuit-instrumental/' },
    final: { f: 'twang-final.mp3', a: 0.06, b: 63.5606, t: 'Two Atomic Heroes', by: 'Lemon Knife', u: 'https://freemusicarchive.org/music/lemon-knife/lemon-knife-instrumentals/two-atomic-heroes-instrumental/' },
  },
  funk: {
    garage: { f: 'funk-garage.mp3', a: 5.7697, b: 66.8605, t: 'Crunchy Funk', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/studio-city/crunchy-funk/' },
    day: { f: 'funk-day.mp3', a: 0.06, b: 90.6262, t: 'Chi Town Funk', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/streamliner/chi-town-funk/' },
    night: { f: 'funk-night.mp3', a: 0.06, b: 77.6362, t: 'Fender Funk', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/fever-dreams-1/fender-funk/' },
    job: { f: 'funk-job.mp3', a: 8.7201, b: 61.0837, t: 'Funked Up', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/studio-city/funked-up/' },
    boss: { f: 'funk-boss.mp3', a: 0.06, b: 61.3366, t: 'Funkenstein', by: 'Mr Smith', u: 'https://freemusicarchive.org/music/mr-smith/streamliner/funkenstein/' },
    final: { f: 'funk-final.mp3', a: 0.06, b: 66.8426, t: 'Funky Chunk', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Funky%20Chunk.mp3' },
  },
  exotica: {
    garage: { f: 'exotica-garage.mp3', a: 0.06, b: 84.6865, t: 'El Cha Cha Man', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_02_-_el_cha_cha_man/' },
    day: { f: 'exotica-day.mp3', a: 0.06, b: 106.09, t: 'Sambarama', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_04_-_sambarama/' },
    night: { f: 'exotica-night.mp3', a: 0.06, b: 76.2209, t: 'Exotica', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_06_-_exotica/' },
    job: { f: 'exotica-job.mp3', a: 0.06, b: 60.8486, t: 'La Course', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_09_-_la_course/' },
    boss: { f: 'exotica-boss.mp3', a: 0.06, b: 72.0105, t: 'Limbodrome', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_03_-_limbodrome/' },
    final: { f: 'exotica-final.mp3', a: 0.06, b: 68.064, t: 'Del Carnaval', by: 'Juanitos', u: 'https://freemusicarchive.org/music/Juanitos/Exotica/juanitos_-_12_-_del_carnaval/' },
  },
  brass: {
    garage: { f: 'brass-garage.mp3', a: 3.3806, b: 75.6387, t: 'Local Forecast', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Local%20Forecast.mp3' },
    day: { f: 'brass-day.mp3', a: 0.06, b: 117.133, t: 'Upbeat Forever', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Upbeat%20Forever.mp3' },
    night: { f: 'brass-night.mp3', a: 0.06, b: 75.1914, t: 'Night in Venice', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Night%20in%20Venice.mp3' },
    job: { f: 'brass-job.mp3', a: 0.06, b: 76.8599, t: 'Meatball Parade', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Meatball%20Parade.mp3' },
    boss: { f: 'brass-boss.mp3', a: 0.06, b: 60.06, t: 'Hotrock', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Hotrock.mp3' },
    final: { f: 'brass-final.mp3', a: 0.06, b: 50.1469, t: 'Happy Happy Game Show', by: 'Kevin MacLeod', u: 'https://incompetech.com/music/royalty-free/mp3-royaltyfree/Happy%20Happy%20Game%20Show.mp3' },
  },
  synth: {
    garage: { f: 'synth-garage.mp3', a: 0.06, b: 72.061, t: 'Midnight Circuit', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/midnight-circuit/' },
    day: { f: 'synth-day.mp3', a: 0.06, b: 95.421, t: 'Top Gun', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/top-gun/' },
    night: { f: 'synth-night.mp3', a: 0.06, b: 64.6757, t: 'Rearview', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/rearview/' },
    job: { f: 'synth-job.mp3', a: 0.06, b: 77.0072, t: 'The Chase', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/the-chase-4/' },
    boss: { f: 'synth-boss.mp3', a: 0.06, b: 60.4466, t: 'The Alchemist', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/the-alchemist/' },
    final: { f: 'synth-final.mp3', a: 0.06, b: 64.0551, t: 'Fictional', by: '1000 Handz', u: 'https://freemusicarchive.org/music/1000-handz/cc-by-free-to-use-synthwave-instrumentals/fictional/' },
  },
};
/** the licence each artist gives their recordings under */
export const LICENCES: Record<string, { name: string; url: string; site?: string }> = {
  'Kevin MacLeod': { name: 'CC BY 4.0', url: 'http://creativecommons.org/licenses/by/4.0/', site: 'incompetech.com' },
  'Mr Smith': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  'Lemon Knife': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  '1000 Handz': { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' },
  'Juanitos': { name: 'CC BY 2.0 FR', url: 'http://creativecommons.org/licenses/by/2.0/fr/' },
};
/** which situation a tune asked for by name belongs to */
export const slotOf = (theme: string, night: boolean, job: boolean): Slot => theme === 'title' || theme === 'builder' ? 'garage' : theme === 'final' ? 'final' : theme === 'boss' ? 'boss' : job || theme === 'race' || theme === 'fight' ? 'job' : night ? 'night' : 'day';
/** sits level with the house band through the same bus */
const LEVEL = -2.3, TRIM: Partial<Record<string, number>> = { boss: 1, final: 1.6 };
interface Deck { tr: Track; s: AudioBufferSourceNode; g: GainNode; at: number; pos: number; rate: number }
export class Tape {
  private got = new Map<string, AudioBuffer>(); private busy = new Map<string, number>(); private bad = new Map<string, number>(); private misses = 0; private deck: Deck | null = null; private memo = new Map<string, number>(); private lvl: GainNode; private lv = -1; private rate = 1;
  /** the page was opened as a loose file, where nothing beside it can be read */
  readonly loose = typeof location !== 'undefined' && location.protocol === 'file:';
  constructor(private c: BaseAudioContext, out: AudioNode) { this.lvl = c.createGain(); /* the bus brightens the house band's synths; a finished record does not want that twice */ const f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 2600; f.gain.value = -4; this.lvl.connect(f); f.connect(out); }
  get now(): Track | null { return this.deck?.tr ?? null; }
  missing(t: Track, now: number) { return this.loose || (this.bad.get(t.f) ?? 0) > now; }
  has(t: Track) { return this.got.has(t.f); }
  /** how long a file has been on its way */
  wait(t: Track, now: number) { const b = this.busy.get(t.f); return b === undefined ? 0 : now - b; }
  /** decoded music is large: keep what is playing and what played last */
  put(f: string, b: AudioBuffer) { this.got.set(f, b); for (const k of this.got.keys()) { if (this.got.size <= 2) break; if (k !== f && k !== this.deck?.tr.f) this.got.delete(k); } }
  private async load(t: Track, now: number) {
    if (this.busy.has(t.f)) return; this.busy.set(t.f, now); const stop = new AbortController(), clock = setTimeout(() => stop.abort(), 40000);
    try { const r = await fetch(new URL('music/' + t.f, document.baseURI), { signal: stop.signal }); if (!r.ok) throw new Error(String(r.status)); this.put(t.f, await this.c.decodeAudioData(await r.arrayBuffer())); this.misses = 0; this.bad.delete(t.f); }
    catch { this.misses++; this.bad.set(t.f, this.c.currentTime + Math.min(600, 45 * this.misses)); } finally { clearTimeout(clock); this.busy.delete(t.f); }
  }
  /** once a frame: play this, or nothing. The old track carries on until the new one is ready */
  update(now: number, t: Track | null, inten: number, cents: number) {
    const rate = Math.pow(2, cents / 1200), d = this.deck; if (d) { d.pos += Math.max(0, now - d.at) * d.rate; d.at = now; d.rate += (rate - d.rate) * .3; }
    if (Math.abs(rate - this.rate) > .002) { this.rate = rate; d?.s.playbackRate.setTargetAtTime(rate, now, .07); }
    const lv = db(LEVEL + (TRIM[(t ?? d?.tr)?.f.slice((t ?? d?.tr)!.f.indexOf('-') + 1, -4) ?? ''] ?? 0) - 3 + 3 * clamp((inten - .25) / .5)); if (Math.abs(lv - this.lv) > .005) { const first = this.lv < 0; this.lv = lv; if (first) this.lvl.gain.value = lv; else this.lvl.gain.setTargetAtTime(lv, now, .8); }
    if (d?.tr === t) return; if (!t) { this.stop(now, 1.4); return; }
    const b = this.got.get(t.f); if (!b) { if (!this.missing(t, now)) void this.load(t, now); else this.stop(now, 1.4); return; }
    const cut = !!d; this.stop(now, 1.1); const s = this.c.createBufferSource(), g = this.c.createGain(), at = now + (cut ? .25 : .05); let pos = this.memo.get(t.f) ?? 0; if (pos > t.b) pos = t.a + (pos - t.a) % (t.b - t.a);
    s.buffer = b; s.loop = true; s.loopStart = t.a; s.loopEnd = Math.min(t.b, b.duration); s.playbackRate.value = this.rate; const up = pos ? 1.2 : .04; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(1, at + up); s.connect(g); g.connect(this.lvl); s.start(at, pos); this.deck = { tr: t, s, g, at, pos, rate: this.rate };
  }
  /** cruising and garage tunes pick up where they left off; a boss always starts from the top */
  private stop(now: number, fade: number) { const d = this.deck; if (!d) return; this.deck = null; if (/-(garage|day|night)\./.test(d.tr.f)) this.memo.set(d.tr.f, d.pos); d.g.gain.cancelScheduledValues(now); d.g.gain.setTargetAtTime(0, now, fade / 3.2); d.s.stop(now + fade * 1.6); d.s.onended = () => { d.g.disconnect(); }; }
}
