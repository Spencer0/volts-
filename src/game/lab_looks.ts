/** Style Lab stages for wheels, buildings and light: a camera on something worth judging, and an hour slider. Everything is put back when the stage closes. */
import { MissionView } from '../render/missionMarks';
import { PickupView } from '../render/pickups';
import { skins } from '../sim/wardrobe';
import * as T from 'three';
import { PAD, PADYAW, type Game } from './game'; import { el, html } from './ui'; import { STAGES } from './lab'; import { GB, M } from '../render/kit'; import { uber } from '../render/material'; import { VehicleView } from '../render/vehicleView'; import { BLUE } from '../sim/blueprints'; import type { Item } from '../world/layout_core'; import type { Design } from '../sim/design';
const H = Math.PI / 2;
type P3 = [number, number, number]; type Shot = { p: P3; l: P3; f: number; /** the view is under the workshop roof */ in?: boolean };
/** turn the camera a little so the subject sits in the part of the screen the panel leaves free */
function aside(s: Shot): Shot { const w = innerWidth, k = Math.min(374, w * .46) / w, dx = s.l[0] - s.p[0], dz = s.l[2] - s.p[2], L = Math.hypot(dx, s.l[1] - s.p[1], dz), h = Math.hypot(dx, dz) || 1, o = L * k * Math.tan(s.f * Math.PI / 360) * w / innerHeight; return { ...s, l: [s.l[0] + dz / h * o, s.l[1], s.l[2] - dx / h * o] }; }
/** looks from across the road at one building of these kinds: the camera must stand clear of every other building, with nothing tall in between, and the more neighbours in view the better */
function facing(g: Game, kinds: string[], dist: number, high: number, f: number): Shot | null {
  const big = g.L.items.filter(i => i.h > 3 && i.w > 4 && i.d > 4), hit = (x: number, z: number, m: number, not?: Item) => big.some(b => { if (b === not) return false; const c = Math.cos(b.yaw), s = Math.sin(b.yaw), u = (x - b.x) * c - (z - b.z) * s, v = (x - b.x) * s + (z - b.z) * c; return Math.abs(u) < b.w / 2 + m && Math.abs(v) < b.d / 2 + m; });
  let best: Shot | null = null, top = -1; for (const it of big) { if (!kinds.includes(it.k)) continue; const s = Math.sin(it.yaw), c = Math.cos(it.yaw), D = dist + it.d / 2; for (const side of [.4, -.4]) { const x = it.x - s * D + c * D * side, z = it.z - c * D - s * D * side; let clear = !hit(x, z, 4); for (let k = 1; k < 8 && clear; k++) clear = !hit(x + (it.x - x) * k / 9, z + (it.z - z) * k / 9, 1.5, it); if (!clear) continue; let n = 0; for (const b of big) if (b !== it) { const e = Math.hypot(b.x - it.x, b.z - it.z), ahead = (b.x - x) * (it.x - x) + (b.z - z) * (it.z - z); if (e < 90 && ahead > 0) n++; } if (n > top) { top = n; best = { p: [x, Math.max(it.y, g.ph.height(x, z)) + high, z], l: [it.x, it.y + Math.min(it.h * .42, high + 3), it.z], f }; } } }
  return best;
}
const VIEWS: [string, (g: Game) => Shot | null][] = [
  ['Shops', g => facing(g, ['shopbox', 'shopcorner', 'shopframe'], 24, 5.5, 52)], ['Homes', g => facing(g, ['house0', 'house1', 'house2', 'house3'], 25, 5, 52)], ['Downtown', g => facing(g, ['row', 'deco', 'brick'], 40, 7, 58)],
  ['High street', () => ({ p: [-250, 26, 60], l: [100, 8, -200], f: 60 })], ['Workshop', () => ({ p: [-264, 9.4, 127], l: [-243, 6.8, 147], f: 60, in: true })]];
const clock = (h: number) => `${Math.floor(h) % 24}:${String(Math.floor(h % 1 * 60)).padStart(2, '0')}`;
function town(g: Game, box: HTMLElement, first: string, rain: boolean) {
  const x = g.gfx, was = { h: x.hour, w: x.weather, r: x.rain, s: g.shotCam, u: g.under }, bar = el('div', 'labbar'), row = el('div', 'row'); let now = VIEWS.find(v => v[0] === first)!;
  const look = () => { const s = now[1](g); if (s) { g.shotCam = aside(s); g.under = !!s.in; } }; const mark = () => { [...row.children].forEach(b => b.classList.toggle('on', b.textContent === now[0])); };
  for (const v of VIEWS) { const b = html('', v[0], 'button'); b.onclick = () => { now = v; g.ui.sfx('ui_click'); look(); mark(); }; row.append(b); }
  if (rain) { const b = html('rain', 'Rain', 'button'); b.onclick = () => { x.weather = x.weather === 'rain' ? 'clear' : 'rain'; b.classList.toggle('wet', x.weather === 'rain'); g.ui.sfx('ui_click'); }; row.append(b); x.weather = 'clear'; }
  const t = el('input') as HTMLInputElement, o = el('span'); t.type = 'range'; t.min = '0'; t.max = '23.9'; t.step = '.1'; t.setAttribute('aria-label', 'Time of day'); x.hour = 10; t.value = '10'; o.textContent = clock(10); t.oninput = () => { x.hour = +t.value; o.textContent = clock(x.hour); }; t.onkeydown = e => e.stopPropagation();
  const l = html('labtime', '<b>Time</b>', 'label'); l.append(t, o); bar.append(row, l); box.append(bar); look(); mark(); addEventListener('resize', look);
  return () => { removeEventListener('resize', look); x.hour = was.h; x.weather = was.w; g.shotCam = was.s; g.under = was.u; };
}
STAGES.town = (g, box) => town(g, box, 'Shops', false);
STAGES.light = (g, box) => town(g, box, 'High street', true);
/** your own vehicle on a turntable, and a row of the commonest wheels in front of it */
STAGES.wheels = (g, box) => {
  const was = { s: g.shotCam, u: g.under, h: g.gfx.hour }, X = -262, Z = 74, Y = Math.max(g.ph.height(X, Z), g.ph.height(X, Z + 6), g.ph.height(X - 6, Z - 5)) + .03, own = g.design; const d: Design = JSON.parse(JSON.stringify(own?.parts.length ? own : BLUE.racer.d)); d.cos = [];
  const lay = (parts: [string, number][]) => new VehicleView({ name: '', parts: parts.map(([id, x]) => ({ id, p: [8, 0, 13 + x], o: 0 })) } as unknown as Design);
  const size = (v: VehicleView) => { v.pose(0); /* the shader moves each piece by its bone, so the box is taken after the same move */ const P = v.solid.geometry.attributes.position, B = v.solid.geometry.attributes.bone, D = v.data, b = new T.Box3(), q = new T.Vector3(); for (let i = 0; i < P.count; i++) { const o = B.getX(i) * 16, x = P.getX(i), y = P.getY(i), z = P.getZ(i), r = (k: number) => D[o + k] * x + D[o + k + 1] * y + D[o + k + 2] * z + D[o + k + 3]; b.expandByPoint(q.set(r(0), r(4), r(8))); } return b; };
  const car = new VehicleView(d), row = lay([['pram', -4], ['commuter', -2.9], ['slick', -1.75], ['knobbly', -.5], ['studded', .8], ['donut', 2.1], ['monster', 3.95]]); const a = size(car), b = size(row), spin = new T.Group(), c = a.getCenter(new T.Vector3()), r = Math.max(2, Math.hypot(a.max.x - a.min.x, a.max.z - a.min.z) / 2);
  car.group.position.set(-c.x, -a.min.y, -c.z); spin.add(car.group); const up = 1.5, g3 = new GB(), n = 28; g3.col(0x2b2440, M.PLASTIC).cyl(r + .5, .24, 0, .12, 0, 'y', 36); g3.col(0x1f8f8a, M.PLASTIC).cyl(r + .2, up - .3, 0, up / 2, 0, 'y', 36); for (let i = 0; i < n; i++) g3.col(i % 2 ? 0xffc93b : 0x2b2440, M.PLASTIC).in(0, up - .12, 0, 0, i / n * Math.PI * 2, 0, q => q.box((r + .35) * 2 * Math.tan(Math.PI / n), .24, .3, 0, 0, r + .2, .02)); g3.col(0xd8cfe8, M.PLASTIC).cyl(r + .3, .1, 0, up - .05, 0, 'y', 36);
  const mat = uber({ sway: false, detail: .5, key: 'gd' }), stand = new T.Mesh(g3.build(), mat); stand.castShadow = stand.receiveShadow = true; car.group.position.y += up; spin.add(stand); spin.position.set(X - r - 1.9, Y, Z); row.group.position.set(X, Y - b.min.y, Z); g.gfx.scene.add(spin, row.group);
  const wide = Math.max(4.9, r * 1.15), f = 34, view = () => { const share = 1 - Math.min(374, innerWidth * .46) / innerWidth, D = wide / (Math.tan(f * Math.PI / 360) * innerWidth / innerHeight * share); g.shotCam = aside({ p: [X + D, Y + D * .16 + .9, Z - D * .1], l: [X - 1, Y + 1.55, Z], f }); }; view(); addEventListener('resize', view); g.under = false; g.gfx.hour = 10;
  let on = true, last = performance.now(); const tick = (t: number) => { if (!on) return; spin.rotation.y += Math.min(.05, (t - last) / 1000) * .55; last = t; requestAnimationFrame(tick); }; requestAnimationFrame(tick); void box;
  return () => { on = false; removeEventListener('resize', view); car.dispose(); row.dispose(); stand.geometry.dispose(); mat.dispose(); spin.removeFromParent(); g.shotCam = was.s; g.under = was.u; g.gfx.hour = was.h; };
};

// A display copy in the garage forecourt, independent of collected parts.
STAGES.pickups = (g, box) => {
  const previous = { camera: g.shotCam, under: g.under };
  const preview = new PickupView(), pos = new T.Vector3(-262, g.ph.height(-262, 74) + .03, 74);
  const samples = [['donut', 'Wheel'], ['rocket', 'Rocket'], ['skin:' + skins[0].id, 'Hat'], ['volts', 'Volts']];
  const row = el('div', 'labplay');
  let selected = samples[0][0];
  for (const [id, label] of samples) {
    const button = html(selected === id ? 'on' : '', label, 'button');
    button.onclick = () => {
      selected = id;
      for (const b of row.children) b.classList.toggle('on', b === button);
      g.ui.sfx('ui_click');
    };
    row.append(button);
  }
  box.append(row);
  const aim = () => {
    const share = 1 - Math.min(374, innerWidth * .46) / innerWidth;
    const distance = 8 / Math.min(1, innerWidth * share / innerHeight);
    g.shotCam = aside({ p: [pos.x + distance, pos.y + 2 + distance * .24, pos.z],
      l: [pos.x, pos.y + 2, pos.z], f: 36 });
  };
  g.under = false;
  aim();
  addEventListener('resize', aim);
  let frame: number;
  const tick = (ms: number) => {
    for (const [id] of samples) preview.update(g.gfx.scene, id, id, pos, id === selected, ms / 1000, g.gfx.cam);
    frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    removeEventListener('resize', aim);
    preview.dispose();
    g.shotCam = previous.camera;
    g.under = previous.under;
  };
};

/** the real workshop panels, around a small chooser. Opened from elsewhere, they are stood up for the look and taken down again. */
STAGES.desk = g => {
  // nothing that drives off, undoes or renames should be pressed from in here; the parts bin stays live to look through
  const still = ['.form', '.note', '.tools', '.go'].map(q => g.bui.root.querySelector<HTMLElement>(q)!); for (const e of still) e.inert = true;
  let down = () => { };
  if (g.mode !== 'build') {
    const C = g.cam, was = { s: g.shotCam, u: g.under, yaw: C.yaw, pitch: C.pitch, dist: C.dist, look: C.look.clone() };
    g.b.open(g.design ?? g.scr.starter(), PAD, PADYAW); g.bui.show(true); g.shotCam = { p: [PAD.x + 5.5, PAD.y + 3.6, PAD.z - 5.5], l: [PAD.x, PAD.y + .6, PAD.z], f: 55 }; g.under = true;
    down = () => { g.bui.show(false); g.b.close(); g.shotCam = was.s; g.under = was.u; C.yaw = was.yaw; C.pitch = was.pitch; C.dist = was.dist; C.look.copy(was.look); };
  }
  return () => { for (const e of still) e.inert = false; down(); };
};

/** the free-roam marker on the forecourt, and a camera that can drive up to it: the looks react to distance, so standing still would hide half of each one */
STAGES.missions = (g, box) => {
  const view = new MissionView(), was = { s: g.shotCam, u: g.under }, x = -262, z = 74, spot = { x, y: g.ph.height(x, z) + .03, z, yaw: H }; g.gfx.scene.add(view.group); g.under = false;
  const SHOTS: [string, (t: number) => number][] = [['Drive up', t => { const u = t % 9 / 9; return 19 + 43 * (1 + Math.cos(Math.min(1, u * 1.5) * Math.PI)) / 2; }], ['Close up', () => 19], ['Far away', () => 62]]; let now = 0, t0 = performance.now(), frame = 0;
  const row = el('div', 'labplay'); SHOTS.forEach(([name], i) => { const b = html(i ? '' : 'on', name, 'button'); b.onclick = () => { now = i; t0 = performance.now(); g.ui.sfx('ui_click'); [...row.children].forEach(q => q.classList.toggle('on', q === b)); }; row.append(b); }); box.append(row);
  const tick = (ms: number) => { const share = 1 - Math.min(374, innerWidth * .46) / innerWidth, d = SHOTS[now][1](Math.max(0, ms - t0) / 1000) / Math.min(1, innerWidth * share / innerHeight), hi = 3.6; g.shotCam = aside({ p: [x + d, spot.y + 2.6 + d * .09, z], l: [x, spot.y + hi, z], f: 44 }); view.update([spot], g.gfx.cam.position, ms / 1000); frame = requestAnimationFrame(tick); }; frame = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(frame); view.dispose(); g.shotCam = was.s; g.under = was.u; };
};
