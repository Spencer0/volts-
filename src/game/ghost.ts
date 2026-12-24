/** A see-through copy of your best run on any timed job. Five poses a second, kept small enough for the save file. */
import * as T from 'three';
import { VehicleView } from '../render/vehicleView';
import { encode, decode, stats, Design } from '../sim/design';
import type { Vehicle } from '../sim/vehicle';
export interface GhostRun { d: string; p: string; t: number }
const HZ = 5, MAX = HZ * 240, N = 7; const A = new T.Vector3(), B = new T.Vector3(), Q = new T.Quaternion(), R = new T.Quaternion();
export class Ghost {
  private rec: number[] = []; private play: Int16Array | null = null; private view: VehicleView | null = null; private com = new T.Vector3();
  constructor(private scene: T.Scene) { }
  begin(run: GhostRun | undefined) {
    this.end(); this.rec = []; if (!run) return; const d = decode(run.d); if (!d) return; try { const s = atob(run.p); const u = Uint8Array.from(s, c => c.charCodeAt(0)); this.play = new Int16Array(u.buffer, 0, u.length >> 1); } catch { return; }
    const v = this.view = new VehicleView(d, null, { ghost: true }); v.U.uGhost.value = .32; v.U.uGhostC.value.setRGB(.45, .9, 1); v.U.uGhostMix.value = .85; v.pose(0); this.com.copy(stats(d).com); v.group.traverse(o => { o.castShadow = o.receiveShadow = false; }); v.group.visible = false; this.scene.add(v.group);
  }
  /** t = seconds since the start signal */
  tick(t: number, v: Vehicle | null) {
    if (v && !v.dead) while (this.rec.length / N <= t * HZ && this.rec.length < MAX * N) { const g = v.grp[v.root.g], q = g.q; this.rec.push(Math.round(v.pos.x * 16), Math.round(v.pos.y * 16), Math.round(v.pos.z * 16), Math.round(q.x * 32000), Math.round(q.y * 32000), Math.round(q.z * 32000), Math.round(q.w * 32000)); }
    const p = this.play, w = this.view; if (!p || !w) return; const f = t * HZ, i = Math.floor(f), n = p.length / N; if (t < 0 || i + 1 >= n) { w.group.visible = false; return; } const a = i * N, b = a + N, k = f - i; A.set(p[a], p[a + 1], p[a + 2]).lerp(B.set(p[b], p[b + 1], p[b + 2]), k).multiplyScalar(1 / 16); Q.set(p[a + 3], p[a + 4], p[a + 5], p[a + 6]).normalize().slerp(R.set(p[b + 3], p[b + 4], p[b + 5], p[b + 6]).normalize(), k); w.group.visible = !v || A.distanceTo(v.pos) > 2.5; w.group.quaternion.copy(Q); w.group.position.copy(A).sub(B.copy(this.com).applyQuaternion(Q));
  }
  /** the finished run, if it is worth keeping */
  take(d: Design, t: number): GhostRun | null { if (this.rec.length < N * 10 || this.rec.length >= MAX * N) return null; const u = new Uint8Array(new Int16Array(this.rec).buffer); let s = ''; for (let i = 0; i < u.length; i += 4000) s += String.fromCharCode(...u.subarray(i, i + 4000)); return { d: encode(d), p: btoa(s), t }; }
  end() { if (this.view) { this.view.group.removeFromParent(); this.view.dispose(); this.view = null; } this.play = null; }
}
