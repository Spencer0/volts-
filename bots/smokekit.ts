import type { MissionDef } from '../src/sim/mission'; import { MissionRun } from '../src/sim/mission'; import { BLUE, BLUEPRINTS } from '../src/sim/blueprints'; import { Design } from '../src/sim/design';
/** any ready-made vehicle this job's rule lets in */
export const ACT_BOTS = (def: MissionDef): Design => def.lend ?? [BLUE.first, ...BLUEPRINTS].map(b => b.d).find(d => !MissionRun.refuse(def, d)) ?? { ...BLUE.first.d, parts: BLUE.first.d.parts.filter(q => !['mower', 'jerry'].includes(q.id)) };
export const Fail = (e: unknown) => (e as Error).stack?.split('\n').slice(0, 3).join(' | ') ?? String(e);
