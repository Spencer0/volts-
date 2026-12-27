import briefCss from './briefing.css';
/** Small DOM toolkit in the town's printed style: cards, toasts, subtitles, prompts, dialogs, screens. */
import css from './style.css';
import type { Input } from './input';
export type Kid = Node | string | null | undefined | false;
export function el<K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', ...kids: Kid[]): HTMLElementTagNameMap[K] { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids) if (k) e.append(k); return e; }
export function html(cls: string, s: string, tag = 'div'): HTMLElement { const e = document.createElement(tag); e.className = cls; e.innerHTML = s; return e; }
export const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
export const volts = (n: number) => 'ϟ' + Math.round(n).toLocaleString('en-US');
export const mmss = (t: number) => { t = Math.max(0, t); const m = Math.floor(t / 60), s = t - m * 60; return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1); };
export interface BtnO { cls?: string; key?: string; tip?: string; off?: boolean; first?: boolean }
export class UI {
  root = document.getElementById('ui')!; hud = el('div', 'hud'); layer = el('div', 'screens'); toasts = el('div', 'toasts'); private sub = el('div', 'subs'); private promptEl = el('div', 'prompt'); private hintEl = el('div', 'hint'); private flash = el('div', 'flash'); stack: { e: HTMLElement; back: (() => void) | null; focus: HTMLElement | null }[] = []; sfx: (id: string) => void = () => { }; private sayQ: { who: string; text: string; face?: HTMLCanvasElement | null; name?: string; dur?: number; cb?: () => void }[] = []; private sayT = 0; subs = true; onStack: (() => void) | null = null; saying: string | null = null;
  constructor(public input: Input) {
    document.head.append(el('style', '', css+briefCss)); this.root.append(this.hud, this.promptEl, this.hintEl, this.sub, this.layer, this.toasts, this.flash); input.navRoot = () => this.top?.e ?? null; input.onBack = () => this.back(); input.onNav = () => this.sfx('ui_hover');
    this.root.addEventListener('pointerover', e => { const b = (e.target as HTMLElement).closest('button'); if (b && b !== this.last) { this.last = b; if (!(b as HTMLButtonElement).disabled) this.sfx('ui_hover'); } else if (!b) this.last = null; });
  } private last: Element | null = null;
  get top() { return this.stack[this.stack.length - 1]; }
  btn(label: string, fn: (e: MouseEvent) => void, o: BtnO = {}) { const b = html('btn ' + (o.cls ?? ''), label + (o.key ? this.input.cap(o.key) : ''), 'button') as HTMLButtonElement; b.type = 'button'; if (o.tip) b.title = o.tip; if (o.off) b.disabled = true; if (o.first) b.setAttribute('data-first', ''); b.addEventListener('click', e => { this.sfx(b.classList.contains('buy') ? 'ui_buy' : 'ui_click'); fn(e); }); return b; }
  /** full or partial screen on the stack. back = what Esc / B does (default closes) */
  open(e: HTMLElement, back?: (() => void) | null, snd = 'ui_open') { this.stack.push({ e, back: back === undefined ? () => this.close() : back, focus: document.activeElement as HTMLElement }); this.layer.append(e); requestAnimationFrame(() => e.classList.add('in')); if (snd) this.sfx(snd); if (this.input.dev === 'pad') setTimeout(() => this.input.first(e), 30); this.onStack?.(); return e; }
  close(e?: HTMLElement) { const i = e ? this.stack.findIndex(s => s.e === e) : this.stack.length - 1; if (i < 0) return; const s = this.stack.splice(i, 1)[0]; s.e.classList.remove('in'); s.e.setAttribute('inert', ''); setTimeout(() => s.e.remove(), 180); s.focus?.focus?.(); this.onStack?.(); }
  closeAll() { while (this.stack.length) this.close(); }
  back() { const t = this.top; if (t?.back) { this.sfx('ui_back'); t.back(); return true; } return false; }
  toast(text: string, cls = '', ms = 3200) { const t = html('toast ' + cls, text); this.toasts.append(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 250); }, ms); while (this.toasts.children.length > 4) this.toasts.firstChild!.remove(); }
  /** big stamp across the screen */
  stamp(big: string, small = '', cls = '', ms = 2200) { const t = html('stamp ' + cls, `<b>${big}</b>${small ? `<i>${small}</i>` : ''}`); this.root.append(t); requestAnimationFrame(() => t.classList.add('in')); setTimeout(() => { t.classList.remove('in'); setTimeout(() => t.remove(), 300); }, ms); return t; }
  prompt(s: string) { if (this.promptEl.dataset.s === s) return; this.promptEl.dataset.s = s; this.promptEl.innerHTML = s; this.promptEl.classList.toggle('in', !!s); }
  hint(s: string) { if (this.hintEl.dataset.s === s) return; this.hintEl.dataset.s = s; if (s) this.hintEl.innerHTML = s; this.hintEl.classList.toggle('in', !!s); }
  /** one speaker at a time, one short line */
  say(who: string, text: string, o: { name?: string; face?: HTMLCanvasElement | null; dur?: number; cb?: () => void; now?: boolean } = {}) { if (o.now) { this.sayQ.length = 0; this.sayT = 0; } if (this.sayQ.length > 5) this.sayQ.shift(); this.sayQ.push({ who, text, ...o }); }
  hushAll() { this.sayQ.length = 0; this.sayT = 0; this.sub.classList.remove('in'); this.saying = null; }
  onSay: ((who: string, text: string) => void) | null = null;
  tick(dt: number) { if (this.sayT > 0) { this.sayT -= dt; if (this.sayT <= 0) { this.saying = null; if (!this.sayQ.length) this.sub.classList.remove('in'); } } if (this.sayT <= 0 && this.sayQ.length) { const q = this.sayQ.shift()!; this.sayT = q.dur ?? Math.max(1.7, .9 + q.text.length * .047); this.saying = q.who; this.sub.replaceChildren(); if (q.face) this.sub.append(q.face); this.sub.append(html('', `${q.name ? `<b>${esc(q.name)}</b>` : ''}<span>${esc(q.text)}</span>`)); this.sub.classList.toggle('in', this.subs); this.onSay?.(q.who, q.text); q.cb?.(); } }
  fade(on: boolean, ms = 180) { this.flash.style.transitionDuration = ms + 'ms'; this.flash.classList.toggle('in', on); }
  /** yes / no card */
  ask(title: string, body: string, yes: string, fn: () => void, no = 'Leave it') { const e = html('screen dim', ''); const c = html('card ask', `<h2>${title}</h2><p>${body}</p>`); c.append(el('div', 'row', this.btn(no, () => this.close(e), { cls: 'plain' }), this.btn(yes, () => { this.close(e); fn(); }, { cls: 'red', first: true }))); e.append(c); this.open(e); }
  /** small text box with ok */
  text(title: string, val: string, fn: (s: string) => void, o: { area?: boolean; ro?: boolean; ok?: string; note?: string } = {}) { const e = html('screen dim', ''); const i = o.area ? el('textarea') : el('input'); if (!o.area) (i as HTMLInputElement).type = 'text'; i.value = val; i.readOnly = !!o.ro; i.maxLength = o.area ? 8e6 : 32; const go = () => { this.close(e); fn(i.value.trim()); }; const c = html('card ask', `<h2>${title}</h2>${o.note ? `<p>${o.note}</p>` : ''}`); c.append(i, el('div', 'row', this.btn('Cancel', () => this.close(e), { cls: 'plain' }), this.btn(o.ok ?? 'Done', go, { cls: 'red' }))); e.append(c); i.addEventListener('keydown', k => { const K = k as KeyboardEvent; if (K.key === 'Enter' && !o.area) go(); if (K.key === 'Escape') this.close(e); k.stopPropagation(); }); this.open(e); setTimeout(() => { i.focus(); i.select(); }, 40); }
}
