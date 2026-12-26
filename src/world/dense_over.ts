/** Things that span the road, so that a long straight has something to see from the driver's seat. Posts stand well beyond the pavement; they are solid on the slow roads only, so a racer running wide is not stopped dead. Everything overhead is only drawn.
 *  Kept off junctions, jumps, job spots, the Interstates (aeroplanes chase lorries there), the storm drain and the airfield. */
import { Builder, World, Sight } from './layout_core';
import { DISTRICTS } from './layout';
import { SIGNS } from './signs';
import { arena } from './layout_dense';
import { SolidPen, Pen, V3, M, R, B, G, Y, T, P, OR, V, W, K, ST, WD, BRIGHT } from './dense_pen';
import { GROUNDS } from './dense_ground';
type Kind = 'gantry' | 'wreck' | 'banner' | 'bunting' | 'lanterns' | 'laundry' | 'balloons' | 'timber';
const PI = Math.PI;
/** words for the boards: [background, lettering, big line, small line] */
const SAY: Record<string, [number, number, string, string?][]> = {
  gantry: [[0x1f7a4a, W, 'NEXT EXIT|EVENTUALLY'], [0x1f7a4a, W, 'YOU ARE STILL|ON THE LOOP'], [0x1f7a4a, W, 'SERVICES 1 MILE|NO SERVICES'], [0x245a9e, W, 'TURN BACK|(NOT HERE)'], [0x1f7a4a, W, 'EXIT CLOSED|FOR EXITING'], [0x1f7a4a, W, 'KEEP LEFT|OR DO NOT'], [0x245a9e, W, 'WELCOME BACK|AGAIN']],
  banner: [[R, W, 'PERMIT WEEK', 'permit required'], [T, W, 'SALE ENDS NEVER', 'it has not started either'], [P, W, 'VOTE FOR THE OTHER ONE', 'paid for by one of them'], [Y, K, 'ANNUAL STREET FETE', 'cancelled, decorations remain'], [B, W, 'SLOW DOWN', 'we are trying to sell things'], [V, W, 'HAPPY RETIREMENT GARY', 'gary has not retired'], [OR, K, 'WORLD RECORD ATTEMPT', 'longest banner, so far this one'], [G, W, 'NATIONAL QUEUE DAY', 'join the back'], [W, R, 'FREE HAT DAY', 'hats sold separately'], [K, Y, 'CAUTION: BANNER', 'do not look up']],
  timber: [[0xe8d4a8, K, 'NO THROUGH ROAD', '(through)'], [0xe8d4a8, K, 'DUDE-ISH RANCH', 'visitors branded free'], [0xe8d4a8, K, 'PRIVATE TRACK', 'public welcome'], [0xe8d4a8, K, 'BEWARE OF COW', 'the one cow']]
};
const flag = (p: Pen, x: number, y: number, col: number, s = 1) => p.c(col, M.CLOTH).e([[-.42 * s, 0], [.42 * s, 0], [0, -.95 * s]], .05, x, y, 0, { n: 1 });
/** a line that sags between the posts */
const swag = (p: Pen, h: number, y: number, sag: number, each: number, fn: (x: number, y: number, i: number) => void) => { const n = Math.max(4, Math.round(2 * h / each)), at = (i: number): V3 => { const u = i / n * 2 - 1; return [u * h, y - sag * (1 - u * u), 0]; }; for (let i = 0; i < n; i++) p.c(K, M.RUBBER).r(at(i), at(i + 1), .035, { n: 1 }); for (let i = 1; i < n; i++) { const a = at(i); fn(a[0], a[1], i); } };
/** one span. h is half the width between the posts; L and Rr say whether each post stands (a wall holds the other end) */
function draw(kind: Kind, h: number, say: number, L: boolean, Rr: boolean) {
  return (p: Pen) => {
    const posts: number[] = []; if (L) posts.push(-h); if (Rr) posts.push(h);
    const post = (r: number, top: number, col: number, mat: number) => { for (const x of posts) { p.c(col, mat).y(r, top + 1, x, -1, 0); p.c(0x8a8478, M.MATTE).y(r * 2.2, .5, x, 0, 0); } };
    const board = (st: 'gantry' | 'bill' | 'hand', w: number, hh: number, y: number) => { const q = SAY[kind === 'wreck' ? 'gantry' : kind][say]; p.c(ST, M.METAL).s(st, q[0], q[1], q[2], q[3] ?? '', 0, y, 0, w, hh, { two: 1, n: 1, ic: st === 'bill' ? ['form', 'arrowR', 'star', 'star', 'warn', 'heart', 'arrowU', 'loop', 'star', 'warn'][say % 10] : undefined }); };
    if (kind === 'gantry' || kind === 'wreck') {
      post(.24, 10.4, ST, M.METAL); for (const y of [8, 10.4]) p.c(ST, M.METAL).r([-h, y, 0], [h, y, 0], .14, { n: 1 }); for (let x = -h; x < h - 1; x += 2.2) p.c(ST, M.METAL).r([x, 8, 0], [Math.min(h, x + 1.1), 10.4, 0], .07, { n: 1 }).r([Math.min(h, x + 1.1), 10.4, 0], [Math.min(h, x + 2.2), 8, 0], .07, { n: 1 });
      board('gantry', 10, 2.9, 7.6); for (const x of [-4, 0, 4]) p.c(Y, M.PLASTIC).o(.24, x, 10.8, 0, 1, .8, 1, { n: 1 });
      if (kind === 'wreck') { const c = BRIGHT[say % BRIGHT.length]; p.at(2.4, 11.3, 0, .25, q => { q.c(c, M.PLASTIC).b(3.4, .9, 1.7, 0, 0, 0, { n: 1, v: .25 }).b(1.9, .8, 1.55, -.2, .85, 0, { n: 1, v: .3 }).c(0xbfe6ff, M.METAL).b(1.6, .5, 1.6, -.2, 1, 0, { n: 1 }); for (const x of [-1.1, 1.1]) for (const z of [-.85, .85]) q.c(K, M.RUBBER).r([x, .1, z - .18], [x, .1, z + .18], .45, { n: 1 }); }, 1, 0, -.16); }
    } else if (kind === 'banner') {
      post(.14, 10.2, W, M.PLASTIC); for (const x of posts) p.c(R, M.PLASTIC).o(.32, x, 10.4, 0, 1, 1, 1, { n: 1 }); for (const y of [7.5, 9.6]) p.c(K, M.RUBBER).r([-h, y + .1, 0], [h, y + .1, 0], .04, { n: 1 }); board('bill', 9.6, 2, 7.5); for (let x = 5.6, i = 0; x < h - .3; x += .95, i++) for (const s of [-1, 1]) flag(p, s * x, 9.7, BRIGHT[(i + say) % BRIGHT.length]);
    } else if (kind === 'bunting') {
      post(.13, 10, WD, M.WOOD); for (const [y, sag, o] of [[9.9, 1.5, 0], [8.7, .9, 3]]) swag(p, h, y, sag, 1.05, (x, yy, i) => flag(p, x, yy, BRIGHT[(i + o + say) % BRIGHT.length], 1.15));
    } else if (kind === 'lanterns') {
      post(.13, 10, K, M.METAL); swag(p, h, 9.9, 1.7, 2.1, (x, y, i) => { const c = [R, Y, OR, P][(i + say) % 4]; p.c(c, M.CLOTH).o(.62, x, y - .75, 0, 1, .82, 1, { n: 1 }); p.c(Y, M.PLASTIC).y(.22, .16, x, y - .24, 0, { n: 1 }).y(.22, .16, x, y - 1.38, 0, { n: 1 }); });
    } else if (kind === 'laundry') {
      post(.13, 10, WD, M.WOOD); swag(p, h, 9.9, 1.1, 2.3, (x, y, i) => { const c = BRIGHT[(i * 3 + say) % BRIGHT.length], k = (i + say) % 4; p.c(c, M.CLOTH);
        if (k === 0) p.e([[-1.1, 0], [1.1, 0], [1.1, -.75], [.6, -.6], [.6, -2.1], [-.6, -2.1], [-.6, -.6], [-1.1, -.75]], .07, x, y, 0, { n: 1 }); else if (k === 1) p.e([[-.75, 0], [.75, 0], [.85, -2.3], [.2, -2.3], [0, -.9], [-.2, -2.3], [-.85, -2.3]], .07, x, y, 0, { n: 1 });
        else if (k === 2) { p.c(W, M.CLOTH).e([[-.9, 0], [.9, 0], [.9, -1.6], [-.9, -1.6]], .06, x, y, 0, { n: 1 }); p.c(c, M.CLOTH).e([[-.9, -.5], [.9, -.5], [.9, -.8], [-.9, -.8]], .09, x, y, 0, { n: 1 }); } else p.e([[-.3, 0], [.3, 0], [.3, -1.2], [.85, -1.35], [.85, -1.75], [-.3, -1.75]], .07, x, y, 0, { n: 1 }); });
    } else if (kind === 'balloons') {
      for (const x of posts) p.c(K, M.RUBBER).y(.7, .6, x, -.2, 0); const n = Math.round(h * 3.1); for (let i = 0; i <= n; i++) { const a = PI * i / n, x = Math.cos(a) * h, y = Math.sin(a) * 9.6 + .5; if (!L && x < 0 && y < 5 || !Rr && x > 0 && y < 5) continue; for (let j = 0; j < 2; j++) p.c(BRIGHT[(i + j * 3 + say) % BRIGHT.length], M.PLASTIC).o(.52, x + (j - .5) * .25, y + (j - .5) * .5, (j - .5) * .55, 1, 1.12, 1, { n: 1 }); }
    } else {
      post(.3, 10, 0x8a5a34, M.WOOD); p.c(0x7a4a2a, M.WOOD).r([-h - .6, 9.6, 0], [h + .6, 9.6, 0], .28, { n: 1 }); for (const x of [-3, 3]) p.c(ST, M.METAL).r([x, 9.6, 0], [x, 9.05, 0], .04, { n: 1 }); board('hand', 8, 1.9, 7.3);
      for (const s of [-1, 1]) p.c(W, M.MATTE).r([0, 9.9, 0], [s * 1.6, 10.5, 0], .14, { n: 1 }).r([s * 1.6, 10.5, 0], [s * 1.9, 11.3, 0], .1, { n: 1 }); p.c(W, M.MATTE).o(.5, 0, 10.1, 0, 1, 1.2, .8, { n: 1 });
    }
  };
}
const MIX: Record<string, Kind[]> = { downtown: ['banner', 'laundry', 'lanterns', 'bunting'], strip: ['banner', 'balloons', 'bunting'], toomuch: ['balloons', 'banner'], estates: ['bunting', 'balloons', 'banner'], lake: ['bunting', 'lanterns'], heap: ['laundry', 'banner'], knot: ['banner', 'bunting'], country: ['banner', 'bunting', 'timber'] };
export function spans(b: Builder, panels: World['panels'], sights: Sight[], lot: () => number) {
  const E = b.edges, near = (x: number, z: number, self: number) => { for (let k = 0; k < E.length; k++) { if (k === self) continue; const e = E[k]; for (let i = 1; i < e.pts.length; i++) { const a = e.pts[i - 1], c = e.pts[i], dx = c[0] - a[0], dz = c[2] - a[2], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / (dx * dx + dz * dz || 1))); if (Math.hypot(a[0] + dx * t - x, a[2] + dz * t - z) < e.width / 2 + 1.5) return true; } } return false; };
  const over = (x: number, z: number, y: number, r: number, self: number) => E.some((e, k) => k !== self && e.deck && e.pts.some(q => Math.hypot(q[0] - x, q[2] - z) < r && q[1] > y + 2 && q[1] < y + 16));
  const walled = (x: number, z: number, y: number) => b.boxes.some(q => { if (Math.abs(q.x - x) > q.hx + q.hz + 1 || Math.abs(q.z - z) > q.hx + q.hz + 1 || q.q || q.y + q.hy < y + 1.2) return false; const c = Math.cos(q.yaw ?? 0), s = Math.sin(q.yaw ?? 0), dx = x - q.x, dz = z - q.z; return Math.abs(dx * c - dz * s) < q.hx + .5 && Math.abs(dx * s + dz * c) < q.hz + .5; });
  const done: [number, number, number][] = []; const last: Record<string, number> = {}; let n = 0;
  E.forEach((e, k) => {
    if (e.kind === 'drain' || e.kind === 'roof' || e.kind === 'ramp' || /^Interstate/.test(e.name ?? '')) return;
    const len: number[] = [0]; for (let i = 1; i < e.pts.length; i++) len.push(len[i - 1] + Math.hypot(e.pts[i][0] - e.pts[i - 1][0], e.pts[i][2] - e.pts[i - 1][2])); const L = len[len.length - 1];
    for (let s = Math.min(L / 2, 38); s < L - 14; s += 12) {
      let i = 1; while (i < len.length - 1 && len[i] < s) i++; const a = e.pts[i - 1], c = e.pts[i], t = (s - len[i - 1]) / (len[i] - len[i - 1] || 1), x = a[0] + (c[0] - a[0]) * t, z = a[2] + (c[2] - a[2]) * t, dl = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1, dx = (c[0] - a[0]) / dl, dz = (c[2] - a[2]) / dl;
      if (s < 14 || done.some(q => Math.hypot(q[0] - x, q[1] - z) < (q[2] === k ? 105 : 75))) continue;
      const deck = !!e.deck, y = deck ? a[1] + (c[1] - a[1]) * t : b.hAt(x, z), h = Math.round((e.width / 2 + (deck ? .8 : e.kind === 'avenue' || e.kind === 'highway' ? 6 : 4.5)) * 2) / 2;
      let dist = '', dk = 1.25; for (const d of DISTRICTS) { const q = Math.hypot(x - d.x, z - d.z) / d.r; if (q < dk) { dk = q; dist = d.id; } } if (dist === 'layover' || Math.hypot(x + 250, z - 60) < 90 || arena(x, z, h)) continue;
      if (b.ramps.some(r => Math.hypot(r.x - x, r.z - z) < 34) || b.spots.some(q => Math.hypot(q.x - x, q.z - z) < h + 7) || over(x, z, y, h + 5, k)) continue;
      const ax = -dz, az = dx, P2 = [-1, 1].map(u => [x - ax * u * h, z - az * u * h]); /* local +x is (-dirz, dirx) turned by the yaw below */
      const yaw = Math.atan2(-dx, -dz), lx = Math.cos(yaw), lz = -Math.sin(yaw); P2[0] = [x - lx * h, z - lz * h]; P2[1] = [x + lx * h, z + lz * h];
      if (!deck && P2.some(q => near(q[0], q[1], k) || Math.abs(b.hAt(q[0], q[1]) - y) > 1.6)) continue;
      const stand = P2.map(q => deck || !walled(q[0], q[1], y));
      const pool = deck || e.kind === 'highway' ? ['gantry', 'gantry', 'wreck'] as Kind[] : e.kind === 'dirt' ? ['timber', 'bunting', 'laundry'] as Kind[] : MIX[dist || 'country'];
      let kind = pool[n % pool.length]; if (kind === last[dist]) kind = pool[(n + 1) % pool.length]; if (kind === 'balloons' && (!stand[0] || !stand[1])) kind = 'banner'; last[dist] = kind;
      const list = SAY[kind === 'wreck' ? 'gantry' : kind], say = list ? (n * 5 + 3) % list.length : n % 8;
      const id = `ov_${kind}_${say}_${h}_${+stand[0]}${+stand[1]}`, signs: string[] = [];
      GROUNDS[id] ??= { id, z: 'over', w: h * 2 + 1, d: 2, set: 'field', draw: draw(kind, h, say, stand[0], stand[1]) };
      const S = new SolidPen({ sign: (q, w, hh) => { const sid = `ov_${kind === 'wreck' ? 'gantry' : kind}_s${say}`; if (!SIGNS.some(o => o.id === sid)) SIGNS.push({ ...q, id: sid }); if (!panels.some(o => o.id === sid)) panels.push({ id: sid, w, h: hh }); signs.push(sid); }, prop: () => { }, folk: () => { }, ramp: () => { }, floor: () => { } }, x, y, z, yaw);
      GROUNDS[id].draw(S); const l = lot(); /* beside the fast roads, where people run wide at full tilt, the posts give way */ if (e.kind !== 'avenue' && e.kind !== 'highway') for (const q of S.cyls) b.cyls.push({ ...q, lot: l }); sights.push({ k: 'over ' + kind + ' ' + say, x, z, h: S.top, r: h });
      b.items.push({ k: 'place', x, y, z, yaw, w: h * 2 + 1, h: S.top, d: 2, c: 0, s: 1, o: { id, signs, still: true } }); done.push([x, z, k]); n++;
    }
  });
}
void R; void B; void G; void T; void P; void V; void Y; void OR;
