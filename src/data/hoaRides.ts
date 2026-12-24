/** What HOA Compliance drives: real designs from real parts, so they can be wrecked, towed, glued and laughed at like anything else. */
import { BP, FWD, RIGHT, BACK, LEFT, UP } from '../sim/blueprints';
import type { Design } from '../sim/design';
const LILAC = 12, CREAM = 16, MAUVE = 13;
/** Level 1-2: a golf cart with a sign on it saying that it has a sign on it. */
function cart(): Design {
  const b = new BP('Compliance Cart').c(LILAC).fill(0, 0, -2, 0, 0, 2).w('cube', 1, 0, -1).w('cube', 1, 0, 0).w('cube', 1, 0, 1).c(0).w('commuter', 1, 0, -2).w('commuter', 1, 0, 2);
  b.p('seat', 0, 1, 0).p('commute4', 0, 1, 1).p('jerry', 0, 0, 3).p('wedge', 0, 1, -2, { c: CREAM }).p('panel', 0, 1, -1, { c: CREAM }).w('wedge', 1, 1, -1, { c: LILAC });
  b.w('pole', 1, 1, 0, { o: UP, c: CREAM }).w('pole', 1, 2, 0, { o: UP, c: CREAM }).p('plate', -1, 3, -1, { c: CREAM }).p('tail', 0, 4, 0, { c: LILAC }); const d = b.done(); d.plate = 'H0A 001'; return d;
}
/** Level 3-4: leaf blowers, all pointing at you. */
function blower(): Design {
  const b = new BP('Leaf Relocation Unit').c(LILAC).fill(-1, 0, -3, 1, 0, 2).c(0).w('knobbly', 2, 0, -3).w('knobbly', 2, 0, 2);
  b.c(CREAM).fill(-1, 1, -3, 1, 1, -3).w('pole', 1, 2, -3, { o: UP }).w('pole', 1, 1, -1, { o: UP }).w('pole', 1, 2, -1, { o: UP }).c(LILAC).p('plate', -1, 3, -3).c(0).p('seat', 0, 1, -1).p('diesel', -1, 1, 0).p('jerry', 1, 1, 0).p('jerry', 1, 1, 1).w('tyrewall', 1, 1, 2);
  b.p('leafblower', 0, 0, -4, { o: BACK, g: 1 }).w('leafblower', 1, 0, -4, { o: BACK, g: 1 }).w('leafblower', 1, 1, -4, { o: BACK, g: 1 }).p('tail', 0, 4, -2, { c: LILAC }); const d = b.done(); d.modes = ['auto', 'hold']; d.plate = 'BL0 W3R'; return d;
}
/** Level 5: the Enforcement Gazebo. Planning permission was granted retrospectively, by itself. */
function gazebo(): Design {
  const b = new BP('The Enforcement Gazebo').c(CREAM).p('plate', -1, 0, -1).w('beam', 2, 0, -1).p('beam', -1, 0, -2, { o: RIGHT }).p('beam', -1, 0, 2, { o: RIGHT }).w('longpole', 2, 1, -1, { o: UP }).w('longpole', 2, 1, 1, { o: UP });
  b.c(LILAC).p('plate', -1, 5, -1, { c: CREAM }); for (let i = -1; i <= 1; i++) b.p('wedge', i, 5, -2, { o: FWD }).p('wedge', i, 5, 2, { o: BACK }).p('wedge', 2, 5, i, { o: RIGHT }).p('wedge', -2, 5, i, { o: LEFT });
  b.c(0).p('pole', 0, 6, 0, { o: UP }).p('helirotor', -2, 7, -2).p('seat', 0, 1, -1).p('v8', -1, 1, 0).p('jerry', 1, 1, 0).p('jerry', 1, 1, 1).p('tail', 0, 1, 2, { c: MAUVE }).w('panel', 1, 1, -2, { c: LILAC }).w('frame', 2, 1, 0, { c: CREAM });
  const d = b.done(); d.plate = 'CL4U5E 9'; return d;
}
export type RideKind = 'cart' | 'blower' | 'gazebo';
export const HOA_RIDES: Record<RideKind, Design> = { cart: cart(), blower: blower(), gazebo: gazebo() };
