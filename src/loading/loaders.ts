/** The load screens. Small and free of the rest of the game, because they are drawn before the game's own script has been read.
 *  The Style Lab mounts the same code for its preview. Every one sizes itself to its box, so it works full screen or in a corner. */
import { kindOf, onStyle, style } from '../core/style';
export const NAME = '12 Volt';
export interface Loader { /** how far along, 0 to 1, and what is being done */ set(k: number, msg: string): void; /** stop and say why */ fail(msg: string): void; stop(): void }
/** what the game says while it loads, for the preview */
export const STEPS: [number, string][] = [[.06, 'Loosening bolts'], [.14, 'Surveying the town, reluctantly'], [.3, 'Pouring car parks'], [.4, 'Waxing the sun'], [.46, 'Painting lines on things'], [.58, 'Parking the houses'], [.7, 'Parking the houses'], [.82, 'Parking the houses'], [.9, 'Waking the mechanic'], [.94, 'Breaking one for practice'], [.96, 'Letting the residents out'], [1, 'Standing well back']];

// The choice is also kept on its own, because reading the whole save this early would slow down the one screen that has to be quick.
const KEY = '12volt.loading';
export const remembered = () => { try { const id = localStorage.getItem(KEY); if (id && kindOf('loading').opts.some(o => o.id === id)) return id; } catch { /* no storage, use the default */ } return style('loading'); };
export const rememberLoader = () => onStyle('loading', id => { try { localStorage.setItem(KEY, id); } catch { /* it only lasts until the page closes */ } });

/** draws one screen into the box and returns what to do as progress k (0 to 1) moves */
type Make = (box: HTMLElement) => { step(k: number): void; stop?(): void };
const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const all = (box: HTMLElement, q: string) => [...box.querySelectorAll<HTMLElement>(q)];
const light = (es: Element[], k: number) => { const n = Math.floor(k * es.length + 1e-6); es.forEach((e, i) => e.classList.toggle('on', i < n)); return n; };
const MSG = '<p class="lmsg" role="status"></p>';
const BOLT = 'M34 0 L0 58 H26 L14 104 L62 38 H34 L50 0Z';

/** A car battery on jump leads. Twelve volts is six cells of two, and they fill one at a time. */
const battery: Make = box => {
  const clamp = (x: number, c: string, d: string, flip: number) => `<g class="lead" fill="none" stroke-linejoin="round" stroke-linecap="round"><path d="${d}" stroke="#231a2b" stroke-width="34"/><path d="${d}" stroke="${c}" stroke-width="20"/><g transform="translate(${x} 118) scale(${flip} 1)"><path d="M-26 -78 L-20 -14 L-34 34 L-8 30 L2 -10 L2 -78Z M30 -70 L10 -14 L34 34 L8 30 L-4 -10 L8 -74Z" fill="${c}" stroke="#231a2b" stroke-width="9"/><circle cx="1" cy="-18" r="9" fill="#ffe9a8" stroke="#231a2b" stroke-width="6"/></g></g>`;
  box.innerHTML = `<svg class="art" viewBox="0 0 900 640" aria-hidden="true">
    <ellipse cx="450" cy="604" rx="400" ry="26" fill="#e8a80c"/>
    ${clamp(216, '#e8372c', 'M200 60 C170 -60 60 -30 20 -120 S-140 -260 -420 -240', 1)}${clamp(684, '#2f86d8', 'M700 60 C730 -60 840 -30 880 -120 S1040 -260 1320 -240', -1)}
    <g class="body"><g fill="#c3bdca" stroke="#231a2b" stroke-width="10"><rect x="176" y="120" width="80" height="62" rx="10"/><rect x="644" y="120" width="80" height="62" rx="10"/></g>
    <rect x="80" y="170" width="740" height="420" rx="34" fill="#3b2d49" stroke="#231a2b" stroke-width="12"/><path d="M80 248 V204 Q80 170 114 170 H786 Q820 170 820 204 V248Z" fill="#57436a" stroke="#231a2b" stroke-width="12"/>
    ${range(6).map(i => `<circle cx="${315 + i * 54}" cy="209" r="15" fill="#3b2d49" stroke="#231a2b" stroke-width="7"/>`).join('')}
    <g fill="none" stroke-width="13" stroke-linecap="round"><path d="M192 209 H240 M216 185 V233" stroke="#ff6a57"/><path d="M660 209 H708" stroke="#6fbcff"/></g>
    <rect x="122" y="276" width="656" height="182" rx="18" fill="#fff6dc" stroke="#231a2b" stroke-width="9"/><path d="M126 430 H774 V440 Q774 454 760 454 H140 Q126 454 126 440Z" fill="#e8372c"/>
    <text x="450" y="414" text-anchor="middle" font-size="158" textLength="580" lengthAdjust="spacingAndGlyphs" fill="#231a2b">${NAME.toUpperCase()}</text>
    ${range(6).map(i => `<g class="cell"><rect x="${124 + i * 111}" y="484" width="97" height="76" rx="13" fill="#231a2b"/><rect class="juice" x="${132 + i * 111}" y="492" width="81" height="60" rx="8" fill="#a4e83a"/><rect class="juice" x="${140 + i * 111}" y="499" width="44" height="9" rx="4" fill="#ecffc0"/></g>`).join('')}</g>
    ${[[216, -1], [684, 1]].map(([x, s]) => `<g class="zap" transform="translate(${x} 96) scale(${s} 1)"><path d="${BOLT}" transform="translate(34 -106) rotate(24) scale(.86)" /><path d="${BOLT}" transform="translate(-88 -66) rotate(-34) scale(.62)"/><path d="${BOLT}" transform="translate(74 -28) rotate(66) scale(.5)"/></g>`).join('')}
  </svg>${MSG}`;
  const cells = all(box, '.cell'), art = box.querySelector('.art')!; let had = 0;
  return { step(k) { const n = light(cells, k); if (n > had) { art.classList.remove('jolt'); void (art as SVGElement).getBoundingClientRect(); art.classList.add('jolt'); } had = n; } };
};

/** Night, the dashboard. The needle climbs to twelve and the warning lights give up one by one. */
const WARN = ['OIL', 'BRAKES', 'DOOR', 'OTHER DOOR', 'GOOSE', 'SMELL', 'DESTINY', 'ENGINE'];
const dash: Make = box => {
  const at = (v: number, r: number) => { const a = (v / 12 * 240 - 210) * Math.PI / 180; return [500 + Math.cos(a) * r, 430 + Math.sin(a) * r]; };
  const tick = (v: number) => { const big = v % 2 === 0, [a, b] = at(v, 338), [c, d] = at(v, big ? 296 : 316), [x, y] = at(v, 252), hot = v >= 11; return `<path d="M${a} ${b} L${c} ${d}" stroke="${hot ? '#ffb02e' : '#d9f6ee'}" stroke-width="${big ? 11 : 6}" stroke-linecap="round"/>${big ? `<text x="${x}" y="${y + 17}" text-anchor="middle" font-size="${v === 12 ? 62 : 46}" fill="${hot ? '#ffb02e' : '#d9f6ee'}">${v}</text>` : ''}`; };
  const [ax, ay] = at(0, 368), [bx, by] = at(12, 368), len = 240 / 360 * 2 * Math.PI * 368;
  box.innerHTML = `<svg class="art" viewBox="80 20 840 824" aria-hidden="true"><defs><radialGradient id="ldglass"><stop offset="0" stop-color="#1c4650"/><stop offset=".8" stop-color="#0c2029"/><stop offset="1" stop-color="#081319"/></radialGradient></defs>
    <circle cx="500" cy="430" r="402" fill="#05090d"/><circle cx="500" cy="430" r="396" fill="url(#ldglass)" stroke="#8fa3a8" stroke-width="10"/>
    <g fill="none" stroke-width="18" stroke-linecap="round"><path d="M${ax} ${ay} A368 368 0 1 1 ${bx} ${by}" stroke="#16333c"/><path class="arc" d="M${ax} ${ay} A368 368 0 1 1 ${bx} ${by}" stroke="#46e6c0" stroke-dasharray="${len}" stroke-dashoffset="${len}"/></g>
    ${range(13).map(tick).join('')}
    <g class="needle"><path d="M488 470 L496 128 H504 L512 470Z" fill="#ff5135"/></g><circle cx="500" cy="430" r="40" fill="#101a20" stroke="#8fa3a8" stroke-width="7"/>
    <text class="glow" x="500" y="712" text-anchor="middle" font-size="122" textLength="385" lengthAdjust="spacingAndGlyphs" fill="#eafff8">${NAME.toUpperCase()}</text></svg>
    <div class="side"><div class="lamps" aria-hidden="true">${WARN.map((w, i) => `<span class="lamp ${i % 3 ? i % 3 === 1 ? 'amber' : 'red' : 'red'}">${w}</span>`).join('')}</div>${MSG}</div>`;
  const needle = box.querySelector<SVGElement>('.needle')!, arc = box.querySelector<SVGElement>('.arc')!, lamps = all(box, '.lamp');
  return { step(k) { needle.style.transform = `rotate(${k * 240 - 120}deg)`; arc.style.strokeDashoffset = String(len * (1 - k)); light(lamps, k); } };
};

/** The lid is off the fuse box. Twelve fuses, twelve volts. */
const FUSES: [string, string, string][] = [['10', '#e23b30', 'Horn'], ['15', '#2c7be0', 'Lights'], ['20', '#f4c51c', 'Wipers'], ['30', '#2fae57', 'Radio'], ['5', '#d9a066', 'Toaster'], ['25', '#eef3f5', 'Regret'], ['40', '#f0782a', 'Wings'], ['15', '#2c7be0', 'Left'], ['10', '#e23b30', 'Right'], ['30', '#2fae57', 'Rocket'], ['20', '#f4c51c', 'Geese'], ['7½', '#9a5a34', 'Spare']];
const fuse: Make = box => {
  box.innerHTML = `<div class="tray"><h1><span>${[...NAME.toUpperCase()].map(c => c === ' ' ? '&nbsp;' : c).join('')}</span></h1><div class="slots" aria-hidden="true">${FUSES.map(([a, c, n]) => `<div class="slot" style="--c:${c}"><div class="well"><i class="fuse"><b>${a}</b></i></div><small>${n}</small></div>`).join('')}</div>${MSG}</div>`;
  const slots = all(box, '.slot'); return { step(k) { light(slots, k); } };
};

/** Dusk, a motel sign, and somebody working through the switches. */
const neon: Make = box => {
  const L: [string, number, number, number, string][] = [['1', 372, 318, 330, '#4df0ff'], ['2', 552, 318, 330, '#4df0ff'], ['V', 310, 520, 208, '#ff5fae'], ['O', 452, 520, 208, '#ff5fae'], ['L', 590, 520, 208, '#ff5fae'], ['T', 708, 520, 208, '#ff5fae']];
  const P: number[][] = []; for (const i of range(12)) P.push([192 + i * 56, 24]); for (const i of range(9)) P.push([824, 76 + i * 56]); for (const i of range(12)) P.push([808 - i * 56, 576]); for (const i of range(9)) P.push([176, 524 - i * 56]);
  const letter = ([c, x, y, s, col]: typeof L[number]) => `<g class="tube" style="--c:${col}" font-size="${s}" text-anchor="middle"><text class="off" x="${x}" y="${y}">${c}</text><text class="lit halo" x="${x}" y="${y}">${c}</text><text class="lit" x="${x}" y="${y}">${c}</text></g>`;
  box.innerHTML = `<div class="hills" aria-hidden="true"></div><svg class="art" viewBox="130 -90 740 730" aria-hidden="true">
    <g fill="#170f2b"><rect x="282" y="560" width="34" height="1600"/><rect x="684" y="560" width="34" height="1600"/></g>
    <rect x="150" y="0" width="700" height="602" rx="58" fill="#f0445e"/><rect x="150" y="0" width="700" height="602" rx="58" fill="none" stroke="#170f2b" stroke-width="8"/><rect x="204" y="52" width="592" height="498" rx="30" fill="#1d1338" stroke="#170f2b" stroke-width="8"/>
    ${P.map(([x, y]) => `<circle class="bulb" cx="${x}" cy="${y}" r="11"/>`).join('')}${L.map(letter).join('')}
    <g class="tube" style="--c:#ffd84a" transform="translate(655 96) scale(1.75)"><path class="off" d="${BOLT}"/><path class="lit halo" d="${BOLT}"/><path class="lit" d="${BOLT}"/></g></svg>${MSG}`;
  const tubes = all(box, '.tube'), bulbs = all(box, '.bulb'); return { step(k) { light(tubes, k); light(bulbs, k); } };
};

/** The road atlas. Somebody planned these streets to be read from the air, and the car is doing all of them. */
const ROADS = ['M376 132 L446 76 L446 290', 'M548 138 C548 48 690 48 690 138 C690 196 566 238 548 290 L700 290', 'M104 366 L186 580 L268 366', 'M432 366 A88 107 0 1 1 431.9 366', 'M600 366 L600 580 L716 580', 'M756 366 L936 366 L846 366 L846 580'];
const atlas: Make = box => {
  const tree = (x: number, y: number, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><circle r="17" cx="4" cy="6" fill="#5f9f4b"/><circle r="17" fill="#86c463"/></g>`, house = (x: number, y: number, c: string, r = 0) => `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-17" y="-12" width="40" height="32" fill="#7fae6a"/><rect x="-20" y="-16" width="40" height="32" fill="${c}"/><path d="M-20 0 H20" stroke="#fff" stroke-opacity=".6" stroke-width="3"/></g>`;
  const place = (x: number, y: number, t: string, c = '#4a7a45', r = 0) => `<text x="${x}" y="${y}" font-size="23" text-anchor="middle" fill="${c}" class="place" transform="rotate(${r} ${x} ${y})">${t}</text>`;
  box.innerHTML = `<svg class="art" viewBox="50 20 940 600" aria-hidden="true">
    <g stroke="#a9d68c" stroke-width="3">${range(23).map(i => `<path d="M${-1500 + i * 180} -1500 V2200"/>`).join('')}${range(21).map(i => `<path d="M-1600 ${-1500 + i * 180} H2600"/>`).join('')}</g>
    <path d="M-1600 -120 C-900 -260 -500 40 -160 10 S60 180 190 170 S200 -60 330 -170 S500 -700 380 -1500" fill="none" stroke="#7cc8e8" stroke-width="54" stroke-linecap="round"/>
    <path d="M790 118 C840 60 960 70 1000 130 S1240 170 1200 260 S900 300 840 250 S750 170 790 118Z" fill="#7cc8e8"/>
    ${[[250, 60], [300, 230, 1.2], [60, 330], [325, 480, 1.1], [360, 330], [550, 590], [560, 340, .8], [660, 470, 1.3], [700, 400], [960, 480, 1.2], [930, 560], [40, 540, 1.4], [260, 610], [-80, 250, 1.6], [-160, 560, 1.3], [1100, 520, 1.5], [1200, 380], [620, -40, 1.4], [760, -90], [80, -80, 1.5], [480, 720, 1.4], [200, 760], [800, 740, 1.5], [350, -260, 1.4], [690, -300, 1.6], [560, 900, 1.6], [280, 960, 1.4], [760, 1000, 1.6]].map(([x, y, s]) => tree(x, y, s)).join('')}
    ${house(140, 262, '#e8574a', 12)}${house(200, 300, '#f2b134', 12)}${house(1030, 330, '#e8574a')}${house(900, 430, '#f2b134', 90)}${house(790, 480, '#5a8fd6', 90)}${house(500, 210, '#e8574a', 90)}${house(90, 640, '#5a8fd6', -8)}${house(700, 660, '#e8574a', 6)}${house(-60, 440, '#f2b134', 20)}${house(1080, 420, '#e8574a', -10)}
    ${place(930, 190, 'Lake Adequate', '#2c7ea6')}${place(118, 222, 'Heap Hills')}${place(432, 482, 'The Knot')}${place(960, 640, 'Too Much')}
    <g fill="none" stroke-linejoin="round" stroke-linecap="round">${ROADS.map(d => `<path d="${d}" stroke="#4c6b45" stroke-width="58"/>`).join('')}${ROADS.map(d => `<path d="${d}" stroke="#fffdf0" stroke-width="47"/>`).join('')}${ROADS.map(d => `<path class="done" d="${d}" stroke="#e0392f" stroke-width="47"/>`).join('')}${ROADS.map(d => `<path d="${d}" stroke="#ffd95a" stroke-width="5" stroke-dasharray="17 19"/>`).join('')}</g>
    <g class="car"><rect x="-38" y="-19" width="80" height="44" rx="13" fill="#0003"/><g fill="#231a2b"><rect x="-29" y="-26" width="20" height="52" rx="5"/><rect x="13" y="-26" width="20" height="52" rx="5"/></g><rect x="-40" y="-21" width="80" height="42" rx="13" fill="#2f86d8" stroke="#231a2b" stroke-width="6"/><rect x="-20" y="-14" width="36" height="28" rx="7" fill="#d7efff" stroke="#231a2b" stroke-width="5"/><path d="M36 -13 V-7 M36 7 V13" stroke="#fff3a0" stroke-width="6" stroke-linecap="round"/></g>
  </svg><div class="legend"><b>You are here</b>${MSG}</div>`;
  const done = all(box, '.done') as unknown as SVGPathElement[], car = box.querySelector('.car')!, len = done.map(p => p.getTotalLength()), sum = len.reduce((a, b) => a + b, 0), still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  done.forEach((p, i) => { p.style.strokeDasharray = `${len[i]} ${len[i] + 99}`; });
  let goal = 0, now = 0, last = 0, on = true;
  const draw = () => { let left = now * sum; for (let i = 0, here = false; i < done.length; i++) { const d = Math.max(0, Math.min(len[i], left)); done[i].style.strokeDashoffset = String(len[i] - d); done[i].style.visibility = d > 0 ? 'visible' : 'hidden'; if (!here && (left <= len[i] || i === done.length - 1)) { here = true; const a = done[i].getPointAtLength(Math.max(0, d - 2)), b = done[i].getPointAtLength(Math.min(len[i], Math.max(0, d - 2) + 3)); car.setAttribute('transform', `translate(${b.x} ${b.y}) rotate(${Math.atan2(b.y - a.y, b.x - a.x) * 180 / Math.PI})`); } left -= len[i]; } };
  // the car drives to where the loading has got to, and hurries when it is a long way behind
  const drive = (t: number) => { if (!on) return; requestAnimationFrame(drive); const dt = Math.min(.1, (t - last) / 1000 || 0); last = t; if (now === goal) return; now = still || goal < now ? goal : Math.min(goal, now + Math.max(.1, (goal - now) * 5) * dt); draw(); };
  draw(); requestAnimationFrame(drive); return { step(k) { goal = k; }, stop() { on = false; } };
};

const MAKE: Record<string, Make> = { battery, dash, fuse, neon, atlas };
export function mountLoader(box: HTMLElement, id: string): Loader {
  const was = [...box.classList].filter(c => c.startsWith('ld-')); box.classList.remove('failed', ...was); box.classList.add('loader', 'ld-' + id); const m = MAKE[id](box), msg = box.querySelector('.lmsg')!; m.step(0); msg.textContent = STEPS[0][1];
  return { set(k, t) { m.step(Math.max(0, Math.min(1, k))); if (msg.textContent !== t) msg.textContent = t; }, fail(t) { box.classList.add('failed'); msg.textContent = t; }, stop() { m.stop?.(); } };
}
