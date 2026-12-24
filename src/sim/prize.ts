/** What you get for beating The Variance: a small one of your own. Real parts, real rules, drives like a parish council. */
import { BP, UP } from './blueprints';
const b = new BP('The Small Variance').m('tin').c(13); b.fill(-2, 1, -4, 2, 1, 4).m('foam');
b.c(0).w('track', 3, 1, -5).w('track', 3, 1, -2).w('track', 3, 1, 1).w('track', 3, 1, 4);
b.p('plough', -1, 1, -5, { m: 'steel', c: 13 }).p('seat', 0, 2, -3).w('fridge', 1, 2, -4, { c: 17 }).w('egger', 2, 2, -4, { g: 1 });
b.p('v8', -2, 2, -1).p('v8', 1, 2, -1).p('v8', -2, 2, 2).p('v8', 1, 2, 2).p('gyro', 0, 2, 0).p('jerry', 0, 2, 4);
for (const [y, X, Z0, Z1] of [[4, 2, -2, 4], [6, 2, -1, 3]] as const) { b.c(0).m('steel'); for (const x of [-X, X]) for (const z of [Z0, Z1]) for (let h = y - (y === 4 ? 2 : 1); h < y; h++) if (!b.d.parts.some(q => q.p[0] === 8 + x && q.p[1] === h && q.p[2] === 13 + z)) b.p('cube', x, h, z, { m: 'tin', c: 13 }); b.m('foam').c(y === 4 ? 17 : 13).fill(-X, y, Z0, X, y, Z1); }
b.c(13); for (const x of [-2, 2]) for (const z of [-1, 3]) b.p('cone', x, 7, z, { o: UP, c: 13 });
b.p('dish', -1, 7, -1).p('mattress', -1, 7, 1, { g: 2 }).p('autopilot', 0, 2, -4, {});
export const PRIZE = b.done();
