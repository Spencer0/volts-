/** The road network of Standstill: ring road, the Mile, streets, Interstate 0 and the Knot, tracks, drain and roof route. */
import { Builder, Pt, PathOpt, MOUNT, QUARRY, FALLS, mountR, yawOf } from './layout_core';
import { lerp, clamp } from '../core/math';
const AV: PathOpt = { kind: 'avenue', w: 15, lanes: 2, speed: 18 }, ST: PathOpt = { kind: 'street', w: 10, lanes: 1, speed: 12 }, HW: PathOpt = { kind: 'highway', w: 20, lanes: 2, speed: 30 }, RP: PathOpt = { kind: 'ramp', w: 9, lanes: 1, speed: 16, oneway: true }, DT: PathOpt = { kind: 'dirt', w: 8, lanes: 1, speed: 10 };
export const DRAIN_CTRL = [[-812, 338], [-700, 312], [-600, 291], [-500, 273], [-410, 258], [-330, 241], [-250, 233], [-150, 246], [-60, 286], [20, 345], [76, 425], [112, 500], [138, 556], [156, 592]];
export function buildRoads(b: Builder) {
  const n = (id: string, x: number, z: number, y?: number): Pt => ({ id, x, z, y });
  // storm drain first: roads crossing it become bridges by themselves
  b.makeDrain(DRAIN_CTRL, [[0, 2.7], [.5, 1.6], [.8, .75], [.93, .25], [1, -1.4]], [{ x: -262, z: 233, side: -1, w: 24 }, { x: -640, z: 299, side: 1, w: 23 }, { x: -170, z: 243, side: 1, w: 24 }, { x: 52, z: 390, side: -1, w: 23 }]);
  // ---- ring road
  b.path({ ...AV, name: 'The Ring Road', closed: true }, [n('R1', -560, 30, 5.6), [-586, 150], [-602, 292], n('R16', -592, 400), n('R15', -520, 520), n('R14', -330, 582), n('SW2', -210, 566), n('R13', -70, 520), n('R12', 200, 410), n('R11', 400, 368), n('R10', 540, 262), n('R9', 556, 10, 5.2), n('R8', 562, -240), n('R7', 540, -425), n('R6', 300, -455, 6), n('KR', 118, -466, 5), n('R5', 0, -466, 5), n('R4', -280, -448), n('R3', -500, -412), n('R2', -588, -240)]);
  // ---- the Mile
  b.path({ ...AV, w: 17, name: 'The Golden Mile-and-a-Bit' }, ['R1', n('M1', -400, 22, 5), n('M2', -250, 20, 5), n('M3', -100, 34, 5), n('M4', 0, 39, 5), n('M5', 130, 39, 5), n('M6', 285, 26, 5), [420, 13, 5], 'R9']);
  b.path({ ...ST, w: 12, name: 'Garage Drive' }, ['M2', n('GA', -250, 45, 5)]);
  // ---- strip streets
  b.path({ ...ST, name: 'Back Mile' }, ['M1', [-404, -60], n('N1', -396, -122), n('N2', -200, -134), n('N3', 0, -148), n('N4', 205, -140), [286, -92], 'M6']);
  b.path({ ...ST, w: 12, name: 'North Avenue' }, ['M4', 'N3', [-6, -300], 'R5', n('KS', 0, -590, 5), [0, -720, 5], n('KN', 0, -890, 6)]);
  b.path({ ...ST, name: 'Reservation Road' }, ['N1', [-412, -250], [-360, -370], 'R4']);
  b.path({ ...ST, name: 'Gutter Lane' }, ['N4', [262, -280], 'R6']);
  b.path({ ...ST, name: 'Bladder Street' }, ['M4', n('SO1', 8, 176, 5.4), [-8, 270], [-34, 370], 'R13']);
  b.path({ ...ST, name: 'Side Order Street' }, ['SO1', n('SO2', 150, 182), n('SO3', 286, 166), 'M6']);
  b.path({ ...ST, name: 'Melon Road' }, ['SO3', [330, 270], 'R11']);
  b.path({ ...ST, name: 'Ambition Street' }, ['M1', n('GD', -404, 130, 5), n('GP1', -411, 222)]);
  b.path({ ...ST, name: 'Ambition Street (Cont.)' }, [n('GP2', -412, 296), n('SW1', -400, 418), 'R14']);
  b.path({ ...ST, name: 'Trading Estate Road' }, ['SW1', n('SW3', -262, 404), 'SW2']); b.path({ ...ST, name: 'Trading Estate Road' }, ['SW3', [-160, 400], 'R13']);
  // ---- estates
  const rb = (id: string, x: number, z: number, r: number, y: number, name: string, w = 9) => b.path({ kind: 'avenue', w, lanes: 1, speed: 9, oneway: true, closed: true, name }, [n(id + 'E', x + r, z, y), [x + r * .7, z - r * .7, y], n(id + 'N', x, z - r, y), [x - r * .7, z - r * .7, y], n(id + 'W', x - r, z, y), [x - r * .7, z + r * .7, y], n(id + 'S', x, z + r, y), [x + r * .7, z + r * .7, y]]);
  rb('E2', -760, 60, 17, 7, 'Permanent Roundabout');
  b.path({ ...AV, w: 13, lanes: 1, name: 'Conformity Avenue' }, ['R1', n('E1', -650, 40), 'E2E']); b.path({ ...AV, w: 13, lanes: 1, name: 'Conformity Avenue' }, ['E2W', n('E3', -900, 78), n('E4', -1022, 52)]);
  b.path({ ...ST, name: 'Perfect Crescent' }, ['E1', [-652, -52], n('E5', -694, -128), n('E6', -802, -152), n('E8', -920, -132), [-1006, -70], 'E4']);
  b.path({ ...ST, name: 'Covenant Crescent' }, ['E4', [-1026, 152], n('E9', -982, 236), n('E7', -900, 262), n('E10', -772, 244), [-686, 196], [-640, 120], 'E1']);
  b.path({ ...ST, name: 'Clubhouse Approach' }, ['E2N', n('CL', -760, 6)]);
  const cul = (from: string, x: number, z: number, name: string, id: string) => { b.path({ ...ST, w: 9, name }, [from, n(id, x, z)]); b.bulb(id, 12); };
  cul('E6', -794, -262, 'Setback Close', 'CD1'); cul('E8', -936, -258, 'Bylaw Close', 'CD2'); cul('E5', -672, -228, 'Easement Close', 'CD3'); cul('E9', -1076, 280, 'Variance Close', 'CD4'); cul('E10', -770, 152, 'Little Setback', 'CD5'); cul('E3', -898, 176, 'Precedent Place', 'CD6');
  b.path({ ...ST, name: 'Phase Two Way' }, ['R2', [-706, -318], n('PH1', -842, -350), n('PH2', -1012, -336)]); b.bulb('PH2', 13); cul('PH1', -850, -416, 'Phase Two (b)', 'CD7');
  // ---- downtown
  rb('D', -560, 800, 26, 6, "Founders' Roundabout", 11);
  b.path({ ...AV, w: 13, lanes: 1, name: 'After You Avenue' }, ['R15', n('D1', -556, 664, 6), 'DN']); b.path({ ...AV, w: 13, lanes: 1, name: 'After You Avenue' }, ['DS', n('D11', -560, 936, 6), n('D13', -560, 1024, 6)]); b.bulb('D13', 20);
  b.path({ ...AV, w: 12, lanes: 1, name: 'No, After You Avenue' }, ['DE', n('D5', -420, 800, 6), n('D6', -298, 796, 6), [-210, 768], n('WW2', -132, 800, 5)]); b.path({ ...AV, w: 12, lanes: 1, name: 'No, After You Avenue' }, ['DW', n('D7', -700, 800, 6), n('D8', -832, 788, 7)]);
  b.path({ ...ST, name: 'Precedence Street' }, [n('D4', -700, 664, 6), 'D1', n('D2', -420, 664, 6), n('D3', -300, 664, 6), 'R14']);
  b.path({ ...ST, name: 'Courtesy Street' }, ['D4', 'D7', n('D10', -700, 936, 6)]); b.path({ ...ST, name: 'Deference Street' }, ['D2', 'D5', n('RS', -420, 868, 6), n('D12', -420, 936, 6)]);
  b.path({ ...ST, name: 'Hesitation Street' }, ['D10', 'D11', 'D12', n('D9', -298, 924, 6), [-200, 952], n('WW3', -134, 905, 5)]);
  b.path({ ...ST, name: 'Cemetery Road' }, ['D10', [-716, 1036], 'D13']); b.path({ ...ST, name: 'Red Tape Row' }, ['D13', [-440, 1036], 'D12']);
  b.path({ ...ST, name: 'Yielding Lane' }, ['D8', [-912, 690], n('W1', -936, 566), [-934, 410], 'E7']); b.path({ ...ST, name: 'Pitch Lane' }, ['W1', [-800, 588], n('W2', -700, 590), 'R15']); b.path({ ...ST, name: 'Backdown Street' }, ['D8', [-838, 890], 'D10']);
  // ---- lake
  b.path({ ...ST, w: 12, name: 'Waiver Way' }, ['R13', [-104, 600], n('WW1', -124, 690), 'WW2', 'WW3']);
  b.path({ ...ST, name: 'Marina Parade' }, ['R12', [286, 424, 4.2], n('MA', 372, 431, 3.6), [452, 410, 4.4], [500, 340], 'R10']);
  b.path({ ...ST, name: 'East Shore Road' }, ['R10', [620, 318], n('S1', 700, 390), n('S2', 792, 545), n('S3', 802, 760), n('S4', 770, 960)]); b.bulb('S4', 14);
  b.path({ ...ST, name: 'Back Door Road' }, ['S2', n('S5', 948, 505), [1034, 350], n('T6', 1066, 118, 5)]);
  b.path({ ...DT, name: 'Hay There Track' }, ['S3', n('S6', 960, 812), [1040, 660], 'S5']);
  // ---- Too Much
  b.path({ ...AV, w: 14, lanes: 1, name: 'Browse Boulevard' }, ['R9', [612, 4, 5], n('T2', 730, -8, 5), n('T3', 862, -10, 5)]);
  b.path({ ...ST, name: 'Delivery Way' }, ['T3', n('T4', 864, -98, 5), [900, -118, 5], n('T5', 1040, -118, 5), [1066, -90, 5], n('T7', 1066, -10, 5), 'T6', [1040, 108, 5], [900, 108, 5], [866, 84, 5], 'T3']);
  b.path({ ...ST, name: 'Gravel Pit Lane' }, ['R7', n('H1', 632, -478, 13), n('H2', 760, -470, 14), n('H3', 772, -640, 14), n('I4', 756, -728, 13)]); b.path({ ...ST, name: 'Exit-ish' }, ['T5', [1086, -200], [1010, -330], 'H2']);
  // ---- Interstate 0
  b.path({ ...HW, name: 'Interstate 0' }, [n('IW', -1112, -470, 7), [-950, -470], n('I1', -650, -486), [-520, -540, 5], n('I2', -400, -626, 6), n('IA', -292, -692, 10.4), 'deck', n('K1W', -190, -722, 13), n('K1E', 190, -722, 13), n('IB', 292, -728, 10.4), 'ground', n('I3', 402, -734, 7.4), [560, -745], 'I4', [900, -706], n('IE', 1112, -700, 15)]);
  b.path({ kind: 'highway', w: 14, lanes: 1, speed: 24, name: 'Interstate Nought-and-a-Half' }, ['KR', [104, -520, 6], n('KF0', 90, -556, 8.6), 'deck', [68, -640, 17], n('KF1', 60, -700, 22), n('KF2', 60, -780, 22), [28, -872, 16.5], n('KF3', -50, -950, 9.4), 'ground', n('KN2', -128, -990, 6)]);
  { const r = 85, c = (a: number, y = 31): Pt => [Math.cos(a) * r, -720 + Math.sin(a) * r, y], P = Math.PI; b.path({ kind: 'highway', w: 13, lanes: 1, speed: 18, oneway: true, closed: true, name: 'The Loop Nobody Leaves' }, [n('KT', 0, -635, 31), 'deck', c(P / 4), n('KT2', 85, -720, 31), c(-P / 4), n('KT3', 0, -805, 31), c(-P * .75), n('KT4', -85, -720, 31), c(P * .75)]);
    b.path({ ...RP, name: 'Up, Probably' }, ['KF2', 'deck', [58, -812, 22.6], [30, -850, 24], [-24, -862, 25.5], [-86, -838, 27], [-122, -780, 28.5], [-126, -710, 30], [-100, -652, 31], [-52, -628, 31], 'KT']);
    b.path({ ...RP, w: 11, name: 'Junction Nought (Unfinished)' }, ['KT2', 'deck', [92, -760, 31.2], [112, -806, 32.4], n('KTX', 138, -842, 35)]); }
  b.path({ ...RP, name: 'Slip Road of the Damned' }, ['R4', [-290, -520, 6], [-282, -584, 8.4], n('KA', -266, -634, 10.8), 'deck', [-240, -686, 12.8], 'K1W']);
  b.path({ ...RP, name: 'Off-Ramp' }, ['K1E', 'deck', [240, -716, 12.6], [286, -680, 11.4], n('KB', 304, -630, 9.4), 'ground', [306, -540, 7], 'R6']);
  b.path({ ...RP, name: 'Loop Road' }, ['K1W', 'deck', [-236, -736, 12.8], [-272, -782, 11.6], n('KC', -264, -846, 9.8), 'ground', [-216, -930, 7.4], 'KN2']);
  b.path({ ...RP, name: 'Merge in Turn' }, ['KN', n('KNE', 140, -950, 7), [252, -900, 7], [318, -800, 7], 'I3']);
  b.path({ ...ST, name: 'Lay-by Lane' }, ['KN', 'KN2']);
  // ---- Layover
  b.path({ ...ST, w: 12, name: 'Departures' }, ['R3', [-506, -444, 7.4], n('LO1', -512, -482, 11.6), 'deck', n('LO2', -527, -578, 14.6), 'ground', n('L1', -596, -656, 22)]); b.path({ ...RP, name: 'Arrivals' }, ['I1', [-598, -506, 6.4], [-560, -548, 11], 'LO2']);
  b.path({ ...ST, w: 12, name: 'Taxiway to Nowhere' }, ['L1', n('L2', -690, -696, 22), n('L3', -830, -708, 22), [-960, -716, 22], n('L5', -1006, -780, 22), n('LA', -990, -850, 22)]); b.path({ ...ST, w: 12, name: 'Holding Pattern' }, ['L1', [-556, -750, 22], n('LB', -570, -850, 22)]);
  b.path({ kind: 'highway', w: 30, lanes: 1, speed: 40, name: 'Runway 09/Never' }, ['LA', 'LB']);
  // ---- forest and hills
  b.path({ ...DT, name: 'Lost Trail' }, ['KN2', [-260, -1024], [-400, -978], n('FO', -482, -900), 'LB']); b.path({ ...DT, name: 'Wrong Turn' }, ['KNE', [300, -1010], [450, -960], n('DH1', 590, -790, 12)]);
  b.path({ ...DT, w: 9, name: 'Tip Road' }, ['DH1', n('H4', 740, -802, 13), 'I4']); b.path({ ...DT, w: 10, name: 'Cathedral Way' }, ['H1', n('A0', 655, -540, 13), n('A1', 655, -575, 13)]);
  // spiral up the landfill (clockwise from the south-west foot), constant grade
  const spiral = (c: { x: number; z: number }, a0: number, turns: number, y0: number, y1: number, rOf: (y: number) => number, m: number) => { const o: Pt[] = []; for (let i = 1; i < m; i++) { const t = i / m, y = lerp(y0, y1, t), a = a0 + turns * Math.PI * 2 * t, r = rOf(y); o.push([c.x + Math.cos(a) * r, c.z + Math.sin(a) * r, y]); } return o; };
  b.path({ ...DT, w: 9, lin: true, name: 'Mount Regret Road' }, ['H4', ...spiral(MOUNT, 2.25, -.72, 13, 93, y => Math.max(39, mountR(y) + 1), 15), n('HT', MOUNT.x + 6, MOUNT.z + 4, 95)]);
  // downhill: long sweeps down the west face
  { const o: Pt[] = [n('DH0', MOUNT.x - 14, MOUNT.z - 2, 95)]; const m = 22; for (let i = 1; i < m; i++) { const t = i / m, y = lerp(93.5, 16, t), a = Math.PI * 1.0 + .16 + Math.sin(t * Math.PI * 5) * lerp(.55, .75, Math.min(1, t * 2.4)); const r = Math.max(39, mountR(y) + 1); o.push([MOUNT.x + Math.cos(a) * r, MOUNT.z + Math.sin(a) * r, y]); } b.path({ ...DT, w: 10, lin: true, name: 'The Downhill' }, [...o, [668, -850, 14], 'DH1']); } b.path({ ...DT, name: 'Summit' }, ['HT', 'DH0']);
  // quarry spiral
  b.path({ ...DT, w: 10, lin: true, name: 'Switchback' }, ['H3', ...spiral(QUARRY, 3.72, 1.42, 13.5, QUARRY.f + .4, y => QUARRY.rb - 6 + (QUARRY.r - QUARRY.rb + 2) * clamp((y - QUARRY.f) / (QUARRY.y - QUARRY.f)), 20), n('QB', QUARRY.x, QUARRY.z, QUARRY.f)]);
  // Mount Liability
  b.path({ ...ST, w: 8.5, lin: true, name: 'Queue Here' }, ['WW3', ...spiral(FALLS, 2.2, 1.62, 5.5, 41, y => 14 + (FALLS.r - 13) * (1 - Math.pow(clamp((y - FALLS.b) / (FALLS.y - FALLS.b)), .95)) , 22), n('FT', FALLS.x - 4, FALLS.z + 2, FALLS.y)]);
  // country
  b.path({ ...DT, name: 'Goose Lane' }, ['W2', [-690, 480], n('G1', -730, 420), [-850, 440], [-934, 480], 'W1']);
  b.path({ ...DT, name: 'Culvert Cut' }, ['SO1', [60, 260], n('CC', 120, 330), 'R12']);
  b.path({ ...DT, name: 'Site Access' }, ['N2', [-190, -260], n('WT', -130, -330), [-60, -400], 'R5']);
  b.path({ ...DT, name: 'Field Shortcut' }, ['R8', [430, -250], n('FS', 340, -190), 'N4']);
  b.path({ ...DT, name: 'Caravan Row' }, ['S1', [860, 330], n('CV', 930, 300), [1010, 280], 'T6']);
  // ---- drain edges + access ramps
  const D = b.drain; const near = (x: number, z: number) => { let k = 0, bd = 1e9; D.forEach((s, i) => { const d = Math.hypot(s.x - x, s.z - z); if (d < bd) { bd = d; k = i; } }); return k; };
  const acc = [[-640, 299, 1, 'dA', [-650, 345], 'R16'], [-262, 233, -1, 'dB', [-262, 200], 'yard'], [-170, 243, 1, 'dC', [-176, 290], 'SW3'], [52, 390, -1, 'dD', [90, 372], 'CC']] as [number, number, number, string, number[], string][];
  const cuts = [0, ...acc.map(a => near(a[0], a[1])), D.length - 1]; const ids = cuts.map(c => { b.nodes.push({ x: D[c].x, y: D[c].f, z: D[c].z }); return b.nodes.length - 1; });
  for (let i = 0; i < cuts.length - 1; i++) { const P = D.slice(cuts[i], cuts[i + 1] + 1).map(s => [s.x, s.f, s.z]); let len = 0; for (let k = 1; k < P.length; k++) len += Math.hypot(P[k][0] - P[k - 1][0], P[k][2] - P[k - 1][2]); b.edges.push({ a: ids[i], b: ids[i + 1], pts: P, width: 10, lanes: 1, speed: 14, kind: 'drain', deck: true, name: 'The Storm Drain', len }); }
  acc.forEach((a, i) => { const s = D[cuts[i + 1]], off = a[2] > 0 ? s.rr : -s.l; const P: number[][] = []; for (let k = 0; k <= 8; k++) { const o = off * 1.25 * k / 8, ao = Math.abs(o), y = ao < 5 ? s.f : lerp(s.f, s.r, clamp((ao - 5) / (Math.abs(off) - 5))); P.push([s.x + s.nx * o, y, s.z + s.nz * o]); } const top = P[8]; b.nodes.push({ x: top[0], y: top[1], z: top[2] }); const tn = b.nodes.length - 1; b.nid[a[3]] = tn; b.edges.push({ a: ids[i + 1], b: tn, pts: P, width: 10, lanes: 1, speed: 8, kind: 'drain', deck: true, name: 'Drain Access', len: Math.abs(off) * 1.25 }); });
  b.path({ ...DT, name: 'Drain Access', bridge: false }, ['dA', [-648, 366], 'R16']); b.path({ ...DT, name: 'Drain Access', bridge: false }, ['dC', [-190, 330], 'SW3']); b.path({ ...DT, name: 'Drain Access', bridge: false }, ['dD', 'CC']); b.path({ ...DT, name: 'Out the Back', bridge: false }, ['dB', [-300, 188, 5], [-352, 150, 5], 'GD']);
  // ---- roof route (downtown): up a helix, over the roofs
  { const cx = -388, cz = 874, r = 13, y0 = 6, y1 = 18, P: Pt[] = []; const m = 11; for (let i = 0; i <= m; i++) { const a = Math.PI - i / m * 2.5 * Math.PI; P.push([cx + Math.cos(a) * r, cz + Math.sin(a) * r, lerp(6.6, y1, i / m)]); }
    b.path({ kind: 'roof', w: 7.2, lanes: 1, speed: 8, name: 'The Way Up' }, ['RS', [-407, 869, 6.1], ...P, n('RP0', -368.5, cz + r, y1)]);
    const roof = (l: Pt[], name: string) => b.path({ kind: 'roof', w: 7.2, lanes: 1, speed: 10, name }, l), flat = (l: Pt[], name = 'Rooftop') => { for (const e of roof(l, name)) b.noMesh.add(e); };
    flat(['RP0', n('RF0', -345, 868, 18), n('RP0b', -368.5, 850, 18)]); roof(['RP0b', n('RP1a', -436.5, 850, 21)], 'Skybridge One'); flat(['RP1a', n('RF1', -462, 866, 21), n('RP1b', -462, 840.5, 21)]); roof(['RP1b', n('RP3a', -462, 771.5, 23)], 'Skybridge Two'); flat(['RP3a', n('RF3', -462, 742, 23), n('RP3b', -434.5, 738, 23)]); roof(['RP3b', n('RP4a', -387.5, 736, 16)], 'Skybridge Three (Downhill)'); flat(['RP4a', n('RF4', -360, 735, 16)]); }
}
