# Tuning log

What was changed after the bot runs, and why. "Buff" means made stronger, "nerf" weaker.

## Buffs and nerfs

| What | Change | Note |
|---|---|---|
| Umbrella Parachute | buff: drag 24 to 40 | |
| Wrecking Ball | buff: damage 1.6 to 5 | |
| Microwave Reactor | buff: found one stage earlier (5 to 4) | It was the one part with no gold-winning design |
| Riverboat Paddle | nerf: force 1500 to 1000 | |
| Hamster Dynamo | fixed: it made more energy than it took | Free energy for ever |
| The Variance, ram damage | nerf: a hit must pass 900 to count, was 500 | |

The balance worker recorded these changes without a reason for each, so blank notes are blank on purpose.

## House rules (`src/data/rules.ts`)

One unchanged van won 58.6% of all jobs. Tightening times was predicted to reach only 53%, so ten jobs now ask one thing of the vehicle. Each takes a small rebuild and can be met in many ways; the slip in the workshop says live what is still wrong.

| Job | Rule |
|---|---|
| Regatta of the Damned | no wheels, paddles are fine |
| The Quiet Gala | silent power only |
| The Great Sofa Migration | something upholstered |
| Funeral for a Fridge | room for two mourners |
| Parallel Universe | no longer than 3.5 m |
| Storm Drain Grand Prix | no wider than 2.1 m, no taller than 1.4 m |
| Crop Circles | at least 4.9 m wide |
| Fowl Play | at least 2.8 m tall |
| Weight Watcher | 950 to 1,050 kg before the bags |
| No Engine Derby, Five Parts Only | as their names say (these were there before) |

Also: Pigeon 17 flies at 18 m, so fly or shoot; Amphibious Landing and The Plug have tighter bronze times; Monster Jam asks for 18 m, was 12. Best unchanged vehicle after this: 39.7%.


## Changed by hand, with the reason (new value in brackets)

- Medal times and scores: most jobs in acts 1-4 moved towards what the bots needed (gold about the best quarter). Bronze tightened where nearly everybody won: speedlimit, mediumdrink, trolleys, mattresses, flume, toll, boss_sprungs, geese, signs, backwards, ducks, couch, draingp, fiveparts.
- schoolrun: needs six spare seats (commuter seats are free from the start, so it never waits for the bench from burgers). Pupils only ride in seats. Three delivered still wins, for when a seat breaks off. Boarding costs about 10 s, so par went up with it (b 210, s 115, g 76). The per-mission bot numbers below are from before this.
- quarryclimb: rubble slower and rarer.
- pedalos: nearer; a delivered pedalo is left alone by rope and hooks; a floating load is fended off the hull.
- noengine, firstflight: medals fitted; firstflight rings bigger and lower. parasol now comes from the Sprungs, garagewing from firstflight, so copters exist when airlift does.
- lightning lower poles; airlift wider; divebar after pigeon (which gives the fishbowl); dropoff wider roofs.
- movinghouse cottage slides more easily (.38); bridge bigger pit and slower steps; statue tougher (26 hp), servers weaker and rarer.
- finale: see src/data/missions_act5.ts. PUMP 13.8 hp/s decides movement 2 and keeps stock line-ups out; lid pop mass/15.5 and the slams decide movement 5.

## Still open

- dropoff: only things that hover. Planes are flown badly between houses by the bot driver; people may do better.
- weight: the medal is about ballast. The bots needed a special builder for it.

<!-- from bots/tune.ts -->
## Per mission, from the runs

### 1 bins (push, stage 1): won 71%, gold 17%, 6 types
par b 240 s 95 g 68 s. Best stock: More [car/plain] 54.3, Gentle Persuasion [car/melee] 60.1, Bare Minimum [blown/plain] 64.4. Best purpose-built: Tea Tray [car/plain] 66.3, Second Opinion [car/plough] 72.9, Less [car/plain] 76.0.
- Gold is won by 3 of 7 stock winners and 1 of 10 purpose-built ones. Suggest par g 68 -> 75, s 95 -> 90.

### 2 burgers (balance, stage 1): won 54%, gold 38%, 4 types
par b 3 s 6 g 8 burgers. Best stock: Van Ordinary [car/carrier] 8, Bed & Bored [car/carrier] 8, bruiser [car/guns] 6. Best purpose-built: Reasonable Force [car/carrier] 8, Second Opinion [car/carrier] 8, Plan C [car/carrier] 8.
- Gold is won by 2 of 5 stock winners and 7 of 8 purpose-built ones. Suggest par g 8 -> 8, s 6 -> 8.

### 3 speedlimit (race, stage 1): won 96%, gold 35%, 6 types
par b 48 s 27 g 20 s. Best stock: runabout [car/plough] 18.6, Fare Enough [car/carrier] 20.4, Bed & Bored [car/carrier] 20.6. Best purpose-built: Straw [blown/plain] 16.1, Second Opinion [car/plain] 18.0, Left Field [car/plain] 18.0.
- Too forgiving: 96% of all runs win. Tighten bronze (b 48 -> 26).

### 4 mediumdrink (tow, stage 1): won 96%, gold 25%, 7 types
par b 60 s 34 g 20 s. Best stock: My First Vehicle [car/plain] 19.3, More [car/plain] 20.4, runabout [car/plough] 20.7. Best purpose-built: Kitchen Sink [car/melee] 13.8, And Another Thing [car/melee] 14.3, Reach [car/plain] 14.3.
- Too forgiving: 96% of all runs win. Tighten bronze (b 60 -> 26).

### 5 schoolrun (passengers, stage 1): won 28%, gold 20%, 2 types
par b 200 s 105 g 66 s. Best stock: Van Ordinary [car/carrier] 57.4, Fare Enough [car/carrier] 99.2. Best purpose-built: Second Opinion [car/carrier] 52.1, Plan C [car/carrier] 52.1, Reasonable Force [car/carrier] 56.7.
- Only 2 type(s) win: car/carrier, car/melee.

### 6 lawn_enforcement (mow, stage 1): won 63%, gold 8%, 8 types
par b 60 s 66 g 71 % mown. Best stock: Bed & Bored [car/carrier] 73, Fare Enough [car/carrier] 65, Bare Minimum [blown/plain] 65. Best purpose-built: Even Less [blown/plain] 73, Left Field [car/plough] 69, Less [car/plain] 69.
- Gold is won by 1 of 6 stock winners and 1 of 9 purpose-built ones. Suggest par g 71 -> 70, s 66 -> 65.

### 7 trolleys (tow, stage 1): won 96%, gold 17%, 7 types
par b 110 s 60 g 38 s. Best stock: My First Vehicle [car/plough] 35.5, More [car/plain] 37.2, More [car/plain] 38.8. Best purpose-built: Hypothesis [car/plain] 31.3, Tea Tray [car/tow] 37.0, Kitchen Sink [car/melee] 42.6.
- Gold is won by 2 of 12 stock winners and 2 of 11 purpose-built ones. Suggest par g 38 -> 38, s 60 -> 65.
- Too forgiving: 96% of all runs win. Tighten bronze (b 110 -> 90).

### 8 mattresses (catch, stage 1): won 84%, gold 12%, 5 types
par b 4 s 7 g 10 mattresses. Best stock: My First Car [car/carrier] 9, Bed & Bored [car/carrier] 9, Fare Enough [car/carrier] 9. Best purpose-built: Reach [car/plain] 11, Less [car/plain] 10, Tea Tray [car/carrier] 10.

### 9 quarryclimb (climb, stage 1): won 21%, gold 8%, 2 types
par b 150 s 30 g 18 s. Best stock: none. Best purpose-built: Second Opinion [car/plain] 11.6, Reasonable Force [car/plain] 11.9, Less [car/plain] 34.7.
- Only 2 type(s) win: car/plain, amphibian/guns.

### 10 boss_mower (fight, stage 1, boss): won 67%, gold 8%, 6 types
par b - s 100 g 60 s. Best stock: Bed & Bored [car/carrier] 60.2, My First Thing [car/guns] 74.0, runabout [car/plough] 75.0. Best purpose-built: Kitchen Sink [car/guns] 50.5, Reasonable Force [car/guns] 51.2, Placebo [car/carrier] 60.3.

### 11 pedalos (tow, stage 2): won 47%, gold 8%, 7 types
par b 330 s 200 g 130 s. Best stock: My First Vehicle [car/plain] 130.4, My First Thing [car/plain] 147.9, First Attempt [car/plain] 152.0. Best purpose-built: Going Up [airship/plain] 96.2, Up For It [airship/tow] 110.5, Wet Weather [amphibian/tow] 122.0.

### 12 regatta (race, stage 2): won 74%, gold 8%, 12 types
par b 220 s 95 g 68 s. Best stock: Mostly Buoyant [boat/plain] 31.9, More [car/plain] 71.6, runabout [car/plough] 74.7. Best purpose-built: Foiled Again [boat/plain] 39.8, Paper Yacht [boat/plain] 45.9, Straw [blown/plain] 46.2.

### 13 flume (survive, stage 2): won 97%, gold 19%, 14 types
par b 60 s 88 g 100 % of vehicle left. Best stock: My First Vehicle [car/melee] 100, Bare Minimum [blown/plain] 100, runabout [car/plough] 100. Best purpose-built: Up For It [airship/plain] 100, Even Less [blown/plain] 100, Placebo [amphibian/carrier] 100.
- Gold is won by 3 of 14 stock winners and 4 of 21 purpose-built ones. Suggest par g 100 -> 100, s 88 -> 100.
- Too forgiving: 97% of all runs win. Tighten bronze (b 60 -> 92).

### 14 toll (destroy, stage 2): won 66%, gold 9%, 9 types
par b 55 s 26 g 13 s. Best stock: Weekend Warrior [car/plain] 13.2, runabout [car/plough] 16.7, Bed & Bored [car/carrier] 21.7. Best purpose-built: Peer Review [car/plough] 10.3, Placebo [car/carrier] 11.5, Reach [car/plain] 11.9.

### 15 rushhour (balance, stage 2): won 21%, gold 15%, 2 types
par b 2 s 3 g 5 coffees. Best stock: Van Ordinary [car/carrier] 5, Bed & Bored [car/carrier] 5. Best purpose-built: Reasonable Force [car/carrier] 5, Second Opinion [car/carrier] 5, Kitchen Sink [tracks/melee] 5.
- Only 2 type(s) win: car/carrier, tracks/melee.
- Gold is won by 2 of 2 stock winners and 3 of 5 purpose-built ones. Suggest par g 5 -> 5, s 3 -> 5.

### 16 noengine (race, stage 2): won 91%, gold 13%, 9 types
par b 180 s 115 g 93 s. Best stock: My First Thing [blown/plain] 83.6, My First Car [soapbox/carrier] 106.1, More [soapbox/plain] 107.7. Best purpose-built: Reasonable Force [soapbox/plain] 83.7, Reach [soapbox/plain] 87.6, Four Corners [soapbox/plain] 88.5.
- Too forgiving: 91% of all runs win. Tighten bronze (b 180 -> 140).

### 17 sumo (fight, stage 2): won 35%, gold 32%, 7 types
par b 240 s 60 g 30 s. Best stock: My First Mistake [car/plain] 15.5, Planning Permission [car/tall] 17.1, Gentle Persuasion [car/melee] 178.4. Best purpose-built: Persistent [tracks/guns] 5.5, Control Group [tracks/grab] 7.2, Left Field [car/melee] 7.9.
- Gold is won by 2 of 3 stock winners and 8 of 8 purpose-built ones. Suggest par g 30 -> 8, s 60 -> 10.

### 18 lightning (height, stage 2): won 15%, gold 15%, 3 types
par b 170 s 70 g 42 s. Best stock: Planning Permission [car/tall] 32.6. Best purpose-built: Tall Order [tracks/tall] 25.5, Reasonable Force [car/tall] 31.2, Left Field [car/tall] 31.2.

### 19 boss_sprungs (fight, stage 2, boss): won 94%, gold 3%, 12 types
par b 240 s 110 g 66 s. Best stock: Planning Permission [car/tall] 68.7, Gentle Persuasion [car/melee] 75.1, bruiser [car/guns] 78.7. Best purpose-built: Reach [car/plain] 57.9, Reasonable Force [car/guns] 71.7, Tea Tray [car/melee] 77.1.
- Gold is won by 0 of 14 stock winners and 1 of 15 purpose-built ones. Suggest par g 66 -> 75, s 110 -> 95.
- Too forgiving: 94% of all runs win. Tighten bronze (b 240 -> 145).

### 20 firstflight (fly, stage 3): won 14%, gold 7%, 3 types
par b 240 s 95 g 78 s. Best stock: Shade & Regret [copter/plain] 50.2. Best purpose-built: Lift & Shift [copter/plain] 50.2, Lift & Shift [copter/plain] 50.2, Up For It [airship/plain] 81.7.

### 21 airlift (lift, stage 3): won 11%, gold 7%, 3 types
par b 330 s 160 g 100 s. Best stock: Shade & Regret [copter/plain] 85.0. Best purpose-built: Up For It [airship/grab] 63.7, Going Up [airship/grab] 74.4, Lift & Shift [copter/grab] 107.0.

### 22 pigeon (chase, stage 3): won 75%, gold 9%, 19 types
par b 200 s 40 g 20 s. Best stock: Zoning Dispute [tracks/guns] 8.6, Late for Work [car/plain] 19.9, My First Car [car/carrier] 20.7. Best purpose-built: Kitchen Sink [amphibian/grab] 14.6, Plan C [car/tow] 18.0, Left Field [car/grab] 21.9.

### 23 divebar (dive, stage 3): won 10%, gold 10%, 3 types
par b 360 s 190 g 120 s. Best stock: Down to Business [sub/grab] 36.4. Best purpose-built: Below Average [sub/grab] 36.4, Below Average [sub/grab] 37.0, Sinking Feeling [sub/tow] 38.0.

### 24 theplug (pull, stage 3): won 46%, gold 4%, 13 types
par b 240 s 60 g 36 s. Best stock: Shade & Regret [copter/plain] 37.7, Mostly Buoyant [boat/plain] 40.7, amphib [amphibian/grab] 43.9. Best purpose-built: Screwboat [boat/grab] 32.4, Lift & Shift [copter/tow] 33.8, Paper Yacht [boat/tow] 40.2.

### 25 dropoff (bomb, stage 3): won 9%, gold 9%, 2 types
par b 2 s 4 g 5 roofs. Best stock: Shade & Regret [copter/plain] 5. Best purpose-built: Up For It [airship/plain] 5, Lift & Shift [copter/plain] 5, Up For It [airship/plain] 5.
- Only 2 type(s) win: copter/plain, airship/plain.

### 26 monsterjam (jump, stage 3): won 71%, gold 11%, 13 types
par b 12 s 24 g 36 metres. Best stock: Garage Sale Airways [plane/plain] 62, Shade & Regret [copter/plain] 62, Late for Work [car/plain] 22. Best purpose-built: Wing It [plane/plain] 62, Shelf Life [plane/plain] 62, Straw [blown/plain] 50.

### 27 geese (herd, stage 3): won 81%, gold 10%, 17 types
par b 110 s 50 g 29 s. Best stock: Gentle Persuasion [car/melee] 28.1, Zoning Dispute [tracks/guns] 28.3, My First Car [car/melee] 30.4. Best purpose-built: Persistent [tracks/plough] 24.3, Second Opinion [tracks/forks] 27.9, Lift & Shift [copter/plain] 30.8.

### 28 ribbon (race, stage 3): won 16%, gold 9%, 4 types
par b 150 s 45 g 26 s. Best stock: First Attempt [car/plain] 23.3, My First Thing [car/grab] 24.2, More [car/plain] 24.9. Best purpose-built: Tea Tray [car/plain] 23.8, Less [car/plain] 30.1, Straw [blown/plain] 48.6.
- Gold is won by 3 of 4 stock winners and 1 of 3 purpose-built ones. Suggest par g 26 -> 50, s 45 -> 60.

### 29 boss_dredger (fight, stage 3, boss): won 42%, gold 13%, 12 types
par b 330 s 110 g 52 s. Best stock: My First Mistake [car/plain] 43.9, runabout [car/plough] 44.1, Mostly Buoyant [boat/plain] 49.9. Best purpose-built: Screwboat [boat/guns] 48.6, Up For It [airship/guns] 49.6, Free Energy [car/plain] 52.0.
- Gold is won by 4 of 8 stock winners and 2 of 11 purpose-built ones. Suggest par g 52 -> 51, s 110 -> 60.

### 30 escape (fly, stage 4): won 17%, gold 11%, 2 types
par b 90 s 170 g 250 metres. Best stock: Laundry Day [plane/plain] 250, Garage Sale Airways [plane/plain] 250, Shade & Regret [copter/plain] 242. Best purpose-built: Wing It [plane/plain] 250, Falling With Style [plane/plain] 250, Wing It [plane/plain] 250.
- Only 2 type(s) win: plane/plain, copter/plain.
- Gold is won by 2 of 3 stock winners and 3 of 5 purpose-built ones. Suggest par g 250 -> 240, s 170 -> 240.

### 31 movinghouse (heavy, stage 4): won 18%, gold 16%, 6 types
par b 260 s 32 g 16 s. Best stock: Zoning Dispute [tracks/guns] 12.6, Planning Permission [car/tall] 15.4. Best purpose-built: And Another Thing [car/grab] 11.8, Second Opinion [tracks/tow] 14.6, Plan C [car/tow] 15.2.
- Gold is won by 2 of 2 stock winners and 5 of 6 purpose-built ones. Suggest par g 16 -> 15, s 32 -> 18.

### 32 takeover (defend, stage 4): won 7%, gold 5%, 3 types
par b 1 s 24 g 30 % of business. Best stock: Zoning Dispute [tracks/guns] 7. Best purpose-built: Kitchen Sink [car/grab] 98, And Another Thing [tracks/grab] 85.

### 33 undercover (stealth, stage 4): won 69%, gold 13%, 14 types
par b 240 s 80 g 47 s. Best stock: Late for Work [car/plain] 45.4, My First Mistake [car/plain] 45.6, Gentle Persuasion [car/melee] 46.0. Best purpose-built: Plan C [car/plough] 45.4, Persistent [tracks/plough] 45.6, Reach [car/plain] 47.3.
- Gold is won by 4 of 16 stock winners and 2 of 15 purpose-built ones. Suggest par g 47 -> 47, s 80 -> 65.

### 34 chain (chase, stage 4): won 60%, gold 6%, 17 types
par b 260 s 75 g 22 s. Best stock: Late for Work [car/plain] 20.5, Weekend Warrior [car/plain] 20.7, runabout [car/plough] 23.8. Best purpose-built: Less [car/plain] 21.7, Tea Tray [car/plain] 28.6, Newton [car/plain] 42.8.
- Gold is won by 2 of 14 stock winners and 1 of 14 purpose-built ones. Suggest par g 22 -> 85, s 75 -> 105.

### 35 bridge (bridge, stage 4): won 33%, gold 33%, 10 types
par b 3 s 5 g 7 members across. Best stock: My First Thing [amphibian/plain] 8, Zoning Dispute [tracks/guns] 8, Planning Permission [car/tall] 8. Best purpose-built: Second Opinion [tracks/plain] 8, Plan C [car/plain] 8, Left Field [tracks/plain] 8.
- Gold is won by 5 of 5 stock winners and 11 of 11 purpose-built ones. Suggest par g 7 -> 8, s 5 -> 8.

### 36 amphib (race, stage 4): won 58%, gold 10%, 11 types
par b 330 s 170 g 110 s. Best stock: Shade & Regret [copter/plain] 83.1, Amphibious Regret [amphibian/plain] 89.2, amphib [amphibian/grab] 101.0. Best purpose-built: Wet Weather [amphibian/plain] 95.9, Up For It [airship/plain] 108.9, Straw [blown/plain] 113.3.
- Gold is won by 3 of 13 stock winners and 2 of 17 purpose-built ones. Suggest par g 110 -> 110, s 170 -> 245.

### 37 statue (defend, stage 4): won 24%, gold 7%, 6 types
par b 25 s 55 g 85 % unserved. Best stock: Zoning Dispute [tracks/guns] 81, Gentle Persuasion [car/melee] 69, bruiser [car/guns] 58. Best purpose-built: Persistent [tracks/guns] 88, Leg Day [walker/guns] 85, Kitchen Sink [amphibian/guns] 85.

### 38 boss_gazebo (fight, stage 4, boss): won 28%, gold 9%, 8 types
par b 360 s 90 g 47 s. Best stock: Zoning Dispute [tracks/guns] 43.4, bruiser [car/guns] 45.0, chopper [copter/grab] 59.0. Best purpose-built: Persistent [tracks/guns] 43.4, Reasonable Force [car/guns] 46.2, Plan C [car/guns] 49.7.
- Gold is won by 2 of 4 stock winners and 2 of 9 purpose-built ones. Suggest par g 47 -> 48, s 90 -> 57.

### 39 evidence (chase, stage 5): won 15%, gold 4%, 4 types
par b 1 s 2 g 3 drawers. Best stock: Van Ordinary [car/carrier] 3, bruiser [car/guns] 2, runabout [car/plough] 1. Best purpose-built: Left Field [car/carrier] 3, Plan C [car/carrier] 2, Persistent [tracks/plough] 2.
- Gold is won by 1 of 3 stock winners and 1 of 4 purpose-built ones. Suggest par g 3 -> 2, s 2 -> 2.

### 41 signs (billboards, stage 1, side): won 92%, gold 13%, 6 types
par b 60 s 25 g 15 s. Best stock: bruiser [car/guns] 13.6, runabout [car/plough] 15.1, More [car/plain] 16.4. Best purpose-built: Reasonable Force [car/guns] 11.8, Reach [car/plain] 14.5, Second Opinion [car/melee] 17.4.
- Too forgiving: 92% of all runs win. Tighten bronze (b 60 -> 24).

### 42 backwards (race, stage 1, side): won 88%, gold 35%, 5 types
par b 110 s 58 g 40 s. Best stock: First Attempt [car/plain] 36.5, More [car/plain] 36.7, runabout [car/plough] 37.6. Best purpose-built: Needle [car/plain] 36.9, Second Opinion [car/plain] 37.8, Left Field [car/plain] 37.8.
- Gold is won by 4 of 11 stock winners and 5 of 12 purpose-built ones. Suggest par g 40 -> 40, s 58 -> 48.
- Too forgiving: 88% of all runs win. Tighten bronze (b 110 -> 52).

### 43 trolley500 (race, stage 1, side): won 100%, gold 100%, 1 types
par b 240 s 110 g 92 s. Best stock: Trolley 500 [blown/plain] 76.9. Best purpose-built: Trolley 500 [blown/plain] 73.7, Trolley 500 [blown/plain] 74.3.
- Only 1 type(s) win: blown/plain.
- Too forgiving: 100% of all runs win. Tighten bronze (b 240 -> 85).

### 44 ducks (herd, stage 1, side): won 100%, gold 28%, 6 types
par b 60 s 25 g 18.3 s. Best stock: My First Vehicle [car/plough] 18.2, Bed & Bored [car/carrier] 18.2, Gentle Persuasion [car/melee] 18.4. Best purpose-built: Reasonable Force [car/plough] 17.7, Placebo [car/plough] 18.0, Less [car/plain] 18.1.
- Gold is won by 2 of 12 stock winners and 5 of 13 purpose-built ones. Suggest par g 18.3 -> 19, s 25 -> 22.
- Too forgiving: 100% of all runs win. Tighten bronze (b 60 -> 21).

### 45 goalkick (ball, stage 2, side): won 50%, gold 13%, 10 types
par b 240 s 120 g 70 s. Best stock: Weekend Warrior [car/plain] 53.6, runabout [car/plough] 63.6, Bare Minimum [blown/plain] 68.8. Best purpose-built: Even Less [blown/plain] 68.7, Newton [car/plain] 80.4, Second Opinion [tracks/plough] 87.1.
- Gold is won by 3 of 11 stock winners and 1 of 5 purpose-built ones. Suggest par g 70 -> 85, s 120 -> 110.

### 46 domino (destroy, stage 3, side): won 67%, gold 19%, 15 types
par b 150 s 40 g 22 s. Best stock: Planning Permission [car/tall] 12.8, Gentle Persuasion [car/melee] 20.1, Weekend Warrior [car/plain] 22.5. Best purpose-built: Second Opinion [tracks/melee] 13.1, And Another Thing [car/guns] 13.1, Reach [car/plain] 14.9.

### 47 loop (race, stage 2, side): won 42%, gold 8%, 9 types
par b 150 s 46 g 34 s. Best stock: bruiser [car/guns] 33.1, Bed & Bored [car/carrier] 33.2, Fare Enough [car/carrier] 41.7. Best purpose-built: Reach [car/plain] 32.6, And Another Thing [car/carrier] 34.7, Needle [car/plain] 35.7.
- Gold is won by 2 of 7 stock winners and 1 of 8 purpose-built ones. Suggest par g 34 -> 36, s 46 -> 43.

### 48 couch (herd, stage 2, side): won 75%, gold 16%, 9 types
par b 130 s 50 g 34 s. Best stock: runabout [car/plough] 33.7, Fare Enough [car/carrier] 34.1, Bed & Bored [car/carrier] 34.2. Best purpose-built: Kitchen Sink [amphibian/guns] 33.2, Newton [car/plain] 33.6, Control Group [car/carrier] 33.7.

### 49 draingp (race, stage 2, side): won 92%, gold 19%, 13 types
par b 100 s 43 g 32 s. Best stock: runabout [car/plough] 31.1, Fare Enough [car/carrier] 33.6, Weekend Warrior [car/plain] 34.0. Best purpose-built: Straw [blown/plain] 26.7, Less [car/plain] 28.0, Reasonable Force [car/plain] 29.2.
- Too forgiving: 92% of all runs win. Tighten bronze (b 100 -> 65).

### 50 weight (precision, stage 2, side): won 100%, gold 6%, 15 types
par b - s 60 g 20 s. Best stock: Gentle Persuasion [car/melee] 57.0, bruiser [car/guns] 343.0, Van Ordinary [car/carrier] 399.0. Best purpose-built: One Tonne [car/plain] 3.0, Metric Tonne [tracks/plain] 3.0, Placebo [amphibian/carrier] 53.0.
- Too forgiving: 100% of all runs win. Tighten bronze (add b 840).

### 51 layover (fly, stage 3, side): won 18%, gold 9%, 3 types
par b 15 s 45 g 75 seconds. Best stock: Shade & Regret [copter/plain] 77, Garage Sale Airways [plane/plain] 49. Best purpose-built: Lift & Shift [copter/plain] 77, Up For It [airship/plain] 77, Lift & Shift [copter/plain] 77.

### 52 cropcircles (precision, stage 3, side): won 83%, gold 5%, 14 types
par b 40 s 65 g 92 % recognisable. Best stock: amphib [amphibian/grab] 96, Van Ordinary [car/carrier] 91, bruiser [car/guns] 91. Best purpose-built: Placebo [amphibian/guns] 97, Lift & Shift [copter/plain] 88, Free Energy [car/plain] 88.
- Gold is won by 1 of 20 stock winners and 1 of 15 purpose-built ones. Suggest par g 92 -> 90, s 65 -> 65.

### 53 cannonball (catch, stage 3, side): won 56%, gold 5%, 12 types
par b 2 s 5 g 6 Kevins. Best stock: Van Ordinary [car/carrier] 6, Bed & Bored [car/carrier] 5, amphib [amphibian/grab] 5. Best purpose-built: Kitchen Sink [car/plough] 6, Shelf Life [plane/grab] 3, Persistent [tracks/plough] 3.
- Gold is won by 1 of 11 stock winners and 1 of 12 purpose-built ones. Suggest par g 6 -> 3, s 5 -> 3.

### 54 funeral (gentle, stage 2, side): won 35%, gold 35%, 6 types
par b 1 s 85 g 99 % dignity. Best stock: My First Mistake [car/carrier] 100, Van Ordinary [car/carrier] 100, Bed & Bored [car/carrier] 100. Best purpose-built: Reasonable Force [car/carrier] 100, Second Opinion [car/carrier] 100, Plan C [car/carrier] 100.
- Gold is won by 5 of 5 stock winners and 7 of 7 purpose-built ones. Suggest par g 99 -> 100, s 85 -> 100.

### 55 bowling (ball, stage 2, side): won 76%, gold 15%, 11 types
par b 4 s 7 g 10 bollards. Best stock: Bare Minimum [blown/plain] 10, Van Ordinary [car/carrier] 9, Bed & Bored [car/carrier] 9. Best purpose-built: Second Opinion [tracks/plough] 10, Plan C [car/plough] 10, Control Group [tracks/guns] 10.

### 56 balloonanimals (destroy, stage 3, side): won 19%, gold 12%, 4 types
par b 220 s 45 g 14 s. Best stock: Zoning Dispute [tracks/guns] 12.6, bruiser [car/guns] 12.6, Planning Permission [car/tall] 31.3. Best purpose-built: Reasonable Force [car/guns] 12.4, Plan C [car/guns] 12.4, Persistent [tracks/guns] 12.9.
- Gold is won by 2 of 4 stock winners and 3 of 4 purpose-built ones. Suggest par g 14 -> 13, s 45 -> 16.

### 57 parallel (precision, stage 2, side): won 88%, gold 6%, 11 types
par b - s 36 g 32.5 s. Best stock: My First Mistake [car/plain] 32.7, Weekend Warrior [car/plain] 32.8, More [car/plain] 32.8. Best purpose-built: Less [car/plain] 31.9, Tea Tray [car/plain] 31.9, Reach [car/plain] 32.8.
- Too forgiving: 88% of all runs win. Tighten bronze (add b 40).

### 58 tugofwar (pull, stage 3, side): won 19%, gold 5%, 6 types
par b 150 s 85 g 55 s. Best stock: Zoning Dispute [tracks/guns] 40.8, Bare Minimum [blown/plain] 88.3, Bed & Bored [car/carrier] 131.2. Best purpose-built: Persistent [tracks/tow] 52.7, And Another Thing [car/grab] 77.5, Even Less [blown/plain] 88.3.
- Gold is won by 1 of 3 stock winners and 1 of 5 purpose-built ones. Suggest par g 55 -> 80, s 85 -> 95.

### 59 fiveparts (race, stage 4, side): won 88%, gold 17%, 4 types
par b 60 s 29 g 20 s. Best stock: Bare Minimum [blown/plain] 22.1. Best purpose-built: Motor Only [car/plain] 17.6, Motor Only [car/plain] 18.1, Motor Only [car/plain] 19.4.
- Too forgiving: 88% of all runs win. Tighten bronze (b 60 -> 25).

### 60 victorylap (race, stage 5, side): won 33%, gold 2%, 8 types
par b - s 420 g 260 s. Best stock: Strongly Worded Letter [copter/guns] 236.0, Shade & Regret [copter/plain] 266.4, My First Thing [car/grab] 287.0. Best purpose-built: Reasonable Force [car/plain] 278.0, Less [car/plain] 279.4, Needle [car/plain] 280.6.
- Gold is won by 1 of 8 stock winners and 0 of 8 purpose-built ones. Suggest par g 260 -> 315, s 420 -> 375.
