/** Picture sequences of the car HUD: the dial giving way under boost, and running dry, in every style.
 *  node tools/play.mjs tools/hudstrip.mjs --html=dist/index.html   Pictures go to .tmp/hud/strip_* */
import { ST, prep, pose } from './hudsheet.mjs';
export default async C => { const { ev, page, wait, log, shot } = C; await prep(C); await shot('bg'); await ev(() => { game.hud.update = () => { }; }); const snap = async (n, clip) => { await wait(120); await page.screenshot({ path: `.tmp/hud/strip_${n}.png`, clip }); };
  for (const s of ST) { let i = 0; for (const t of [.9, 1.5, 2.4, 3.4, 4.9, 8.4]) { await pose(ev, s, 'dash', 'Rocket boost', t); await snap(`boost_${s}_${i++}`, { x: 290, y: 440, width: 700, height: 280 }); } i = 0; for (const t of [.8, 1.5, 1.95, 2.8, 4]) { await pose(ev, s, 'dash', 'Out of gas', t); await snap(`dry_${s}_${i++}`); } await pose(ev, s, 'dash', 'Refuel', 3); await snap(`dry_${s}_${i}`); } log('strips done'); };
