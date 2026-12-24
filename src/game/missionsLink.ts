/** One door between the game shell and the missions. */
export { MissionRun } from '../sim/mission'; export type { MissionDef, Marker, Medal, Line } from '../sim/mission';
export { MISSIONS, MISSION, unlocked } from '../data/missions';
import { MissionRun, MissionDef, Carry } from '../sim/mission'; import type { Phys } from '../sim/phys'; import type { Design } from '../sim/design';
export const makeRun = (ph: Phys, m: MissionDef, d: Design, o: { assist?: number; carry?: Carry | null }) => new MissionRun(ph, m, d, o);
