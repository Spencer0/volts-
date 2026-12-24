# Lexicon check

Every term from the "Lexicon" lines of `BRIEF.md`, in the same order, with the place to look. Checked by reading the code on 24 December 2026, not by playing.

- **present**: in the game, tools or documents now
- **partial**: some of it, or a stand-in; the line says what is lacking
- **MISSING**: not there, and no recorded decision to leave it out
- **CUT**: left out on purpose, with the reason
- **pending**: depends on acts 3 to 5 or the bot suite, still being written; the line says what is expected

| Status | Terms |
|---|---|
| present | 423 |
| partial | 56 |
| MISSING | 28 |
| CUT | 5 |
| pending | 53 |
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
| multiple solutions | pending | Goals are judged on outcome only; expected proof: three or more bot designs winning each job, from `bots/suite.ts` |
| depth versus complexity | present | Four action buttons and one build screen carry all 150 parts; more tools appear later: `builderUi.ts` |
| elegance | present | One rule for every part: it has a cell, a weight, hit points and faces: `design.ts` `graph()` |
| orthogonal mechanics | present | Twelve families, each with its own job (drive, float, lift, hold, fight): `parts.ts` `FAMILIES` |
| easy to learn | present | The first vehicle lacks only front wheels and the guide points at them: `screens.ts` `guide()` |
| hard to master | present | Gold par times and scores on every job, plus 40 certificates: `mission.ts` `par`, `text.ts` `ACHIEVEMENTS` |
| sandbox | present | The whole town is open between jobs, with nothing to fail: `game.ts` drive mode |
| toy before game | present | You can build and drive before accepting any job: `game.ts` `driveIt()` |
| tinkering | present | Stat changes show before you place a part, with 300 undo steps: `builder.ts` |
| iteration loop | present | Hold recover to rebuild on the spot, or one key to the workshop and one to drive out, no loading: `game.ts` `rebuild()` |
| time-to-fun | partial | Title, one button, two wheels, drive. Short by design, but nobody has timed it: `screens.ts` |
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
| gizmo | partial | A forward arrow and balance markers only; no drag handles, parts are moved by picking up: `builder.ts` |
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
| radar chart | MISSING | Ten bars and a side-by-side compare table instead; no radar shape is drawn anywhere: `builderUi.ts` `READS` |
| tooltip | present | Hover a part or a reading for its explanation: `builderUi.ts` |
| constraint validation | present | Placement is refused with a reason, and the inspection form warns: `builder.ts` `place()`, `design.ts` `advise()` |
| connected component | present | Parts not joined to the seat are marked loose: `design.ts` `graph()` |
| root part | present | The driver's seat; only one is allowed: `design.ts` `graph()` |
| weld | present | Touching faces join into one rigid body: `design.ts` groups, `vehicle.ts` |
| joint | present | Hinges, pistons, springs, turntables split the body in two: `parts.ts` `joint`, `vehicle.ts` |
| sub-assembly | present | Everything beyond a joint is its own moving group: `design.ts` `graph()` |
| module | partial | You can copy a group of parts, but not save it by name: `builder.ts` clipboard |
| prefab | present | 19 ready vehicles to start from: `blueprints.ts` |
| blueprint | present | Save, name, load, compare and share whole designs: `screens.ts`, `save.ts` `bps` |
| serialization | present | Five bytes a part: `design.ts` `encode()` and `decode()` |
| share code | partial | Text code starting `RW1.` with a checksum; it leaves out cosmetics, pattern, plate and button modes: `design.ts` `encode()` |
| versioning | present | `RW1.` prefix on codes and a version number with migration on saves: `design.ts`, `save.ts` |
| thumbnail render | present | Cards show a real render of the design: `vehicleView.ts` `thumbnail()` |
| turntable | MISSING | You orbit the camera yourself; nothing turns the vehicle for show: `camera.ts` `orbitAt()` |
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
| dominant strategy | pending | Expected: bot win rates per part and archetype showing no design wins everything |
| dead part | pending | 118 of 150 parts appear in a lab test (`bots/lab.ts`); whether each earns a place in winning builds needs the bot suite |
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
| substep | partial | Up to four fixed steps in a slow frame; no smaller steps inside one: `game.ts` |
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
| fast travel | partial | "Get towed there" works for jobs only, not for places: `storyCore.ts` |
| minimap | present | Round map with route and jobs: `hud.ts` `mini()` |
| waypoint | present | Click the map: `screens.ts` `map()` |
| fog of discovery | MISSING | The whole map is drawn from the start; districts only give a small reward when first entered: `deeds.ts` `enter()` |
| metrics | present | One set of sizes: 0.7 m cells, road widths, 4 m ground grid, 6 m bridge wedges: `parts.ts`, `layout_core.ts`, `docs/BIBLE.md` |
| playable space | present | All 2.4 km square is reachable, with an edge treatment: `layout_fill.ts` |
| greyboxing | partial | Jobs and vehicles are tried in a plain flat test world without scenery (`testworld.ts`); no grey town was kept |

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
| mascot | MISSING | No brand has a character of its own on signs, radio or street |
| tone bible | present | `docs/BIBLE.md` Tone |
| character bible | present | `docs/BIBLE.md` Cast table |
| silhouette | present | Each person has own proportions, hat and prop: `characters_cast.ts` |
| archetype | present | Tyrant, kind clerk, tired mentor, conspiracy man: `docs/BIBLE.md` Cast |
| motivation | present | A "Wants" for everyone, and Constance's nine days circling: `docs/BIBLE.md`, last letter in `text.ts` |
| arc | pending | Letters and five-stage chatter are in; Gerald's change of side and the ending need acts 3 to 5 |
| voice | present | Each has own words and own nonsense voice: `chatter.ts`, `voices.ts` |
| subtext | present | The Sprungs feud over a sale, then mention supper at seven: `text.ts`, `missions_act2.ts` |
| microcopy | present | Buttons, errors and loading tips are in the same voice: `text.ts` `LOADING`, `screens.ts` |
| localisation-ready | partial | Most writing is in `src/data`, but menu text is inside `screens.ts` and `builderUi.ts` |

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
| ghost | MISSING | Best times are kept but no recorded run is drawn; `ghosts` in `save.ts` only holds old medals |
| leaderboard-ready | CUT | Best times stay on this machine (`save.ts` `best`); an online board needs a server, logged in `docs/DECISIONS.md` |
| escalation | pending | Acts 1 and 2 rise from bins to a boss pair; acts 3 to 5 expected |
| twist | pending | Small ones exist (the Sprungs heal each other); expected larger ones in acts 3 to 5 |
| set piece | present | Combine-sized mower on a football pitch; mattress duel: `missions_act1.ts`, `missions_act2.ts` |
| set-up and payoff | pending | Manholes, plug and lilac space are set up in text; payoffs expected in acts 3 to 5 |
| difficulty curve | pending | Order is by wins and stage; expected proof: bot win rate per job |
| skill check | present | Gold times and precise parking: `mission.ts` `par`, `kernels.ts` `park()` |
| build check | present | Five metres tall for lightning, low and grippy for the quarry: `missions_act1.ts`, `missions_act2.ts` |
| knowledge check | present | You must know that detached extinguishers, magnets or weight solve jobs; hints come after fails: `text.ts` `ODILE` |
| sequence break | present | Jobs open by count, not in a fixed chain, and any part can be ordered a stage early: `missions.ts` `unlocked()`, `economy.ts` `catalogue()` |
| cheese | pending | Expected: a bot search for wins that ignore the point of a job |
| emergent solution | pending | Suggested in `others` lines; expected proof from bots |
| edge case | present | Dead cargo, cargo stuck at rest, driver off the road are handled: `kernels.ts` `haul()`, `driver.ts` |
| rubber-banding | MISSING | Rivals keep a fixed pace and do not slow or speed up for you: `kernels.ts` `Rival.pace` |
| AI racer | present | Same physics and controls as you: `driver.ts`, `kernels.ts` `race()` |
| racing line | partial | Rivals follow the road centre and brake for bends; they do not cut to the inside: `driver.ts` |
| convoy | pending | A scripted follower exists (`kernels.ts` `glide()`); no job uses it yet |
| escort | pending | Passengers can be carried (`kernels.ts` `passengers()`); protecting another mover is expected in act 4 |
| delivery | present | Burgers, coffee, bins: `kernels.ts` `haul()` |
| time trial | present | Quarry climb and derby against the clock: `missions_act1.ts`, `missions_act2.ts` |
| demolition | present | Toll Revolt: `kernels.ts` `topple()` |
| siege | pending | `kernels.ts` `shield()` is ready; a defend-the-shops job is expected in act 4 |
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
| critical path | pending | Acts 1 and 2 are complete; the rest is expected with acts 3 to 5 |
| side content | pending | Blue side markers are ready (`markers.ts`); the 20 optional jobs are not written |
| completionist | present | 82 crates, 22 gaps, 40 certificates, gold on all: `screens.ts` `notebook()` |
| milestone | present | The garage gains sofas, lights, trophies, statue heads: `garageDecor.ts` |
| reward schedule | present | Known in advance: medals and prizes are stated in the briefing: `storyCore.ts` `brief()` |
| anticipation | present | Special orders arrive after the next job; crates say what they might hold in hints: `economy.ts` `catalogue()`, `storyCore.ts` |
| loot | present | Crates hold the best thing you still lack, never a random draw: `economy.ts` `crateLoot()` |
| sunset of early items | CUT | Avoided on purpose, as the brief asks; logged in `docs/DECISIONS.md` |
| economy simulation | pending | `economy.ts` `ownable()` is ready for it; expected a bot run of the whole income |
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
| lock-on | partial | Homing fireworks follow a target and aim bends towards foes; no lock marker on screen: `combat.ts` `aimDir()` |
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
| punish window | pending | The arm stays down for a moment (`variance.ts`); the finale job that opens weak points then is expected |
| phase transition | pending | The phase sound and stamp exist (`storyCore.ts` `missionEv()`); the five-movement finale is expected |
| set piece | present | Combine mower and Sprung duel; the finale is expected: `missions_act1.ts`, `missions_act2.ts` |
| gauntlet | present | Three sumo opponents one after another: `kernels.ts` `sumo()` `queue` |
| arena | present | The Dirt Cathedral and leashed fight circles: `layout_town2.ts`, `kernels.ts` `fight()` |
| attrition | present | Beaten can mean stripped, stuck or worn down: `mission.ts` `beaten()` |
| preparation phase | present | Briefing, workshop, then a line-up of five bays: `storyCore.ts` `lineup()` |
| counter-building | present | The briefing names the opposition and any build may answer it: `storyCore.ts` `brief()` |
| scouting | partial | Opposition is described in words; you cannot look at the foe's vehicle first: `mission.ts` `brief.opposition` |
| checkpoint | present | The finale resumes at the last movement: `storyCore.ts` `from` |
| spectacle | pending | The rolling car park is modelled and can be broken floor by floor (`boss.ts`, `variance.ts`); its battle is expected |
| escalation | pending | Carts, trucks, gazebo for pursuit; act bosses 3 to 5 expected |
| climax | pending | Expected: the finale in act 5 |
| victory lap | pending | Expected after the finale; only a banner and garage changes exist: `storyCore.ts` `world()` |
| epilogue | pending | Expected after the finale; only stage-five chatter exists: `chatter.ts` |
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
| texel density | partial | Signs share one scale and never stretch; the rest has almost no textures to compare: `view_signs.ts` |
| vertex colour | present | Colour and surface type are stored on corners: `kit.ts`, `view_core.ts` |
| hand-painted texture | partial | The 2048-pixel ground picture is painted by code, not by hand: `view_ground.ts` `bakeMap()` |
| decal | present | Stickers, plates, road marks: `cosmetics.ts`, `decals.ts` |
| wear mask | partial | Lighter edges and burn darkening; no scratch or dirt mask: `kit.ts`, `vehicleView.ts` |
| paint mask | present | Only painted surfaces take your colour and pattern: `kit.ts` `M.PAINT`, `vehicleView.ts` |
| triplanar mapping | partial | Surface noise uses the strongest of three directions, without blending: `material.ts` |
| instancing | present | Props, people, traffic, garage lamps: `view_props.ts`, `crowd.ts`, `traffic.ts` |
| LOD | present | Near, far and ground steps: `view.ts`, `view_kits.ts` `FAR` |
| impostor | MISSING | Far buildings are simple shapes, not flat pictures: `view.ts` `farBlock()` |
| billboard | present | Particles always face you; real roadside billboards too: `fx.ts`, `layout_town.ts` |
| skybox | present | A sky dome made in the shader, with sun, stars and clouds: `gfx.ts` |
| rig | present | One skinned skeleton a person: `characters.ts` |
| blend tree | partial | Poses are mixed in code by time and speed; there is no named blend tree: `characters.ts` |
| additive animation | present | Breathing, gaze and lean are added over any pose: `characters.ts` |
| inverse kinematics | present | Two-bone arms reach the wheel and held things: `characters.ts` `reach()` |
| ragdoll | CUT | One animated tumble instead; logged in `docs/DECISIONS.md`, played by `characters.ts` `fall`, `panic` |
| cloth and jiggle | partial | Hats, moustaches and ties swing; no cloth, flags wave in the shader: `characters.ts` `loose`, `view_live.ts` |
| particle system | present | 1,400 pooled particles: `fx.ts` |
| flipbook | partial | A 4 x 4 sheet of still shapes; no shape plays as an animation: `fx.ts` `atlas()` |
| ribbon trail | present | Skid marks are a ribbon of 1,600 pieces: `fx.ts` `sk` |
| skid decal | present | Marks laid where tyres slip, darker with more slip: `fx.ts` `skid()` |
| debris | present | Up to 130 loose parts that bounce and shrink away: `fx.ts` |
| dissolve | MISSING | Things shrink away or puff instead: `fx.ts` `poof` |
| hit flash | present | Struck parts flash white: `vehicleView.ts` |
| impact frame | partial | A star burst and slow motion on big hits; `hitstop` in `game.ts` is declared and never used |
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
| light probe | MISSING | Reflections use one sky formula for all places: `material.ts` `skyEnv()` |
| baked lightmap | MISSING | Only corner darkening is baked, not light: `view_core.ts` |
| global illumination | MISSING | No light bounces between surfaces |
| ambient occlusion | present | Baked darker towards the ground and in corners: `view_core.ts` `ao`, `kit.ts`; none is computed live |
| contact shadow | partial | Baked dirt round buildings and the normal shadow map; no extra shadow where vehicles touch: `view_ground.ts` `bakeMap()` |
| shadow cascade | CUT | One fitted shadow map; logged in `docs/DECISIONS.md`: `gfx.ts` |
| penumbra | partial | Shadow edges have one fixed softness: `gfx.ts` |
| shadow bias | present | -0.0004 and 0.06 along the normal, with steady texel snapping: `gfx.ts` |
| attenuation | present | Lamp and headlight brightness falls with distance: `material.ts` `lampLight()` |
| colour temperature | present | Warm lamps, cool moon, sun colour by hour: `gfx.ts` `KEYS` |
| warm-cool contrast | present | Orange lamps against blue dusk: `gfx.ts` `KEYS` |
| golden hour | present | 18:42 has its own colour key: `gfx.ts` `KEYS` |
| blue hour | present | 20:00 has its own colour key: `gfx.ts` `KEYS` |
| neon spill | present | Lit signs colour the ground at night: `view_ground.ts` `LightPools` |
| god rays | partial | Only see-through cones and a glow round the sun: `gfx.ts`, `view_live.ts` lighthouse |
| volumetrics | partial | Fog by height and distance; nothing is marched through air: `material.ts` |
| light shafts | partial | The lighthouse beam and job markers are cones: `view_live.ts`, `markers.ts` |
| aerial perspective | present | Distance takes sky and sun colour: `material.ts` |
| height fog | present | Thicker low down: `material.ts` `uFogH` |
| heat haze | present | Lower half of the picture shimmers in hot weather: `gfx.ts` `uHeat`; hot weather only comes with a job |
| light cookie | present | Cloud shadows slide over the ground: `material.ts` `uCloudShade` |
| emissive | present | Glow surface code: `material.ts` code 6, `kit.ts` `M.GLOW` |
| bloom | present | Four blurred levels: `gfx.ts` |
| halation | partial | Bloom alone; no red glow at bright edges: `gfx.ts` |
| lens flare | MISSING | Nothing is drawn when looking at the sun beyond its glow |
| exposure | partial | Set by hour and weather; it does not adapt when you enter the dark: `gfx.ts` `uExp` |
| HDR | present | Half-float picture until the last pass: `gfx.ts` |
| tone mapping | present | `gfx.ts` `tm()` |
| filmic curve | present | A film-like curve plus a little extra contrast: `gfx.ts` `tm()` |
| colour grading | present | Tint and saturation by hour, weather and mood: `gfx.ts` `uGrade`, `uSat` |
| LUT | MISSING | Grading is three multipliers, not a lookup picture: `gfx.ts` |
| vignette | present | `gfx.ts` `uVig` |
| half-Lambert | present | Light wraps past the edge of the shade: `material.ts` ramp from -0.12 |
| specular highlight | present | Sun highlight sized by surface code: `material.ts` `sh` |
| gloss | present | `gl` per surface code: `material.ts` |
| roughness | partial | Highlight tightness per code stands in for it; no roughness value: `material.ts` |
| metalness | present | `met` per surface code: `material.ts` |
| clear coat | partial | Vehicle paint gets a sharper highlight and sky edge, but no second layer: `material.ts` code 7 |
| Fresnel | present | On all shiny surfaces and water: `material.ts` `fr`, `view_ground.ts` `fr2` |
| matcap | MISSING | A sky formula does this job: `material.ts` `skyEnv()` |
| environment map | partial | A formula for sky, horizon and ground; the town itself is never reflected: `material.ts` `skyEnv()` |
| planar reflection | MISSING | Water and puddles show sky and lamps only: `view_ground.ts` |
| toon ramp | present | One soft step from shade to light: `material.ts` |
| normal map | MISSING | Only water has a moving bumpy surface, from noise: `view_ground.ts` |
| vertex displacement | present | Dents, waves, flags: `vehicleView.ts`, `view_ground.ts` |
| wind sway | present | Trees and plants lean with the wind: `material.ts` `uWind` |
| water depth fade | present | Colour and see-through by depth: `view_ground.ts` `dep` |
| foam | present | At the shore and on wave tops: `view_ground.ts` `fm` |
| caustics | present | Moving light lines in shallow water: `view_ground.ts` `ca` |
| flow map | MISSING | Water patterns drift one way everywhere: `view_ground.ts` |
| refraction | MISSING | The bottom is seen without bending; only a wobble when you are under: `gfx.ts` `uUw` |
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
| granular loop | partial | Tyre and surface loops are built from grains beforehand; none live: `dsp.ts` `grains()` |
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
| occlusion | MISSING | A wall between you and a sound changes nothing: `audio.ts` `where()` |
| reverb zone | MISSING | One room sound is used everywhere, tunnel or field: `audio.ts` `init()` |
| ambience bed | present | Per district, day and night: `ambience.ts` |
| adaptive score | present | Music follows place, race, fight and boss: `themes.ts`, `sequencer.ts` |
| stem | present | Each tune has separate lanes: `themes.ts` |
| vertical layering | present | Lanes come in with intensity: `sequencer.ts` |
| stinger | present | Eight short pieces for wins, fails, finds: `themes.ts` `STINGS` |
| leitmotif | present | The "After you" tune returns in many themes: `themes.ts` |
| jingle | present | Sung adverts: `radio.ts` |
| diegetic radio | present | Five stations through a small dashboard speaker: `radio.ts`, `audio.ts` |
| ducking | present | Music and town dip for voices, crashes and stings: `audio.ts` `duck()` |
| sidechain | partial | Dips are triggered by events, not driven by the other sound's level: `audio.ts` `duck()` |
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
| 1% low | MISSING | Only rate and worst frame are shown: `hud.ts` `perf()` |
| 0.1% low | MISSING | Same line lacks it: `hud.ts` `perf()` |
| hitch | partial | Town building is cut into 2 ms slices, yet first use of a shader can still stop a frame: `view.ts` `work()` |
| jank | partial | Picture size adapts to slow machines; not measured on any: `gfx.ts` `adapt()` |
| main thread | present | Everything runs there, in slices: `view.ts` `work()`, `bank.ts` |
| worker thread | MISSING | None is started; work is sliced instead |
| draw call | present | Shown on the optional line: `hud.ts` `perf()` |
| batching | present | Props share batches: `view_props.ts` |
| mesh merging | present | Each town cell and each vehicle is one mesh: `view.ts`, `vehicleView.ts` |
| instancing | present | People, traffic, trees: `crowd.ts`, `traffic.ts`, `view.ts` |
| culling | present | By view and distance: `view.ts` |
| occlusion | MISSING | Things behind buildings are still drawn |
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
| shader warm-up | MISSING | Town pieces are built while loading, but shaders are never prepared (no `compile` call): `game.ts` |
| dynamic resolution | present | `gfx.ts` `adapt()` |
| scalability | present | Four quality levels: `gfx.ts` `setQuality()` |
| determinism | present | Seeded random numbers and fixed steps, no `Math.random` in `src/sim`: `math.ts` `Rng` |
| interpolation | present | Between the last two steps: `game.ts` `sync()` |
| memory leak | pending | Old meshes are disposed (`vehicleView.ts`); expected proof: a long bot run |
| soak test | pending | Expected in `bots/suite.ts` |
| stress test | pending | Expected: many vehicles and full builds at once in `bots/suite.ts` |
| thermal throttling | partial | Picture size drops if the machine slows; never tried on a hot laptop: `gfx.ts` `adapt()` |
| cold start | partial | A real progress bar with 6.5 s at most for town building; total never timed: `game.ts` |

## §14 Bots and testing

| Term | Status | Where or how |
|---|---|---|
| playtest | pending | Expected: bots playing jobs in `bots/suite.ts`; only part tests exist: `bots/lab.ts` |
| telemetry | pending | Expected as bot records; the game counts your own totals only: `save.ts` `st` |
| heatmap | pending | Expected: where bots fail or crash on the map. The only one now is weight on parts: `builder.ts` |
| Monte Carlo simulation | pending | Expected: many seeded runs per job |
| evolutionary search | pending | Expected: designs changed and kept by result |
| genetic algorithm | pending | Expected with the search above |
| fitness function | pending | Expected: job score from `mission.ts` results |
| coverage | pending | Expected: which parts and jobs bots have used. 118 of 150 parts are named in `bots/lab.ts` |
| regression suite | pending | `package.json` names `bots/suite.ts`; the file does not exist yet |
| sensitivity analysis | pending | Expected: change one number, compare win rates |
| tuning pass | pending | Expected after the first bot results |
| knob | present | One table each for parts, materials and pay: `parts.ts`, `economy.ts` `VOLTS` |
| data-driven tuning | partial | Numbers live in tables, but no results have changed them yet: `parts.ts` |
| buff | pending | Expected in the tuning log |
| nerf | pending | Expected in the tuning log |
| outlier | pending | Expected: parts far above or below in win rate |
| dominant strategy | pending | Expected: share of wins per type of build |
| degenerate strategy | pending | Expected: wins that are dull but always work |
| exploit | pending | Expected: search for endless money or stuck wins |
| cheese | pending | Expected: wins that skip the point of a job |
| Pareto frontier | pending | Expected: cost against result per design |
| pick rate | pending | Expected: how often winning builds use each part |
| win rate | pending | Expected per job and medal |
| fuzzing | pending | Expected: random builds and random keys, looking for crashes |
| seed sweep | pending | Expected: same job over many seeds; today each job has one fixed seed: `mission.ts` |
| soak | pending | Expected: hours of simulated play |
| smoke test | pending | `package.json` names `bots/smoke.ts`; the file does not exist yet |
| golden save | pending | Expected: stored saves loaded by each new version; `save.ts` has a version number |
| repro steps | pending | Expected: seed plus share code per failure |
| severity | MISSING | No bug list exists in the repository |
| bug bash | MISSING | No session recorded |
| release candidate | MISSING | `package.json` says 1.0.0, but no release checklist or candidate is named |

## Gaps worth closing

Every partial and missing term, the most useful first. Sizes are guesses.

### Close first

- **ghost**: Record position and turn ten times a second during a job, keep the best run in `save.ts`, and draw it with a see-through `VehicleView` in `storyCore.ts`. About 60 lines.
- **share code**: In `design.ts` `encode()` and `decode()`, add cosmetics, pattern, plate and button modes after the parts, as version `RW2.`; keep reading `RW1.` About 30 lines.
- **shader warm-up, hitch**: In `game.ts` loading, call `compileAsync` once with one of each: vehicle, fire, water, rain, foe. About 8 lines.
- **1% low, 0.1% low**: In `game.ts`, keep the last 2,000 frame times in a ring; in `hud.ts` `perf()`, sort a copy once a second and show both numbers. About 12 lines.
- **severity, bug bash, release candidate**: One file `docs/QA.md`: three severity levels, a list of faults with seed and share code, one dated session, and the checks a release must pass. About 40 lines of text.
- **radar chart**: In `builderUi.ts`, draw the ten readings as a ring on a small canvas in the compare window, two designs over each other. About 30 lines.
- **heat haze in free play**: Haze, rain and fog only come with jobs. In `game.ts` `env()`, pick weather by day number from a seed when no job is running. About 15 lines. (Heat haze, wet surfaces and rain barks are marked present, but few players will meet them today.)
- **occlusion (sound)**: In `audio.ts` `where()`, one physics ray per nearby sound, a few times a second; if blocked, halve the volume and lower the filter. About 15 lines.
- **reverb zone**: Set the level of the one room by place: high in tunnel, drain and garage, low outdoors. `audio.ts` `rev.gain`, called from `game.ts` `hear()`. About 10 lines.
- **impact frame**: Use the idle `hitstop` in `game.ts`: freeze physics for three frames when a hit takes a part off. About 6 lines.
- **fog of discovery**: In `screens.ts` `map()`, draw a soft cover over districts not yet in the save's `found` list. `deeds.ts` `enter()` already records them. About 15 lines.
- **turntable**: In `camera.ts` `orbitAt()`, turn slowly after eight still seconds in the garage and on the title. About 6 lines.
- **scouting**: Show a small turning picture of each foe in the briefing with `vehicleView.ts` `thumbnail()`. About 15 lines in `storyCore.ts` `brief()`.
- **lock-on**: Draw a bracket round the target that `combat.ts` `aimDir()` picked. About 12 lines in `hud.ts`.

### Close if time allows

- **module**: "Save group" beside copy: store the clipboard as a small design in `save.ts`, list it with the blueprints. About 40 lines.
- **clip-worthy**: Keep the last eight seconds of poses and replay them from photo mode; it can share the recorder made for the ghost. About 50 lines.
- **mascot**: Give Too Much a cup with a face: one sign, one roof figure, one radio line. `signs.ts`, `view_kit_land.ts`, `radio.ts`. About 30 lines.
- **fast travel**: Add "Get towed there" for districts already visited, for a small fee. `storyCore.ts` map card. About 8 lines.
- **soft particles**: Give `fx.ts` the ground height under each puff and fade the last 0.5 m. About 10 lines; no depth picture needed.
- **contact shadow**: A dark soft blob under each wheel and body from the ground distance. `fx.ts`, about 25 lines.
- **flipbook**: Give smoke four shapes in the sprite sheet and step through them by age. `fx.ts` `atlas()`, about 12 lines.
- **dissolve**: Drop fragments by noise in `material.ts` as debris ends its life, instead of shrinking. About 8 lines.
- **friction curve, slip angle**: In `vehicle.ts`, compute the angle from forward and sideways speed and let grip fall to about 85% past its best angle. About 8 lines, then all driving times need a new check, so do it before bot tuning or not at all.
- **traction control**: Make it a part of "Driving help": with None, drive force may pass the grip limit and spin the wheel. `vehicle.ts`, about 6 lines.
- **racing line**: Move race targets toward the inside of a bend by up to a third of the road width. `driver.ts`, about 12 lines.
- **load layer**: One extra intake noise loop per engine, louder with load. `engines.ts` and audio `vehicle.ts`, about 25 lines.
- **exposure**: Lower or raise `uExp` over one second when a ray to the sky is blocked (tunnel, drain). `game.ts` `env()`, about 8 lines.
- **lens flare**: Three soft circles along the line from sun to centre in the final pass, hidden when the sun is blocked. `gfx.ts`, about 12 lines.
- **god rays, light shafts, volumetrics**: Two or three slanted cones at the drain grates and garage door, same trick as the lighthouse. `view_live.ts`, about 15 lines. Real marching through air costs too much on weak machines.
- **clear coat**: A second, tighter highlight for paint. `material.ts` codes 7 and 13, two lines.
- **wear mask**: Use the noise picture to show darker primer where hit points are low. `vehicleView.ts`, about 6 lines.
- **gizmo**: Arrow handles for moving a selection one cell. `builder.ts`, about 40 lines; keys already do this, so a cut is fair.

### Needs measuring or a decision, not code

- **emergent gameplay, versatility**: Let the bot suite list wins by unusual designs, and test the written tricks.
- **time-to-fun, cold start**: Time from page open to first drive on one ordinary laptop and write it in `docs/QA.md`.
- **game feel, appeal**: Needs people who did not make the game: five players, ten minutes each.
- **stat budget, data-driven tuning, inflation**: Come from bot results: cost against win rate by part, and volts held at each job.
- **jank, thermal throttling, garbage collection pressure, physics budget, overdraw, texture memory**: One 20-minute run on a weak laptop with the frame numbers above; print picture memory (`renderer.info.memory`) in the same line.
- **saturation hierarchy, value structure**: Take five fixed shots, view them in grey, and note the result in the bible.
- **art bible**: Add ten lines and four pictures to `docs/BIBLE.md`: shapes, colours by district, corner sizes, what not to do.
- **localisation-ready**: Cut: English only. The jokes would need rewriting, not translation. If wanted later, move menu text from `screens.ts` and `builderUi.ts` into `text.ts`.

### Honest cuts, to be logged as decisions

- **rubber-banding**: Rivals keep an honest pace, so gold times mean something. The brief asks for it sparingly; none is the sparing end.
- **LUT**: Tint, saturation and contrast by hour already do the grading.
- **matcap**: The sky formula gives the same shine and follows the hour.
- **environment map**: A formula replaces a stored picture; the town is not mirrored in paint.
- **planar reflection**: It would draw the town twice for one lake.
- **light probe, baked lightmap, global illumination, bounce light**: The sun moves all day, so stored light would be wrong most of the time. Sky and ground colour stand in.
- **normal map, roughness, triplanar mapping, hand-painted texture, texel density**: Flat toy surfaces are the style; surface codes and noise carry the difference.
- **flow map, refraction**: The water has no current worth showing, and colour by depth already hides the bottom.
- **halation**: Bloom is enough for a clean toy look.
- **penumbra**: One softness, because there is one shadow map.
- **impostor**: Far blocks are simple shapes, already cheap to draw.
- **occlusion (drawing)**: A mostly low town hides little; distance limits do the work.
- **worker thread**: Physics must share the main thread with the game rules; town building is sliced to 2 ms instead.
- **substep**: Four fixed steps a frame are enough at 60 a second; finer steps would slow big builds.
- **granular loop**: Grains are rendered beforehand, which sounds close and costs nothing while driving.
- **sidechain**: Event dips are easier to control than a chained compressor.
- **blend tree**: Code mixes about a dozen poses; a tree editor would add nothing.
- **cloth and jiggle**: Swinging hats and ties stay; cloth would cost physics time.
- **greyboxing**: The flat test world did this job for vehicles; the town was judged from drives through it.

## Faults found while reading

- **Button modes land on the wrong button.** `builderUi.ts` `groupDraw()` stores the choice at places 0 to 3; `vehicle.ts` `pre()` and `driver.ts` read places 1 to 4. Setting button 1 changes nothing, setting button 2 changes button 1. Fix: use `k + 1` in `groupDraw()`, or read `i - 1` in both others.
- **"Hold" and "tap" behave the same.** `pre()` in `vehicle.ts` only treats "toggle" differently.
- **`hitstop` in `game.ts` does nothing.** It is declared and never read.
- **`npm run bots` and `npm test` fail.** Both name files that do not exist yet: `bots/suite.ts` and `bots/smoke.ts`.
- **32 of 150 parts are not named in `bots/lab.ts`**, among them the spoiler, blimp, helicopter rotor and brace.
