/** People who ride along: where each one is, and where a seat will take them. The sim moves them; the view only draws them. */
import { Vector3 } from 'three';
import type { Vehicle, PartRt } from './vehicle';
import { CELL } from './parts';
import { ORI } from '../core/math';
export interface Seat { p: PartRt; /** which place on it: a bench has two */ k: number }
export interface Rider { /** which of the cast */ look: number; stop: number; state: 'wait' | 'walk' | 'climb' | 'seat' | 'gone'; /** feet when on the ground, hips once up */ pos: Vector3; yaw: number; /** seconds into walking (negative: not set off yet) or climbing */ t: number; seat: Seat | null }
/** seconds from the kerb up into the seat */
export const CLIMB = .9;
/** where a sitter's hips are, relative to the middle of the seat part */
export const SEATY: Record<string, number> = { fishbowl: -.35, recliner: -.02 }; export const SEATZ: Record<string, number> = { recliner: -.04 };
/** every place on the vehicle that is not the driver's */
export function spareSeats(v: Vehicle): Seat[] { const out: Seat[] = []; for (const p of v.parts) { if (!p.alive || !v.att(p) || !p.d.seat) continue; const n = (p.d.seat.pax || 1) - (p === v.root ? 1 : 0); for (let k = 0; k < n; k++) out.push({ p, k }); } return out; }
/** sideways offset of place k from the middle of its seat */
export const seatOff = (p: PartRt, k: number) => { const n = p.d.seat?.pax || 1; return n > 1 ? (k - (n - 1) / 2) * p.d.size[0] * CELL / n * .9 : 0; };
/** world position of a place */
export function seatPoint(v: Vehicle, s: Seat, out: Vector3) { out.set(seatOff(s.p, s.k), SEATY[s.p.d.id] ?? -.12, SEATZ[s.p.d.id] ?? .08).applyQuaternion(ORI[s.p.q.o]).add(s.p.c); return v.wp(s.p, out, out); }
