import type { Feed } from './dash/model'; import { previewBrief } from './briefLab';
/** The Style Lab: choose how the game looks and sounds, with the real game running behind the panel. */
import type { Game } from './game'; import { el, html } from './ui'; import { Vector3 } from 'three'; import { SLOTS, type Slot } from '../audio/audio'; import { onStyle, STYLES, DECIDED, style, setStyle, chosen, picksText, readPicks } from '../core/style'; import { peopleStage } from '../render/characters_stage';
/** kinds may add their own stage here: what the player looks at while choosing. Returned function tidies up. */
export const STAGES: Record<string, (g: Game, box: HTMLElement) => (() => void) | void> = {
  people: (_, box) => peopleStage(box),
  briefs: (g,box) => previewBrief(box,{face:id=>g.scr.face(id),icons:g.icons})
};
/** Effects: each kind goes off in turn, in the clear part of the view; press one to keep it going */
const SHOWS: [string, number, (g: Game, x: number, y: number, z: number, t: number) => void][] = [
  ['Dust', 2.4, (g, x, y, z, t) => { if (Math.random() < .5) g.fx.dust(x + Math.sin(t * 2.4) * 2.6, y + .12, z + Math.cos(t * 2.4) * 1.2, 1.2, 0xead39a); }],
  ['Smoke', 2.8, (g, x, y, z) => { if (Math.random() < .3) g.fx.part(10, x, y + .4, z, { s: .5, s2: 3, v: .4, up: 2.4, life: 1.3, col: 0x55505a, a: .55 }); }],
  ['Sparks', 2, (g, x, y, z, t) => { if (t % .5 < .02) { g.fx.sparks(x, y + .9, z, 14); g.fx.stars(x, y + 1.1, z, 3, .45); } }],
  ['Fire', 2.6, (g, x, y, z) => { if (Math.random() < .55) g.fx.part(2, x + (Math.random() - .5) * 1.4, y + .3, z, { s: .7, s2: .5, v: .5, up: 2.6, life: .55, col: [0xffc23a, 0xff7a1f, 0xff4d1a], add: 1, rot: 0 }); if (Math.random() < .14) g.fx.part(10, x, y + 1.3, z, { s: .5, s2: 3, v: .4, up: 2.4, life: 1.3, col: 0x3a363c, a: .5 }); }],
  ['Explosion', 3.2, (g, x, y, z, t) => { if (t < .02) g.fx.handle({ t: 'boom', x, y: y + .3, z, m: 4 }); }],
  ['Splash', 2.2, (g, x, y, z, t) => { if (t % 1.1 < .02) g.fx.splash(x, y + .05, z, t < 1 ? 1.5 : .7); }],
  ['Boost', 2.4, (g, x, y, z, t) => { const c = g.gfx.cam.matrixWorld.elements, k = (t / 2.4 * 2 - 1) * 2.6; g.fx.boost(x + c[0] * k, y + .7, z + c[2] * k, -c[0] * 8, -c[2] * 8); }],
  ['Confetti', 3.4, (g, x, y, z, t) => { if (t < .02) g.fx.confetti(x, y + .3, z, 60); }],
];
STAGES.effects = (g, box) => {
  const B = SHOWS.map(([n], i) => { const b = html('', n, 'button'); b.onclick = () => { hold = hold === i ? -1 : i; go(i); g.ui.sfx('ui_click'); }; return b; }), row = el('div', 'labplay'); row.append(...B); box.append(html('labnow', 'Press one to keep it going.'), row);
  let i = -1, t = 0, hold = -1, last = 0, live = true, at = { x: 0, y: 0, z: 0 };
  /** a patch of ground right of the panel, nearer than whatever is in the way */
  const spot = () => { const c = g.gfx.cam, a = new Vector3(innerWidth > 760 ? .3 : 0, -.12, .5).unproject(c).sub(c.position).normalize(), p = c.position, h = g.ph.cast(p.x, p.y, p.z, a.x, a.y, a.z, 14, 1); const d = Math.max(4, Math.min(11, (h?.t ?? 14) - .8)), x = p.x + a.x * d, z = p.z + a.z * d; const dn = g.ph.cast(x, p.y + a.y * d + 1.5, z, 0, -1, 0, 30, 1), gy = dn ? p.y + a.y * d + 1.5 - dn.t : g.ph.height(x, z), f = Math.max(gy, g.ph.surface(x, z)); at = { x, y: p.y + a.y * d - f > 3.5 ? p.y + a.y * d - 1.2 : f, z }; };
  const go = (k: number) => { i = k; t = 0; spot(); B.forEach((b, j) => b.classList.toggle('on', j === k)); };
  /** the game is paused behind the panel, so the particles are moved along from here */
  const beat = (n: number) => { if (!live) return; requestAnimationFrame(beat); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; const S = SHOWS[Math.max(0, i)]; if (i < 0 || t > S[1]) { go(hold >= 0 ? hold : (i + 1) % SHOWS.length); } const steps = Math.max(1, Math.round(dt * 60)); for (let q = 0; q < steps; q++) { SHOWS[i][2](g, at.x, at.y, at.z, t); t += 1 / 60; } if (g.mode !== 'build') g.fx.update(dt); };
  requestAnimationFrame(beat); return () => { live = false; g.fx.clear(); };
};
/** Music: what is on, and a button for every situation */
STAGES.music = (g, box) => {
  const A = g.audio, now = el('div', 'labnow'), row = el('div', 'labplay'); A.unlock(); let pick: Slot | null = null, was = '';
  const B = SLOTS.map(s => { const b = html('', s.name, 'button'); b.onclick = () => { pick = pick === s.id ? null : s.id; A.audition(pick); g.ui.sfx('ui_click'); tell(); }; return b; }); row.append(...B); box.append(now, row);
  const tell = () => { const p = A.playing, k = style('music'), at = SLOTS.find(s => s.id === p.slot)?.name ?? ''; B.forEach((b, i) => b.classList.toggle('on', SLOTS[i].id === p.slot)); const s = g.set.music * g.set.master < .01 ? '<b>The music is turned right down</b><span>Settings, Sound.</span>' : k === 'none' ? '<b>No music</b><span>Only the short fanfares.</span>' : p.state === 'record' ? `<b>${p.track!.t}</b><span>${p.track!.by}. ${at}</span>` : p.state === 'loading' ? `<b>Finding the record</b><span>${at}</span>` : p.state === 'fallback' ? `<b>House band</b><span>${p.loose ? 'This soundtrack lives in files beside the game, and a page opened from disk cannot read them.' : 'This soundtrack did not load, so the band is filling in.'}</span>` : p.state === 'house' ? `<b>House band</b><span>${at}</span>` : `<b>Nothing playing</b><span>${p.slot ? 'Press anywhere if your browser is waiting for you.' : 'The car radio is on. Press a button to hear the soundtrack.'}</span>`; if (s !== was) now.innerHTML = was = s; };
  tell(); const c = setInterval(tell, 300); return () => { clearInterval(c); A.audition(null); };
};
/** Car HUD: made-up readings that drive the real display, so nothing has to be crashed to see it */
const at = (v: number, o: Partial<Feed> = {}): Partial<Feed> => ({ v, ...o }); const TOP = 27;
export const TESTS: [string, (t: number) => Partial<Feed>][] = [
  ['Cruise', t => at(TOP * .55 + Math.sin(t * .7) * 2, { lat: Math.sin(t * .9) * 5 })],
  ['Flat out', t => at(TOP * Math.min(1, .5 + t * .25) + Math.sin(t * 2) * .2, { thr: 1 })],
  ['Rocket boost', t => { const u = t % 9; return at(u < 1 ? TOP : u < 5 ? TOP * (1 + (u - 1) * .85) : TOP * Math.max(1, 4.4 - (u - 5) * 1.3), { boost: u > 1 && u < 5, thr: 1, nitro: u < 1 ? 1 : u < 5 ? 1 - (u - 1) / 4 : 0, jolt: u > 1 && u < 1.05 ? .7 : 0 }); }],
  ['Low gas', t => at(TOP * .5, { gas: Math.max(.05, .27 - t * .025), thr: 1 })],
  ['Out of gas', t => at(Math.max(1.2, TOP * .55 * Math.exp(-Math.max(0, t - 1) * .35)), { gas: Math.max(0, .06 - t * .06), thr: 1 })],
  ['Refuel', t => at(0, { gas: Math.min(1, Math.max(0, t - .6) * .28), thr: 0 })],
  ['Engine trouble', t => at(TOP * .45, { check: t < 2 ? 0 : t < 5 ? 1 : 2, hurt: Math.max(.4, 1 - t * .1), heat: Math.min(.95, t * .14), jolt: t > 5 && t < 5.05 ? .8 : 0 })],
  ['Lost a wheel', t => at(TOP * Math.max(.3, .7 - t * .1), { tire: t < 1 ? 1 : 2, hurt: .7, jolt: t > 1 && t < 1.05 ? 1 : 0, lat: t > 1 ? Math.sin(t * 6) * 7 : 0 })],
  ['Electric vehicle', t => at(TOP * .6, { gas: null, charge: .72 + Math.sin(t * .3) * .1 })],
  ['Night', t => at(TOP * .6 + Math.sin(t) * 1.5, { night: 1 })],
  ['Flying', t => at(TOP * 1.0, { aux: { kind: 'alt', v: 45 + Math.sin(t * .5) * 28 }, tire: null })],
  ['On the water', t => at(8 + Math.sin(t * .4) * 2, { sea: true, cruise: 11, aux: { kind: 'bearing', v: 40 + t * 9 }, tire: null, lat: Math.sin(t * 1.3) * 6 })],
];
/** the display over the running game, with buttons to put it through its paces */
export function hudStage(g: Game, card: HTMLElement, row: HTMLElement) {
  const D = g.hud.dash, B = TESTS.map(([n], i) => { const b = html('', n, 'button'); b.onclick = () => { go(i); g.ui.sfx('ui_click'); }; return b; }); let k = 0, t = 0, last = 0, live = true, key = 0; const again = onStyle('carhud', () => { if (live && (k === 4 || k === 2)) go(k); }); row.append(...B);
  const go = (i: number) => { if (i === 5 && D.m.stage !== 3) { D.sim = feed(at(0, { gas: 0 })); D.m.update(D.sim, .02); D.m.moment = null; } k = i; t = 0; if (i === 4) { /* a fresh car every time, so every style gets to tell the joke in full */ key++; D.m.dries = 0; D.sim = feed(TESTS[4][1](0)); D.m.update(D.sim, .02); D.m.ign = Infinity; } B.forEach((b, j) => b.classList.toggle('on', j === i)); };
  const feed = (o: Partial<Feed>): Feed => ({ key: 'lab' + key, v: 0, cruise: TOP, metric: g.set.units !== 'mi', sea: false, gas: .8, charge: null, check: 0, tire: 0, hurt: 1, heat: null, nitro: null, boost: false, thr: .6, night: g.night() > .5 ? .8 : 0, lat: 0, lon: 0, jolt: 0, aux: null, ...o });
  const beat = (n: number) => { if (!live) return; requestAnimationFrame(beat); const dt = Math.min(.05, (n - last) / 1000 || 0); last = n; t += dt; const r = card.getBoundingClientRect(), top = r.top < innerHeight / 3; D.cover = top ? r.bottom : 0; D.sim = feed(TESTS[k][1](t)); D.update(dt, null); }; go(0); requestAnimationFrame(beat);
  return () => { live = false; again(); D.sim = null; D.cover = 0; D.update(0, null); };
}
export function openLab(g: Game, first?: string) {
  const choosable = STYLES.filter(s => s.opts.length > 1 && !s.with), open = choosable.filter(s => !DECIDED.has(s.id)), done = choosable.filter(s => DECIDED.has(s.id));
  const e = el('div', 'screen lab'), card = html('card labcard', ''), kinds = el('div', 'labkinds'), list = el('div', 'lablist scroll'), hint = html('labhint', '', 'p'), stage = el('div', 'labstage'), past = el('div', 'labpast'); let kind = first ?? open[0]?.id ?? '', unfolded = DECIDED.has(kind), off: (() => void) | undefined; const hide = g.ui.btn('Hide panel', () => { const h = e.classList.toggle('hid'); hide.textContent = h ? 'Show panel' : 'Hide panel'; }, { cls: 'plain small' });
  const save = () => { g.set.style = chosen(); g.store.mark(); };
  const shut = () => { off?.(); off = undefined; g.ui.close(e); save(); };
  const foot = el('div', 'row labfoot', hide, g.ui.btn('Copy my picks', () => g.scr.copyOut('My picks', picksText(), 'Paste this back to whoever is making the game.'), { cls: 'plain small' }), g.ui.btn('Paste picks', () => g.ui.text('Paste picks', '', t => { const n = readPicks(t); save(); draw(); g.ui.toast(n ? `${n} looks set.` : 'No picks in that text.', n ? 'good' : 'bad'); }, { area: true, ok: 'Use them' }), { cls: 'plain small' }), g.ui.btn('Done', shut, { cls: 'red' }));
  const draw = (keep = false) => {
    const K = STYLES.find(s => s.id === kind); const hud = kind === 'carhud'; e.classList.toggle('desk', kind === 'desk'); e.classList.toggle('hudlab', hud); e.classList.toggle('low', hud && style('carpos') === 'visor'); if (!hud) e.classList.remove('hid'); hide.style.display = hud ? '' : 'none';
    const tab = (s: typeof choosable[number]) => { const b = html(s.id === kind ? 'on' : '', `${s.name}<small>${s.opts.length}</small>`, 'button'); b.setAttribute('data-tab', ''); b.onclick = () => { kind = s.id; g.ui.sfx('ui_click'); draw(); }; return b; };
    kinds.replaceChildren(...open.map(tab)); kinds.style.display = open.length ? '' : 'none';
    const fold = html('labfold', `${unfolded ? 'Hide' : 'Show'} style archive<small>${done.length}</small><i>${unfolded ? '▾' : '▸'}</i>`, 'button'); fold.setAttribute('aria-expanded', String(unfolded));
    fold.onclick = () => { unfolded = !unfolded; if (!unfolded && DECIDED.has(kind)) kind = open[0]?.id ?? ''; g.ui.sfx('ui_click'); draw(); (past.firstElementChild as HTMLElement).focus(); };
    const shelf = el('div', 'labkinds'); shelf.append(...done.map(tab)); past.replaceChildren(fold, ...(unfolded ? [shelf] : []));
    /* the options sit directly under the tab that chose them */
    if (DECIDED.has(kind)) card.insertBefore(past, hint); else card.insertBefore(past, foot);
    hint.textContent = !K ? 'Nothing new to choose right now. Settled looks are in the style archive.' : kind === 'desk' ? K.opts.find(o => o.id === style(kind))!.note : K.hint; /* the workshop chooser is kept short, so it describes only the choice in use */
    if (hud && K) { /* two rows of choices side by side with a row of tests: see `with` in style.ts */ const rows = [K, ...STYLES.filter(s => s.with === kind)].map(R => { const r = el('div', 'labrow'); r.dataset.kind = R.id; r.append(html('', R.row ?? R.name, 'em'), ...R.opts.map(o => { const on = style(R.id) === o.id, b = html(on ? 'on' : '', o.name, 'button') as HTMLButtonElement; b.title = o.note; b.onclick = () => { setStyle(R.id, o.id); g.ui.sfx('ui_click'); save(); draw(true); (list.querySelector(`[data-kind=${R.id}] .on`) as HTMLElement)?.focus(); }; if (on && R === K) b.setAttribute('data-first', ''); return b; })); return r; }); const old = keep ? list.querySelector('.test') as HTMLElement | null : null, test = old ?? el('div', 'labrow test'); if (!old) test.append(html('', 'Try it', 'em')); list.replaceChildren(...rows, test); if (!keep) { off?.(); stage.replaceChildren(); off = hudStage(g, card, test); } return; }
    list.replaceChildren(...(K?.opts ?? []).map(o => { const on = style(kind) === o.id; const b = html('labopt' + (on ? ' on' : ''), `<b>${o.name}</b><span>${o.note}</span>${o.credit ? `<em>${o.credit}</em>` : ''}`, 'button'); b.onclick = () => { setStyle(kind, o.id); g.ui.sfx('ui_click'); save(); draw(true); }; if (on) b.setAttribute('data-first', ''); return b; }));
    if (!keep) { off?.(); stage.replaceChildren(); off = STAGES[kind]?.(g, stage) || undefined; stage.style.display = stage.childElementCount ? '' : 'none'; }
  };
  const step = (d: number) => { const at = (document.activeElement?.closest('[data-kind]') as HTMLElement | null)?.dataset.kind, K = STYLES.find(s => s.id === (at ?? kind)); if (!K) return; const i = K.opts.findIndex(o => o.id === style(K.id)); setStyle(K.id, K.opts[(i + d + K.opts.length) % K.opts.length].id); save(); draw(true); if (at) (list.querySelector(`[data-kind=${at}] .on`) as HTMLElement)?.focus(); };
  e.addEventListener('keydown', k => { const c = (k as KeyboardEvent).code; if (c === 'ArrowLeft' || c === 'ArrowRight') { step(c === 'ArrowLeft' ? -1 : 1); k.preventDefault(); k.stopPropagation(); } });
  card.append(html('', 'Style Lab', 'h2'), kinds, hint, list, foot); e.append(card, stage); draw(); g.ui.open(e, shut); return e;
}
