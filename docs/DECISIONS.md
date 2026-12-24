# Decision log

Short, in order of how much they shaped the game.

1. **One HTML file.** TypeScript, three.js and Rapier, bundled into a single page with fonts inside. It opens from a link and from a disk, and there is nothing to host.
2. **The simulation knows nothing about the browser.** Bots drive the same cars on the same roads with the same physics as players. Balance numbers therefore mean something.
3. **Fixed 60 Hz steps, a 0.7 m grid, at most 220 parts.** One rigid body per connected group, joints only where a part really moves. That is why a 200-part machine does not wobble like jelly.
4. **Unlocking a part gives you as many as you like.** Counting screws is not a joy. What limits you is weight, power, size and the five bays.
5. **Everything is made by code**: models, textures, town, music, sound. No borrowed assets, so no licences and no real brands.
6. **Damage breaks connections, not health bars.** Things fall off at the weakest joint. The vehicle keeps whatever is still attached to the driver.
7. **Building and driving happen in the same place.** "Drive it" opens the doors in under a second. No loading screen exists.
8. **Jobs can be started from the map.** Driving there is a pleasure the first time and an errand the fourth.
9. **Failing costs two seconds.** Retry is one key, rebuild is one key, and introductions never play twice.
10. **Comedy is deadpan.** The game never says it is funny. See `BIBLE.md`.

## Cut on purpose

| What | Why |
|---|---|
| Ragdoll for people | A loose skeleton under dozens of pedestrians costs physics time that the vehicles need, and tends to look like injury. People tumble with an authored animation and get up annoyed. |
| Second shadow cascade | One well-fitted shadow map looked the same at driving speed for half the cost. |
| Online leaderboard | Needs a server. Times are kept on this machine; designs travel by share code. |
| Loot with odds | Crates always contain something new. Gambling is not a mechanic here. |
| Parts going out of date | The brief lists it as something to avoid. Early parts stay the lightest and cheapest answer to something. |
| Rubber-banding | Rivals keep an honest pace, so a gold time means something. |
| Impostor | Far blocks are plain shapes already cheap to draw. |
| Light probe | The sun moves all day, so stored light would be wrong most of the time. |
| Baked lightmap | Same reason as light probe. |
| Global illumination | Same reason; sky and ground colour stand in. |
| LUT | Tint, saturation and contrast by hour do the grading. |
| Matcap | The sky formula gives the same shine and follows the hour. |
| Planar reflection | It would draw the town twice for one lake. |
| Normal map | Flat toy surfaces are the style; surface codes and noise carry the difference. |
| Flow map | The lake has no current worth showing. |
| Refraction | Colour by depth already hides the bottom. |
| Worker thread | Rules and physics share data every step; building the town is sliced into 2 ms pieces instead. |
| Dissolve | Debris shrinks away in a puff, which reads better at toy scale. |
| Granular loop | Engine grains are rendered beforehand, which costs nothing while driving. |
| Sidechain | Event dips are easier to control than a chained compressor. |
| Blend tree | Code mixes about a dozen poses; a tree would add nothing. |
| Cloth and jiggle | Hats, ties and trailers swing; real cloth would cost physics time. |
| Halation | Bloom is enough for a clean toy look. |
| Penumbra | One softness, because there is one shadow map. |
| Environment map | A formula of the sky replaces a stored picture. |
| Triplanar mapping | Noise is taken from world position, no texture to project. |
| Hand-painted texture | Everything is made by code; paint wear comes from noise. |
| Texel density | There are almost no textures, only sign sheets. |
| Localisation-ready | English only. The jokes would need rewriting, not translating. |
| Volumetrics | Marching through air is too dear for weak machines; cones of light stand in at lamps and lighthouse. |
| God rays | As volumetrics. |
| Light shafts | As volumetrics. |
| Substep | One fixed step per frame at 60 Hz, up to four to catch up; finer steps slow big builds. |
| Gizmo | Dragging, arrow keys and the cursor do the job of handles. |
| Greyboxing | The flat test world did this for vehicles; the town was judged from drives through it. |
| Occlusion culling | A low town hides little; distance limits do the work. |
