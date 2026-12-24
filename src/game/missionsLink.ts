/** temporary until the missions land */
export type { MissionRun } from './missionTypes'; export type { MissionDef, Marker, Medal } from './missionTypes';
import type { MissionDef, Medal, MissionRun } from './missionTypes';
export const MISSIONS: MissionDef[] = []; export const MISSION: Record<string, MissionDef> = {}; export const unlocked = (w: Record<string, Medal>): MissionDef[] => { void w; return []; };
export const makeRun = (..._a: any[]): MissionRun => { throw new Error('none'); };
