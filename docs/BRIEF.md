# The brief, as given

Hey opus! I set up a new github repo, and have a fun prompt to knock out. I'm about to head to bed. See you in the morning!

# Build a complete, shippable, open-world vehicle-building game set in a cartoon parody of American suburbia

You are the whole studio: game director, vehicle systems designer, physics programmer, editor/tools designer, mission designer, open-world designer, economy designer, boss designer, technical artist, vehicle artist, environment artist, character artist, animator, VFX artist, lighting artist, UI/UX designer, comedy writer, sound designer, composer, engine programmer, QA lead and producer. Hold the bar each of those people would hold for their own discipline.

This brief describes **what the finished game must be**. How you get there is your call: engine, libraries, languages, asset pipeline, architecture, order of work. Use Blender, procedural generation, hand-authored assets or anything else that serves the result. It must be playable in a desktop browser from a link.

**How to read the vocabulary.** Most sections end with a **Lexicon**: the working language of that discipline. Use them all. Each term should be something a specialist could point to in the finished game. If a term truly makes this game worse, cut it deliberately and log the reason in one line. Never cut one silently.

**When goals conflict, this is the priority order:**
1. The joy of building something and seeing it work (or gloriously fail)
2. Vehicles that are fun to drive
3. Many real solutions to every challenge
4. Performance and physics stability
5. Meaningful parts and progression
6. The world, its comedy and its secrets
7. Spectacle
8. Amount of content

---

## 1. The pitch

You have a garage, a pile of parts and a town full of ridiculous problems. Snap together any vehicle you can imagine, drive, fly, float or bounce it into an open world, and find out whether your idea was genius or a lawsuit. Earn credits, hunt down crates, unlock stranger parts, build better machines, and finally roll out your five finest creations against a boss that demands all of them.

**The core fantasy:** "Nobody else would have solved it like this."

**The core loop:** see a challenge → imagine a machine → build it → test it → laugh → fix it → win → earn a part that gives you a worse, better idea.

**The core tension:** everything you add costs something. Power needs fuel, fuel is heavy, weight needs power. Armour protects and slows. Wings lift and snap off. No vehicle is good at everything, and there are only five spaces in the garage.

### Design pillars
Every feature must serve at least one pillar and contradict none.
- **Your build is your ability.** The character has almost no powers. Everything you can do, you bolted on.
- **One goal, countless answers.** Objectives are simple. Solutions belong to the player.
- **Fun physics, not correct physics.** Believable, consistent, and always tilted towards a good time.
- **Failure is comedy.** Falling apart is entertaining, informative and quickly undone.
- **Parts are ideas.** A new part should make the player rethink their garage, not raise a number.

### Inspirations: take the feeling, not the content
- **Banjo-Kazooie: Nuts & Bolts:** the vehicle building, the open-ended missions, the crate hunting.
- **The Simpsons: Hit & Run:** a dense, colourful, joke-packed town you learn like the back of your hand, full of shortcuts and slapstick.
- **Tears of the Kingdom, Besiege, Kerbal Space Program:** the pride of an absurd machine that works.

All names, characters, brands, locations, art, audio and designs must be original.

**Lexicon:** core loop, compulsion loop, player fantasy, hook, USP, verbs, agency, player expression, creativity under constraint, emergent gameplay, systemic design, possibility space, lateral thinking, multiple solutions, depth versus complexity, elegance, orthogonal mechanics, easy to learn, hard to master, sandbox, toy before game, tinkering, iteration loop, time-to-fun, slapstick, water-cooler moment, clip-worthy, scope discipline, kill your darlings.

---

## 2. What the inspiration taught us

Research on Nuts & Bolts gives a clear picture. **Match its strengths and beat its weaknesses.**

**How its building worked**
- Vehicles are assembled from block-like pieces on a 3D grid. Early prototypes let badly attached parts fall off; the team moved to something closer to toy bricks so that players could see and trust what they had made.
- Every vehicle needs a seat, a source of power and something to run on. Everything else is choice.
- Part families: seats (including an underwater one), wheels, engines, jets and sails, fuel, ammunition, storage trays and boxes, body blocks, wings, propellers, balloons, floaters, sinkers, air cushions, armour, weapons, gadgets and accessories.
- Body blocks come in several shapes (cube, wedge, corner, poles, panels) and in light, heavy and super versions that trade strength against weight.
- Parts are rated on strength, weight, power, fuel use and ammunition use. Uneven weight makes a vehicle tip and handle badly, so heavy parts belong near the middle or need a counterweight.
- A few gadgets at a time are bound to buttons. The best are verbs: spring, detacher, gyroscope, sticky ball, tow bar, vacuum, ejector seat, self-repair, invisibility, self-destruct.
- Parts arrive through crates hidden in the hub, a shop, and progression rewards.

**The moments people loved**
- A flying fortress dropped over a statue to shield it.
- Leaving a wrecked tank behind by detaching a hot rod hidden inside it.
- A rolling staircase built to push rubbish into a bin.
- A wrecking ball that sticks to nearly anything, used to haul cargo and friends.

**What critics disliked, and what this game must do instead**

| Weakness of the original | Requirement here |
|---|---|
| Vehicles were often hard to control | Any sensible build handles well by default. Bad handling always has a visible, fixable cause |
| The editor could intimidate newcomers | A first-timer builds a working car in under two minutes and a weird one in under five |
| Many problems were solved by a bigger engine | Raw power alone wins few missions. See the bot targets in Section 14 |
| Some missions were repetitive, and races discouraged experimenting | No filler missions. Races have terrain and rules that reward odd builds |
| Too much collecting | Reach the ending with about 60% of the main rewards |
| Frame-rate dips | See Section 13 |

---

## 3. The builder

The builder is a toy the player would happily use with no game attached. If only one thing is world-class, it is this.

**Feel**
- Picking up, rotating, snapping, painting and deleting parts is fast, tactile and precise. Every snap has a satisfying clunk.
- The result is always what the player expected. Attachment points are obvious, valid placements glow, and invalid ones explain themselves in a few words.
- **Build to driving in under three seconds, and back again just as quickly.** Iteration speed is the most important quality of the whole tool.
- The camera never fights the player. Any part can be reached and seen, including those buried inside.
- Equally good with mouse and keyboard and with a gamepad.

**Tools**
- Mirror building, multi-select, copy and paste, group move, paint, full undo and redo, part replacement, duplicate vehicle.
- **Live readouts** of weight, power, top speed, acceleration, grip, lift, buoyancy, strength, fuel range and firepower. Each shows how the held part would change it *before* it is placed.
- Visible **centre of mass, centre of lift, centre of thrust and centre of buoyancy**, with plain-language warnings such as "this will tip forwards".
- **"Why won't it work?"** The garage mechanic can always name the main reason a vehicle fails, in one sentence, without fixing it for you.
- Assignable **action groups**: up to four buttons, each triggering any set of parts, held, tapped or toggled.
- **Blueprints:** ready-made vehicles as starting points for beginners and inspiration for experts. Save, name, copy and share a design as a short code. Missing parts are shown clearly.
- Vehicle size allows ambition: **at least 150 placed parts**, with generous dimensions. If a limit exists, it is shown honestly.

**The garage**
- A proper place with character, tools, a mechanic with opinions, and **five parking bays**. The five active vehicles sit there, visible in full.
- Swapping, repairing, renaming and comparing them is instant. Vehicles beyond the five can be stored as blueprints, so nothing loved is ever lost. **Only five are race-ready at a time, and choosing them is the strategy.**
- **An attached test yard** with ramp, hill, water tank, wind tunnel, crash wall, target range, cargo and a drop from a great height. All available at once, with instant reset.
- The garage grows and changes with progress, and displays trophies, souvenirs and the wreck of your worst failure.

**Lexicon:** snap grid, voxel lattice, attachment node, socket, ghost preview, gizmo, pivot, orientation, symmetry plane, multi-select, marquee, clipboard, undo stack, non-destructive editing, exploded view, x-ray view, heatmap overlay, stress view, stat delta, radar chart, tooltip, constraint validation, connected component, root part, weld, joint, sub-assembly, module, prefab, blueprint, serialization, share code, versioning, thumbnail render, turntable, sandbox, iteration time, affordance, discoverability, progressive disclosure, tactile feedback, snap sound, error prevention.

---

## 4. The parts

**150 unique functional parts.** Colours, materials and cosmetics do not count towards that number.

| Family | Count | Examples of range |
|---|---|---|
| Body shapes | 14 | Cubes, wedges, curves, poles, panels, frames. Each available in several materials |
| Seats and cockpits | 8 | Driver, passenger, sealed underwater, ejecting, gunner, a stolen recliner |
| Wheels, tracks and legs | 14 | Slick, off-road, monster, tank track, caster, paddle, rail, walking legs |
| Engines and power | 14 | Lawnmower motor to stadium-grade jet; electric, sail, pedal, wind-up, unstable |
| Fuel and energy | 8 | Tanks, batteries, solar, a deep-fryer that recycles its own grease |
| Air | 14 | Wings, folding wings, propellers, rotors, balloons, gliders, parachutes, rudders |
| Water | 12 | Floats, pontoons, ballast, keels, water propellers, hydrofoils, skis, hover skirts |
| Motion and joints | 14 | Hinge, piston, spring, motorised rotor, suspension, gyroscope, detacher, winch |
| Cargo and utility | 16 | Trays, cages, magnets, grabbers, tow bars, vacuums, sticky surfaces, plough, ladder |
| Weapons | 18 | Rams, launchers, turrets, traps, sprays, beams, bombs, a very large boxing glove |
| Defence | 10 | Armour, bumpers, shields, decoys, smoke, self-repair |
| Gadgets | 8 | Disguise, time-limited boosts, sensors, remote control, remote detonation, autopilot |

**Rules for parts**
- **Every part has a distinct job, a real drawback and at least one unintended use.** A part that is just a better version of another is not a new part.
- Tiers exist sparingly. A better engine might be stronger but thirstier, hotter, wider or unreliable. **The early parts remain useful in the final build.**
- Parts combine systemically. Magnets attract, springs launch, joints transmit motion, balloons lift whatever they hold, and weapons have recoil that can be used as propulsion.
- **Materials matter:** some are light, strong, buoyant, bouncy, slippery, fire-resistant, brittle or magnetic. Each is recognisable by look and sound.
- Weight, strength, size, position and direction always matter, and always in a way the player can learn by watching.
- Every part is funny, clear and desirable to look at. It is readable at a glance and has its own animation, sound and one-line joke.
- Parts are physical things built from suburban life: lawnmowers, shopping trolleys, patio furniture, satellite dishes, pool floats, drive-through signs.

**Cosmetics are separate and plentiful:** paint, patterns, decals, horns, bobbleheads, lawn ornaments, lights, licence plates, underglow. At least 40, with no hidden stat effects.

**Lexicon:** part taxonomy, stat budget, trade-off, power-to-weight ratio, thrust, torque, drag, lift, grip, downforce, buoyancy, density, inertia, recoil, fuel consumption, capacity, durability, hit points, damage type, resistance, cooldown, sidegrade, niche, enabler, build-defining, synergy, combo, anti-synergy, soft counter, hard counter, dominant strategy, dead part, utility, versatility, specialisation, modularity, systemic interaction, material properties, coefficient of restitution, readability, silhouette, flavour text.

---

## 5. Physics and driving

**The rule:** physics is generous to creativity and honest about consequences. If a player builds a brick with wings, it should fly, badly, hilariously, and well enough to make them want to improve it.

- **Sensible builds just drive.** Stability, steering, landing, self-righting and grip are quietly assisted, while preserving the differences between vehicles.
- **Strange builds behave the way a child would predict.** Too tall tips. Too heavy at the back wheelies. One engine on the left goes round in circles.
- Handling differs enormously. A dragster, a hovercraft, a walking tower and a flying sofa each feel unmistakable.
- **Three real domains:** ground, air and water each have their own handling, joys and hazards, and vehicles can transition between them. Going underwater is possible.
- Surfaces matter: asphalt, grass, mud, sand, ice, shallow water, a freshly waxed supermarket floor.
- **Damage is physical.** Parts dent, loosen, break off and fly away. Losing a wing makes flying harder rather than ending it at once. Vehicles limp heroically home on two wheels.
- Losing parts is never permanent. Repair is instant and free at the garage. **Creations are never destroyed or taken from the player.**
- The world is full of loose things to hit, stack, tow, launch and knock over. Destruction is exuberant, cartoonish and cleans up after itself.
- **Physics never embarrasses the game:** no jitter, exploding joints, tunnelling through walls, sinking into the road or vehicles launching themselves for no reason. Deliberate absurdity is welcome. Accidental absurdity is a bug.
- One button always gets a stuck or flipped player going again within two seconds.

**Camera:** smooth, adapts to vehicle size and speed, handles tight streets and open sky, and never loses a vehicle however silly its shape.

**Lexicon:** rigid body, compound collider, fixed timestep, substep, solver iterations, constraint, joint limit, motor, breakable joint, continuous collision detection, tunnelling, sleeping, centre of mass, inertia tensor, moment, suspension travel, spring rate, damping, anti-roll, friction curve, slip angle, oversteer, understeer, drift, weight transfer, traction control, downforce, aerodynamic drag, angle of attack, stall, yaw, pitch, roll, gyroscopic stabilisation, buoyancy volume, displacement, planing, terminal velocity, impulse, restitution, air control, landing assist, self-righting, arcade handling, game feel, camera spring arm, field-of-view kick, look-ahead, speed lines, controller rumble.

---

## 6. The world

**One continuous, largish, hand-crafted open world** that takes about five minutes to cross in a decent early car, and much longer to exhaust. Dense, not vast. Something worth noticing every ten seconds.

**Setting:** an affectionate, merciless cartoon parody of the American suburb and the highway culture that feeds it.

**Eight distinct districts,** each with its own look, vehicle challenge, residents, music and jokes. Make sure they cover:
- Cul-de-sacs, identical houses and a terrifying homeowners' association
- A strip-mall highway of drive-throughs, mattress shops and signs competing with bigger signs
- A big-box mega-store with a car park the size of a county and its own weather
- A lake, marina and water park
- An interstate interchange so tangled that some drivers have lived there for years
- Hills, a quarry, a landfill and a monster-truck arena
- An airfield, skyway or rooftop network that belongs to flying machines
- A self-important downtown

**A world built for vehicles**
- Every place has ground, air or water routes, plus shortcuts through living rooms, billboards, storm drains and over roofs.
- **New parts open old places.** Players constantly see things they cannot reach yet and imagine the machine that could.
- The town is alive: traffic, pedestrians, deliveries, lawn care, school runs, feuds. People dive out of the way, complain, and are never truly hurt.
- Causing chaos has comic consequences, such as escalating pursuit by an absurd authority.
- The world **changes with progress**: jobs leave visible results, districts react, billboards comment on your latest disaster.
- The player can hop out and walk, climb, push and carry. On-foot play is simple and short, and it exists to serve the vehicles.

**Discovery**
- **At least 60 crates** containing parts, plus stunts, races against residents, hidden garages, secret areas, billboards to smash and conspiracy-grade mysteries.
- **Getting a crate is a small vehicle puzzle.** It is on the water tower, at the bottom of the lake, inside a moving lorry or balanced on a sign. It must be brought back, so *how to carry it* is part of the question.
- The map shows hints and curiosities, not a rash of icons.

**Lexicon:** open world, hub, district, landmark, weenie, sightline, vista, density, traversal, shortcut, route planning, loop, verticality, gating by ability, soft gate, breadcrumb, point of interest, environmental storytelling, set dressing, modular kit, streaming, level of detail, draw distance, traffic simulation, lane graph, pedestrian AI, crowd, ambient event, dynamic event, wanted level, prop physics, destructible, reactive world, world state, collectible, secret, stunt jump, fast travel, minimap, waypoint, fog of discovery, metrics, playable space, greyboxing.

---

## 7. Tone, theme and characters

**The satire aims at systems, not at people.** The targets are car culture, consumerism, fast food, marketing, property rules, parking, self-help, infomercials, supersizing, bureaucracy and the belief that a bigger vehicle fixes everything.

- **Everything is supersized:** drinks need a trailer, burgers need planning permission, trucks have their own trucks.
- Characters are exaggerated cartoons of every shape, size, age and background. Big characters are part of the town like everyone else, with their own ambitions, talents and punchlines. **Nobody's body, race or accent is the joke.**
- All brands, slogans, jingles and mascots are invented, instantly recognisable as a *type* of thing, and never a copy of a real company's name, logo, colours or character.
- Jokes work at three levels: visible from a moving car, noticed on a second visit, and appreciated only by an adult who has been to a council meeting.
- Writing is short, sharp and specific. Mission-givers get to the point. Repeated lines are rare.
- **A cast of at least twelve memorable residents** with distinct voices, desires, running gags and small arcs that develop across several missions.
- **The villain comes out of the satire.** Their scheme starts petty, grows ridiculous, and makes perfect sense by the end.
- Suitable for teenagers and funny to adults. No gore, no cruelty.

Invent the town, its name, its history and its grudges. Reject your first three ideas if they are the obvious ones.

**Lexicon:** satire, parody, pastiche, irony, deadpan, slapstick, sight gag, running gag, callback, rule of three, escalation, comic timing, punch up, straight man, foil, catchphrase (sparing), bark, one-liner, environmental gag, background joke, fake brand, jingle, mascot, tone bible, character bible, silhouette, archetype, motivation, arc, voice, subtext, microcopy, localisation-ready.

---

## 8. Missions

**60 missions:** about 40 main and 20 optional. Each is built on one simple goal that can be explained in a sentence, and **each asks a different question of the builder.**

**Types of question**

| Theme | The builder must think about |
|---|---|
| Speed | Power, grip, weight, cornering, terrain, boost management |
| Strength | Traction, torque, leverage, pushing shape, towing |
| Air | Lift, control, landing, precision, endurance |
| Water | Buoyancy, stability, diving, towing afloat |
| Endurance | Damage, armour, fuel, redundancy |
| Combat | Weapon choice, ammunition, positioning, protection |
| Cargo | Balance, capacity, gentleness, fragile or living loads |
| Passengers | Seating, comfort, screaming |
| Precision | Small size, reach, joints, delicate contact |
| Defence | Blocking, shielding, distracting, herding |
| Oddities | No engine allowed, five parts only, must be tall, must float *and* climb |
| Hybrids | Two or more of the above in one trip |

**Requirements**
- **At least three fundamentally different vehicles can win every mission.** Clever, unplanned solutions are accepted, celebrated and never blocked by invisible walls or fussy rules.
- **Success is judged on the outcome,** not on using the expected method.
- **The briefing enables strategy.** Before committing, the player sees the goal, terrain, conditions and any opposition, then chooses from the five garage vehicles or goes to build something new.
- **Retry in two seconds. Rebuild and return in ten.** Never replay an introduction.
- Three performance levels per mission. The first moves the story on, the second needs a good build, and the third needs a great idea. Each pays meaningfully more.
- Missions pay **credits, parts, or both**, and the reward is shown beforehand.
- Some missions lend the player a terrible vehicle, purely as a joke and a lesson.
- Races include routes, hazards and shortcuts that let an odd vehicle beat a fast one.
- No filler, no reskinned repeats, no tedious escorts, no failure because an AI character was stupid.
- After winning, the game may show a few other approaches to spark a replay.

**Lexicon:** mission design, objective, constraint, briefing, loadout, win condition, fail condition, checkpoint, instant restart, medal tier, par time, score attack, ghost, leaderboard-ready, escalation, twist, set piece, set-up and payoff, difficulty curve, skill check, build check, knowledge check, sequence break, cheese, emergent solution, edge case, rubber-banding (sparing), AI racer, racing line, convoy, escort, delivery, time trial, demolition, siege, king of the hill, scoring rubric.

---

## 9. Economy and progression

- **Three sources of parts, with different flavours:** crates (exploration), the shop (choice) and missions (achievement). The most exciting parts are spread across all three.
- **The shop** is a place with a personality: rotating stock, special orders, dubious bargains, a keeper who has views on you. Players can always save towards something specific.
- Credits come from missions, stunts, discoveries and odd jobs. A purchase should regularly hurt a little.
- **A meaningful new part or ability every 6 to 8 minutes on average,** and each batch changes which challenges look possible.
- Unlocks come in an order that builds understanding: roll → carry → fight → float → fly → move joints → combine everything → break the game with style.
- **No grinding, no repair bills, no soft-locks.** A player who spends every credit badly can always recover.
- Progress is open-ended. Several missions are always available, and being stuck on one never blocks everything.
- **Main story in about 8 to 10 hours. Everything in 15 to 20.** The final battle opens with about 60% of main rewards.

**Pacing over a first playthrough**

| Stage | The player can | The player is thinking |
|---|---|---|
| First 10 minutes | Drive a small, silly car and add a few parts | "Oh, it really lets me do that" |
| Hour 1 | Build proper ground vehicles, carry and shove | "I need more wheels" |
| Hours 2–3 | Fight, float, explore further | "Which five do I actually keep?" |
| Hours 4–5 | Fly, dive, specialise | "What if it did both?" |
| Hours 6–7 | Use joints, detachables, exotic power | "This is a terrible idea. Perfect" |
| Hours 8–10 | Refine five masterpieces for the finale | "They have no idea what's coming" |

**Lexicon:** progression curve, unlock cadence, faucet, sink, soft currency, price curve, opportunity cost, pity protection, breadth versus depth, horizontal progression, power spike, gating, golden path, critical path, side content, completionist, milestone, reward schedule, anticipation, loot (without gambling), sunset of early items (avoid), economy simulation, inflation, respec-friendly, retention through quality.

---

## 10. Combat and the final boss

Combat is slapstick vehicle warfare. It rewards design first, driving second and aiming third.

- Weapons differ in *kind*: ram, launch, trap, stick, freeze, burn, drag, disable, corrode, steal parts.
- **Damage reads instantly.** Shooting off a wheel, engine or gun has the consequence you would expect, for both sides. Targeting a weak point is a real tactic.
- Enemy vehicles are built from the same parts and rules as the player's, so defeating one teaches you something, and sometimes drops one of its pieces.
- Enemies have recognisable designs, strategies and weaknesses in every domain.
- **At least four smaller bosses** through the story, each centred on a different building question.

**The final battle: one enormous fight, five movements, five garage bays**
- Each movement tests a different discipline: **speed, strength, water, air and all-out combat,** in whatever order makes the best drama.
- **The player's five vehicles are the lineup.** They choose which to send into each movement, and may swap between movements. A brilliant hybrid might win several. A lazy garage will not survive.
- Damage carries over in some form, so protecting a favourite, or sacrificing one, is a decision.
- The fight is previewed enough that preparing for it becomes its own exciting project. Losing sends the player back to the garage *with a plan*. Completed movements act as checkpoints.
- It is hard. Pre-built blueprints alone should struggle. A thoughtful player with decked-out vehicles should win within a handful of attempts.
- The boss's machine is astonishing: the biggest, funniest, most detailed thing in the game. It visibly comes apart as it is beaten, and it uses the whole town.
- After victory the player earns something magnificent from it, and the world stays open to play in.

**Lexicon:** hit location, component damage, weak point, armour value, damage falloff, projectile arc, lock-on, turret traverse, firing arc, ammunition economy, crowd control, area denial, ram damage, kinetic energy, disable, debuff, telegraph, wind-up, punish window, phase transition, set piece, gauntlet, arena, attrition, preparation phase, counter-building, scouting, checkpoint, spectacle, escalation, climax, victory lap, epilogue, New Game Plus.

---

## 11. Art, animation and visual effects

**The target:** a bright, chunky, confident cartoon with GameCube and Xbox-era charm and modern cleanliness. It should look like a toy box spilled across a real-estate brochure.

- Strong **shape language**: puffy clouds, leaning houses, bulging cars, oversized signs, no dull straight lines.
- **Player-built vehicles must look good by accident.** Parts share proportions, bevels, materials and wear, so any combination looks like a designed object.
- Parts visibly work: engines shake, belts turn, springs compress, fuel sloshes, exhausts cough, damaged parts smoke and rattle.
- Characters have squash, stretch and big readable poses. The driver reacts to everything: leaning, clinging, celebrating, regretting.
- Each district has its own palette, building kit, foliage, signage and time-of-day character.
- **Effects are cartoon punctuation:** dust, sparks, skid marks, splashes, smoke rings, flying hubcaps, slow-motion for truly magnificent crashes.
- No placeholder art, untextured primitives, mismatched assets, z-fighting, popping or floating props.

**Lexicon:** art bible, shape language, silhouette, exaggeration, proportion, appeal, squash and stretch, anticipation, follow-through, secondary motion, line of action, colour script, palette, saturation hierarchy, value structure, chamfer, bevel, chunky, kitbash, modular kit, trim sheet, texture atlas, texel density, vertex colour, hand-painted texture, decal, wear mask, paint mask, triplanar mapping, instancing, LOD, impostor, billboard, skybox, rig, blend tree, additive animation, inverse kinematics, ragdoll, cloth and jiggle, particle system, flipbook, ribbon trail, skid decal, debris, dissolve, hit flash, impact frame, time dilation, photo mode.

---

## 12. Lighting, shading and audio

**Lighting** is authored, not merely switched on. Every district should have a mood nameable from a thumbnail.
- A full day-night cycle: syrupy morning, bleached midday car parks, golden-hour cul-de-sacs, neon highway nights with every sign humming.
- Weather and heat haze add mood and affect grip, wind and visibility fairly.
- Headlights, brake lights, signs and explosions light the world around them.
- Vehicles sit firmly in the scene: grounded shadows, reflections, bounce colour.
- Obstacles, routes and threats stay readable at speed, at night and in rain.

**Lexicon, lighting and shading:** key light, fill light, rim light, bounce light, practical lights, motivated lighting, directional light, point light, spot light, hemisphere light, ambient light, light probe, baked lightmap, global illumination, ambient occlusion, contact shadow, shadow cascade, penumbra, shadow bias, attenuation, colour temperature, warm-cool contrast, golden hour, blue hour, neon spill, god rays, volumetrics, light shafts, aerial perspective, height fog, heat haze, light cookie, emissive, bloom, halation, lens flare, exposure, HDR, tone mapping, filmic curve, colour grading, LUT, vignette, half-Lambert, specular highlight, gloss, roughness, metalness, clear coat, Fresnel, matcap, environment map, planar reflection, toon ramp, normal map, vertex displacement, wind sway, water depth fade, foam, caustics, flow map, refraction, wet-surface response, dithering, soft particles, anti-aliasing, colour banding, overdraw.

**Audio** makes a machine feel like *this* machine.
- **A vehicle's sound is built from its parts.** Four lawnmower engines and a jet sound like exactly that. Load, speed, damage and surface all change it.
- Building has its own rhythm of clicks, clunks and ratchets.
- Crashes have layers: crunch, clatter, a pause, then one hubcap still rolling.
- Music suits each district and shifts with speed, danger and success. The builder has a relaxed theme that survives hours of tinkering.
- Fake radio stations, adverts and jingles carry a good share of the comedy.
- Characters have expressive, original vocalisations.

**Lexicon, audio:** engine synthesis, granular loop, RPM crossfade, load layer, Doppler, surface layer, tyre squeal, impact layer, transient, body, tail, foley, one-shot, round robin, pitch variation, voice limiting, priority, attenuation, occlusion, reverb zone, ambience bed, adaptive score, stem, vertical layering, stinger, leitmotif, jingle, diegetic radio, ducking, sidechain, mix bus, headroom, loudness, comic silence.

---

## 13. Interface, controls and performance

**Interface**
- Playing within 30 seconds of opening the game. The first vehicle is driving within a minute, and the first change to it comes soon after.
- Teach by need: the first cargo job is where trays matter. No lectures. Any instruction is one short line.
- The builder reveals its tools gradually, while an expert can find them all early.
- Driving HUD shows only what this vehicle needs: no fuel gauge without fuel, no ammunition without guns.
- The UI looks like it was printed by this town: coupons, road signs, manuals, menus.

**Controls**
- Mouse and keyboard and gamepad are both first-class, including common GameCube adapters and pads with fewer buttons. Nothing depends on stick clicks. Prompts switch instantly.
- Everything is remappable. Flying has a simple mode and an advanced mode.
- Accessibility: text scaling, colour-blind-safe information, reduced shake and motion, hold and toggle options, driving assists, subtitles, separate volume sliders, adjustable difficulty.

**Performance**
- **Normal play runs at 60 frames per second. It never drops below 30,** meaning no frame above 33.3 ms, in the worst case: five huge vehicles colliding in the busiest district, at night, in rain, with debris everywhere.
- **Reference machine:** a mid-range laptop from about four years ago with integrated graphics, at 1080p, in a current mainstream browser.
- Physics behaves identically at every frame rate. The largest legal vehicle stays stable.
- No loading screens within the world, and no hitches from streaming, spawning a vehicle, breaking it apart or opening the builder.
- Quality scales automatically and never changes physics or gameplay.
- Playable within 15 seconds on ordinary broadband. No install, account or plugin.
- Handles resizing, tab switching, sleep, graphics context loss and refresh.
- Saves are automatic, reliable, versioned and exportable. **A player must never lose a vehicle they built.**

**Lexicon:** FTUE, onboarding, contextual prompt, information hierarchy, glanceability, input glyphs, dead zone, response curve, remapping, frame budget, frame time, frame pacing, 1% low, 0.1% low, hitch, jank, main thread, worker thread, draw call, batching, mesh merging, instancing, culling, occlusion, texture memory, garbage collection pressure, object pooling, physics budget, island sleeping, broad phase, narrow phase, collider simplification, debris budget, streaming cell, shader warm-up, dynamic resolution, scalability, determinism, interpolation, memory leak, soak test, stress test, thermal throttling, cold start.

---

## 14. Balance and creativity, proven by bots

"Any idea can work" and "every part matters" are **measurable claims. Prove them.** Create automated builders and drivers that use the real parts, rules and controls. They generate, mutate and test thousands of vehicles against every mission, using **only the parts a player could own at that point.**

**Builders and drivers to simulate, at minimum**
- *Beginner:* simple cars, clumsy driving
- *Blueprint user:* unmodified ready-made vehicles
- *Sensible engineer:* balanced, purpose-built machines
- *Specialist:* one per domain and mission theme
- *One-car hero:* takes the same vehicle everywhere
- *Horsepower fan:* solves everything with more engine
- *Minimalist:* as few parts as possible
- *Maximalist:* as many as allowed
- *Mad scientist:* random but valid assemblies
- *Exploiter:* searches for infinite energy, physics glitches, boundary escapes and credit loops

**Targets**

| Measure | Target |
|---|---|
| Functionally different vehicle types that can win each mission | At least 3 |
| Missions winnable with parts available at that point | 100% |
| Missions any single unchanged vehicle can win at the basic level | No more than 40% |
| Missions any single vehicle can win at the top level | No more than 15% |
| Missions won just by adding engines to an early car | No more than 15% |
| Parts appearing in at least one top-tier winning design | All 150 |
| Parts that are required in every winning design, beyond seat and basic power | None |
| Sensible beginner builds that drive in a controllable way | Over 95% |
| Final battle with unmodified blueprints | Wins under 10% |
| Final battle with five well-designed vehicles and competent driving | Wins 40–60% per attempt |
| Main story length | 8–10 hours |
| Average gap between meaningful unlocks | 6–8 minutes |
| Physics explosions, tunnelling, lost vehicles, soft-locks, crashes | Zero |

Useful accidents deserve judgement. **If an exploit is funny and doesn't trivialise the game, keep it and give it an achievement.**

If a target is missed, change the game, not the target or the bot. Keep the bots able to run again after every change.

**Bots prove possibility, not fun.** Also play the game yourself, looking at the actual screen. Build at least twenty vehicles by hand, including stupid ones. Judge it as a harsh critic. Write down everything that is fiddly, floaty, dull or unfunny, and fix it.

**Lexicon:** playtest, telemetry, heatmap, Monte Carlo simulation, evolutionary search, genetic algorithm, fitness function, coverage, regression suite, sensitivity analysis, tuning pass, knob, data-driven tuning, buff, nerf, outlier, dominant strategy, degenerate strategy, exploit, cheese, Pareto frontier, pick rate, win rate, fuzzing, seed sweep, soak, smoke test, golden save, repro steps, severity, bug bash, release candidate.

---

## 15. Definition of done

The game is finished when **all** of these are true, with evidence you have actually produced and looked at:

1. A stranger can open a link, be driving within a minute, and have built something of their own within five.
2. The builder and test yard are fun for half an hour with no missions at all.
3. The game is playable from the first car to the final victory, with both mouse and keyboard and a gamepad.
4. All 150 parts exist, are obtainable, work, and are worth using. List each with its job, its drawback and one surprising use.
5. Every mission has been won by at least three different vehicles, with captures showing them.
6. Ground, air, water and underwater travel all feel good, and a single vehicle can be built to handle more than one.
7. The five-bay garage, shop, crates, credits and blueprints all work together, and choosing five vehicles is a real decision.
8. The final battle needs a prepared garage, has been beaten, and has been lost.
9. The worst-case scene has been measured against Section 13. State what hardware you measured on. If it was not the reference machine, say so.
10. The bot suite has run, and every target in Section 14 is met or reported honestly with the actual number.
11. Every district, at several times of day, produces a screenshot that is attractive and contains at least one good joke.
12. Every Lexicon term is present in the game or listed as a deliberate cut with a reason.
13. No real brands, placeholder content, dead buttons, console errors, missing sounds, "coming soon" or features described but not built.

**Do not stop at a prototype, and do not build wide before the toy is fun.** Building, driving and crashing must be a delight with twenty parts and one street before there are 150 parts and eight districts. If scope has to give, cut whole features cleanly: a hundred superb parts in five superb districts beat a larger pile of dull ones. Report any such cut openly. Make decisions yourself, keep a short log of the important ones, and report results plainly, including anything that falls short.

**The final test:** a player calls someone over to the screen and says, "Okay, it doesn't look like it should work. But watch this."
