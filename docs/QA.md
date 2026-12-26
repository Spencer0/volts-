# QA notes

## How bad is a bug

| Level | Means | Ships? |
|---|---|---|
| **S1** | Crash, lost save, lost vehicle, a job nobody can finish | Never |
| **S2** | A feature does not do what it says, or the player has to work around it | Not knowingly |
| **S3** | Looks or reads wrong, play unaffected | If listed below |

## What a release must pass

1. `npm run check` (types) is clean.
2. `npm test` passes: short physics, save, share-code and mission smoke tests.
3. `npm run bots` has run on this exact code and `BOT_REPORT.md` is from that run.
4. The built page starts from a file and from the hosted link, with no console errors.
5. Title to first drive, one job won, one lost, retry, rebuild and return, save export and import, all done in the built page.
6. The worst-case scene is measured, with the machine named.

The current build number is in `package.json`. A build that passes 1 to 6 is the release candidate; anything changed afterwards starts the list again.

## Bug bash, 24 December 2026

Found by playing the built page in a headless browser, by bots, or by reading the code. All in this table are fixed unless marked.

| Level | What happened | Cause and fix |
|---|---|---|
| S2 | After a lost job with the vehicle upside down, the prompt offered "Back on your wheels" instead of "Again, Workshop, Leave it" | The lost-job prompt now comes first |
| S2 | The finale's clock jumped between movement time and total time | Always the total now |
| S3 | A beaten Variance sank 50 metres and missed its own farewell shot | It stops when its top deck is level with the street, and the camera looks for a clear view of it |
| S2 | 67 support pillars stuck up to 15 cm through the elevated roads of the Knot and took wheels off | They stop inside the deck |
| S2 | An airship with an empty tray could never come down | Its gas now has a valve: rise, sink, or hold the height |
| S2 | With a mouse there was no way to put a part under a vehicle standing on the workshop floor, and E and Q did nothing there although Settings listed them. Found by the first person to play | E and Q, or the Raise and Lower buttons, move the vehicle up and down; pointing at the floor below it then builds underneath |
| S1 | Steering was backwards for people: A, the left arrow and a gamepad stick pushed left all turned the vehicle right. The test drivers steer the vehicle directly, so they never noticed. Found by the first person to play | Fixed where the input is read, so every vehicle and every control is right at once; checked with real key presses |
| S2 | Parts put on an underside went on sideways instead of hanging upside down, so a Sofa Spring would not point down; T sometimes seemed to do nothing, was not mentioned on screen, and the spring's arrow pointed the wrong way. Found by the first person to play | Parts hang from their base, a spring under a block starts facing down, T always gives a visible change, and there is a Tip button and a key hint |
| S1 | Import save never worked: the box crashed on opening, and it would have cut long saves at 20,000 characters | Fixed; a 119,000 character save goes out and back in whole |
| S1 | The picture got blurrier after a few slow frames and could never recover on a 60 Hz screen (it needed frames faster than the screen can show), so good computers played at 55% sharpness. Seen in a player's screenshot | Replaced by `src/render/governor.ts`, tested against nine made-up computers in `bots/governor.ts` |
| S2 | The Detail setting never reached the town: full models always stopped at 165 m | The controller now moves models, props, ground, people, cars, shadows, particles and sharpness together, up to every building in town |
| S1 | Slow motion was read backwards by the sound since the first build: in normal play music ran flat and muffled, and world sounds played at 0.42 speed under a 900 Hz cut | Fixed in `src/audio/audio.ts`; proper speed in play, slowed only in slow motion |
| S2 | Drivers' hands never touched the vehicle's own steering wheel | Hands placed on the wheel in every driver's seat; the gunner stool has no wheel, so there they rest on its rail |
| S1 | The last movement of the finale could kill the physics engine outright | A shot that had just vanished was still being asked where it was. Vanished things now leave a harmless stand-in |
| S2 | The story ended on the same small card as a wheelie-bin job, with its last line cut off | A proper ending: `ending.ts` |
| S2 | Beaten opponents never gave anything up | They now drop a part you do not own, about every other time |
| S2 | The results card stayed on screen, under the "Failed" stamp, when a job was restarted | The card outlived the job. All cards close when a job starts |
| S2 | Setting "toggle" on button 1 did nothing and changed the wrong button | Stored one place off. Fixed, and "tap" now really taps |
| S2 | Share codes lost paint, hats and number plates | Codes now carry looks. Old codes still open |
| S2 | Walking vehicles fell on their faces when turning | Legs now balance. Odile warns if a build is taller than it is long |
| S2 | "Advanced" flying was the same as "Simple" | It now steers by rate: roll right over, and it stays there |
| S2 | Fuel stations did nothing | Stop at a pump and it fills, for a few volts |
| S2 | Pressing "Drive it" within a frame of the workshop opening left the parts panel on screen | The panel now checks it is still wanted |
| S2 | Boats were advertised with a top speed of 0 km/h | Estimated from thrust and checked against six boats on the lake |
| S2 | The neighbours' association almost never turned up | Trouble builds half as fast again and fades at half the speed |
| S2 | First big crash of a session stalled for up to 70 ms | The game breaks two vehicles behind the loading bar |
| S3 | The lake turned blotchy brown in the distance | Reflections no longer look below the horizon |
| S3 | Yellow glow filled the screen inside a job zone | The curtain of light hides when you are in it |
| S3 | One lone blueprint stretched to the full height of the window | Rows keep their own height |

## Measured

| What | Result | How |
|---|---|---|
| Worst case: five vehicles of 146 parts colliding in the Civic Quarter, night, rain, explosions, 420 frames | processor time per frame: middle 5.1 ms, 99th percentile 12.8 ms, worst 18.9 ms. No frame over 33.3 ms, one over 16.7 ms. The drawing sent to the graphics card: 118 calls, 752,000 triangles | 4 cores of an Intel Xeon at 2.1 GHz, no graphics card, machine otherwise idle. **The time a real graphics card needs is not in this number and has not been measured** |
| Whole game under test drivers | 2,772 runs of 60 jobs: no crash, tunnelling, lost vehicle or leak | `docs/BOT_REPORT.md` |
| Random machines, random inputs | 2,400 vehicles, 5 seconds each: no crash, nothing through the floor, fastest 60 m/s | `bots/guard.ts`, seeds 1, 2, 11, 12 |
| Damaged saves | about 1,000 single-character errors and cut-offs: none believed | `bots/guard.ts` |
| Same inputs, same result | 60 s with 5 vehicles, identical to the last digit | `bots/repeat.ts` |
| Memory | 20 jobs in a row: heap level at 139 MB, geometries 65, 132, 154, 170, 176, textures 20 | the real game in a headless browser |
| All 60 jobs start | 8 to 94 ms each, no console errors | the real game, pictures in `docs/img/jobs_1.jpg` to `jobs_3.jpg` |
| New player to moving car | wheels on 18 s after the title, moving at 24 s. Loading before that took 6.5 s | fresh save, real mouse and keys, scripted, software drawing at 960 x 540 |
| Story order | 300 random orders of play: never fewer than 3 main jobs open before the last few, finale opens after 24 wins, no dead ends | the real job list |
| On foot | out of the vehicle, walk, jump, pick up a crate, carry it, put it down, get back in | the real game, real keys |
| Hedge disguise | parked under a hedge the pursuit gives up in 5 s; parked in the open it fines you after 16 to 27 s | the real game, 3 tries each |
| Denser map | every job run by the test drivers on the old and new map: all still winnable, victory lap harder (12 wins of 49, was 18). Numbers in `docs/DENSITY.md` | simulation and software drawing, not played by a person |
