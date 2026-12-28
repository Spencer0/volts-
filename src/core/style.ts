/** Looks the player can choose between. Anything that draws or plays asks `style(kind)` and listens with `onStyle`.
 *  New players get the explicit default or the first option; notes that begin "As first made" mark what the game first shipped with. Add options here; put the work where it belongs (render, audio). */
export interface StyleOpt { id: string; name: string; /** one plain line: what is different about it */ note: string; /** who made it, when it was not made for this game */ credit?: string }
export interface StyleKind { id: string; name: string; /** what to look at while choosing */ hint: string; /** the option new players get, when it is not the first */ def?: string; opts: StyleOpt[]; /** shown as a second row in another kind's tab */ with?: string; /** heading for this row of choices, when a tab has more than one */ row?: string }
export const STYLES: StyleKind[] = [
  { id: 'loading', name: 'Load screen', hint: 'What you see while the town is being put up. Shown here with a pretend load.', def: 'neon', opts: [
    { id: 'battery', name: 'Jump Start', note: 'A big battery on jump leads. Six cells fill, with sparks.' },
    { id: 'dash', name: 'Dashboard', note: 'A needle climbs to twelve while the warning lights go out.' },
    { id: 'fuse', name: 'Fuse Box', note: 'Twelve coloured fuses, pushed in one at a time.' },
    { id: 'neon', name: 'Motel Sign', note: 'A roadside sign at dusk that flickers on letter by letter.' },
    { id: 'atlas', name: 'Road Atlas', note: 'The streets spell the name, and a little car drives them.' }] },
  { id: 'people', name: 'People', hint: 'The whole cast, the crowd and whoever is driving.', def: 'mini', opts: [
    { id: 'button', name: 'Button', note: 'Smooth round heads, two dot eyes, no nose.' },
    { id: 'mini', name: 'Minis', note: 'Square heads, short legs, tiny smiles.', credit: 'Models by Kenney (Mini Characters, CC0)' },
    { id: 'bobble', name: 'Bobbleheads', note: 'Big heads on small round bodies.', credit: 'Models by Kay Lousberg (KayKit, CC0)' },
    { id: 'critters', name: 'Critters', note: 'Same people, same hats, but everyone is an animal.' },
    { id: 'wood', name: 'Wooden toys', note: 'Turned heads, ball joints and painted faces.' },
    { id: 'felt', name: 'Puppets', note: 'Felt skin, ping-pong eyes, thin arms.' },
    { id: 'paper', name: 'Paper', note: 'Flat cut-outs with a white card edge.' },
    { id: 'clay', name: 'Clay', note: 'As first made: big glassy eyes, round noses.' }] },
  { id: 'wheels', name: 'Wheels', hint: 'Every wheel on your vehicle.', def: 'toy', opts: [{ id: 'hotrod', name: 'Hot rod', note: 'White bands, chrome rings and shiny moon caps.' }, { id: 'maker', name: 'As made', note: 'As first made: each wheel looks like the thing it came from.' },
    { id: 'toy', name: 'Toy box', note: 'Fat round tyres, bowl hubs and one big button in the middle.' }, { id: 'wire', name: 'Wire spoke', note: 'Thin tyres and laced wires you can see through.' }, { id: 'lug', name: 'Off-road', note: 'Deep tread, bolted rings and names moulded in the rubber.' }, { id: 'disc', name: 'Solid disc', note: 'One smooth cover with a painted swirl, no spokes.' }, { id: 'wood', name: 'Wagon', note: 'Painted wood spokes in an iron band. No rubber at all.' }] },
  { id: 'pickups', name: 'Pickups', hint: 'Choose how collectible parts look on the road. Try different parts on the right.', def: 'marquee', opts: [
    { id: 'bubble', name: 'Bubble gum', note: 'A pink soap bubble with a pearly rim and drifting bubbles.' },
    { id: 'marquee', name: 'Showtime', note: 'A striped prize podium with chasing carnival lights.' },
    { id: 'beam', name: 'Tractor beam', note: 'A blue column of light with scan rings rising through it.' },
    { id: 'atom', name: 'Atomic', note: 'Three tilted orbits with bright little satellites.' },
    { id: 'burst', name: 'Jackpot', note: 'A comic sunburst with a chunky ink outline and gold sparks.' },
    { id: 'mint', name: 'Mint ring', note: 'Original look. A soft glow and a pulsing mint circle.' }] },
  { id: 'briefs', name: 'Briefings', def: 'ticket', hint: 'Pick a mission, then open Details for the full brief.', opts: [
    { id: 'slip', name: 'Quick Slip', note: 'One glance at the goal, prize and payout.' },
    { id: 'radio', name: 'Radio Call', note: 'The driver gets a short message from the caller.' },
    { id: 'sign', name: 'Road Sign', note: 'A big green sign puts the objective first.' },
    { id: 'grid', name: 'Podium', note: 'Compare medal targets before you commit.' },
    { id: 'ticket', name: 'Prize Ticket', note: 'A tear-off stub shows what you can win.' }] },
  { id: 'missions', name: 'Missions', def: 'paint', hint: 'What stands where a mission starts. Drive up to see what it does when you get close.', opts: [
    { id: 'dancer', name: 'Tube Man', note: 'A car-lot air dancer, flailing for business. Flails harder as you pull up.' },
    { id: 'arch', name: 'Start Arch', note: 'A striped inflatable gate over a chequered line. You drive under it.' },
    { id: 'arrow', name: 'Motel Arrow', note: 'A swinging neon arrow. The bulbs run down to the spot.' },
    { id: 'signal', name: 'Traffic Light', note: 'Hangs over the road. Red from afar, amber on the way in, green when you arrive.' },
    { id: 'phone', name: 'Phone Booth', note: 'It is ringing. It is always ringing. Somebody wants something.' },
    { id: 'flare', name: 'Road Flares', note: 'A ring of flares and a tall column of gold smoke you can see over the roofs.' },
    { id: 'finger', name: 'Foam Finger', note: 'A giant foam hand, jabbing at the exact spot.' },
    { id: 'paint', name: 'Fresh Paint', note: 'Nearly all of it is on the road: a painted star, a turning hoop and four cones.' },
    { id: 'first', name: 'As first made', note: 'As first made: a gold diamond over a beam of light.' }] },
  { id: 'carhud', name: 'Car HUD', row: 'Style', def: 'arcade', hint: 'Speed, fuel and warning lights. Pick a style and a position, then press the test buttons.', opts: [
    { id: 'cruiser', name: 'Sunday Cruiser', note: 'A 1950s chrome dashboard with cream dials, fat red needles and glowing bulbs.' },
    { id: 'tuner', name: 'Street Tuner', note: 'A dark performance gauge with a lit arc, neon edges and a needle that snaps.' },
    { id: 'arcade', name: 'Arcade Cabinet', note: 'Enormous slanted numbers, and fuel that burns down like a fuse.' },
    { id: 'junk', name: 'Junk Drawer', note: 'An oven timer, a measuring jug, fridge magnets and sticky notes.' },
    { id: 'marker', name: 'Marker Pen', note: 'Wobbly ink that redraws itself and scribbles off the edge.' },
    { id: 'first', name: 'As first made', note: 'As first made: one white number and a few small bars.' }] },
  { id: 'carpos', name: 'Car HUD position', row: 'Position', with: 'carhud', def: 'corner', hint: '', opts: [
    { id: 'dash', name: 'Dashboard', note: 'A wide cluster along the bottom.' },
    { id: 'corner', name: 'Corner', note: 'Everything packed into the bottom right.' },
    { id: 'split', name: 'Split', note: 'Fuel and lights on one side, speed on the other.' },
    { id: 'car', name: 'On the car', note: 'Floating just behind the bumper.' },
    { id: 'visor', name: 'Visor', note: 'A slim strip along the top.' }] },
  { id: 'effects', name: 'Effects', hint: 'Smoke, dust, sparks, fire, explosions, splashes, boost and confetti, going off in turn.', def: 'paper', opts: [
    { id: 'puffs', name: 'Puffs', note: 'As first made: soft round smoke.' },
    { id: 'comic', name: 'Comic book', note: 'Flat colour, thick ink outlines, speed lines, and the noise written out.' },
    { id: 'blocks', name: 'Blocks', note: 'Everything is a solid tumbling cube, lit by the sun.' },
    { id: 'film', name: 'Film', note: 'Drifting smoke, fireballs that darken, embers and heat.' },
    { id: 'signal', name: 'Signal', note: 'Clean glowing rings, streaks and triangles. No smoke to hide the road.' },
    { id: 'paper', name: 'Cut paper', note: 'Torn card shapes that flap and flutter, with a shadow under each.' }] },
  { id: 'music', name: 'Music', hint: 'Each soundtrack has its own garage, day, night, job, boss and finale tune.', def: 'funk', opts: [
    { id: 'house', name: 'House band', note: 'As first made: played live by the game.' },
    { id: 'twang', name: 'Twang', note: 'Surf guitar and garage rock.', credit: 'Mr Smith, Kevin MacLeod, Lemon Knife. CC BY 4.0' },
    { id: 'funk', name: 'Funk', note: 'Wah guitar, fat bass, slow swagger.', credit: 'Mr Smith, Kevin MacLeod. CC BY 4.0' },
    { id: 'exotica', name: 'Exotica', note: 'A French band playing cha-cha, samba and carnival.', credit: 'Juanitos. CC BY 2.0 FR' },
    { id: 'brass', name: 'Ska and brass', note: 'Horns, brisk drums and late-night sax.', credit: 'Kevin MacLeod. CC BY 4.0' },
    { id: 'synth', name: 'Synthwave', note: 'Neon synths and drum machines.', credit: '1000 Handz. CC BY 4.0' },
    { id: 'none', name: 'No music', note: 'Engines, birds and regret. The short fanfares stay.' }] },
  { id: 'town', name: 'Buildings', hint: 'Walls, windows, roofs and colours.', def: 'story', opts: [{ id: 'kit', name: 'Model railway', note: 'Brick and slate, sash windows, gutters, chimney pots and shop lamps.' }, { id: 'toy', name: 'Toy town', note: 'As first made: clean painted blocks.' },
    { id: 'story', name: 'Storybook', note: 'Timber frames, lattice windows, flower boxes, fat curved tiles and lanterns.' }, { id: 'lido', name: 'Seaside modern', note: 'Smooth white walls, ribbon windows, portholes, metal roofs and neon that lights at night.' }] },
  { id: 'light', name: 'Light', hint: 'Sun, sky, shade and colour.', def: 'neon', opts: [{ id: 'film', name: 'Golden hour', note: 'A low warm sun all day, long blue shadows and a little film grain.' }, { id: 'postcard', name: 'Postcard', note: 'As first made: bright, blue and sunny.' },
    { id: 'table', name: 'Tabletop', note: 'Like a model under a studio lamp: crisp, deep shade, the distance slightly out of focus.' }, { id: 'comic', name: 'Ink and paint', note: 'Two flat tones, black pen lines, printed dots in the shade.' }, { id: 'neon', name: 'Neon dusk', note: 'It is always nearly dark. Windows stay lit and the roads shine.' }, { id: 'pastel', name: 'Picture book', note: 'Thin washes of colour on paper with a pencil line.' }] },
  { id: 'desk', name: 'Workshop panels', hint: 'The parts bin, readings and buttons, shown at their real size.', def: 'names', opts: [
    { id: 'now', name: 'As it is', note: 'As first made: compact panels, small print.' },
    { id: 'big', name: 'Bigger', note: 'Same layout, everything larger. The smallest print grows most.' },
    { id: 'huge', name: 'Much bigger', note: 'Further again, if the window has room. Less view of the vehicle.' },
    { id: 'names', name: 'Big names', note: 'One part to a row, with a large name beside its picture.' },
    { id: 'plain', name: 'Clear print', note: 'A bit larger. No handwriting, no speckles, darker lettering.' }] },
];
const pick: Record<string, string> = {}; const ears: Record<string, ((id: string) => void)[]> = {};
/** kinds whose look is settled: the Style Lab folds them away in its archive. A kind not listed here is still up for choosing. */
export const DECIDED = new Set(['people', 'wheels', 'pickups', 'briefs', 'effects', 'music', 'town', 'light', 'desk']);
export const kindOf = (k: string) => STYLES.find(s => s.id === k)!;
export const style = (k: string): string => pick[k] ?? kindOf(k).def ?? kindOf(k).opts[0].id;
/** called after a choice changes; returns a function that stops listening */
export function onStyle(k: string, f: (id: string) => void) { (ears[k] ??= []).push(f); return () => { ears[k] = ears[k].filter(x => x !== f); }; }
export function setStyle(k: string, id: string) { const K = STYLES.find(s => s.id === k); if (!K || !K.opts.some(o => o.id === id)) return; const was = style(k); pick[k] = id; if (was !== id) for (const f of ears[k] ?? []) f(id); }
/** only what the player really chose: this is what gets saved, so that a better default still reaches everybody else */
export const chosen = () => ({ ...pick });
export const picks = () => Object.fromEntries(STYLES.map(s => [s.id, style(s.id)]));
export const picksText = () => '12 Volt style picks\n' + STYLES.map(s => `${s.name}: ${s.opts.find(o => o.id === style(s.id))!.name} (${s.id}=${style(s.id)})`).join('\n');
/** reads text made by picksText, or any text holding kind=id pairs */
export function readPicks(t: string) { let n = 0; for (const m of t.matchAll(/\b([a-z]+)=([a-z0-9_-]+)/g)) if (STYLES.some(s => s.id === m[1] && s.opts.some(o => o.id === m[2]))) { setStyle(m[1], m[2]); n++; } return n; }
