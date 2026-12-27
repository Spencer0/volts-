/** House rules: the one thing a job asks of a vehicle before it will let it in. Each can be met with a small rebuild and in many ways,
 *  and each refusal says what is wrong and by how much. They exist so that no single vehicle can do everything. */
import { Design, Stats, passengerRoom } from '../sim/design'; import { CELL, PART } from '../sim/parts';
export interface Rule { text: string; check: (d: Design, s: Stats) => string | null }
const has = (d: Design, L: string[]) => d.parts.some(p => L.includes(p.id)), M = (cells: number) => (cells * CELL).toFixed(1);
/** engines a string quartet cannot hear */
export const SILENT = ['escoot', 'hush', 'pedals', 'windup'];
const isLoud = (id: string) => !SILENT.includes(id) && !!(PART[id].engine || PART[id].jet || id === 'leafblower' || id === 'rocket' || id === 'nitro');
/** what a sofa recognises as family */
export const SOFT = ['bench', 'recliner', 'mattress', 'padded', 'squish', 'spring'];
export const RULES = {
  noWheels: { text: 'No wheels. It is a regatta. Paddles are fine.', check: (d: Design) => { const n = d.parts.filter(p => PART[p.id].wheel && p.id !== 'paddle').length; return n ? `${n === 1 ? 'There is a wheel' : `There are ${n} wheels`} on that. The committee has asked for boats, or anything else that is not a car.` : null; } },
  silent: { text: 'Silent running: electric, pedals, clockwork or sails. No petrol, no jets.', check: (d: Design) => { const b = d.parts.find(p => isLoud(p.id)); return b ? `The quartet would hear the ${PART[b.id].name}. Swap it for something electric, or pedal.` : null; } },
  soft: { text: 'Bring something upholstered. They only follow family.', check: (d: Design) => has(d, SOFT) ? null : 'Sofas do not follow furniture they do not recognise. Bolt on a bench, a recliner, a padded box or some Mattress Suspension.' },
  school: { text: 'A seat for every pupil: six spare seats. A Commuter Seat holds one, a Back-Seat Bench two.', check: (d: Design) => { const n = passengerRoom(d); return n >= 6 ? null : `${n ? `Room for ${n} of the six pupils` : 'No room for a single pupil'}. Bolt on ${6 - n} more seat${n === 5 ? '' : 's'}.`; } },
  mourners: { text: 'Room for two mourners: bring a bench or a spare seat each.', check: (_d: Design, s: Stats) => s.seats >= 2 ? null : `${s.seats ? 'One mourner has a seat. The other is a cousin' : 'The mourners have nowhere to sit'}. A Back-Seat Bench would do it.` },
  short: { text: `Compact bays: nothing longer than ${M(5)} metres.`, check: (_d: Design, s: Stats) => s.size[2] > 5 ? `That is ${M(s.size[2])} metres long. These are compact bays. ${M(5)}, or it is not parking, it is camping.` : null },
  narrow: { text: `The grating: no wider than ${M(3)} metres, no taller than ${M(2)} without you.`, check: (_d: Design, s: Stats) => s.size[0] > 3 ? `${M(s.size[0])} metres wide. The grating is ${M(3)}. It does not negotiate.` : s.size[1] > 2 ? `${M(s.size[1])} metres tall. The grating is ${M(2)}. It does not duck.` : null },
  wide: { text: `At least ${M(7)} metres wide. Narrower circles look like a man with a plank.`, check: (_d: Design, s: Stats) => s.size[0] < 7 ? `Only ${M(s.size[0])} metres wide. They would know. Stick something out of each side until it is ${M(7)}.` : null },
  tall: { text: `Geese respect height: at least ${M(4)} metres tall.`, check: (_d: Design, s: Stats) => s.size[1] < 4 ? `${M(s.size[1])} metres tall. A goose would laugh. Anything on a pole counts, up to ${M(4)}.` : null },
  tonne: { text: 'Between 950 and 1,050 kilograms before the bags.', check: (_d: Design, s: Stats) => s.mass < 950 ? `${Math.round(s.mass)} kilograms is a snack. Add ${Math.round(950 - s.mass)} or more.` : s.mass > 1050 ? `${Math.round(s.mass)} kilograms. Take off ${Math.round(s.mass - 1050)} or the scales will sulk.` : null },
} satisfies Record<string, Rule>;
