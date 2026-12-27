/** Feature tuning: rules still being felt out. Changed from the title or pause menu, kept in this browser, apart from the save.
 *  When one feels right its values become the DEFAULT here and the dials can go. */
export interface Tune { fuelKg: number; emptyPower: number; thirst: number; tank: number; price: number; refill: boolean }
export const DEFAULT: Tune = { fuelKg: 2, emptyPower: .01, thirst: 1, tank: 1, price: 1, refill: true };
export const PRESETS: { name: string; note: string; t: Tune }[] = [
  { name: 'Original', note: 'How fuel worked before: light, and an empty tank still crawls along.', t: { ...DEFAULT, fuelKg: .8, emptyPower: .16 } },
  { name: 'Recommended', note: 'The default: 2 kg a litre, and an empty tank leaves 1% power.', t: DEFAULT },
  { name: 'Very heavy', note: 'Every extra can is a real decision.', t: { ...DEFAULT, fuelKg: 6 } },
  { name: 'Very expensive', note: 'Filling up costs real money, and no money means no fuel.', t: { ...DEFAULT, price: 25 } },
  { name: 'Very thirsty', note: 'Tanks empty five times as fast.', t: { ...DEFAULT, thirst: 5 } },
  { name: 'Survival', note: 'Heavy, thirsty, dear, stone dead when empty, and tows do not refill.', t: { fuelKg: 4, emptyPower: 0, thirst: 3, tank: 1, price: 10, refill: false } },
];
const KEY = 'roadunworthy.tune';
const read = (): Partial<Tune> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; } };
export const TUNE: Tune = { ...DEFAULT, ...read() };
export const setTune = (t: Partial<Tune>) => { Object.assign(TUNE, t); try { localStorage.setItem(KEY, JSON.stringify(TUNE)); } catch { /* the dials still work until the page closes */ } };
