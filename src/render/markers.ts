/** Gates, rings, zones and the big marker over a job. One mesh per kind, instanced, all glowing softly. */
import * as T from 'three';
import { style } from '../core/style';
import { oddModels } from './oddJobs';
import { GB, M } from './kit';
import { uber } from './material';
import type { Marker } from '../game/missionsLink';
const COL: Record<string, number> = { go: 0xffc21f, warn: 0xff7a1f, goal: 0x3fd07a, foe: 0xe5402f, job: 0xffc21f, side: 0x37b8dc, boss: 0xe5402f };
const O = new T.Object3D(), C = new T.Color();
export class MarkerView {
  group = new T.Group(); private m: Record<string, T.InstancedMesh> = {}; private beam: T.InstancedMesh; private n: Record<string, number> = {};
  private oddStyle='';
  constructor() {
    const mk = (k: string, n: number, f: (g: GB) => void) => { const g = new GB().col(0xffffff, M.GLOW); f(g); const m = new T.InstancedMesh(g.build(), uber({ sway: false, detail: 0, key: 'mrk' }), n); m.frustumCulled = false; m.count = 0; m.setColorAt(0, C.set(1, 1, 1)); this.m[k] = m; this.group.add(m); };
    mk('odd',40,g=>g.box(.1,.1,.1));
    mk('chevron',40,g=>{
      for(const s of [-1,1])g.in(s*.29,.146,0,0,0,s*.48,q=>q.box(.722,.169,.146,0,0,0,.05));
    });
    mk('gate', 24, g => { for (const s of [-1, 1]) { g.col(0xffffff, M.GLOW).box(.34, 5, .34, s, 2.5, 0, .1); g.col(0x2b1a12, M.MATTE).box(.5, .5, .5, s, .25, 0, .1); } }); mk('gatetop', 24, g => { g.col(0xffffff, M.GLOW).box(2, .5, .2, 0, 5, 0, .08); }); mk('ring', 40, g => g.torus(1, .07, 0, 0, 0, 'z', 26, 6)); mk('zone', 30, g => { g.torus(1, .03, 0, .12, 0, 'y', 40, 5); }); mk('arrow', 40, g => { g.quad([-1, 0, .2], [0, 0, -.8], [0, 0, -.25], [-1, 0, .75]).quad([0, 0, -.8], [1, 0, .2], [1, 0, .75], [0, 0, -.25]); }); mk('path', 260, g => g.box(.9, .05, .9, 0, .1, 0, 0)); mk('job', 40, g => { g.lathe([[0, .75], [.55, 0], [0, -.75]], 4); });
    const bg = new T.CylinderGeometry(1, 1, 1, 20, 1, true); const bm = new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, vertexShader: 'attribute vec3 bc;varying vec2 u;varying vec3 c;void main(){u=uv;c=bc;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 u;varying vec3 c;void main(){gl_FragColor=vec4(c*1.7,(1.-u.y)*(1.-u.y)*.42);}' }); this.beam = new T.InstancedMesh(bg, bm, 80); bg.setAttribute('bc', new T.InstancedBufferAttribute(new Float32Array(240), 3)); this.beam.frustumCulled = false; this.beam.count = 0; this.beam.renderOrder = 4; this.group.add(this.beam);
  }
  private put(k: string, x: number, y: number, z: number, sx: number, sy: number, sz: number, yaw: number, col: number, pitch = 0, roll = 0) { const m = this.m[k]; const i = this.n[k] ?? 0; if (i >= m.instanceMatrix.count) return; this.n[k] = i + 1; O.position.set(x, y, z); O.rotation.set(pitch, yaw, roll, 'YXZ'); O.scale.set(sx, sy, sz); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, C.setHex(col)); }
  private pil(x: number, y: number, z: number, r: number, h: number, col: number) { const i = this.beam.count; if (i >= 80) return; this.beam.count = i + 1; O.position.set(x, y + h / 2, z); O.rotation.set(0, 0, 0); O.scale.set(r, h, r); O.updateMatrix(); this.beam.setMatrixAt(i, O.matrix); C.setHex(col); (this.beam.geometry.attributes.bc as T.InstancedBufferAttribute).setXYZ(i, C.r, C.g, C.b); }
  private begin() { this.n = {}; this.beam.count = 0; }
  private end() { for (const k in this.m) { const m = this.m[k]; m.count = this.n[k] ?? 0; if (m.count) { m.instanceMatrix.needsUpdate = true; if (m.instanceColor) m.instanceColor.needsUpdate = true; } } this.beam.instanceMatrix.needsUpdate = true; (this.beam.geometry.attributes.bc as T.InstancedBufferAttribute).needsUpdate = true; }
  clear() { this.begin(); this.end(); }
  show(L: Marker[], t: number, cam?: T.Vector3) { this.begin(); for (const q of L) { if (q.done) continue; const c = COL[q.col ?? 'go'], dim = q.active ? c : 0x8f8a80; const bob = Math.sin(t * 3 + q.id) * .12; if (q.kind === 'gate') { const r = q.r; this.put('gate', q.x, q.y, q.z, r, 1, 1, q.yaw ?? 0, dim); this.put('gatetop', q.x, q.y, q.z, r, 1, 1, q.yaw ?? 0, dim); } else if (q.kind === 'ring') this.put('ring', q.x, q.y, q.z, q.r, q.r, Math.min(4, q.r * .6), q.yaw ?? 0, dim); else if (q.kind === 'zone' || q.kind === 'drop') { this.put('zone', q.x, q.y, q.z, q.r, 2.4, q.r, t * .3, dim); if (q.active && !(cam && Math.hypot(cam.x - q.x, cam.z - q.z) < q.r + 3)) this.pil(q.x, q.y, q.z, q.r, q.h ?? Math.max(5, q.r * .9), c); } else if (q.kind === 'arrow') { for (let i = 0; i < 3; i++) this.put('arrow', q.x - Math.sin(q.yaw ?? 0) * (i * 2.2 + (t * 3 % 2.2)), q.y + .4 + bob, q.z - Math.cos(q.yaw ?? 0) * (i * 2.2 + (t * 3 % 2.2)), 2, 1, 2, q.yaw ?? 0, dim); } else if (q.kind === 'path') this.put('path', q.x, q.y, q.z, q.r, 1, q.r, q.yaw ?? 0, dim); } this.end(); }
  dispose(){
    for(const mesh of [...Object.values(this.m),this.beam]){
      mesh.dispose();
      mesh.geometry.dispose();
      (mesh.material as T.Material).dispose();
    }
    this.group.removeFromParent();
  }
  jobs(L: { m: { kind: string }; s: { x: number; y: number; z: number } }[], cam:T.Vector3, t:number, look=style('oddjobs')){
    this.begin();
    for(const {m,s} of L){
      const dx=cam.x-s.x,dz=cam.z-s.z,d=Math.hypot(dx,dz);
      if(d>420)continue;
      const side=m.kind==='side',c=side?COL.side:m.kind==='main'?COL.job:COL.boss;
      if(side){
        // One shared mesh for all visible odd jobs. Keep the face readable
        // from every approach instead of letting flat signs turn edge-on.
        if(look!==this.oddStyle){
          const g=new GB();
          oddModels[look](g);
          this.m.odd.geometry.dispose();
          this.m.odd.geometry=g.build();
          this.oddStyle=look;
        }
        const yaw=Math.atan2(dx,dz), beat=t*2+s.x;
        const bob=look==='letter'?.39*Math.sin(beat*1.5):.19*Math.sin(beat);
        const turn=look==='payday'?.92:.23;
        const roll=look==='hotline'?.14*Math.sin(beat*11)*Math.max(0,Math.cos(beat*2)):
          look==='clipboard'?-.16+.09*Math.sin(beat):look==='letter'?.14*Math.cos(beat*1.5):0;
        const size=1.18+Math.min(.64,d*.006)+(look==='speech'?.064*Math.sin(beat*2):0);
        this.put('odd',s.x,s.y+4.2+bob,s.z,size,size,size,yaw+turn*Math.sin(beat),0xffffff,0,roll);
        this.put('chevron',s.x,s.y+1.97+.15*Math.cos(beat*2),s.z,1,1,1,yaw,0x50eaff);
      }else{
        this.put('job',s.x,s.y+4.2+Math.sin(t*2+s.x)*.25,s.z,1.3,1.3,1.3,t*1.4,c);
      }
      this.put('zone',s.x,s.y,s.z,5,2,5,0,c);
      this.pil(s.x,s.y,s.z,5,side?7:16,c);
    }
    this.end();
  }
}
