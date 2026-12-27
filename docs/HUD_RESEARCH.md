# Car HUD: research and design notes

## Twelve games

"Seen" means I looked at stills or video frames of the game's display. "Read about" means I only found descriptions, so treat those lines as second-hand.

| Game | Seen? | Does well | Fails | Taken for this game |
|---|---|---|---|---|
| The Simpsons: Hit & Run | Seen | A round meter whose ring fills with trouble before anything happens | The meter shares its spot with the radar, so it is easy to miss | Warn in stages: twitch, then cough, then empty |
| Need for Speed: Underground 2 | Seen, but blurred and partly from remakes | One big dial as a style statement, with a small one tucked beside it | Thin numbers on a busy dial | Street Tuner's one dominant ring with the rest leaning on it |
| Need for Speed: Most Wanted (2005) | Seen | One bar in the bottom centre says how close you are to being caught | Everything else is pushed to the corners | The bottom centre is the place for the thing that matters now |
| Need for Speed Unbound | Seen | Hand-drawn effects that celebrate a moment, then go away | Loud if always on | Marker Pen throws doodles only for boosts and crashes |
| Split/Second | Seen | Information sits on the rear bumper, so eyes stay on the car | Little room: only a few numbers fit | The "On the car" position |
| Crazy Taxi | Seen | Huge slanted numbers that turn red, readable at a glance | Covers a lot of sky | Arcade Cabinet's numbers |
| Banjo-Kazooie: Nuts & Bolts | Seen, though not the fuel gauge clearly | The display changes with what the vehicle has | Small badges | Only show instruments the vehicle has |
| Pacific Drive | Seen | A physical, glowing dashboard that shows what is broken | You must look down at it | Warnings are lamps on the dashboard, not pop-ups |
| Jalopy | Seen | Physical dials, and fuel as a chore with weight | Fuel detail lives on another page | Fuel is always on show |
| Forza Horizon | Read about | Compact and clean | Players of the fifth game complain that the needle shows only its tip and blends into the road | Every needle here is thick and outlined |
| Burnout Paradise | Read about | No speedometer, one exciting boost bar | Nothing for players who want a number | Fuel in Arcade Cabinet is a burning fuse |
| Wreckfest | Read about; I only saw promotional pictures of damaged cars, without the display | The car itself shows its damage | Hard to tell what is about to fail | A lamp each for the engine, the wheels and the tank |

No artwork, layout, logo or lettering is copied from any of them.

## How the speedometer works

`src/core/dial.ts` does the sums, `bots/dial.ts` tests them. `src/sim/cruise.ts` works out the unboosted top speed.

- The workshop's own estimate was fine for cars but wrong for some others (it said 0 for helicopters that really do about 43 m/s), so the dial uses a new figure, checked against real drives of 419 vehicles.
- It is close for cars, tracked vehicles, planes and helicopters. Boats are typically within about 16% and airships within about 21%, so those needles can sit a little off two thirds.
- "Tidy" rounding also moves the resting place a little. Slowest vehicle tested: 61% of the way round. Average: 68%. Fastest: 71%.
- At five times normal top speed the needle is at 98.6% and still creeping.

## Instruments that change with the vehicle

| When | What changes |
|---|---|
| Properly off the ground (more than 6 m) | An altitude dial appears |
| Afloat | Speed in knots, a compass bearing, and distances in nautical miles |
| Under water | A depth gauge |
| Battery only | A charge gauge and BATT light in place of gas |
| No tank or no wheels | That dial or light is not there, and the rest closes up |

## What the lights mean

| Light | Amber | Red |
|---|---|---|
| CHECK | A part is badly dented or has fallen off, or an engine is hurt or hot | An engine is failing or gone, or the whole vehicle is close to half broken |
| TIRE | A wheel is damaged | A wheel is failing or gone |
| GAS (BATT on battery vehicles) | Below a quarter | Below a tenth, pulsing |

Parts made to be dropped, such as a drop tank, do not light CHECK.

## Words to keep in mind, and where to see them

| Word | Where |
|---|---|
| Glanceability | Arcade Cabinet: the number is the biggest thing on the panel |
| Visual hierarchy | Every style: speed biggest, then fuel, then lights, then small readings |
| Silhouette | Junk Drawer: a jug, a round timer and three magnets with different outlines |
| Telltale | The three warning lights, faintly visible when off |
| Needle damping, overshoot | Press Refuel in the lab and watch the fuel needle swing past and settle |
| Ignition sweep | Change style, or get into a vehicle: lights flash and needles sweep once |
| Backlighting | Night, in Sunday Cruiser: warm light behind the cream dials |
| Diegetic | On the car position, and Junk Drawer, which is made of vehicle parts |
| Crowding | Visor: numbers thin out, and Arcade Cabinet drops numbers that would touch |

## Pictures

In `docs/hud/`: `day25.jpg` (all 25, by day), `states.jpg` (night, low, out), `boost.jpg` (the dial giving way), `dry.jpg` (running out and filling up).
Remake them with `tools/hudsheet.mjs` and `tools/hudstrip.mjs`.

## Lettering

Oleo Script, Righteous, Michroma and Bungee come from Fontsource under the SIL Open Font License.
