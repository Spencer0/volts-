# The denser map

The aim: something worth noticing about every five seconds of driving, without moving anything that was already there.

## Measured

`node tools/run.mjs tools/density.ts` drives every road on paper and times the gaps between things a driver can see.

| | Before | After |
|---|---|---|
| Typical gap between things | 17.8 s | 3.1 s |
| 9 gaps in 10 are shorter than | 39 s | 4.7 s |
| Longest gap | 68.5 s | 6.2 s |
| Driving time spent in gaps over 5 s | 88% | 1% |
| Driving time spent in gaps over 10 s | 74% | 0% |
| Things to notice | 497 (186 kinds) | 1,172 (677 kinds) |
| Typical distance from open ground to the nearest object | 43 m | 24 m |
| Open ground more than 60 m from anything | 33% | 11% |

The measure counts small and distant things as much as large near ones. Read it as "nothing is left bare", not as "every five seconds is interesting". The first pass met the numbers while many roads looked much the same from the driver's seat, which is why the road-spanning pieces were added.

Maps of the gaps: ![before](img/density-before.png) ![after](img/density-after.png)

## From the driver's seat

The road-spanning pieces, close up:

![road-spanning pieces](img/density-spans.jpg)

The same eight spots before (left) and after (right), picked part way along a road without aiming at anything new:

![before and after](img/density-pairs.jpg)

**Known weak spot:** between the big pieces, many stretches still look much as they did. Pitch Lane, Browse Boulevard, the Golden Mile and Yielding Lane gained mostly small or distant things. More large pieces near the road would be the next step.

## What was added

- About 440 hand-built places: gardens, yards, stalls, works, ruins, camps, small scenes with people in them.
- About 200 pieces that span the road: banners, bunting, lanterns, washing, balloon arches, ranch gates and overhead boards, one with a car on top.
- About 2,100 small patches of ground between them: rocks, beds, fences, crops, heaps.
- 80 small activities that start when you drive into them: jumps, knock-overs, races, chases, deliveries, photos, bells.
- About 660 more townspeople.

The code is `src/world/dense_*.ts`, with `src/world/layout_dense.ts` placing it.

## Kept clear

- The arenas where a job is fought: the finale's last space, the founders' statue, bin day, the bowling alley and the pigeon's end of the Mile (`ARENAS` in `layout_dense.ts`).
- Nothing solid from the small patches within 4 m of a fast road, 6 m beside the Ring Road.
- Road-spanning pieces stay off the Interstates, the airfield, the storm drain, jumps and job spots. Their posts are solid on slow roads only. On avenues and highways you pass through them, so running wide at speed does not stop you dead.

## Cost

| | Before | After |
|---|---|---|
| Game file | 6.99 MB | 7.35 MB |
| Time to lay out the town (test machine) | 0.6 s | 1.7 s |

Solid parts of the new places sleep until something comes near.

In eight test views the new build draws about 35% more triangles (0.9 to 3.1 million, was 0.7 to 2.4 million) with about the same number of draw calls. The automatic picture setting lowers quality if a machine cannot hold 60 frames a second. This has not been measured on real graphics hardware.

## Jobs

The test drivers ran every job on both maps (`bots/suite.ts`, `bots/finale.ts`). This was before the Pit Fits and cargo update was merged in.

- Every job is still won by somebody.
- Across the same vehicles and jobs they won 987 attempts, against 1,007 before (2% fewer).
- No explosions, lost vehicles or crashes in 2,817 runs.
- **Victory lap is harder:** 12 wins of 49, was 18, and 6 kinds of vehicle can win it, was 9. The drivers hit new scenery when they run wide. A person can steer and reverse better than they can, but this is the job to watch.
- Statue of Limitations (12, was 14) and Domino (29, was 33) are a little lower. Replays on both maps came out level, so this looks like chance.
