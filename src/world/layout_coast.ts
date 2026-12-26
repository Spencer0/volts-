/** The water added after a playthrough: Lake Superfluous out past the Ring Road, and the west coast with its boardwalk. */
import { Builder, MERE, SKERRY, coastX, dug, mereShore, seaShore, N, CS } from './layout_core';
import type { Was } from './layout_dense';
import { Rng } from '../core/math';
import { HALF } from './types';
import { Surf } from './types';
import { bld, pole } from './layout_town';
const PI = Math.PI, H = PI / 2;

/** A flat timber deck: drawn and solid from the same numbers. yaw turns its length from north-south to east-west. */
function deck(b: Builder, x: number, z: number, along: 'x' | 'z', w: number, len: number, top: number) {
  const yaw = along === 'x' ? H : 0, n = Math.ceil(len / 40);
  for (let i = 0; i < n; i++) { const o = -len / 2 + (i + .5) * len / n; b.item('boardwalk', x + (along === 'x' ? o : 0), z + (along === 'z' ? o : 0), yaw, w, .4, len / n, { abs: top }); }
  b.box(x, top - .2, z, along === 'x' ? len / 2 : w / 2, .2, along === 'x' ? w / 2 : len / 2, 0, Surf.Steel);
}
/** A sloping strip from one line of points up (or down) to another, so wheels roll on and off a deck */
function lip(b: Builder, a: number[][], c: number[][]) {
  const v: number[] = [], ix: number[] = [];
  a.forEach((p, i) => { v.push(...p, ...c[i]); if (i) { const k = (i - 1) * 2; ix.push(k, k + 1, k + 3, k, k + 3, k + 2); } });
  // wind it to face the sky whichever way the two lines were given
  const u = [v[3] - v[0], v[5] - v[2]], w = [v[6] - v[0], v[8] - v[2]]; if (u[1] * w[0] - u[0] * w[1] > 0) for (let i = 0; i < ix.length; i += 3) [ix[i + 1], ix[i + 2]] = [ix[i + 2], ix[i + 1]];
  b.mesh(0, 0, 0, 0, v, ix, Surf.Steel, 'plank');
}

/** Digs both, clears whatever the filler had put there, and then builds on the banks. Runs last, with its own dice. */
export function waters(b: Builder, was: Was) {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const k = j * N + i; b.H[k] = dug(-HALF + i * CS, -HALF + j * CS, b.H[k]); }
  const wet = (x: number, z: number, m = 14) => mereShore(x, z) < m || seaShore(x, z) < m + 4 || x < -1076 && z > -250 && z < 430;
  b.items = b.items.filter((it, i) => i < was.items || !wet(it.x, it.z, it.k === 'tree' ? 26 : 12));
  const map = new Map<number, number>(), keep: number[] = []; b.props.forEach((p, i) => { if (i >= was.props && wet(p.x, p.z)) return; map.set(i, keep.length); keep.push(i); });
  b.props = keep.map(i => b.props[i]); b.lampProp = b.lampProp.filter(i => map.has(i)).map(i => map.get(i)!);
  b.lamps = b.lamps.filter(l => { const p = (l as any).prop; if (p === undefined) return !wet(l.x, l.z); if (!map.has(p)) return false; (l as any).prop = map.get(p); return true; });
  b.paints = b.paints.filter((p, i) => i < was.paints || !wet(p.x, p.z));
  // Some colliders are only added once everything has a height, so this waits its turn. What the banks
  // themselves add must survive it, decks over water included.
  const boxes = b.boxes.length, cyls = b.cyls.length, ours = new Set<object>();
  b.late.push(() => { b.boxes = b.boxes.filter((q, i) => i < was.boxes || ours.has(q) || Math.max(q.hx, q.hz) > 60 || !wet(q.x, q.z)); b.cyls = b.cyls.filter((q, i) => i < was.cyls || ours.has(q) || !wet(q.x, q.z)); });
  const dice = b.rng; b.rng = new Rng(4107); mere(b); coast(b); b.rng = dice;
  for (const q of b.boxes.slice(boxes)) ours.add(q); for (const q of b.cyls.slice(cyls)) ours.add(q);
}

function mere(b: Builder) {
  const { x: X, z: Z } = MERE, at = (a: number, r: number): [number, number] => [X + Math.cos(a) * r, Z + Math.sin(a) * r];
  // the island, and the reason anyone goes to it
  b.item('bigduck', X, Z, 2.6, 14, 15, 18, { abs: 2.6 });
  b.lbox({ x: X, y: 2.6, z: Z, yaw: 2.6 }, 0, 3.6, 1.2, 4.6, 3.6, 6.2); b.lbox({ x: X, y: 2.6, z: Z, yaw: 2.6 }, 0, 9.6, -3.6, 2.8, 2.8, 2.8);
  for (const [a, r, h] of [[.6, 19, 8], [2.5, 20, 9.5], [4.2, 18, 7]]) { const [x, z] = at(a, r); b.item('palm', x, z, a, 2, h, 2, {}); b.late.push(() => b.cyl(x, b.hAt(x, z) - 1, z, .35, h)); }
  for (const a of [1.4, 3.3, 5.3]) { const [x, z] = at(a, 17); b.prop('bench', x, z, -a + H); }
  // a causeway to it from the south, and a diving pier from the west
  deck(b, X, Z + 77, 'z', 8, 106, 1.3);
  lip(b, [[X - 4, 1.3, Z + 130], [X + 4, 1.3, Z + 130]], [[X - 4, b.hAt(X - 4, Z + 137), Z + 137], [X + 4, b.hAt(X + 4, Z + 137), Z + 137]]);
  lip(b, [[X - 4, 1.3, Z + 24], [X + 4, 1.3, Z + 24]], [[X - 4, b.hAt(X - 4, Z + 20), Z + 20], [X + 4, b.hAt(X + 4, Z + 20), Z + 20]]);
  deck(b, X - 112, Z, 'x', 8, 48, 1.3);
  lip(b, [[X - 136, 1.3, Z - 4], [X - 136, 1.3, Z + 4]], [[X - 143, b.hAt(X - 143, Z - 4), Z - 4], [X - 143, b.hAt(X - 143, Z + 4), Z + 4]]);
  b.ramp(X - 93, Z, -H, 7, 10, 2.4, 'Superfluous Splash', { y: 1.3, look: 'floatramp' });
  for (let z = Z + 30; z <= Z + 126; z += 16) for (const s of [-1, 1]) b.prop('bollard', X + s * 3.6, z, 0, 0, undefined, 1.3);
  for (let i = 0; i < 9; i++) { const [x, z] = at(i * .7 + .35, 55 + (i % 3) * 22); if (Math.abs(x - X) > 12 || z < Z) b.prop('buoy', x, z, 0, 0, i % 3, -.5); }
  for (const [a, r, yaw] of [[3.9, 92, .6], [5.6, 78, 2.3], [.5, 96, -1.1], [2.2, 100, 1.7]]) { const [x, z] = at(a, r); b.item('boat', x, z, yaw, 2.8, 2.6, 7.5, { abs: -.7 }); b.late.push(() => b.box(x, .1, z, 1.4, .7, 3.6, yaw)); }
  for (let i = 0; i < 5; i++) { const [x, z] = at(3.5 + i * .5, 34 + i * 9); b.prop('rubberring', x, z, i, 0, i % 4, -.2); }
  // the shore
  for (let i = 0; i < 16; i++) { const a = i / 16 * PI * 2 + .12, [x, z] = at(a, 148); if (Math.abs(a - H) < .3 || Math.abs(a - PI) < .3) continue; if (i % 2) { b.item('palm', x, z, a, 2, 7 + i % 3, 2, {}); b.late.push(() => b.cyl(x, b.hAt(x, z) - 1, z, .35, 7)); } else { b.prop('parasol', x, z, 0, 0, i % 4); b.prop('chair', x + 2, z + 1, a); b.prop('chair', x - 2, z + 1.4, a + 1); b.prop('beachball', x + 3, z - 3, 0); } }
  for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2 + .45, [x, z] = at(a, 141); b.prop('lamp', x, z, 0); }
  bld(b, 'kiosk', X - 154, Z + 22, -H, 7, 4.2, 6, { t: 'mere_hire' });
  pole(b, 'mere', X - 152, Z - 20, H, 9, 3, 2.2, { style: 1 }); pole(b, 'mere', X - 18, Z + 146, 0, 9, 3, 2.2, { style: 1 });
}

function coast(b: Builder) {
  const X0 = -1114, X1 = -1100, Y = 1.55, Z0 = -220, Z1 = 400, mid = (Z0 + Z1) / 2, PZ = 90;
  b.area(-1089, mid, 0, 24, Z1 - Z0 + 60, Surf.Sand, 0xe8d29c);
  deck(b, (X0 + X1) / 2, mid, 'z', X1 - X0, Z1 - Z0, Y);
  { const a: number[][] = [], c: number[][] = []; for (let z = Z0; z <= Z1 + .1; z += 10) { a.push([X1, Y, z]); c.push([X1 + 4, b.hAt(X1 + 4, z) + .02, z]); } lip(b, a, c); }
  for (const [z, s] of [[Z0, -1], [Z1, 1]]) lip(b, [[X0, Y, z], [X1, Y, z]], [[X0, Math.max(0, b.hAt(X0, z + s * 7)), z + s * 7], [X1, b.hAt(X1, z + s * 7) + .02, z + s * 7]]);
  // along the deck: knock-over things
  for (let z = Z0 + 4; z < Z1; z += 7) if (Math.abs(z - PZ) > 8 && Math.abs(z + 130) > 7) b.prop('bollard', X0 + .5, z, 0, 0, undefined, Y);
  for (let z = Z0 + 16; z < Z1; z += 30) { b.prop('lamp', X1 - .6, z, 0, 0, undefined, Y); if (Math.abs(z + 12 - PZ) > 14) b.prop('bench', X0 + 2.2, z + 12, H, 0, undefined, Y); }
  b.ramp(-1109, -130, H, 8, 10, 2.4, 'The Outgoing Tide', { y: Y, look: 'plank' });
  // the pier, and the wheel at the end of it
  deck(b, -1140, PZ, 'x', 12, 52, Y); deck(b, -1177.5, PZ, 'z', 23, 48, Y);
  for (let x = -1120; x >= -1162; x -= 7) for (const s of [-1, 1]) b.prop('bollard', x, PZ + s * 5.5, 0, 0, undefined, Y);
  for (let z = PZ - 22; z <= PZ + 22; z += 5.5) b.prop('bollard', -1188.4, z, 0, 0, undefined, Y);
  for (const x of [-1125, -1150]) b.prop('lamp', x, PZ - 5.4, 0, 0, undefined, Y);
  b.item('ferris', -1178, PZ, 0, 7, 35, 34, { abs: Y });
  for (const dx of [-3, 3]) for (const dz of [-9, 9]) b.cyls.push({ x: -1178 + dx, y: -2, z: PZ + dz, r: .5, hy: 7 });
  bld(b, 'kiosk', -1171, PZ - 19, -H, 5, 3.6, 4.4, { t: 'sea_wheel', y: Y });
  // the front: huts, kiosks and attractions, all facing the water
  const front = (k: string, x: number, z: number, w: number, h: number, d: number, o: { t?: string; c?: number } = {}) => bld(b, k, x, z, H, w, h, d, o);
  for (const [z, c] of [[-200, 0], [-178, 3], [320, 1], [342, 5]]) front('huts', -1088, z, 18, 4, 3.6, { c });
  front('kiosk', -1089, -88, 7, 4.2, 6, { t: 'sea_ice', c: 1 }); front('kiosk', -1089, 34, 7, 4.2, 6, { t: 'sea_fish', c: 4 }); front('kiosk', -1089, 178, 7, 4.2, 6, { t: 'sea_rock', c: 2 }); front('cafe', -1086, -40, 12, 5, 9, { t: 'sea_cafe' });
  front('lemonade', -1090, 10, 4.6, 3.2, 1.8);
  { const x = -1086, z = 128, y = b.hAt(x, z); b.pad(x, z, 0, 10, 10, y, 4); b.item('gazebo', x, z, 0, 10, 7, 10, { abs: y }); for (const sx of [-3, 3]) for (const sz of [-3, 3]) b.cyl(x + sx, y - 1, z + sz, .2, 5); }
  { const x = -1086, z = 214, y = b.hAt(x, z); b.pad(x, z, 0, 13, 13, y, 5); b.item('flume', x, z, 0, 13, 13, 13, { abs: y }); b.cyl(x, y - 1, z, 2.6, 12.4); b.item('splash', x - 2, z + 18, 0, 6, 5, 6, {}); b.late.push(() => b.cyl(x - 2, b.hAt(x - 2, z + 18) - 1, z + 18, .5, 5)); }
  for (let z = Z0 + 26, i = 0; z < Z1; z += 46, i++) { const x = -1096; b.item('palm', x, z, i * 1.7, 2, 7.5 + i % 3, 2, {}); b.late.push(() => b.cyl(x, b.hAt(x, z) - 1, z, .35, 7)); }
  for (let z = Z0 + 40, i = 0; z < Z1 - 20; z += 33, i++) if (Math.abs(z - 214) > 22 && Math.abs(z - 128) > 14) { const x = -1092 + (i % 2) * 3; b.prop('parasol', x, z, 0, 0, i % 4); b.prop('chair', x - 1.6, z + 2.2, H + (i % 3) * .3); b.prop('chair', x - 1.8, z - 2.4, H - (i % 2) * .4); if (i % 2) b.prop('beachball', x + 2, z + 5, 0); if (i % 3 === 0) b.prop('rubberring', x + 1.5, z - 4.5, i, 0, i % 4); }
  pole(b, 'boardwalk', -1080, 66, -H, 10, 3.2, 2.4, { style: 1 }); pole(b, 'boardwalk', -1090, Z1 + 16, -H * 1.6, 10, 3.2, 2.4, { style: 1 }); pole(b, 'sea', -1093, -232, -H, 8, 2.8, 1.6, { style: 2 });
  // out on the water
  for (const [x, z, yaw] of [[-1142, -58, .5], [-1152, 196, -.3], [-1136, 318, 2.6], [-1172, -170, 1.2], [-1160, 420, .1]]) { b.item('boat', x, z, yaw, 2.8, 2.6, 7.5, { abs: -.7 }); b.box(x, .1, z, 1.4, .7, 3.6, yaw); }
  for (let i = 0; i < 16; i++) { const z = -260 + i * 46, x = -1150 - (i * 29 % 34); if (Math.abs(z - PZ) > 34) b.prop('buoy', x, z, 0, 0, i % 3, -.5); }
  for (let i = 0; i < 6; i++) b.prop('rubberring', -1122 - (i % 3) * 5, -110 + i * 71, i, 0, i % 4, -.2);
  b.item('lighthouse', SKERRY.x, SKERRY.z, -H, 8, 26, 8, { abs: 2.3, t: 'seahouse' }); b.cyl(SKERRY.x, 1, SKERRY.z, 3.6, 23);
}
