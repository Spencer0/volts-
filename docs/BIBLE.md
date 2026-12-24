# ROADUNWORTHY: the bible

Open-world vehicle-building comedy, desktop browser, TypeScript + three.js + Rapier. No downloaded assets: every mesh, texture, sound and word is made by our code. Original names only; never a real brand, and nothing that reads as a copy of one.

**Priority order when goals conflict:** joy of building > fun driving > many solutions > performance > parts > world and comedy > spectacle > quantity.

## The town
**Standstill. "A Town Going Places."** Two wagon families, the Merges and the Yields, met at a crossroads in 1871. Each politely waved the other through. Neither moved. After eleven years they built houses. The bronze founders still stand downtown waving each other on ("No, after you"). Everything in Standstill descends from that: a town obsessed with vehicles in which nobody gets anywhere.
The electricity company is also the bank, so the currency is **volts** (symbol ϟ, always written `ϟ250`).

**The player** is the new owner of *Pass First Time*, a bankrupt driving school whose garage came with a mechanic. They have failed their driving test fourteen times, always for "vehicle not recognised". Never speaks. Player is "you" / "the new owner".

**The villain: Constance Lott**, chair of the Perfectly Fine Estates Homeowners' Association. Scheme: (1) reserves one parking space. (2) Fines people for parking. (3) Buys the fines. (4) Turns front gardens into overflow parking. (5) Realises that the way to end traffic is to remove destinations: she will pave the whole town, so that everybody is always already parked. In 1987 her family drove to the opening of Too Much, never found a space, and circled for nine days. She has never been late since, nor happy. Her machine: **The Variance**, a rolling multi-storey car park with a clubhouse on top that lays tarmac behind it.

## Districts (8) and the map
World is a square, x and z from -1200 to 1200 metres. +x = east, +z = south, y up. Sea/lake level is y = 0. Main plain is around y = 4.
| id | Name | Centre (x,z) | Mood, palette | Notes |
|---|---|---|---|---|
| `estates` | Perfectly Fine Estates | (-760, 60) | Golden hour forever; mint, peach, butter houses; lawn green too green | Cul-de-sacs, identical leaning houses, one house 4 cm taller than allowed. HOA clubhouse |
| `strip` | The Golden Mile-and-a-Bit | (0, 40) | Red, yellow, turquoise signs, neon at night | Drive-throughs, two feuding mattress shops, signs competing with bigger signs. **The garage, Pass First Time, is here at about (-250, 150)** |
| `toomuch` | Too Much | (780, 0) | Bleached concrete, shocking magenta + white store | Mega-store the size of an airport; car park with its own weather (permanent small storm at the far end), trolley herds |
| `lake` | Lake Adequate | (420, 800) | Teal water, coral and cream, wooden piers | Lake basin centre (380,800) radius about 340, depth to -26. Marina (north shore), Liability Falls Water Park (west shore, about (30,800)), sandbar, small island, sunken things |
| `knot` | The Knot | (0, -720) | Concrete greys, orange cones, sodium light | Tangled multi-level interstate interchange (Interstate 0). People live in lay-bys: tents, washing lines, a church |
| `heap` | Heap Hills | (780, -760) | Rust, ochre, violet shadow | Quarry pit, landfill mountain (to about y=95), the Dirt Cathedral monster-truck arena, downhill track |
| `layover` | Layover Field | (-780, -760) | Pale sky, cream, faded airline orange and teal | Airfield on a plateau (y about 22): runway 420 m, control tower, hangars, plane graveyard, skyway pylons |
| `downtown` | Civic Quarter | (-560, 800) | Deep teal glass, brass, plum; self-important | Tall leaning towers, founders' statue in a roundabout, roofs linked by ramps and skybridges, town hall, monorail that goes to itself |
Connections: Interstate 0 runs east-west along the north through the Knot; a ring road links every district; the Mile runs east-west through the centre from Estates to Too Much; a storm drain (dry concrete channel, drivable, with a trickle) runs from Estates south-east past the garage and into the lake.

## Tone
Satire aims at **systems** (car culture, consumerism, fast food, marketing, property rules, parking, self-help, infomercials, supersizing, bureaucracy), never at people. Nobody's body, race or accent is the joke. Deadpan beats wacky. Short, sharp, specific: a joke is one line. Everything is supersized. No gore, no cruelty, no swearing. British/American neutral spelling is fine; be consistent with British ("tyre", "colour", "kerb").

## Cast
| id | Who | Wants | Running gag |
|---|---|---|---|
| `odile` | **Odile Fettle**, mechanic. 60s, boiler suit, huge forearms, reading glasses on a chain | To retire. Has had eleven retirement parties | Rates builds like a sommelier |
| `constance` | **Constance Lott**, HOA chair. Immaculate, lilac trouser suit, laminated everything, clipboard | One space for everyone. One | Cites clauses |
| `gerald` | **Gerald Plume**, compliance officer. Thin, enormous moustache, golf cart, tape measure | To be liked | Measures things while upset. Defects in act 4 |
| `lorna` | **Lorna Grubb**, owner of the burger chain *Patty Easement*. Big, magnificent, power shoulders | To serve a drink you can drive into | Every size is called medium |
| `desmond`, `delia` | **Desmond and Delia Sprung**, married, rival mattress shops *Mattress Reckoning* and *Final Mattress* facing each other | To win the closing-down sale (since 1994) | Finish each other's threats |
| `mab` | **Mab Quillfeather**, keeper of the parts shop *Dubious Auto & Bait*. Tiny, ancient, sunglasses, fishing vest | To know where you got that | "I did not sell you that" |
| `reg` | **Captain Reg Loop**, elder of the people living on the Knot since 2009 | His exit | Is always one junction from home |
| `fern` | **Commodore Fern Aldous**, harbourmaster. Dazzling uniform, armbands | To sink fewer boats (31) | Has never been in water |
| `whit` | **Whit Waiver**, owner-lawyer of Liability Falls Water Park. Suit jacket over trunks | You to sign this | Disclaimers |
| `ramona` | **Ramona Crush**, monster-truck champion and poet. Huge, gentle, cardigan | Someone to read her poems | Whispers |
| `nils` | **Wing Commander Nils Updraft**, pilot. Scarf, permanent tan line | To land, once | Has only ever taken off |
| `bev` | **Mayor Bev Ribbon**. Sash, giant scissors | To open something | Cuts any ribbon-like object |
| `otis` | **Otis Grommet**, conspiracy theorist, counts pigeons, tin-foil bucket hat | The truth about the manholes | Is right about 1 in 3 |
| `pip` | **Pip Ledger**, 11, lemonade tycoon, blazer | Market share | The only competent adult |
| `dale` | **Dale Momentum**, motivational parker, headset mic, very white teeth | You to believe in reversing | Seminars |
Fake brands so far: Patty Easement (burgers), Too Much ("More Than Enough"), Mattress Reckoning, Final Mattress, Dubious Auto & Bait, Bladder-Buster (drinks), Liability Falls. Invent more in the same key.
**Pursuit** is by HOA Compliance: clipboard golf carts → leaf-blower trucks → the Enforcement Gazebo (it flies).

## Art bible
"A toy box spilled across a real-estate brochure." Chunky, bevelled, saturated-but-controlled, GameCube/Xbox-era charm with modern clean light. Shapes lean, bulge and taper: no dull straight lines, walls tilt 2 to 6 degrees, roofs overhang too far, signs are too big, cars are short, tall and fat. Colours: warm lights, violet-blue shadows. Three-value rule: big shape, medium shape, small accent. Detail clusters around focal points; leave rest areas.
Avoid: thin spindly geometry (minimum thickness about 5 cm on parts, 10 cm on buildings), pure black/white, noise everywhere, untextured primitives (always bevel, add a second colour, a seam, bolts, a sticker, a label).
All geometry goes through `src/render/kit.ts` (`GB`) and is drawn with `uber()` from `src/render/material.ts`. Read both first. Vertex colour is sRGB; alpha is the surface code `M.*` (metal, glass, glow, foliage sway, night-only glow...). `M.GLOW` always glows; `M.NIGHTGLOW` looks like dark glass by day and lit at night (windows, neon). `M.LEAF` sways. No new lights, no other materials unless necessary, no external textures. Text goes through a canvas texture atlas.

## Technical ground rules
- TypeScript, ES modules, terse but readable. No new dependencies. `npm run check` must be clean.
- `src/sim`, `src/world/layout.ts`, `src/data` must run in Node (no DOM, no rendering; three's maths classes are fine).
- 1 unit = 1 m, y up, forward = -Z, right = +X. Angles in radians. Yaw 0 faces -Z; positive yaw turns left (standard three.js rotation.y).
- Deterministic: use `Rng` from `src/core/math.ts`, never Math.random, in anything that affects the simulation.
- No per-frame allocation in hot paths. Reference machine is a four-year-old laptop with integrated graphics at 1080p, 60 fps. Whole-frame budget: about 300 draw calls and 500k triangles.
- Do not run `git` commands. Only touch the files you were assigned. Put throwaway scripts in `.tmp/<your-area>/` (git-ignored).
- **Look at your work.** Playwright is installed globally with Chromium (software WebGL, slow but accurate). Bundle a small preview page with `node tools/build.mjs --entry=... --out=.tmp/<area>/x.html`-style builds, screenshot it, open the image with the Read tool, criticise it harshly, improve it, repeat until it would pass for a shipped game. Limit screenshots to about 1280x720.
