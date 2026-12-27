/** The five dashboards. To add one: write a Look (see look.ts), list it here and in style.ts, and give it a voice in sfx.ts. */
import type { Look } from './look'; import { cruiser } from './cruiser'; import { tuner } from './tuner'; import { arcade } from './arcade'; import { junk } from './junk'; import { marker } from './marker';
export const LOOKS: Record<string, Look> = { cruiser, tuner, arcade, junk, marker };
