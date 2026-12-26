/** Draws the people a job is collecting: waiting at the kerb, running over, climbing up and then sitting in the vehicle. The sim says where. */
import * as T from 'three';
import { Character, CharId } from './characters';
import { VehicleView } from './vehicleView';
import { CLIMB, Rider } from '../sim/riders';
import type { MissionRun } from '../sim/mission';
import type { Vehicle } from '../sim/vehicle';
const V = new T.Vector3();
export class RiderView {
  group = new T.Group(); private L = new Map<Rider, { c: Character; in: VehicleView | null }>();
  clear() { for (const q of this.L.values()) { q.in?.unseat(q.c); q.c.dispose(); } this.L.clear(); }
  update(run: MissionRun, views: Map<Vehicle, VehicleView>, dt: number) {
    if (this.L.size && !run.riders.includes(this.L.keys().next().value!)) this.clear(); const v = run.player, view = v ? views.get(v) : undefined;
    for (const r of run.riders) {
      let q = this.L.get(r); if (!q) { q = { c: new Character(('pupil' + r.look % 6) as CharId), in: null }; q.c.wheel = false; this.group.add(q.c.group); q.c.group.position.copy(r.pos); this.L.set(r, q); }
      const c = q.c, sat = r.state === 'seat' || r.state === 'gone';
      if (sat && view && r.seat) { if (q.in !== view) { q.in?.unseat(c); view.seat(c, r.seat.p, r.seat.k); q.in = view; } continue; } // the vehicle poses its own passengers
      if (q.in) { q.in.unseat(c); q.in = null; this.group.add(c.group); c.group.position.copy(r.pos); }
      c.group.visible = !sat; c.group.scale.setScalar(1); c.group.position.lerp(r.pos, Math.min(1, dt * 30));
      let yaw = r.yaw, near = false; if (r.state === 'wait' && v) { V.copy(v.pos).sub(r.pos); near = V.length() < 16; if (near) yaw = Math.atan2(-V.x, -V.z); }
      const a = Math.atan2(Math.sin(yaw - c.group.rotation.y), Math.cos(yaw - c.group.rotation.y)); c.group.rotation.set(0, c.group.rotation.y + a * Math.min(1, dt * 9), 0);
      c.speed = 3.6; c.lean.set(0, 0, 0); c.pose = r.state === 'walk' && r.t > 0 ? 'run' : r.state === 'climb' ? r.t < CLIMB * .65 ? 'climb' : 'sit' : near ? 'wave' : 'idle'; c.seated = c.pose === 'sit'; c.mood = near || r.state !== 'wait' ? 'happy' : 'neutral'; c.update(dt);
    }
  }
}
