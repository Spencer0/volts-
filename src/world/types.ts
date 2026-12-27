/** World contract: layout.ts produces a Layout (pure data, runs in Node). The simulation turns it into colliders; view.ts draws it. */
import type { SnowLand } from './snow';
export const HALF = 1200;
/** Surfaces. Physics grip and tyre sound depend on these. */
export enum Surf { Asphalt = 0, Concrete = 1, Grass = 2, Mud = 3, Sand = 4, Ice = 5, Wax = 6, Gravel = 7, Steel = 8, Snow = 9 }
export type District = 'estates' | 'strip' | 'toomuch' | 'lake' | 'knot' | 'heap' | 'layover' | 'downtown' | 'snow';
/** Static oriented box, centre + half extents. q = [x,y,z,w] optional, or yaw only. */
export interface ColBox { /** dense places only: which lot it belongs to, so it can sleep until somebody is near */ lot?: number; x: number; y: number; z: number; hx: number; hy: number; hz: number; yaw?: number; q?: [number, number, number, number]; surf?: Surf }
/** Static triangle mesh for ramps, decks, bowls. */
export interface ColMesh { /** dense places only: which lot it belongs to, so it can sleep until somebody is near */ lot?: number; v: Float32Array; i: Uint32Array; surf: Surf }
/** Upright static cylinder (pylons, tree trunks, tanks). */
export interface ColCyl { /** dense places only: which lot it belongs to, so it can sleep until somebody is near */ lot?: number; x: number; y: number; z: number; r: number; hy: number; surf?: Surf }
/** Loose thing. Physics wakes it up when somebody comes near; the view draws it instanced by type. */
export interface PropType { id: string; hx: number; hy: number; hz: number; mass: number; round?: 'cyl' | 'ball'; steel?: boolean; /** anchored until hit harder than this (N·s per kg of prop...use 0 for loose) */ anchor?: number; /** shatters into debris at this impulse */ breaks?: number; float?: number; bounce?: number; sound: 'wood' | 'metal' | 'plastic' | 'glass' | 'soft' | 'stone'; /** volts for smashing it, if any */ pay?: number }
export interface Prop { t: number; x: number; y: number; z: number; yaw: number }
/** Named place. Missions, crates, shops and people refer to these by id. y is ground height there. */
export interface Spot { id: string; x: number; y: number; z: number; yaw: number; r?: number; note?: string }
/** Water rectangle/disc with its own surface level (pools, the test tank). The lake is any ground below y=0 inside `lake`. */
export interface Pool { x: number; z: number; hx: number; hz: number; level: number; floor: number }
export interface RoadNode { x: number; y: number; z: number }
/** Road between two nodes. pts is a dense 3D centre line (every ~8 m or less, including both ends) in driving-surface height. */
export interface RoadEdge { a: number; b: number; pts: number[][]; width: number; /** lanes per direction; oneway roads use lanes in a->b only */ lanes: number; oneway?: boolean; speed: number; kind: 'street' | 'avenue' | 'highway' | 'ramp' | 'dirt' | 'drain' | 'roof'; deck?: boolean; name?: string; len: number }
/** A practical light that comes on at night. */
export interface Lamp { x: number; y: number; z: number; col: number; r: number }
/** Place where a vehicle can launch, for stunt scoring; dir is take-off yaw */
export interface Ramp { x: number; y: number; z: number; yaw: number; name: string }
/** Hiding place for one of the parts crates. how = how it can be reached. */
export interface CrateSpot { id: string; x: number; y: number; z: number; how: 'ground' | 'smash' | 'height' | 'air' | 'water' | 'deep' | 'moving' | 'tight' | 'push'; stage: number; hint: string }
/** A ceiling that does not care for balloons: anything reaching y inside this footprint loses them. */
export interface Spikes { x0: number; x1: number; z0: number; z1: number; y: number; /** the ceiling: anything above it is over the roof, not under the spikes */ top: number }
/** how far the workshop spikes hang above its floor, and how far they reach from its middle */
export const SPIKE_TIP = 7.2, SPIKE_HX = 28, SPIKE_HZ = 16;
export interface Layout {
  /** the other place, through the portal: see snow.ts */ snow?: SnowLand;
  spikes?: Spikes[];
  /** square height grid covering -HALF..HALF, (n x n) samples, row-major by z then x. Must equal the visible terrain exactly (bilinear cells split along the same diagonal as the Rapier heightfield is not guaranteed, so keep roads gently sloped). */
  n: number; heights: Float32Array;
  /** surface id per terrain cell of the finer (m x m) grid */
  m: number; surf: Uint8Array;
  boxes: ColBox[]; meshes: ColMesh[]; cyls: ColCyl[]; propTypes: PropType[]; props: Prop[]; spots: Spot[]; pools: Pool[]; nodes: RoadNode[]; edges: RoadEdge[]; lamps: Lamp[]; ramps: Ramp[]; crates: CrateSpot[];
  districts: { id: District; name: string; x: number; z: number; r: number }[];
}
