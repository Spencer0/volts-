/** Lazy sample bank. Everything is rendered by code the first time it is wanted, a few milliseconds at a time. */
import { renderSfx, variants, SFX, EXTRA } from './sfx';
import { engineLoop, LOOPS } from './engines';
import { renderNote, renderDrum } from './instruments';
type Raw = { d: Float32Array; sr: number } | null;
export function render(key: string): Raw { const a = key.split(':'); switch (a[0]) { case 's': return renderSfx(a[1], +a[2]); case 'n': return renderNote(a[1], +a[2], +a[3]); case 'd': return renderDrum(a[1], +a[2]); case 'e': return engineLoop(a[1], +a[2]); case 'l': return LOOPS[a[1]]?.() ?? null; } return null; }
export const sfxKeys = (first: boolean) => [...SFX, ...EXTRA].flatMap(n => Array.from({ length: variants(n) }, (_, i) => i).filter(i => first ? i === 0 : i > 0).map(i => `s:${n}:${i}`));
export class Bank {
  m = new Map<string, AudioBuffer>(); private q: string[][] = [[], [], []]; private queued = new Map<string, number>(); private jobs = new Map<string, () => Raw>(); private timer: any = 0; /** CPU spent so far, ms */ spent = 0; manual = false;
  has(k: string) { return this.m.has(k); }
  /** buffer if ready; otherwise asks for it urgently and returns null */
  get(k: string): AudioBuffer | null { const b = this.m.get(k); if (b) return b; this.want([k], 0); return null; }
  force(k: string) { const b = this.m.get(k); if (b) return b; this.make(k); return this.m.get(k) ?? null; }
  /** 0 urgent, 1 soon, 2 whenever */
  want(ks: Iterable<string>, pr = 1) { for (const k of ks) { if (this.m.has(k)) continue; const p = this.queued.get(k); if (p !== undefined && p <= pr) continue; this.queued.set(k, pr); this.q[pr].push(k); } this.arm(); }
  job(k: string, fn: () => Raw, pr = 1) { if (this.m.has(k)) return; this.jobs.set(k, fn); this.want([k], pr); }
  drop(k: string) { this.m.delete(k); }
  get idle() { return !this.q.some(q => q.length); }
  private make(k: string) { this.queued.delete(k); if (this.m.has(k)) return; const t = performance.now(); try { const r = (this.jobs.get(k) ?? (() => render(k)))(); this.jobs.delete(k); if (r) { const b = new AudioBuffer({ length: r.d.length, numberOfChannels: 1, sampleRate: r.sr }); b.copyToChannel(r.d as any, 0); this.m.set(k, b); } } catch (e) { console.warn('audio', k, e); } this.spent += performance.now() - t; }
  pump(ms: number) { const t = performance.now(); do { const q = this.q.find(q => q.length); if (!q) return; const k = q.shift()!; if (this.queued.get(k) !== undefined) this.make(k); } while (performance.now() - t < ms); }
  private arm() { if (this.timer || this.manual || this.idle || typeof AudioBuffer === 'undefined') return; const urgent = this.q[0].length > 0; this.timer = setTimeout(() => { this.timer = 0; this.pump(urgent ? 6 : 3); this.arm(); }, urgent ? 8 : 18); }
}
