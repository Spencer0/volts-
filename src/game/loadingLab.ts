/** Load screens in the Style Lab, and the same thing alone on a page for phones. */
import { STAGES } from './lab';
import { kindOf, onStyle, setStyle, style } from '../core/style';
import { mountLoader, STEPS } from '../loading/loaders';
import { el, html } from './ui';

/** plays a pretend load over and over; returns a replay and a stop */
function pretend(box: HTMLElement) {
  let timer = 0, now = mountLoader(box, style('loading'));
  const run = () => {
    clearTimeout(timer); now.stop(); now = mountLoader(box, style('loading')); let i = 0;
    const next = () => { if (i === STEPS.length) { timer = window.setTimeout(run, 2200); return; } now.set(...STEPS[i++]); timer = window.setTimeout(next, 480); };
    timer = window.setTimeout(next, 350);
  };
  const deaf = onStyle('loading', run); run();
  return { run, stop() { deaf(); clearTimeout(timer); now.stop(); } };
}

STAGES.loading = (g, box) => {
  const stage = el('div', 'ldstage'), show = el('div'), row = el('div', 'labplay'), again = html('', 'Play again', 'button'), whole = html('', 'Full screen', 'button');
  row.append(again, whole); stage.append(show, row); box.append(stage); const p = pretend(show);
  again.onclick = () => { p.run(); g.ui.sfx('ui_click'); };
  whole.onclick = () => { whole.textContent = stage.classList.toggle('whole') ? 'Back to the lab' : 'Full screen'; p.run(); g.ui.sfx('ui_click'); };
  return () => p.stop();
};

export function mobileLoadingLab() {
  const page = el('div', 'ldmobile'), back = el('a', '', '‹ Style Lab') as HTMLAnchorElement, show = el('div'), wrap = el('div', 'show'), nav = el('nav'), copy = html('', 'Copy pick', 'button'), opts = kindOf('loading').opts; back.href = '#mobile';
  const mark = () => [...nav.children].forEach((b, i) => b.setAttribute('aria-pressed', String(opts[i].id === style('loading'))));
  for (const o of opts) { const b = html('', o.name, 'button'); b.onclick = () => { setStyle('loading', o.id); mark(); }; nav.append(b); }
  copy.onclick = async () => { const o = opts.find(x => x.id === style('loading'))!, t = `Load screen: ${o.name} (loading=${o.id})`; try { await navigator.clipboard.writeText(t); copy.textContent = 'Copied!'; } catch { window.prompt('Copy your pick', t); } setTimeout(() => copy.textContent = 'Copy pick', 1700); };
  wrap.append(show); page.append(el('header', '', back, el('h2', '', 'Load screens'), copy), wrap, nav); mark(); document.getElementById('ui')!.append(page); document.getElementById('boot')?.remove(); pretend(show);
}
