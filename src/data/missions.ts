/** The whole job list, in story order. */
import { MissionDef, MissionRun, Medal } from '../sim/mission';
import { Phys } from '../sim/phys';
import { Design } from '../sim/design';
import { ACT1 } from './missions_act1';
import { ACT2 } from './missions_act2';
import { ACT3 } from './missions_act3';
import { ACT4 } from './missions_act4';
import { ACT5 } from './missions_act5';
import { SIDES } from './missions_side';
import { SNOW } from './missions_snow';
export const MISSIONS: MissionDef[] = [...ACT1, ...ACT2, ...ACT3, ...ACT4, ...ACT5, ...SIDES, ...SNOW].map((m, i) => (m.n = i + 1, m));
export const MISSION: Record<string, MissionDef> = Object.fromEntries(MISSIONS.map(m => [m.id, m]));
export const mainWins = (won: Record<string, Medal>) => MISSIONS.reduce((n, m) => n + (m.kind !== 'side' && !m.snow && won[m.id] > 0 ? 1 : 0), 0);
/** everything that can be started now, finished ones included */
export function unlocked(won: Record<string, Medal>): MissionDef[] { const n = mainWins(won), ok = (id: string) => (won[id] ?? 0) > 0; return MISSIONS.filter(m => m.after.every(ok) && (!m.afterAny?.length || m.afterAny.some(ok)) && n >= (m.afterCount ?? 0)); }
export const makeRun = (ph: Phys, def: MissionDef, design: Design, opt?: ConstructorParameters<typeof MissionRun>[3]) => new MissionRun(ph, def, design, opt);
export { MissionRun }; export type { MissionDef, Medal };
