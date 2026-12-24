/** The car radio. Five stations, all of them somebody's fault. */
import { say, sing, syllables, VSR } from './voices';
import { compiled, Player, pitch } from './sequencer';
import { THEMES, type Theme } from './themes';
import { LoopV } from './vehicle';
import type { Bank } from './bank';
type Line = [who: string, voice: string, text: string, mood?: string];
interface Jingle { who: string; voice: string; text: string; bpm: number; ch: string; /** one bar per chord group, 16 steps */ mel: string; lead: string }
interface Station { name: string; freq: string; bed: string | null; /** seconds of music between talking */ gap: [number, number]; lines: Line[]; jingles: Jingle[] }
const ADS: Line[] = [
  ['Patty Easement', 'lorna', 'Patty Easement. If it fits in your car, it is a small. If your car fits in it, it is a medium.'],
  ['Patty Easement', 'ad', 'New from Patty Easement: the Party Bucket for One. No questions asked at the window.', 'happy'],
  ['Bladder-Buster', 'ad', 'Bladder-Buster. Four litres of refreshment, and a map.', 'happy'],
  ['Mattress Reckoning', 'desmond', 'Mattress Reckoning is closing down! Again! This time I mean it, Delia!', 'angry'],
  ['Final Mattress', 'delia', 'Final Mattress is closing down first. It has been closing down since 1994, and it is very good at it.', 'smug'],
  ['Too Much', 'ad', 'Too Much. You came in for a light bulb. You are leaving with a canoe.', 'happy'],
  ['Too Much', 'ad', 'Hi kids! It is Baggy, the Too Much bag! I have been on this roof since 1987! Please do not ask to come up. Please do come up.', 'happy'],
  ['Too Much', 'ad', 'Lost a loved one at Too Much? Visit aisle ninety. They have made a life there.'],
  ['Dubious Auto & Bait', 'mab', 'Dubious Auto and Bait. Everything here fell off something. We do not ask, and nor do you.'],
  ['Liability Falls', 'whit', 'Liability Falls Water Park. By hearing this advert you have agreed to it.'],
  ['Knee-Jerk Insurance', 'ad', 'Knee-Jerk Insurance. We have already said no, to save you time.'],
  ['Kerb Appeal', 'ad', 'Kerb Appeal. Artisan kerbs, hand-lowered in small batches. Delivered to the wrong side of the road.'],
  ['Grout Expectations', 'ad', 'Grout Expectations. You will be disappointed, but between the tiles.'],
  ['Second Opinion Satnav', 'traffic', 'Second Opinion Satnav. Turn left. Or do not. What does the other one say?'],
  ['Lease and Desist', 'ad', 'Lease and Desist. Drive a brand-new car today, and stop by Thursday.', 'happy'],
];
const S: Station[] = [
  { name: 'Standstill Standstill FM: all traffic, no music', freq: '88.1', bed: null, gap: [1.6, 3.6], lines: [
    ['Moira Tailback', 'traffic', 'The ring road is moving well. We are looking into it.'],
    ['Moira Tailback', 'traffic', 'Delays of four hours on Interstate Zero, which is four minutes better than usual. Well done, everyone.'],
    ['Moira Tailback', 'traffic', 'There is a mattress in lane two. It is fifty per cent off.'],
    ['Moira Tailback', 'traffic', 'The incident at Junction Nine has been cleared. The drivers have asked to stay.'],
    ['Moira Tailback', 'traffic', 'We have reports of an empty parking space on the Mile. Please do not approach it.'],
    ['Moira Tailback', 'traffic', 'If you are hearing this in a moving vehicle, do call in. We have never had one.'],
    ['Moira Tailback', 'traffic', 'Captain Reg Loop is one junction from home. This has been the headline since 2009.'],
    ['Moira Tailback', 'traffic', 'Roadworks on the Mile are finished. They will start again on Monday, for nostalgia.'],
    ['Moira Tailback', 'traffic', 'Now the weather. It is over the Too Much car park, again.'],
    ['Moira Tailback', 'traffic', 'Two drivers have met at the founders\' roundabout and are waving each other through. Expect delays until spring.'],
  ], jingles: [{ who: 'Jingle', voice: 'bev', text: 'Standstill Standstill! It is also the name of the station!', bpm: 132, lead: 'organ', ch: 'C F | C G', mel: 'g4*2 c5*2 e5*4 d5*2 c5*2 a4*4 | g4*2 c5*2 e5*2 c5*2 d5*8' }] },
  { name: 'Muzak for Parking', freq: '91.7', bed: 'toomuch', gap: [17, 28], lines: [
    ['Muzak for Parking', 'dj', 'You are listening to Muzak for Parking. That was a song. This is another part of it.'],
    ['Muzak for Parking', 'dj', 'Level Four is now full. Level Five is a feeling.'],
    ['Muzak for Parking', 'dj', 'Relax your shoulders. Check your mirrors. Accept the pillar.'],
    ['Muzak for Parking', 'dj', 'That was forty minutes of flute. Coming up: the flute explains itself.'],
    ['Muzak for Parking', 'dj', 'If you have forgotten where you parked, close your eyes. It is not there either.'],
    ['Muzak for Parking', 'dj', 'A gentle reminder that your ticket expired during this sentence.'],
    ['Constance Lott', 'constance', 'This is Constance Lott. The lines are painted for your comfort. Stay between them.'],
  ], jingles: [{ who: 'Jingle', voice: 'delia', text: 'Muzak for Parking. Please do not enjoy this.', bpm: 104, lead: 'vibes', ch: 'Ebmaj7 Cm7 | Fm7 Bb7', mel: 'g4*2 bb4*2 d5*4 c5*4 g4*4 | ab4*2 c5*2 eb5*4 d5*8' }] },
  { name: 'Dale Momentum\'s Reverse Psychology', freq: '96.4', bed: 'r_synth', gap: [15, 24], lines: [
    ['Dale Momentum', 'dale', 'Every journey begins with a single reverse!', 'happy'],
    ['Dale Momentum', 'dale', 'You are not lost. You are pre-found. That is forty volts, please.', 'happy'],
    ['Dale Momentum', 'dale', 'Look in the mirror. Objects in it are closer to greatness than they appear!', 'happy'],
    ['Dale Momentum', 'dale', 'I used to go forwards, like you. Then I looked at who else was going forwards.'],
    ['Dale Momentum', 'dale', 'Say it with me: I am the space. I am the space! Sir, you are over the line.', 'happy'],
    ['Dale Momentum', 'dale', 'Caller, stop saying "brake". Say "a pause with ambition".', 'happy'],
    ['Dale Momentum', 'dale', 'What would you do if you could not fail? Now do it slowly, into a bay.', 'happy'],
    ['Dale Momentum', 'dale', 'My seminar is sold out! There are also plenty of tickets.', 'happy'],
  ], jingles: [{ who: 'Jingle', voice: 'bev', text: 'Dale! Momentum! He is backing into you!', bpm: 126, lead: 'lead', ch: 'D A | G A', mel: 'f#4*4 a4*4 c#5*2 e5*2 r*4 | d5*2 b4*2 g5*2 f#5*2 e5*8' }] },
  { name: 'The Knot Pirate Radio', freq: '101.0-ish', bed: 'r_skiffle', gap: [15, 26], lines: [
    ['Captain Reg Loop', 'reg', 'This is Pirate Radio, broadcasting from the central reservation. We have a reservation. It is central.'],
    ['Captain Reg Loop', 'reg', 'Big hello to Maureen in the lay-by. Your washing is on Junction Twelve.'],
    ['Captain Reg Loop', 'reg', 'Church is at eleven, under the flyover. Bring a chair, or a bonnet.'],
    ['Captain Reg Loop', 'reg', 'I saw my exit today. It saw me. Neither of us indicated.', 'sad'],
    ['Otis Grommet', 'otis', 'There are four hundred and six manholes in this town, and four hundred and five covers. Sleep well.', 'whisper'],
    ['Otis Grommet', 'otis', 'I counted the pigeons again. One of them was counting me.', 'whisper'],
    ['Captain Reg Loop', 'reg', 'Lost and found: one roof rack, one roof. Collect separately.'],
    ['Captain Reg Loop', 'reg', 'That song was recorded live in the fast lane. We had three days.'],
  ], jingles: [{ who: 'Jingle', voice: 'reg', text: 'Pirate Radio! One junction from home!', bpm: 108, lead: 'kazoo', ch: 'A D | E7 A', mel: 'e4*2 a4*2 c#5*4 b4*2 a4*2 f#4*4 | g#4*2 b4*2 d5*2 b4*2 a4*8' }] },
  { name: 'Slow Lane Country', freq: '104.5', bed: 'r_country', gap: [18, 30], lines: [
    ['Ramona Crush', 'ramona', 'That was "Still at the Lights". Next, the sequel: "Still at the Lights".', 'whisper'],
    ['Ramona Crush', 'ramona', 'A poem. My tyres are round, and so is the world, and so was your car.', 'whisper'],
    ['Ramona Crush', 'ramona', 'This one goes out to a hatchback I stood on in the spring. You were very brave.', 'whisper'],
    ['Ramona Crush', 'ramona', 'You asked for something you can cry to in traffic. All right. It is all of them.', 'whisper'],
    ['Mayor Bev Ribbon', 'bev', 'This is your mayor. I declare this radio station open! It has been open? I declare it more open!', 'happy'],
    ['Ramona Crush', 'ramona', 'Coming up, "She Took the Truck, the Dog, and the Slip Road". It is mostly directions.', 'whisper'],
    ['Pip Ledger', 'pip', 'This hour is sponsored by lemonade. I am eleven, and I own the hour.'],
  ], jingles: [{ who: 'Jingle', voice: 'lorna', text: 'Slow Lane Country. There is no other lane.', bpm: 104, lead: 'harmonica', ch: 'G C | D7 G', mel: 'd4*2 g4*2 b4*4 c5*2 b4*2 g4*4 | a4*2 c5*2 a4*2 f#4*2 g4*8' }] },
];
export const STATIONS = S.map(s => ({ name: s.name, freq: s.freq }));
export const RADIO_LINES = S.reduce((a, s) => a + s.lines.length + s.jingles.length, 0) + ADS.length;
interface Item { key: string; secs: number; who: string; text: string; jingle?: Jingle }
export class Radio {
  on = false; st = 0; onLine: ((s: string, t: string) => void) | null = null; private bed: Player | null = null; private bedG: GainNode; private talkG: GainNode; private hum: LoopV; private next: Item | null = null; private wait = 0; private cur: AudioBufferSourceNode | null = null; private n = 0; private talkEnd = 0; private hist = new Map<string, number>(); private jp: Player | null = null; private bipT = 3; private old: Player[] = [];
  constructor(private ctx: BaseAudioContext, private bank: Bank, private dest: AudioNode, private rev: AudioNode, private shot: (n: string, g: number) => void) { this.bedG = ctx.createGain(); this.bedG.connect(dest); this.talkG = ctx.createGain(); this.talkG.gain.value = 1.15; this.talkG.connect(dest); this.hum = new LoopV(ctx, bank, 'l:a_highway', dest); }
  set(on: boolean, st = this.st) { st = ((st % S.length) + S.length) % S.length; if (on === this.on && st === this.st) return; const tuned = on && this.on; this.stop(); this.on = on; this.st = st; if (on) { this.shot('_static', tuned ? 1 : .7); this.wait = S[st].bed ? 5 : 1.2; this.n = 0; const b = S[st].bed; if (b) this.bank.want(compiled(THEMES[b]).keys, 0); this.prep(); } }
  private stop() { const t = this.ctx.currentTime; if (this.bed) { this.bed.stop(t, .15); this.old.push(this.bed); this.bed = null; } if (this.jp) { this.jp.stop(t, .1); this.old.push(this.jp); this.jp = null; } try { this.cur?.stop(); } catch { /* done */ } this.cur = null; if (this.next) this.bank.drop(this.next.key); this.next = null; this.talkEnd = 0; this.hum.set(0, 1, .1); }
  private pick<T>(id: string, a: T[]): number { const k = id; let i = this.hist.get(k) ?? Math.floor(Math.random() * a.length); i = (i + 1 + (a.length > 4 ? Math.floor(Math.random() * 2) : 0)) % a.length; this.hist.set(k, i); return i; }
  private prep() {
    const s = S[this.st], k = this.n++; let it: Item; if (k % 6 === 0) { const i = this.pick('j' + this.st, s.jingles), j = s.jingles[i], sec = 60 / j.bpm / 4; const key = `r:j${this.st}:${i}`; const words = syllables(j.text, j.voice); let t = 0, wi = 0; const notes: [number, number, number, string][] = []; for (const tk of j.mel.replace(/\|/g, ' ').trim().split(/\s+/)) { const [p, l] = tk.split('*'), d = +(l ?? 1) * sec; if (p !== 'r') { const w = words[wi++ % words.length]; notes.push([pitch(p) - (j.voice === 'reg' ? 12 : 0), t, d * .95, (w.c === '-' ? 'l' : w.c) + w.v]); } t += d; } this.bank.job(key, () => ({ d: sing(j.voice, notes, -16), sr: VSR }), 1); this.bank.want(compiled(back(j)).keys, 1); it = { key, secs: t + .5, who: j.who, text: j.text, jingle: j }; }
    else { const ad = k % 2 === 0; const a = ad ? ADS : s.lines, i = this.pick(ad ? 'ads' : 'l' + this.st, a), [who, v, text, mood] = a[i], key = `r:${ad ? 'a' : this.st}:${i}`; this.bank.job(key, () => { const parts = text.match(/[^.!?]+[.!?]+["']?/g) ?? [text], bufs = parts.map((p, n) => say(v, p.trim(), mood, 5.5, n)), gap = Math.round(.16 * VSR), d = new Float32Array(bufs.reduce((a, b) => a + b.length + gap, 0)); let o = 0; for (const b of bufs) { d.set(b, o); o += b.length + gap; } return { d, sr: VSR }; }, 1); it = { key, secs: 0, who, text }; }
    this.next = it;
  }
  update(dt: number) {
    const now = this.ctx.currentTime; for (const o of this.old) o.tick(now, .1); if (this.old.length) this.old = this.old.filter(o => !o.done); if (!this.on) return; const s = S[this.st];
    if (s.bed) { if (!this.bed) { const c = compiled(THEMES[s.bed]); if ([...c.keys].every(k => this.bank.has(k))) this.bed = new Player(this.ctx, { ...THEMES[s.bed], gain: THEMES[s.bed].gain } as Theme, this.bedG, this.rev, k => this.bank.get(k), now + .1, .7, .4, 0, c.starts[Math.floor(Math.random() * c.starts.length)]); } this.bed?.tick(now, .4); } else { this.hum.set(.35, 1.1, dt, .3); if ((this.bipT -= dt) < 0) { this.bipT = 9 + Math.random() * 8; this.shot('_bip', .5); } }
    if (this.jp) { this.jp.tick(now, .4); if (this.jp.done) this.jp = null; }
    if (this.talkEnd && now > this.talkEnd) { this.talkEnd = 0; this.bedG.gain.setTargetAtTime(1, now, .35); if (this.cur) this.cur = null; this.wait = s.gap[0] + Math.random() * (s.gap[1] - s.gap[0]); if (!s.bed || this.n % 2 === 0) this.wait *= .35; this.prep(); }
    if (!this.talkEnd && (this.wait -= dt) < 0 && this.next && this.bank.has(this.next.key)) {
      const it = this.next, b = this.bank.get(it.key)!; this.next = null; const src = this.ctx.createBufferSource(); src.buffer = b; src.connect(this.talkG); src.start(now + .05); this.cur = src; this.bedG.gain.setTargetAtTime(it.jingle ? .0 : .3, now, .12); this.bank.drop(it.key); this.talkEnd = now + b.duration + (it.jingle ? .9 : .25); if (it.jingle) this.jp = new Player(this.ctx, back(it.jingle), this.dest, this.rev, k => this.bank.get(k), now + .05, 1, 0); try { this.onLine?.(it.who, it.text); } catch { /* subtitles are not our department */ }
    }
  }
}
const backs = new Map<Jingle, Theme>();
/** the band behind a jingle */
function back(j: Jingle): Theme { let t = backs.get(j); if (!t) backs.set(j, t = { once: true, bpm: j.bpm, u: 4, n: 4, gain: -3, form: ['A'], sec: { A: { ch: j.ch, ld: j.mel, dr: 'k:x...x...x...x.../x...x...x....... s:....x.......x.../....x...x....... z:................/........x.......' } }, lanes: { ld: { i: j.lead, g: -8, rv: .3 }, cp: { i: 'organ', k: 'comp', g: -8, p: 'x..x..x.x..x..x./x..x....x---....', n: 4, c: 64 }, bs: { i: 'bass', k: 'bass', g: 0, p: '1...0...1...0.../1...0...1-------' }, dr: { k: 'drum', g: -4 } } }); return t; }
