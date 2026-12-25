/** The Style Lab: choose how the game looks and sounds, with the real game running behind the panel. */
import type { Game } from './game'; import { el, html } from './ui'; import { STYLES, style, setStyle, chosen, picksText, readPicks } from '../core/style'; import { peopleStage } from '../render/characters_stage';
/** kinds may add their own stage here: what the player looks at while choosing. Returned function tidies up. */
export const STAGES: Record<string, (g: Game, box: HTMLElement) => (() => void) | void> = { people: (_, box) => peopleStage(box) };
export function openLab(g: Game, first = STYLES[0].id) {
  const e = el('div', 'screen lab'), card = html('card labcard', ''), kinds = el('div', 'labkinds'), list = el('div', 'lablist scroll'), hint = html('labhint', '', 'p'), stage = el('div', 'labstage'); let kind = first, off: (() => void) | undefined;
  const save = () => { g.set.style = chosen(); g.store.mark(); };
  const shut = () => { off?.(); off = undefined; g.ui.close(e); save(); };
  const draw = (keep = false) => {
    const K = STYLES.find(s => s.id === kind)!; kinds.replaceChildren(...STYLES.filter(s => s.opts.length > 1).map(s => { const b = html(s.id === kind ? 'on' : '', `${s.name}<small>${s.opts.length}</small>`, 'button'); b.setAttribute('data-tab', ''); b.onclick = () => { kind = s.id; g.ui.sfx('ui_click'); draw(); }; return b; })); hint.textContent = K.hint;
    list.replaceChildren(...K.opts.map(o => { const on = style(kind) === o.id; const b = html('labopt' + (on ? ' on' : ''), `<b>${o.name}</b><span>${o.note}</span>${o.credit ? `<em>${o.credit}</em>` : ''}`, 'button'); b.onclick = () => { setStyle(kind, o.id); g.ui.sfx('ui_click'); save(); draw(true); }; if (on) b.setAttribute('data-first', ''); return b; }));
    if (!keep) { off?.(); stage.replaceChildren(); off = STAGES[kind]?.(g, stage) || undefined; stage.style.display = stage.childElementCount ? '' : 'none'; }
  };
  const step = (d: number) => { const K = STYLES.find(s => s.id === kind)!, i = K.opts.findIndex(o => o.id === style(kind)); setStyle(kind, K.opts[(i + d + K.opts.length) % K.opts.length].id); save(); draw(true); };
  e.addEventListener('keydown', k => { const c = (k as KeyboardEvent).code; if (c === 'ArrowLeft' || c === 'ArrowRight') { step(c === 'ArrowLeft' ? -1 : 1); k.preventDefault(); k.stopPropagation(); } });
  card.append(html('', 'Style Lab', 'h2'), kinds, hint, list, el('div', 'row', g.ui.btn('Copy my picks', () => g.scr.copyOut('My picks', picksText(), 'Paste this back to whoever is making the game.'), { cls: 'plain small' }), g.ui.btn('Paste picks', () => g.ui.text('Paste picks', '', t => { const n = readPicks(t); save(); draw(); g.ui.toast(n ? `${n} looks set.` : 'No picks in that text.', n ? 'good' : 'bad'); }, { area: true, ok: 'Use them' }), { cls: 'plain small' }), g.ui.btn('Done', shut, { cls: 'red' }))); e.append(card, stage); draw(); g.ui.open(e, shut); return e;
}
