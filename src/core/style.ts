/** Looks the player can choose between. Anything that draws or plays asks `style(kind)` and listens with `onStyle`.
 *  The first option of each kind is the one a new player gets; notes that begin "As first made" mark what the game first shipped with. Add options here; put the work where it belongs (render, audio). */
export interface StyleOpt { id: string; name: string; /** one plain line: what is different about it */ note: string; /** who made it, when it was not made for this game */ credit?: string }
export interface StyleKind { id: string; name: string; /** what to look at while choosing */ hint: string; opts: StyleOpt[] }
export const STYLES: StyleKind[] = [
  { id: 'people', name: 'People', hint: 'The whole cast, the crowd and whoever is driving.', opts: [{ id: 'clay', name: 'Clay', note: 'As first made: big glassy eyes, round noses.' }] },
  { id: 'wheels', name: 'Wheels', hint: 'Every wheel on your vehicle.', opts: [{ id: 'hotrod', name: 'Hot rod', note: 'White bands, chrome rings and shiny moon caps.' }, { id: 'maker', name: 'As made', note: 'As first made: each wheel looks like the thing it came from.' },
    { id: 'toy', name: 'Toy box', note: 'Fat round tyres, bowl hubs and one big button in the middle.' }, { id: 'wire', name: 'Wire spoke', note: 'Thin tyres and laced wires you can see through.' }, { id: 'lug', name: 'Off-road', note: 'Deep tread, bolted rings and names moulded in the rubber.' }, { id: 'disc', name: 'Solid disc', note: 'One smooth cover with a painted swirl, no spokes.' }, { id: 'wood', name: 'Wagon', note: 'Painted wood spokes in an iron band. No rubber at all.' }] },
  { id: 'effects', name: 'Effects', hint: 'Smoke, sparks, explosions, dust and splashes.', opts: [{ id: 'puffs', name: 'Puffs', note: 'As first made: soft round smoke.' }] },
  { id: 'music', name: 'Music', hint: 'What plays while you build, drive and do jobs.', opts: [{ id: 'house', name: 'House band', note: 'As first made: played live by the game.' }] },
  { id: 'town', name: 'Buildings', hint: 'Walls, windows, roofs and colours.', opts: [{ id: 'kit', name: 'Model railway', note: 'Brick and slate, sash windows, gutters, chimney pots and shop lamps.' }, { id: 'toy', name: 'Toy town', note: 'As first made: clean painted blocks.' },
    { id: 'story', name: 'Storybook', note: 'Timber frames, lattice windows, flower boxes, fat curved tiles and lanterns.' }, { id: 'lido', name: 'Seaside modern', note: 'Smooth white walls, ribbon windows, portholes, metal roofs and neon that lights at night.' }] },
  { id: 'light', name: 'Light', hint: 'Sun, sky, shade and colour.', opts: [{ id: 'film', name: 'Golden hour', note: 'A low warm sun all day, long blue shadows and a little film grain.' }, { id: 'postcard', name: 'Postcard', note: 'As first made: bright, blue and sunny.' },
    { id: 'table', name: 'Tabletop', note: 'Like a model under a studio lamp: crisp, deep shade, the distance slightly out of focus.' }, { id: 'comic', name: 'Ink and paint', note: 'Two flat tones, black pen lines, printed dots in the shade.' }, { id: 'neon', name: 'Neon dusk', note: 'It is always nearly dark. Windows stay lit and the roads shine.' }, { id: 'pastel', name: 'Picture book', note: 'Thin washes of colour on paper with a pencil line.' }] },
];
const pick: Record<string, string> = {}; const ears: Record<string, ((id: string) => void)[]> = {};
export const kindOf = (k: string) => STYLES.find(s => s.id === k)!;
export const style = (k: string): string => pick[k] ?? kindOf(k).opts[0].id;
/** called after a choice changes; returns a function that stops listening */
export function onStyle(k: string, f: (id: string) => void) { (ears[k] ??= []).push(f); return () => { ears[k] = ears[k].filter(x => x !== f); }; }
export function setStyle(k: string, id: string) { const K = STYLES.find(s => s.id === k); if (!K || !K.opts.some(o => o.id === id) || style(k) === id) return; pick[k] = id; for (const f of ears[k] ?? []) f(id); }
export const picks = () => Object.fromEntries(STYLES.map(s => [s.id, style(s.id)]));
export const picksText = () => 'Roadunworthy style picks\n' + STYLES.map(s => `${s.name}: ${s.opts.find(o => o.id === style(s.id))!.name} (${s.id}=${style(s.id)})`).join('\n');
/** reads text made by picksText, or any text holding kind=id pairs */
export function readPicks(t: string) { let n = 0; for (const m of t.matchAll(/\b([a-z]+)=([a-z0-9_-]+)/g)) if (STYLES.some(s => s.id === m[1] && s.opts.some(o => o.id === m[2]))) { setStyle(m[1], m[2]); n++; } return n; }
