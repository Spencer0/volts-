# Playtest notes

Written during the build by the developer, from screenshots of the running game and from numbers out of the simulation. **No human being has played this yet.** Everything below about feel is a judgement from pictures, timings and motion data, not from hands on a pad.

## Twenty vehicles built by hand

In `bots/handbuilt.ts`. Each was put on flat ground, or dry land in the case of the boats, and told to go. `node tools/run.mjs bots/drive_handbuilt.ts` does it again. Most are pictured in `img/hand_built.jpg`.

| Vehicle | Idea | What happened | What it changed |
|---|---|---|---|
| Pogo Stick of Office | Spring for a middle wheel | 99 km/h, bounces, stays up | Nothing. Lovely |
| Constitutional | Four legs, no wheels | Fell on its face in every corner | Legs balance now; the mechanic warns about tall short things |
| Recliner One | Two bottle rockets on a chair | 271 km/h, 37 m up, landed upright | Nothing. This is the game |
| Second Winter | Six studded wheels and a plough | 84 km/h at 1.4 tonnes | Proved ploughs are worth their weight |
| Overreach | Crane with a claw | 77 km/h with the arm up. The claw was not tried here | Kept |
| Foiled Again | Hydrofoil | 116 km/h on the lake, useless on land | Found boats advertised at 0 km/h |
| Holiday Mode | Two flamingos and an outboard | 54 km/h on water | The nose-up warning is right |
| Two Of Everything | Biplane made of ironing boards | 137 m up. Flips if you steer hard while leaving the ground | Kept; the mechanic says to move the wings back |
| Up, Reluctantly | Garden chair, balloons, leaf blower | 164 m up, no fuel aboard and the mechanic says so | Kept |
| Conference of Wheels | Six monster wheels, V8 | 91 km/h over anything | Kept |
| Sorry We Are Open | Armed ice-cream van | 98 km/h. Six slush hits out of six freeze the target and barely hurt it | Kept |
| Balance Sheet | One wheel and a gyroscope | 105 km/h and does not fall over | Six parts. Best joke in the box |
| Lawn of the Deep | Submarine with a mower | Needs 68 kW, has 28 | The mechanic says so |
| Municipal Waste of Time | Six-plate barge | 59 km/h with room for a car on top | Useful for moving houses |
| Vertical Integration | Rotor on a five-storey pole | 35 m up, wobbles, holds | Kept |
| Merry-Go-Wrong | Spinner with arms | 91 km/h. Three parts were never attached, and the mechanic said so | Left as a warning |
| Eventually | Solar, no fuel | 77 km/h | Kept |
| Neighbourhood Watt | Gunner seat and jumper cables | 83 km/h. Took a parked sofa-car from full health to 7% in three seconds | Kept, very short range |
| Return to Sender | Catapult on a hinge | 84 km/h. The throw was not tried, and one pole is loose | Not followed up |
| Open Plan Living | Sofa, bench, donut tyres | 81 km/h | Kept |

## Harsh notes, and what was done

1. **The town was empty.** Fixed: cars, people, birds, events and an association that chases you.
2. **Everything passes too easily with firepower.** The first boss died in 6.6 seconds to a ready-made tank. Bosses now open up only at certain moments: the four of them last 58 to 97 seconds in the middle case, and the quickest win on any is 43 seconds.
3. **The first lawn job showed no difference between cut and uncut grass.** Uncut is dark and tall, cut is a pale stripe.
4. **You could not see out of a job zone.** The glowing wall goes away when you are inside it.
5. **Road signs got in front of the camera.** They step aside.
6. **Vehicles looked weightless in big hits.** The world now stops for three frames.
7. **Free driving had one kind of weather.** It has seven now, mostly fine.
8. **You could not tell who you were about to fight.** Opponents are pinned to the briefing.
9. **Flying had two settings that were the same.** "Advanced" is now a real aeroplane.
10. **Fuel stations were decoration.** They work.

## Still not good enough

- Noon light is less flat than it was (the sun now stays low enough to throw shadows), but morning and evening are still prettier.
- Three jobs are only proven for one or two kinds of vehicle: The School Run, Dropping Off, and Trolley 500, which lends you the vehicle. The test driver is a poor pilot, so aeroplanes may do better in human hands.
- Nobody has checked whether the jokes land.
- Sound has been checked for presence and level by measurement. Nobody has listened to it.
