import * as T from 'three';
import { style } from '../core/style';
import { VehicleView } from './vehicleView';

function haloMaterial(mint: boolean) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  glow.addColorStop(0, '#ffffff');
  glow.addColorStop(.32, mint ? '#48ffdaaa' : '#ffffffaa');
  glow.addColorStop(1, mint ? '#00ffcc00' : '#ffffff00');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 128, 128);
  return new T.SpriteMaterial({ map: new T.CanvasTexture(canvas), blending: T.AdditiveBlending, depthWrite: false });
}

type Tick = (time: number, camera: T.Camera) => void;

function decoration(kind: string, base: T.Group, hover: T.Group, halo: T.Sprite): Tick {
  const tau = Math.PI * 2;
  const mesh = (parent: T.Object3D, geometry: T.BufferGeometry, color: number, y = 0, opacity = 1) => {
    const material = new T.MeshBasicMaterial({ color, toneMapped: false, side: T.DoubleSide,
      transparent: opacity < 1, opacity, depthWrite: opacity === 1 });
    const obj = new T.Mesh(geometry, material);
    obj.position.y = y;
    parent.add(obj);
    return obj;
  };
  const hoop = (parent: T.Group, radius: number, color: number, y: number, width = .045) => {
    const ring = mesh(parent, new T.TorusGeometry(radius, width, 6, 48), color, y);
    ring.rotation.x = Math.PI / 2;
    return ring;
  };
  if (kind === 'bubble') {
    halo.material.color.set(0xff94cb);
    const shell = mesh(hover, new T.SphereGeometry(1.46, 40, 24), 0xff87ce, 0, .16);
    shell.material.side = T.FrontSide;
    const rim = mesh(hover, new T.TorusGeometry(1.46, .034, 8, 64), 0xffbcf2);
    mesh(rim, new T.TorusGeometry(1.29, .075, 8, 24, .65), 0xfffafa).rotation.z = 1.83;
    const beads = [0, 1, 2].map(i => mesh(hover, new T.SphereGeometry(.09 + .045 * i, 12, 8), 0xffd4ef, 0, .75));
    return (t, camera) => {
      rim.quaternion.copy(camera.quaternion);
      beads.forEach((b, i) => {
        const phase = (t * .4 + i / 3) % 1;
        b.position.set(Math.cos(t + i * 2) * 1.6, phase * 3 - 1.45, Math.sin(t + i * 2) * 1.6);
        b.scale.setScalar(Math.sin(phase * Math.PI));
      });
    };
  }
  if (kind === 'marquee') {
    halo.material.color.set(0xffb234);
    mesh(base, new T.CylinderGeometry(1.48, 1.6, .4, 32), 0xc42c3b, .2);
    mesh(base, new T.CylinderGeometry(1.38, 1.38, .06, 32), 0x632342, .41);
    hoop(base, 1.52, 0xffac29, .39, .07);
    hoop(base, 1.6, 0xffac29, .06);
    const lamps = Array.from({ length: 16 }, (_, i) => {
      const a = i * tau / 16;
      const stripe = mesh(base, new T.BoxGeometry(.27, .32, .13), 0xfff0ba, .22);
      stripe.position.set(1.53 * Math.sin(a), .22, 1.53 * Math.cos(a));
      stripe.rotation.y = a;
      const bulb = mesh(base, new T.SphereGeometry(.103, 10, 6), 0xffe04b);
      bulb.position.copy(stripe.position).multiplyScalar(.94).y = .5;
      return bulb;
    });
    return t => lamps.forEach((b, i) => b.material.color.set((i + Math.floor(t * 8)) % 4 < 2 ? 0xfffecc : 0xff8515));
  }
  if (kind === 'beam') {
    halo.material.color.set(0x63aaff);
    mesh(base, new T.CylinderGeometry(1.48, 1, 4.2, 32, 1, true), 0x279aff, 2.1, .105);
    hoop(base, 1.04, 0x48eaff, .12, .09);
    const scans = [0, 1, 2].map(() => hoop(base, 1, 0x8ffbff, 0, .025));
    return t => scans.forEach((ring, i) => {
      const f = (t * .55 + i / 3) % 1;
      ring.position.y = .12 + 4 * f;
      ring.scale.set(1 + .48 * f, 1 + .48 * f, Math.sin(Math.PI * f));
    });
  }
  if (kind === 'atom') {
    halo.material.color.set(0xbd81ff);
    const paths = [0xff69b9, 0x64eaff, 0xffec74].map((color, i) => {
      const pivot = new T.Group();
      pivot.rotation.y = i * tau / 3;
      hover.add(pivot);
      const orbit = hoop(pivot, 1.6, color, 0, .022);
      orbit.rotation.x = .56;
      const bead = mesh(orbit, new T.OctahedronGeometry(.16, 1), color);
      bead.position.x = 1.6;
      return orbit;
    });
    return t => {
      hover.rotation.y = t * .37;
      paths.forEach((o, i) => o.rotation.z = t * 2.5 + i * tau / 3);
    };
  }
  if (kind === 'burst') {
    halo.material.color.set(0xffae25);
    const shape = new T.Shape();
    for (let i = 0; i < 28; i++) {
      const a = i * tau / 28, r = i % 2 ? 1.14 : i % 4 ? 1.65 : 1.86;
      if (!i) shape.moveTo(r, 0);
      else shape.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    shape.closePath();
    const badge = mesh(hover, new T.ShapeGeometry(shape), 0x321539);
    const face = mesh(badge, new T.ShapeGeometry(shape), 0xffcf23);
    face.scale.setScalar(.91);
    face.position.z = .015;
    const sparks = [0, 1, 2, 3].map(() => mesh(badge, new T.OctahedronGeometry(.17), 0xfff6ad));
    return (t, camera) => {
      badge.quaternion.copy(camera.quaternion);
      badge.rotateZ(.11 * Math.sin(3 * t));
      badge.position.set(0, 0, -1.24).applyQuaternion(camera.quaternion);
      sparks.forEach((s, i) => {
        const a = i * tau / 4 + t * .45;
        s.position.set(1.89 * Math.cos(a), 1.89 * Math.sin(a), .05);
        s.scale.set(.7, 1.3, .7).multiplyScalar(1 + .55 * Math.sin(t * 5 + i));
      });
    };
  }
  const ring = mesh(base, new T.RingGeometry(1.42, 1.55, 48), 0x64ffdc, .12);
  ring.rotation.x = -Math.PI / 2;
  return t => ring.scale.setScalar(1 + .08 * Math.sin(t * 3));
}

function model(id: string, kind: string) {
  const root = new T.Group(), hover = new T.Group(), spin = new T.Group();
  const part = new VehicleView({ name: id, parts: [{ id, o: 0, p: [0, 0, 0] }] });
  part.group.position.copy(part.cen[0]).negate();
  spin.add(part.group);
  spin.scale.setScalar(kind === 'mint' ? 1.9 : 1.65);
  const halo = new T.Sprite(haloMaterial(kind === 'mint'));
  halo.scale.setScalar(5);
  hover.add(spin, halo);
  root.add(hover);
  const animate = decoration(kind, root, hover, halo);
  return {
    root, kind,
    tick(t: number, camera: T.Camera) {
      hover.position.y = (kind === 'mint' ? 1.65 : 1.96) + .23 * Math.sin(t * 2.6);
      spin.rotation.y = t * 1.3;
      animate(t, camera);
    },
    dispose() {
      root.removeFromParent();
      part.dispose();
      root.traverse(obj => {
        if (obj instanceof T.Mesh) { obj.geometry.dispose(); obj.material.dispose(); }
      });
      halo.material.map?.dispose();
      halo.material.dispose();
    }
  };
}

export class PickupView {
  private models = new Map<string, ReturnType<typeof model>>();

  update(scene: T.Scene, id: string, pos: T.Vector3, visible: boolean, time: number, camera: T.Camera) {
    let item = this.models.get(id);
    if (!visible) { if (item) item.root.visible = false; return; }
    const kind = style('pickups');
    if (!item || item.kind !== kind) {
      item?.dispose();
      item = model(id, kind);
      this.models.set(id, item);
      scene.add(item.root);
    }
    item.root.visible = true;
    item.root.position.copy(pos);
    item.tick(time, camera);
  }

  dispose() {
    for (const item of this.models.values()) item.dispose();
    this.models.clear();
  }
}
