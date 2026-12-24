# Lexicon check

Every term from the "Lexicon" lines of `BRIEF.md`, in the same order, with the place to look. Checked by reading the code on 24 December 2026, not by playing.

- **present**: in the game, tools or documents now
- **partial**: some of it, or a stand-in; the line says what is lacking
- **MISSING**: not there, and no recorded decision to leave it out
- **CUT**: left out on purpose, with the reason
- **pending**: waiting for evidence (none left)

| Status | Terms |
|---|---|
| present | 499 |
| partial | 30 |
| MISSING | 0 |
| CUT | 36 |
| pending | 0 |
| all | 565 |

## §1 The idea

| Term | Status | Where or how |
|---|---|---|
| core loop | present | Build, drive out of the door, win a job, get a part, build again: `game.ts`, `storyCore.ts` `finish()` and `give()` |
| compulsion loop | present | A first win pays volts and often a part, then new jobs open: `storyCore.ts` `finish()`, `economy.ts` `shelves()` |
| player fantasy | present | You own a bankrupt driving school and may drive anything you can bolt together: `docs/BIBLE.md`, intro lines in `text.ts` |
| hook | present | The title screen shows a silly vehicle in a town where nothing moves; one button opens the garage: `screens.ts` |
| USP | present | One vehicle of up to 220 parts that drives, floats, flies and falls apart by part: `design.ts` `MAX_PARTS`, `vehicle.ts` |
| verbs | present | Drive, steer, brake, tilt, aim, use, plus four action buttons you assign: `input.ts`, `builderUi.ts` `groupDraw()` |
| agency | present | Jobs can be taken in any open order, with any vehicle unless a rule says otherwise: `missions.ts` `unlocked()`, `mission.ts` `rule` |
| player expression | present | Paint, 8 patterns, plates, stickers and 48 cosmetics on any build: `cosmetics.ts`, `builderUi.ts` |
| creativity under constraint | present | No Engine Derby refuses motors when you start: `missions_act2.ts` `rule.check`; parts are also limited by story stage |
| emergent gameplay | partial | Physics allows unplanned solutions (recoil as thrust earns a certificate, `deeds.ts` `won()`); no play records yet to show it happens |
| systemic design | present | Fire, glue, acid, ice, magnets and charge act on any part, friend or foe: `vehicle.ts` `hurt()`, `phys.ts` zones |
| possibility space | present | 150 parts, 8 materials, 24 orientations, 17 x 13 x 27 cells: `parts.ts`, `design.ts` |
| lateral thinking | present | The result card tells how other people did it: `others` lines in `missions_act1.ts`, shown by `storyCore.ts` `results()` |
| multiple solutions | present | 56 of 59 jobs won by three or more kinds of vehicle; the three that are not are named: `docs/BOT_REPORT.md`, Targets |
| depth versus complexity | present | Four action buttons and one build screen carry all 150 parts; more tools appear later: `builderUi.ts` |
| elegance | present | One rule for every part: it has a cell, a weight, hit points and faces: `design.ts` `graph()` |
| orthogonal mechanics | present | Twelve families, each with its own job (drive, float, lift, hold, fight): `parts.ts` `FAMILIES` |
| easy to learn | present | The first vehicle lacks only front wheels and the guide points at them: `screens.ts` `guide()` |
| hard to master | present | Gold par times and scores on every job, plus 40 certificates: `mission.ts` `par`, `text.ts` `ACHIEVEMENTS` |
| sandbox | present | The whole town is open between jobs, with nothing to fail: `game.ts` drive mode |
| toy before game | present | You can build and drive before accepting any job: `game.ts` `driveIt()` |
| tinkering | present | Stat changes show before you place a part, with 300 undo steps: `builder.ts` |
| iteration loop | present | Hold recover to rebuild on the spot, or one key to the workshop and one to drive out, no loading: `game.ts` `rebuild()` |
| time-to-fun | present | Fresh save, real clicks, software drawing: wheels on 18 s after the title, moving at 24 s, by a scripted player that knows what to do: `docs/QA.md` |
| slapstick | present | Parts fly off, one hubcap always rolls away, people dive: `fx.ts` `hubcap()`, `town.ts` `dive()` |
| water-cooler moment | present | 20 staged absurd events, such as a parade float under a low bridge: `town.ts` events list |
| clip-worthy | partial | Slow motion on part loss and wins, and a photo mode; no clip or replay capture: `game.ts` `slow()`, `screens.ts` `photo()` |
| scope discipline | present | An order of priorities in `docs/BIBLE.md`, and hard limits such as 220 parts in `docs/DECISIONS.md` |
| kill your darlings | present | A table of dropped ideas with reasons: `docs/DECISIONS.md` "Cut on purpose" |

## §3 The builder

| Term | Status | Where or how |
|---|---|---|
| snap grid | present | Parts snap to 0.7 m cells: `design.ts` `GRID`, `parts.ts` `CELL` |
| voxel lattice | present | A 17 x 13 x 27 cell map says what fills each cell: `design.ts` `occupancy()` |
| attachment node | present | Each part lists the faces that can attach: `parts.ts` `faces`, `design.ts` `facesOf()` |
| socket | present | Faces are the sockets; a wheel only takes hold by its hub side: `design.ts` `facesOf()`, `autoOri()` |
| ghost preview | present | A see-through copy, green, amber or red: `builder.ts` `makeGhost()`, `vehicleView.ts` `uGhostC` |
| gizmo | CUT | Dragging, arrow keys and the cursor do the job of handles. Logged in `DECISIONS.md` |
| pivot | present | Multi-cell parts turn about their centre: `design.ts` `centre()` |
| orientation | present | All 24 turns by three keys: `math.ts` `ORI`, `builder.ts` |
| symmetry plane | present | Mirror mode with a drawn centre line and a second ghost: `builder.ts` `mirrorPart()` |
| multi-select | present | Shift-click adds parts to the selection: `builder.ts` |
| marquee | present | Drag a box over parts: `builder.ts` `box()` |
| clipboard | present | Copy, cut, paste, duplicate a selection: `builder.ts` |
| undo stack | present | 300 steps, both ways: `builder.ts` |
| non-destructive editing | present | Old versions go to the attic and nothing you place is used up: `save.ts` `attic`, `screens.ts` |
| exploded view | present | Slider spreads the parts from the middle: `vehicleView.ts` `explode` |
| x-ray view | present | See-through outside, with layer peel: `vehicleView.ts` `uXray`, `builder.ts` `peel` |
| heatmap overlay | present | Green to red over the vehicle: `builder.ts` `heatmap()`, `vehicleView.ts` `uHeatM` |
| stress view | present | The same overlay: weight carried against part strength, "Weakest": `builder.ts` `heatmap()` |
| stat delta | present | Up and down arrows beside each reading while a part is held: `builderUi.ts`, `builder.ts` `dS` |
| radar chart | present | Six-point ring for all five bays in the garage's side-by-side view: `screens.ts` `compare()` |
| tooltip | present | Hover a part or a reading for its explanation: `builderUi.ts` |
| constraint validation | present | Placement is refused with a reason, and the inspection form warns: `builder.ts` `place()`, `design.ts` `advise()` |
| connected component | present | Parts not joined to the seat are marked loose: `design.ts` `graph()` |
| root part | present | The driver's seat; only one is allowed: `design.ts` `graph()` |
| weld | present | Touching faces join into one rigid body: `design.ts` groups, `vehicle.ts` |
| joint | present | Hinges, pistons, springs, turntables split the body in two: `parts.ts` `joint`, `vehicle.ts` |
| sub-assembly | present | Everything beyond a joint is its own moving group: `design.ts` `graph()` |
| module | present | Save selected parts, then "Bolt it on" to anything: `screens.ts` `blueprints()`, `builder.ts` `bring()` |
| prefab | present | 19 ready vehicles to start from: `blueprints.ts` |
| blueprint | present | Save, name, load, compare and share whole designs: `screens.ts`, `save.ts` `bps` |
| serialization | present | Five bytes a part: `design.ts` `encode()` and `decode()` |
| share code | present | Text code with parts, colours, looks, plate and button modes: `design.ts` `encode()`, `decode()` |
| versioning | present | `RW1.` prefix on codes and a version number with migration on saves: `design.ts`, `save.ts` |
| thumbnail render | present | Cards show a real render of the design: `vehicleView.ts` `thumbnail()` |
| turntable | present | Leave the workshop alone for nine seconds and the view turns slowly round the vehicle: `builder.ts` `camera()` |
| sandbox | present | The garage has no timer and no part count to pay for: `builder.ts` |
| iteration time | present | The mesh is rebuilt from cached pieces on each placement, and driving out needs no load: `vehicleView.ts` `build()` |
| affordance | present | Ghost colour, cursor and highlighted faces say what will happen: `builder.ts` |
| discoverability | present | Search, families, "new" marks and tool labels: `builderUi.ts` |
| progressive disclosure | present | Extra tools stay hidden until 14 parts or "More": `builderUi.ts` |
| tactile feedback | present | Placed parts squash and flash, and the pad rumbles: `vehicleView.ts` `pop`, `builder.ts` |
| snap sound | present | Two sounds by weight, climbing in pitch as you place quickly: `audio.ts` `build_place` |
| error prevention | present | One driver's seat, red ghost, room made when a build nears the edge: `builder.ts` `shiftRoom()` |

## §4 Parts

| Term | Status | Where or how |
|---|---|---|
| part taxonomy | present | Twelve families with name and colour: `parts.ts` `FAMILIES` |
| stat budget | partial | Price and stage rise with power, but no written budget rule: `parts.ts` |
| trade-off | present | Every part has a written drawback: `parts.ts` `draw` |
| power-to-weight ratio | present | Acceleration is push divided by weight, shown while you build: `design.ts` `stats()` `accel` |
| thrust | present | Jets, rockets, fans push from where they sit: `parts.ts` `jet`, `vehicle.ts` |
| torque | present | Wheels have a torque limit; diesels pull harder at low speed: `parts.ts` `tq`, `low` |
| drag | present | From the silhouette, front parts shelter those behind: `vehicle.ts` `drag` |
| lift | present | Wings and rotors, shown as a share of weight: `vehicle.ts`, `builderUi.ts` `READS` |
| grip | present | Per wheel, per surface: `vehicle.ts` `GRIP` |
| downforce | present | An upside-down wing part presses the vehicle down: `parts.ts` `wing.down` |
| buoyancy | present | Kilos of lift under water per part, changed by material: `parts.ts` `buoy`, `vehicle.ts` `fluid` |
| density | present | Material mass and buoyancy decide what floats: `parts.ts` `MATS` |
| inertia | present | Worked out from where each part sits: `vehicle.ts` `massProps()` |
| recoil | present | Weapons kick back enough to drive with: `parts.ts` `recoil`, `combat.ts` |
| fuel consumption | present | Each engine has a rate; fuel weight drops as it burns: `parts.ts` `rate`, `vehicle.ts` |
| capacity | present | Tanks, batteries, passenger seats, hoppers: `parts.ts` `fuel`, `charge`, `pax` |
| durability | present | Hit points times material strength: `design.ts` `partHp()` |
| hit points | present | Per part, never per vehicle: `vehicle.ts` `hp` |
| damage type | present | Blunt, fire, beam, acid, pierce, blast, zap, cold, saw and more: `vehicle.ts` `hurt()` |
| resistance | present | Porcelain resists fire, armour cuts damage, tyres shrug off knocks: `vehicle.ts` `hurt()` |
| cooldown | present | Per weapon and gadget: `parts.ts` `cd` |
| sidegrade | present | Eight materials, each better at one thing and worse at another: `parts.ts` `MATS` |
| niche | present | Rail wheels, wax tyres, paddles, each for one surface: `parts.ts` `wheel.by` |
| enabler | present | Gecko wheels climb walls, the fishbowl seat lets you dive: `parts.ts` |
| build-defining | present | Tracks, legs, rotors and the blimp each set the whole vehicle: `parts.ts` |
| synergy | present | The wrecking ball takes glue; jumper cables charge a friend: `combat.ts` |
| combo | present | Grease then ram, salsa then blade: acid raises later damage: `vehicle.ts` `hurt()` |
| anti-synergy | present | Petrol engines stop under water, solar is useless at night, fire runs through plywood: `vehicle.ts` |
| soft counter | present | Extinguisher against fire, decoy against homing shots: `parts.ts`, `combat.ts` |
| hard counter | present | The mirror part sends beams back; the shield stops shots: `combat.ts` |
| dominant strategy | present | Best unchanged vehicle wins 39.7% of jobs (was 58.6% before the house rules): `docs/BOT_REPORT.md`, One vehicle for everything |
| dead part | present | All 150 parts are in at least one gold-winning design, 121 of them without a run made to test that part: `docs/BOT_REPORT.md`, Parts; `bots/cover.ts` |
| utility | present | Claw, magnet, winch, forks, vacuum: `parts.ts` cargo family |
| versatility | partial | Most parts carry a surprising second use as text (`trick`); only some are tested in `bots/lab.ts` |
| specialisation | present | Surface tyres and single-purpose hulls: `parts.ts` |
| modularity | present | Any part joins any other by a free face: `design.ts` `facesOf()` |
| systemic interaction | present | A magnet holds steel things and steel parts only: `parts.ts` `mag`, `vehicle.ts` |
| material properties | present | Mass, strength, float, bounce, friction, fire, magnetism, beam: `parts.ts` `MATS` |
| coefficient of restitution | present | `rest` per material; rubber is 1.0 and really bounces: `parts.ts`, `vehicle.ts` `mkCols()` |
| readability | present | Job and drawback are one short line each: `parts.ts` |
| silhouette | present | Each part has its own chunky model: `partMeshes_*.ts` |
| flavour text | present | One joke a part: `parts.ts` `joke` |

## §5 Physics and handling

| Term | Status | Where or how |
|---|---|---|
| rigid body | present | One Rapier body per welded group: `vehicle.ts` |
| compound collider | present | Many boxes and rounds on one body: `vehicle.ts` `mkCols()` |
| fixed timestep | present | 1/60 s always: `phys.ts` `DT`, `game.ts` |
| substep | CUT | One fixed step per frame at 60 Hz, up to four to catch up; finer steps slow big builds. Logged in `DECISIONS.md` |
| solver iterations | present | Six: `phys.ts` `numSolverIterations` |
| constraint | present | Rapier joints between groups, and ropes that pull only when tight: `vehicle.ts`, `kernels.ts` `tether()` |
| joint limit | present | Hinges and pistons stop at their range: `vehicle.ts` `setLimits` |
| motor | present | Servos, spinners, turntables, pistons: `vehicle.ts` |
| breakable joint | present | A lost joint part frees what it held, and holds let go when overloaded: `vehicle.ts` `lose()`, `holdCheck()` |
| continuous collision detection | present | On shots and wrecking balls; vehicles use soft prediction: `phys.ts`, `vehicle.ts` `setSoftCcdPrediction` |
| tunnelling | present | Prevented for shots by sweeping a ray along each step: `combat.ts` |
| sleeping | present | Loose props sleep until touched: `phys.ts` `setSleeping` |
| centre of mass | present | Shown as a marker in the builder and used in physics: `builder.ts`, `design.ts` `stats()` |
| inertia tensor | present | Three principal values from the parts: `vehicle.ts` `massProps()` |
| moment | present | Forces act at the part, so off-centre thrust turns you: `vehicle.ts` `force()` |
| suspension travel | present | Wheels drop and rise, mattress suspension adds more: `vehicle.ts` `droop`, `comp` |
| spring rate | present | Sized to the load on each wheel: `vehicle.ts` `kS` |
| damping | present | 0.42 of critical: `vehicle.ts` |
| anti-roll | present | Hidden: tyre force is applied above the ground so vehicles tip less: `vehicle.ts` |
| friction curve | partial | A flat limit by surface, load and wet; no peak-then-fall curve: `vehicle.ts` tyre block |
| slip angle | partial | Sideways speed is resisted and `slip` is measured, but no angle is computed: `vehicle.ts` |
| oversteer | present | Handbrake cuts rear side grip to 42%: `vehicle.ts` `hand` |
| understeer | present | Fast steering is narrowed and front grip runs out: `vehicle.ts` `ms`, `lim` |
| drift | present | Handbrake slides with marks, smoke and squeal: `vehicle.ts`, `fx.ts` `skid()` |
| weight transfer | present | Each wheel's own load sets its grip: `vehicle.ts` `Fn` |
| traction control | partial | Drive force is capped by the grip circle, so wheels barely spin; no setting or part for it: `vehicle.ts` |
| downforce | present | Down-wing part: `parts.ts` `wing.down` |
| aerodynamic drag | present | Silhouette drag: `vehicle.ts` `drag` |
| angle of attack | present | Lift follows the wing's angle to the air: `vehicle.ts` `al` |
| stall | present | Lift falls beyond 0.6 rad: `vehicle.ts` |
| yaw | present | Tail fins and rudders: `parts.ts` `wing.yaw` |
| pitch | present | Elevator keys: `vehicle.ts`, `input.ts` `up`, `down` |
| roll | present | Wings bank the vehicle when steering in flight: `vehicle.ts` |
| gyroscopic stabilisation | present | Gyro part: `parts.ts` joint kind `gyro`, `vehicle.ts` |
| buoyancy volume | present | Every part is a float point in the water: `vehicle.ts` `fluid` |
| displacement | present | Lift grows with how far a part is under: `vehicle.ts` `vol` |
| planing | present | Skis and the hydrofoil lift the hull at speed: `vehicle.ts` ski block, `parts.ts` `hydrofoil` |
| terminal velocity | present | Drag balances the fall; the parachute shows it best: `bots/lab.ts` `chute`, `vehicle.ts` |
| impulse | present | Blasts, gloves, springs and hops: `vehicle.ts`, `phys.ts` `explode()` |
| restitution | present | Per material, used by colliders: `vehicle.ts` `mkCols()` |
| air control | present | Gentle tilt while off the ground: `vehicle.ts` `assists` |
| landing assist | present | Levels you before touchdown, scaled by a setting: `vehicle.ts` `assists` |
| self-righting | present | One key puts you back on your wheels: `vehicle.ts` `recover()` |
| arcade handling | present | Generous grip and helpers over real forces: `vehicle.ts` `assists` |
| game feel | partial | Shake, squash, slow motion, rumble and sound are wired: `game.ts`, `fx.ts`. Not judged by players yet |
| camera spring arm | present | Pulls in at walls fast, lets out slowly: `camera.ts` `wall()`, `arm` |
| field-of-view kick | present | Up to 20 degrees with speed, 9 more with nitro: `camera.ts` `finish()` |
| look-ahead | present | The target drifts forward with speed: `camera.ts` `lagv` |
| speed lines | present | From about 24 m/s: `gfx.ts` `uSpeed` |
| controller rumble | present | Crashes, lost parts, wins; can be turned down: `input.ts` `buzz()` |

## §6 The world

| Term | Status | Where or how |
|---|---|---|
| open world | present | 2.4 km square, no loading: `layout.ts`, `view.ts` |
| hub | present | The garage, Pass First Time, in the middle of the map: `layout_town.ts` |
| district | present | Eight, each with colours, traffic, sound and music: `layout.ts` `districts` |
| landmark | present | Statue, clock tower, wheel, lighthouse, Too Much: `view_kit_land.ts` |
| weenie | present | Landmarks keep their real model at any distance to draw you in: `view_kits.ts` `FAR` |
| sightline | present | The Mile and Interstate 0 are long straight views: `layout_roads.ts` |
| vista | present | The landfill (about 95 m) and the downtown roofs look over the town: `layout_core.ts` `MOUNT`, `layout_roads.ts` |
| density | present | 8,702 loose props and 7,350 placed items: `layout_props.ts`, `layout_fill.ts` |
| traversal | present | Drive, float, dive, fly, climb walls, or walk: `vehicle.ts`, `foot.ts` |
| shortcut | present | The storm drain and roof route cut across town: `layout_roads.ts` |
| route planning | present | Pick a waypoint and a road route is drawn: `storyCore.ts` `routeTick()`, `driver.ts` `Roads` |
| loop | present | A ring road links every district: `layout_roads.ts` |
| verticality | present | Lake bed at -26 m, multi-level Knot, roofs, landfill top: `layout_core.ts` |
| gating by ability | present | Some crates sit under water or on roofs, so you need the right build: `layout_town2.ts`, crate `how` |
| soft gate | present | Nothing is locked, only hard to reach: `layout.ts` `crates` |
| breadcrumb | present | Yellow markers, a first-job arrow and overheard crate hints: `markers.ts`, `storyCore.ts` `crateHints()` |
| point of interest | present | 128 named spots: `layout.ts` `spots` |
| environmental storytelling | present | Tarmac patches spread as the plan advances; the founders still wave: `view_live.ts` `buildState()` |
| set dressing | present | Yards, stalls, street furniture by district: `layout_fill.ts` |
| modular kit | present | Repeating buildings from shared pieces: `view_kit_base.ts`, `view_kit_town.ts` |
| streaming | present | 96 m cells built 2 ms a frame, props come and go: `view.ts` `work()`, `phys.ts` |
| level of detail | present | Near and far models, four ground detail steps: `view.ts` `farBlock()`, `view_ground.ts` `STEPS` |
| draw distance | present | Full models to 165 m by quality, simple ones to the horizon: `view.ts` `setQuality()` |
| traffic simulation | present | 15 kinds of vehicle that brake, queue, swerve and get knocked loose: `town.ts`, `traffic.ts` |
| lane graph | present | Lanes and turns built from the roads: `town.ts` `Roads` |
| pedestrian AI | present | People walk pavements, stare, dive clear and talk back: `town.ts` `people()` |
| crowd | present | Instanced people, detailed only when near: `crowd.ts`, `townView.ts` |
| ambient event | present | 20 kinds, chosen by district: `town.ts` events list |
| dynamic event | present | Events start near you, react to being hit and to your speed: `town.ts` `runEvents()` |
| wanted level | present | Zero to five for crimes against tidiness, then golf carts, blower trucks, a flying gazebo: `town.ts` `addHeat()`, `chaser.ts` |
| prop physics | present | Loose things have weight, bounce and sound: `phys.ts` `thing()` |
| destructible | present | Props shatter and billboards can be jumped through: `phys.ts` `breaks`, `layout_town.ts` `billboard()` |
| reactive world | present | Horns answered, headlines about you, people wowed by odd builds: `town.ts` `horn()`, `deeds.ts` `news()` |
| world state | present | Mown lawns, tarmac, victory banner stay: `storyCore.ts` `world()`, `view.ts` `setState()` |
| collectible | present | 82 crates to bring home: `layout.ts` `crates`, `storyCore.ts` `crateTick()` |
| secret | present | Hidden crates and named gaps not marked on the map until found: `layout_town*.ts`, `deeds.ts` |
| stunt jump | present | 22 named ramps that pay once: `layout.ts` `ramps`, `deeds.ts` `step()` |
| fast travel | present | Tow truck to any depot already found, for five volts, and to any job: `game.ts` `towTo()` |
| minimap | present | Round map with route and jobs: `hud.ts` `mini()` |
| waypoint | present | Click the map: `screens.ts` `map()` |
| fog of discovery | present | Districts you have not visited are veiled on the map: `screens.ts` `map()` |
| metrics | present | One set of sizes: 0.7 m cells, road widths, 4 m ground grid, 6 m bridge wedges: `parts.ts`, `layout_core.ts`, `docs/BIBLE.md` |
| playable space | present | All 2.4 km square is reachable, with an edge treatment: `layout_fill.ts` |
| greyboxing | CUT | The flat test world did this for vehicles; the town was judged from drives through it. Logged in `DECISIONS.md` |

## §7 Humour and writing

| Term | Status | Where or how |
|---|---|---|
| satire | present | Aimed at systems, not people: `docs/BIBLE.md` Tone, `HOA_LETTERS` in `text.ts` |
| parody | present | Radio adverts for insurance that has already said no: `radio.ts` `ADS` |
| pastiche | present | Five radio stations each copy a style: parking muzak, slow country, synth: `radio.ts`, `themes.ts` |
| irony | present | "A Town Going Places" where nobody moves: `signs.ts`, `docs/BIBLE.md` |
| deadpan | present | "Six sides. We checked.": `parts.ts` `joke` |
| slapstick | present | Dives, rolling hubcap, flapping passengers: `town.ts`, `fx.ts`, `characters.ts` `panic` |
| sight gag | present | A house 4 cm too tall with a notice, a giant cup and chair: `layout_town.ts`, `signs.ts`, `view_kit_land.ts` |
| running gag | present | Fourteen failed tests, everything is a medium, Reg one junction from home: `text.ts`, `chatter.ts` |
| callback | present | The founders' "after you" returns in voices under the manholes: `text.ts` `CONSPIRACY` |
| rule of three | present | Two straight steps then a twist in many lines ("Mirror. Signal. Destiny."): `chatter.ts` |
| escalation | present | From one reserved space to paving the town, letter by letter: `text.ts` `HOA_LETTERS` |
| comic timing | present | Music drops after a big crash, then a hubcap 2.35 s later: `audio.ts` `sfx()` |
| punch up | present | The butt is the association, chains and forms: `docs/BIBLE.md` Tone |
| straight man | present | Odile and Pip stay calm and practical: `text.ts` `ODILE`, `missions_act1.ts` |
| foil | present | Gerald, kind and anxious, beside Constance, certain and cold: `docs/BIBLE.md` Cast |
| catchphrase | present | Mab: "I did not sell you that"; the town: "After you": `text.ts` `MAB`, `BARKS` |
| bark | present | 17 groups by place and situation, without quick repeats: `text.ts` `BARKS`, `town.ts` `line()` |
| one-liner | present | All jokes are one line: `text.ts` |
| environmental gag | present | Hundreds of signs and lawn boards: `signs.ts`, `text.ts` `LAWN_SIGNS` |
| background joke | present | A monorail that goes to itself: `view_live.ts` |
| fake brand | present | Patty Easement, Too Much, Lease and Desist and more: `signs.ts`, `radio.ts` `ADS` |
| jingle | present | Sung nonsense adverts on the radio: `radio.ts` `jingle` |
| mascot | present | Baggy, the Too Much shopping bag: 9 metres of him on the roof and a line on the radio: `view_kit_land.ts`, `radio.ts` |
| tone bible | present | `docs/BIBLE.md` Tone |
| character bible | present | `docs/BIBLE.md` Cast table |
| silhouette | present | Each person has own proportions, hat and prop: `characters_cast.ts` |
| archetype | present | Tyrant, kind clerk, tired mentor, conspiracy man: `docs/BIBLE.md` Cast |
| motivation | present | A "Wants" for everyone, and Constance's nine days circling: `docs/BIBLE.md`, last letter in `text.ts` |
| arc | present | Gerald changes sides in act 4 and moves house; Constance finds her space; Nils lands; Reg gets off the Knot. Told in `missions_act3-5.ts`, closed in Victory Lap |
| voice | present | Each has own words and own nonsense voice: `chatter.ts`, `voices.ts` |
| subtext | present | The Sprungs feud over a sale, then mention supper at seven: `text.ts`, `missions_act2.ts` |
| microcopy | present | Buttons, errors and loading tips are in the same voice: `text.ts` `LOADING`, `screens.ts` |
| localisation-ready | CUT | English only. The jokes would need rewriting, not translating. Logged in `DECISIONS.md` |

## §8 Missions

| Term | Status | Where or how |
|---|---|---|
| mission design | present | Shared mission code with 19 jobs in, 21 more main and 20 optional planned: `kernels.ts`, `docs/MISSIONS_PLAN.md` |
| objective | present | One line, always on screen: `mission.ts` `brief.goal`, `hud.ts` |
| constraint | present | Rules checked before you start: `mission.ts` `rule` |
| briefing | present | Goal, ground, conditions, opposition: `storyCore.ts` `brief()` |
| loadout | present | Any of five bays, or a vehicle lent to you: `storyCore.ts`, `mission.ts` `lend` |
| win condition | present | Each job calls `finish()` or `win()`: `mission.ts` |
| fail condition | present | Each job calls `lose()` with a reason: `mission.ts` |
| checkpoint | present | Gates in races; the finale restarts from its last movement: `kernels.ts` `race()`, `storyCore.ts` `from` |
| instant restart | present | One key, no loading: `storyCore.ts` `restart()` |
| medal tier | present | Bronze, silver, gold: `mission.ts` `Medal` |
| par time | present | Shown with your best: `mission.ts` `par`, `storyCore.ts` `hud()` |
| score attack | present | Burgers, mattresses, percent mown: `par.k` `score` in `missions_act1.ts` |
| ghost | present | Your best run on any timed job comes back see-through: `ghost.ts`; switch in Settings, Driving |
| leaderboard-ready | CUT | Best times stay on this machine (`save.ts` `best`); an online board needs a server, logged in `docs/DECISIONS.md` |
| escalation | present | Acts rise bins, bosses, a dredger, a flying gazebo, a walking car park: `missions.ts` |
| twist | present | The pigeon ticket (a car park under the town), the plug echo, Gerald changing sides, and the space being hers all along: `missions_act3.ts` to `missions_act5.ts` |
| set piece | present | Combine-sized mower on a football pitch; mattress duel: `missions_act1.ts`, `missions_act2.ts` |
| set-up and payoff | present | Manholes, plug, ticket "Level 2, Pink Zone" and the fourteen failed tests all pay off in the finale and `ending.ts` |
| difficulty curve | present | Win rate by stage: `docs/BOT_REPORT.md`, Difficulty curve |
| skill check | present | Gold times and precise parking: `mission.ts` `par`, `kernels.ts` `park()` |
| build check | present | Five metres tall for lightning, low and grippy for the quarry: `missions_act1.ts`, `missions_act2.ts` |
| knowledge check | present | You must know that detached extinguishers, magnets or weight solve jobs; hints come after fails: `text.ts` `ODILE` |
| sequence break | present | Jobs open by count, not in a fixed chain, and any part can be ordered a stage early: `missions.ts` `unlocked()`, `economy.ts` `catalogue()` |
| cheese | present | Wins in under 40% of the gold time are listed: `docs/BOT_REPORT.md`, Cheese and degenerate wins |
| emergent solution | present | Unplanned winners, such as a submarine toppling the filing cabinets and catching Kevin: `docs/BOT_REPORT.md`, Missions; `bots/results` |
| edge case | present | Dead cargo, cargo stuck at rest, driver off the road are handled: `kernels.ts` `haul()`, `driver.ts` |
| rubber-banding | CUT | Rivals keep an honest pace, so a gold time means something. Logged in `DECISIONS.md` |
| AI racer | present | Same physics and controls as you: `driver.ts`, `kernels.ts` `race()` |
| racing line | partial | Rivals follow the road centre and brake for bends; they do not cut to the inside: `driver.ts` |
| convoy | partial | One lorry with the fines box goes round the Interstate in Chain of Command; it has no company: `missions_act4.ts` |
| escort | present | Ducklings, sofas, geese and trolleys follow or must be herded; no fragile escort, on purpose: `kernels.ts` |
| delivery | present | Burgers, coffee, bins: `kernels.ts` `haul()` |
| time trial | present | Quarry climb and derby against the clock: `missions_act1.ts`, `missions_act2.ts` |
| demolition | present | Toll Revolt: `kernels.ts` `topple()` |
| siege | present | Hostile Takeover defends three lemonade stands, Statue of Limitations the founders: `missions_act4.ts` |
| king of the hill | present | Sumo Sunday: hold the ring and push others out: `kernels.ts` `sumo()` |
| scoring rubric | present | Medal lines are shown before and after a job: `mission.ts` `medals`, `storyCore.ts` `results()` |

## §9 Economy

| Term | Status | Where or how |
|---|---|---|
| progression curve | present | Six stages from wins and crates: `economy.ts` `stageOf()` |
| unlock cadence | present | A part, crate, shelf or material most jobs; 16, 27, 47, 39, 18, 3 parts by stage: `parts.ts` |
| faucet | present | Jobs, crates, gaps jumped, smashed props: `storyCore.ts`, `deeds.ts` |
| sink | present | Parts, materials, cosmetics, fines: `screens.ts` shop, `town.ts` |
| soft currency | present | Volts, the only money: `save.ts` `volts` |
| price curve | present | From free to thousands, by stage: `parts.ts` `price` |
| opportunity cost | present | Shelf stock changes after each job: `economy.ts` `shelves()` |
| pity protection | present | Two cheapest parts are always for sale and crates never give duplicates: `economy.ts` |
| breadth versus depth | present | Many families to widen, eight materials to deepen: `parts.ts` |
| horizontal progression | present | Later parts are different more than stronger; start parts stay useful: `parts.ts` |
| power spike | present | Rockets, rotors and the jet each change what you can do: `parts.ts` |
| gating | present | By count of wins and stage: `missions.ts` `afterCount` |
| golden path | present | Yellow main jobs: `markers.ts` `COL.job` |
| critical path | present | 35 main jobs, 4 bosses and the finale, opening at 24 wins of 40: `missions.ts` |
| side content | present | 20 optional jobs: `missions_side.ts` |
| completionist | present | 82 crates, 22 gaps, 40 certificates, gold on all: `screens.ts` `notebook()` |
| milestone | present | The garage gains sofas, lights, trophies, statue heads: `garageDecor.ts` |
| reward schedule | present | Known in advance: medals and prizes are stated in the briefing: `storyCore.ts` `brief()` |
| anticipation | present | Special orders arrive after the next job; crates say what they might hold in hints: `economy.ts` `catalogue()`, `storyCore.ts` |
| loot | present | Crates hold the best thing you still lack, never a random draw: `economy.ts` `crateLoot()` |
| sunset of early items | CUT | Avoided on purpose, as the brief asks; logged in `docs/DECISIONS.md` |
| economy simulation | present | A model of the whole career, income against prices: `bots/career.ts`; `docs/BOT_REPORT.md`, Story, by the model |
| inflation | partial | Repeats pay 20% and prices are fixed; volts in late game are not measured: `storyCore.ts` `finish()` |
| respec-friendly | present | Parts are never used up, builds are free to change, old ones sit in the attic: `builder.ts`, `save.ts` |
| retention through quality | present | No timers, streaks or daily tasks anywhere: `economy.ts`, `save.ts` |

## §10 Combat

| Term | Status | Where or how |
|---|---|---|
| hit location | present | Damage goes to the nearest part: `combat.ts` `nearestPart()` |
| component damage | present | Every part breaks by itself and takes what hangs on it: `vehicle.ts` `lose()` |
| weak point | present | Boss parts can only be hurt when open: `variance.ts` `open` |
| armour value | present | Armour parts multiply damage down: `vehicle.ts` `hurt()` `def.v` |
| damage falloff | present | Blast damage fades with distance: `vehicle.ts` blast, `phys.ts` `explode()` |
| projectile arc | present | Mortars, bowls and mattresses fall in curves: `combat.ts` |
| lock-on | present | Corner marks round whatever the guns picked: `hud.ts` `lock()`, `combat.ts` `aimDir()` |
| turret traverse | present | Turntables turn at 2.6 rad/s: `vehicle.ts` |
| firing arc | present | Weapons only reach within a cone of the barrel: `combat.ts` `aimDir()` |
| ammunition economy | present | Counted shots shown on the buttons: `parts.ts` `ammo`, `hud.ts` |
| crowd control | present | Freeze, glue, zap and gloves stop or throw foes: `combat.ts` |
| area denial | present | Ice, grease, glue, bricks, smoke and fire patches: `phys.ts` zones |
| ram damage | present | Rams hit harder and are hurt less: `vehicle.ts` `hurt()` |
| kinetic energy | present | Crash damage grows with closing speed and weight: `vehicle.ts` crash block |
| disable | present | Zapped and frozen parts stop working: `vehicle.ts` `works()` |
| debuff | present | Acid, glue, blinding: `vehicle.ts`, `combat.ts` |
| telegraph | present | The boss arm trembles for 1.1 s before it falls: `variance.ts` `slam()` |
| wind-up | present | The arm lifts back and shakes first: `variance.ts` `step()` |
| punish window | present | After an arm comes down it stays down for a moment; bosses drop their armour with a stamp, "Now. It is open": `variance.ts`, `kernels.ts` |
| phase transition | present | Five movements with their own ground, stamp and sound: `missions_act5.ts` `LEGS` |
| set piece | present | Combine mower and Sprung duel; the finale is expected: `missions_act1.ts`, `missions_act2.ts` |
| gauntlet | present | Three sumo opponents one after another: `kernels.ts` `sumo()` `queue` |
| arena | present | The Dirt Cathedral and leashed fight circles: `layout_town2.ts`, `kernels.ts` `fight()` |
| attrition | present | Beaten can mean stripped, stuck or worn down: `mission.ts` `beaten()` |
| preparation phase | present | Briefing, workshop, then a line-up of five bays: `storyCore.ts` `lineup()` |
| counter-building | present | The briefing names the opposition and any build may answer it: `storyCore.ts` `brief()` |
| scouting | present | The briefing shows a picture of each opponent, built from the same parts as yours: `scout.ts`, `storyCore.ts` `brief()` |
| checkpoint | present | The finale resumes at the last movement: `storyCore.ts` `from` |
| spectacle | present | The Variance walks down the runway, wades the lake and loses towers, floors and its clubhouse: `variance.ts`, `docs/img/finale.jpg` |
| escalation | present | Carts, trucks, gazebo for pursuit; four act bosses, then The Variance |
| climax | present | The Variance: `missions_act5.ts` |
| victory lap | present | A job of that name after the finale, with every resident at the kerb: `missions_side.ts` |
| epilogue | present | Six shots over the changed town, then the prize: `ending.ts` |
| New Game Plus | present | "Go round again" keeps parts, raises pay and difficulty: `storyCore.ts` `again()` |

## §11 Art

| Term | Status | Where or how |
|---|---|---|
| art bible | partial | A few lines on look and the shared shape kit; no separate picture guide: `docs/BIBLE.md`, `kit.ts` |
| shape language | present | Fat, soft-cornered shapes from one kit: `kit.ts`, `view_kit_base.ts` |
| silhouette | present | People, parts and foes read by outline: `characters_cast.ts`, `foes.ts` |
| exaggeration | present | Big heads and hands, one giant cup and chair: `characters_kit.ts`, `view_kit_land.ts` |
| proportion | present | Each person has own body measures: `characters_cast.ts` |
| appeal | partial | Made with care and seen in test shots; no outside opinion yet: `characters.ts` |
| squash and stretch | present | Bodies squash on steps, new parts pop: `characters.ts` `sq`, `vehicleView.ts` `pop` |
| anticipation | present | Poses pull past and settle, cheers crouch before the jump: `characters.ts` `ease`, `cheer` |
| follow-through | present | Hats, moustaches and ties swing on after a stop: `characters.ts` `loose` |
| secondary motion | present | Same swinging pieces, plus breathing and blinking: `characters.ts` |
| line of action | present | The spine leans into runs, pushes and falls: `characters.ts` `lean` |
| colour script | present | Light and fog colours keyed by hour: `gfx.ts` `KEYS`; colours by district: `layout.ts` |
| palette | present | Fixed colour lists: `kit.ts`, `docs/BIBLE.md` |
| saturation hierarchy | partial | Vehicles and signs are brighter than ground by choice of colour; no rule checks it: `kit.ts`, `gfx.ts` `uSat` |
| value structure | partial | Fog lightens the distance so near things stand out; not measured: `material.ts` |
| chamfer | present | The basic box has cut corners: `kit.ts` |
| bevel | present | Rounded edges, baked a little lighter: `kit.ts` |
| chunky | present | Thick shapes everywhere: `kit.ts`, `traffic_kit.ts` |
| kitbash | present | Buildings and foes are assembled from shared pieces: `view_kit_town.ts`, `foes.ts` |
| modular kit | present | Walls, roofs, windows and awnings as reusable pieces: `view_kit_base.ts` |
| trim sheet | CUT | Surfaces are made in the shader from vertex codes, so there is no trim texture: `material.ts` |
| texture atlas | present | One 4096-pixel sheet for signs, one for traffic, one for sprites: `view_signs.ts`, `traffic_kit.ts`, `fx.ts` |
| texel density | CUT | There are almost no textures, only sign sheets. Logged in `DECISIONS.md` |
| vertex colour | present | Colour and surface type are stored on corners: `kit.ts`, `view_core.ts` |
| hand-painted texture | CUT | Everything is made by code; paint wear comes from noise. Logged in `DECISIONS.md` |
| decal | present | Stickers, plates, road marks: `cosmetics.ts`, `decals.ts` |
| wear mask | partial | Lighter edges and burn darkening; no scratch or dirt mask: `kit.ts`, `vehicleView.ts` |
| paint mask | present | Only painted surfaces take your colour and pattern: `kit.ts` `M.PAINT`, `vehicleView.ts` |
| triplanar mapping | CUT | Noise is taken from world position, no texture to project. Logged in `DECISIONS.md` |
| instancing | present | Props, people, traffic, garage lamps: `view_props.ts`, `crowd.ts`, `traffic.ts` |
| LOD | present | Near, far and ground steps: `view.ts`, `view_kits.ts` `FAR` |
| impostor | CUT | Far blocks are plain shapes already cheap to draw. Logged in `DECISIONS.md` |
| billboard | present | Particles always face you; real roadside billboards too: `fx.ts`, `layout_town.ts` |
| skybox | present | A sky dome made in the shader, with sun, stars and clouds: `gfx.ts` |
| rig | present | One skinned skeleton a person: `characters.ts` |
| blend tree | CUT | Code mixes about a dozen poses; a tree would add nothing. Logged in `DECISIONS.md` |
| additive animation | present | Breathing, gaze and lean are added over any pose: `characters.ts` |
| inverse kinematics | present | Two-bone arms reach the wheel and held things: `characters.ts` `reach()` |
| ragdoll | CUT | One animated tumble instead; logged in `docs/DECISIONS.md`, played by `characters.ts` `fall`, `panic` |
| cloth and jiggle | CUT | Hats, ties and trailers swing; real cloth would cost physics time. Logged in `DECISIONS.md` |
| particle system | present | 1,400 pooled particles: `fx.ts` |
| flipbook | partial | A 4 x 4 sheet of still shapes; no shape plays as an animation: `fx.ts` `atlas()` |
| ribbon trail | present | Skid marks are a ribbon of 1,600 pieces: `fx.ts` `sk` |
| skid decal | present | Marks laid where tyres slip, darker with more slip: `fx.ts` `skid()` |
| debris | present | Up to 130 loose parts that bounce and shrink away: `fx.ts` |
| dissolve | CUT | Debris shrinks away in a puff, which reads better at toy scale. Logged in `DECISIONS.md` |
| hit flash | present | Struck parts flash white: `vehicleView.ts` |
| impact frame | present | Physics stops for 60 ms on a big hit, off when motion effects are low: `game.ts` `hitstop` |
| time dilation | present | Slow motion on big hits, losses and wins: `game.ts` `slow()` |
| photo mode | present | Free camera, hour, lens and save: `screens.ts` `photo()` |

## §12 Light and shading

| Term | Status | Where or how |
|---|---|---|
| key light | present | The sun, or the moon at night: `gfx.ts` `sun` |
| fill light | present | Sky colour from above: `gfx.ts` `hemi` |
| rim light | present | Edges catch sky light: `material.ts` `fr` |
| bounce light | partial | Ground colour from below everywhere; it does not depend on what is nearby: `gfx.ts` `hemi` |
| practical lights | present | 622 street lamps and windows that come on at dusk: `view_ground.ts` `LightPools`, `material.ts` |
| motivated lighting | present | Every night light has a visible source: `layout.ts` `lamps`, `material.ts` `lampLight()` |
| directional light | present | One, for sun and moon: `gfx.ts` |
| point light | present | The six nearest lamps, plus explosions: `material.ts` `uLampP`, `gfx.ts` `pulse()` |
| spot light | present | Your headlights are a cone in the shader: `material.ts` `uHeadP` |
| hemisphere light | present | `gfx.ts` `hemi` |
| ambient light | present | The hemisphere light, coloured by the hour: `gfx.ts` |
| light probe | CUT | The sun moves all day, so stored light would be wrong most of the time. Logged in `DECISIONS.md` |
| baked lightmap | CUT | Same reason as light probe. Logged in `DECISIONS.md` |
| global illumination | CUT | Same reason; sky and ground colour stand in. Logged in `DECISIONS.md` |
| ambient occlusion | present | Baked darker towards the ground and in corners: `view_core.ts` `ao`, `kit.ts`; none is computed live |
| contact shadow | partial | Baked dirt round buildings and the normal shadow map; no extra shadow where vehicles touch: `view_ground.ts` `bakeMap()` |
| shadow cascade | CUT | One fitted shadow map; logged in `docs/DECISIONS.md`: `gfx.ts` |
| penumbra | CUT | One softness, because there is one shadow map. Logged in `DECISIONS.md` |
| shadow bias | present | -0.0004 and 0.06 along the normal, with steady texel snapping: `gfx.ts` |
| attenuation | present | Lamp and headlight brightness falls with distance: `material.ts` `lampLight()` |
| colour temperature | present | Warm lamps, cool moon, sun colour by hour: `gfx.ts` `KEYS` |
| warm-cool contrast | present | Orange lamps against blue dusk: `gfx.ts` `KEYS` |
| golden hour | present | 18:42 has its own colour key: `gfx.ts` `KEYS` |
| blue hour | present | 20:00 has its own colour key: `gfx.ts` `KEYS` |
| neon spill | present | Lit signs colour the ground at night: `view_ground.ts` `LightPools` |
| god rays | CUT | As volumetrics. Logged in `DECISIONS.md` |
| volumetrics | CUT | Marching through air is too dear for weak machines; cones of light stand in at lamps and lighthouse. Logged in `DECISIONS.md` |
| light shafts | CUT | As volumetrics. Logged in `DECISIONS.md` |
| aerial perspective | present | Distance takes sky and sun colour: `material.ts` |
| height fog | present | Thicker low down: `material.ts` `uFogH` |
| heat haze | present | Lower half of the picture shimmers in hot weather: `gfx.ts` `uHeat`; hot weather only comes with a job |
| light cookie | present | Cloud shadows slide over the ground: `material.ts` `uCloudShade` |
| emissive | present | Glow surface code: `material.ts` code 6, `kit.ts` `M.GLOW` |
| bloom | present | Four blurred levels: `gfx.ts` |
| halation | CUT | Bloom is enough for a clean toy look. Logged in `DECISIONS.md` |
| lens flare | present | Four faint circles and a glow when the sun is really in view: `gfx.ts` `uFl` |
| exposure | present | By hour, and eyes adjust under a roof: `gfx.ts` `eye` |
| HDR | present | Half-float picture until the last pass: `gfx.ts` |
| tone mapping | present | `gfx.ts` `tm()` |
| filmic curve | present | A film-like curve plus a little extra contrast: `gfx.ts` `tm()` |
| colour grading | present | Tint and saturation by hour, weather and mood: `gfx.ts` `uGrade`, `uSat` |
| LUT | CUT | Tint, saturation and contrast by hour do the grading. Logged in `DECISIONS.md` |
| vignette | present | `gfx.ts` `uVig` |
| half-Lambert | present | Light wraps past the edge of the shade: `material.ts` ramp from -0.12 |
| specular highlight | present | Sun highlight sized by surface code: `material.ts` `sh` |
| gloss | present | `gl` per surface code: `material.ts` |
| roughness | partial | Highlight tightness per code stands in for it; no roughness value: `material.ts` |
| metalness | present | `met` per surface code: `material.ts` |
| clear coat | present | Paint and gloss have a second tight highlight: `material.ts` `coat` |
| Fresnel | present | On all shiny surfaces and water: `material.ts` `fr`, `view_ground.ts` `fr2` |
| matcap | CUT | The sky formula gives the same shine and follows the hour. Logged in `DECISIONS.md` |
| environment map | CUT | A formula of the sky replaces a stored picture. Logged in `DECISIONS.md` |
| planar reflection | CUT | It would draw the town twice for one lake. Logged in `DECISIONS.md` |
| toon ramp | present | One soft step from shade to light: `material.ts` |
| normal map | CUT | Flat toy surfaces are the style; surface codes and noise carry the difference. Logged in `DECISIONS.md` |
| vertex displacement | present | Dents, waves, flags: `vehicleView.ts`, `view_ground.ts` |
| wind sway | present | Trees and plants lean with the wind: `material.ts` `uWind` |
| water depth fade | present | Colour and see-through by depth: `view_ground.ts` `dep` |
| foam | present | At the shore and on wave tops: `view_ground.ts` `fm` |
| caustics | present | Moving light lines in shallow water: `view_ground.ts` `ca` |
| flow map | CUT | The lake has no current worth showing. Logged in `DECISIONS.md` |
| refraction | CUT | Colour by depth already hides the bottom. Logged in `DECISIONS.md` |
| wet-surface response | present | Ground darkens, shines and forms puddles in rain: `material.ts` `wet`, `pud` |
| dithering | present | Fine noise before the picture is stored: `gfx.ts` last line of the final pass |
| soft particles | partial | Particles fade near the camera, but cut hard into ground: `fx.ts` |
| anti-aliasing | present | Edge smoothing pass, plus four samples at top quality: `gfx.ts` `uAA` |
| colour banding | present | Prevented by the dithering above: `gfx.ts` |
| overdraw | partial | Empty sprite pixels are dropped and particle count falls with quality; not measured: `fx.ts` |

## §12 Audio

| Term | Status | Where or how |
|---|---|---|
| engine synthesis | present | Each engine family is generated by code: `engines.ts` |
| granular loop | CUT | Engine grains are rendered beforehand, which costs nothing while driving. Logged in `DECISIONS.md` |
| RPM crossfade | present | Three speed loops mixed at equal power: `vehicle.ts` (audio) |
| load layer | partial | Load changes loudness and brightness; there is no separate loop: `vehicle.ts` (audio) |
| Doppler | present | On other vehicles: `vehicle.ts` (audio) `dop` |
| surface layer | present | Nine rolling loops: `vehicle.ts` (audio) |
| tyre squeal | present | Skid loop follows slip: `vehicle.ts` (audio) |
| impact layer | present | Crash size plus wood, metal or glass on top: `audio.ts`, `sfx.ts` |
| transient | present | A sharp start in each hit recipe: `sfx.ts`, `dsp.ts` |
| body | present | Ringing tones by material: `dsp.ts`, `sfx.ts` |
| tail | present | Decay in each recipe plus one shared room: `sfx.ts`, `audio.ts` |
| foley | present | Steps, clunks, rattles, tape: `sfx.ts` |
| one-shot | present | All effects: `sfx.ts`, `audio.ts` `shoot()` |
| round robin | present | Several takes played in turn: `audio.ts` `rr` |
| pitch variation | present | About 5% up or down each time: `audio.ts` |
| voice limiting | present | 30 sounds at once, 5 of a kind: `audio.ts` |
| priority | present | The quietest gives way; the five nearest vehicles are heard: `audio.ts` |
| attenuation | present | Quieter and duller with distance: `audio.ts` `where()` |
| occlusion | present | A ray to each sound; walls halve and muffle it: `audio.ts` `blocked` |
| reverb zone | present | The echo rises under any roof and falls outdoors: `audio.ts` `room()` |
| ambience bed | present | Per district, day and night: `ambience.ts` |
| adaptive score | present | Music follows place, race, fight and boss: `themes.ts`, `sequencer.ts` |
| stem | present | Each tune has separate lanes: `themes.ts` |
| vertical layering | present | Lanes come in with intensity: `sequencer.ts` |
| stinger | present | Eight short pieces for wins, fails, finds: `themes.ts` `STINGS` |
| leitmotif | present | The "After you" tune returns in many themes: `themes.ts` |
| jingle | present | Sung adverts: `radio.ts` |
| diegetic radio | present | Five stations through a small dashboard speaker: `radio.ts`, `audio.ts` |
| ducking | present | Music and town dip for voices, crashes and stings: `audio.ts` `duck()` |
| sidechain | CUT | Event dips are easier to control than a chained compressor. Logged in `DECISIONS.md` |
| mix bus | present | Music, effects, engine, voice, radio, town, each with volume: `audio.ts` `bus` |
| headroom | present | Compressor, limiter and soft ceiling: `audio.ts` `init()` |
| loudness | present | Sounds are levelled when made: `dsp.ts`; no loudness figure measured |
| comic silence | present | A dip after a huge crash, then one hubcap: `audio.ts` `sfx()` |

## §13 Interface and speed

| Term | Status | Where or how |
|---|---|---|
| FTUE | present | A half-finished vehicle and a pointing guide: `screens.ts` `guide()` |
| onboarding | present | Tools and notes arrive one at a time: `screens.ts` `hints()`, `builderUi.ts` |
| contextual prompt | present | Shown when you can act (enter, hook, recover): `hud.ts`, `screens.ts` |
| information hierarchy | present | Goal on top, speed at the bottom, map in a corner: `hud.ts`, `style.css` |
| glanceability | present | Large numbers, coloured bars: `hud.ts` |
| input glyphs | present | Keys or pad buttons, two pad styles, follow the last device used: `input.ts` |
| dead zone | present | 0.16, adjustable: `input.ts` `dead` |
| response curve | present | Power of 1.6: `input.ts` `curve` |
| remapping | present | Keys and pad: `screens.ts`, `input.ts` |
| frame budget | present | Stated in `docs/BIBLE.md`: 60 a second, about 300 draws, 500,000 triangles |
| frame time | present | Optional line shows average, worst and work time: `hud.ts` `perf()` |
| frame pacing | present | Drawn between physics steps so motion stays even: `game.ts` `alpha` |
| 1% low | present | Shown with the frame rate, over the last 1,200 frames: `hud.ts` `perf()` |
| 0.1% low | present | Same place as 1% low |
| hitch | present | Town building is cut into 2 ms slices, shaders are compiled and one crash is rehearsed behind the loading bar: `view.ts`, `game.ts` `practice()` |
| jank | partial | Worst frame 18.9 ms of processor time in the worst case; time on a real graphics card was not measured: `docs/QA.md` |
| main thread | present | Everything runs there, in slices: `view.ts` `work()`, `bank.ts` |
| worker thread | CUT | Rules and physics share data every step; building the town is sliced into 2 ms pieces instead. Logged in `DECISIONS.md` |
| draw call | present | Shown on the optional line: `hud.ts` `perf()` |
| batching | present | Props share batches: `view_props.ts` |
| mesh merging | present | Each town cell and each vehicle is one mesh: `view.ts`, `vehicleView.ts` |
| instancing | present | People, traffic, trees: `crowd.ts`, `traffic.ts`, `view.ts` |
| culling | present | By view and distance: `view.ts` |
| occlusion | CUT | A low town hides little; distance limits do the work. Logged in `DECISIONS.md` |
| texture memory | partial | A few shared sheets (4096 signs, 2048 ground, small noise); the total is not shown: `view_signs.ts`, `view_ground.ts` |
| garbage collection pressure | partial | Physics and effects reuse vectors; not measured: `vehicle.ts`, `fx.ts` |
| object pooling | present | Particles, skid pieces, people: `fx.ts`, `crowd.ts` |
| physics budget | partial | At most four steps a frame and 220 parts; no time limit on a step: `game.ts`, `design.ts` |
| island sleeping | present | Untouched props sleep: `phys.ts` |
| broad phase | present | Done by Rapier; groups skip needless pairs: `phys.ts` `groups()` |
| narrow phase | present | Done by Rapier: `phys.ts` |
| collider simplification | present | Boxes and rounds stand in for models: `vehicle.ts` `mkCols()`, `layout_core.ts` |
| debris budget | present | 130 loose pieces and 14 broken chunks: `fx.ts`, `vehicle.ts` |
| streaming cell | present | 96 m: `view.ts` |
| shader warm-up | present | All materials compile behind the loading bar: `game.ts` `load` |
| dynamic resolution | present | `gfx.ts` `adapt()` |
| scalability | present | Four quality levels: `gfx.ts` `setQuality()` |
| determinism | present | Seeded random numbers and fixed steps, no `Math.random` in `src/sim`: `math.ts` `Rng` |
| interpolation | present | Between the last two steps: `game.ts` `sync()` |
| memory leak | present | Checked: 20 jobs in a row in the real game, heap level at 139 MB, geometries levelling off at 176: `docs/QA.md` |
| soak test | present | 258 jobs in a row in one world, 3.4 simulated hours, no growth: `docs/BOT_REPORT.md`, Soak and stress |
| stress test | present | Up to 24 vehicles of 91 parts at once: `docs/BOT_REPORT.md`, Soak and stress |
| thermal throttling | partial | Picture size drops if the machine slows; never tried on a hot laptop: `gfx.ts` `adapt()` |
| cold start | present | Progress bar, 6 to 8 s to the title on the 4-core test machine without a graphics card: `game.ts` |

## §14 Bots and testing

| Term | Status | Where or how |
|---|---|---|
| playtest | partial | Bots played 2,772 runs. No person has played it yet: `docs/PLAYTEST.md` |
| telemetry | present | Every bot run is kept with inputs, result, end position and faults: `bots/results/*.json` |
| heatmap | present | Where losing runs ended, by 50 m square: `docs/BOT_REPORT.md`, Heat map |
| Monte Carlo simulation | present | 28 winners on 6 other seeds each, 91.7% won again: `docs/BOT_REPORT.md`, Seed sweep |
| evolutionary search | present | Designs changed and kept by result, on two jobs only: `bots/study.ts`; `docs/BOT_REPORT.md`, Evolution |
| genetic algorithm | present | Swap, add, remove and join halves of twelve kept designs, on two jobs only: `bots/study.ts` |
| fitness function | present | Medal, then closeness to gold, then health: `bots/study.ts` `fitness` |
| coverage | present | All 60 jobs and all 150 parts used: `bots/cover.ts`; `docs/BOT_REPORT.md`, Parts |
| regression suite | present | `npm test` and `npm run bots` |
| sensitivity analysis | present | Eight single-number changes over 59 runs: `docs/BOT_REPORT.md`, Sensitivity |
| tuning pass | present | `docs/TUNING.md` |
| knob | present | One table each for parts, materials and pay: `parts.ts`, `economy.ts` `VOLTS` |
| data-driven tuning | present | Medal times, rewards and house rules were set from 2,772 recorded runs: `docs/TUNING.md`, `bots/tune.ts` |
| buff | present | `docs/TUNING.md`, Buffs and nerfs |
| nerf | present | `docs/TUNING.md`, Buffs and nerfs |
| outlier | present | Parts far above or below the rest: `docs/BOT_REPORT.md`, Parts |
| dominant strategy | present | Best unchanged vehicle wins 39.7% of jobs (was 58.6% before the house rules): `docs/BOT_REPORT.md`, One vehicle for everything |
| degenerate strategy | present | Dull wins that always work, and golds by random builds: `docs/BOT_REPORT.md`, Cheese and degenerate wins |
| exploit | partial | An endless-energy loop was found and closed; nobody searched for endless money: `docs/TUNING.md` |
| cheese | present | Wins in under 40% of the gold time are listed: `docs/BOT_REPORT.md`, Cheese and degenerate wins |
| Pareto frontier | present | Price against result per job: `docs/BOT_REPORT.md`, Pareto frontier |
| pick rate | present | `docs/BOT_REPORT.md`, Parts |
| win rate | present | Per job, part and kind of vehicle: `docs/BOT_REPORT.md` |
| fuzzing | present | Random machines with random inputs: `bots/guard.ts` |
| seed sweep | present | 28 winners on 6 other seeds each, 91.7% won again: `docs/BOT_REPORT.md`, Seed sweep |
| soak | present | 258 jobs in a row in one world, 3.4 simulated hours, no growth: `docs/BOT_REPORT.md`, Soak and stress |
| smoke test | present | `npm test`: `bots/smoke.ts` |
| golden save | present | `bots/saves/v1.txt`, loaded by `bots/guard.ts` on every `npm test` |
| repro steps | present | Share code plus job id repeats any run exactly: `docs/BOT_REPORT.md`, How to repeat any run |
| severity | present | `docs/QA.md` |
| bug bash | present | Recorded in `docs/QA.md` |
| release candidate | present | Release checks in `docs/QA.md` |
