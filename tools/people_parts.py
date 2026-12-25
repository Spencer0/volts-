"""Turns the downloaded CC0 character packs into assets/people/parts.json (positions, normals, baked shade, two colour slots).
usage: python3 -I tools/people_parts.py <kenney mini-characters dir> <kaykit dungeon dir> <kaykit mini-game dir> <out.json>
Models are turned to face -Z. Every part keeps the pack's own measurements; the game fits them to each person."""
import base64, colorsys, json, os, struct, sys
import numpy as np
from PIL import Image
TY = {5126: np.float32, 5123: np.uint16, 5121: np.uint8, 5125: np.uint32}; CN = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}
def load(f):
    b = open(f, 'rb').read()
    if f.endswith('.glb'):
        n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); o = 20 + n; l = struct.unpack('<I', b[o:o + 4])[0]; return j, [b[o + 8:o + 8 + l]]
    j = json.loads(b); return j, [base64.b64decode(x['uri'].split(',', 1)[1]) if x['uri'].startswith('data:') else open(os.path.join(os.path.dirname(f), os.path.basename(x['uri'])), 'rb').read() for x in j['buffers']]
def acc(j, B, i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; o = v.get('byteOffset', 0) + a.get('byteOffset', 0); t = TY[a['componentType']]; c = CN[a['type']]; sz = np.dtype(t).itemsize * c; st = v.get('byteStride', 0) or sz; b = B[v.get('buffer', 0)]
    return np.array([np.frombuffer(b, t, c, o + k * st) for k in range(a['count'])])
def comps(P, I):
    ident = {}; rep = [ident.setdefault(tuple(np.round(q, 4)), k) for k, q in enumerate(P)]; par = list(range(len(P)))
    def fd(x):
        while par[x] != x: par[x] = par[par[x]]; x = par[x]
        return x
    for t in I:
        a, b, c = [fd(rep[x]) for x in t]; par[fd(b)] = a; par[fd(c)] = fd(a)
    out = {}
    for t in I: out.setdefault(fd(rep[t[0]]), []).append(t)
    return [np.array(x) for x in out.values()]
OUT = {}
def put(name, P, N, C, T, slots):
    """C = shade 0..2 per vertex, slots = 0/1 per vertex"""
    V, inv = np.unique(np.concatenate([np.round(P, 4), np.round(N, 2), np.round(C[:, None], 2), slots[:, None]], 1)[T.reshape(-1)], axis=0, return_inverse=True)
    p = V[:, :3] * [-1, 1, -1]; n = V[:, 3:6] * [-1, 1, -1]; lo = p.min(0); hi = p.max(0); q = np.round((p - lo) / np.maximum(hi - lo, 1e-6) * 65535).astype('<u2'); nn = np.clip(np.round(n * 127), -127, 127).astype('i1'); e = np.stack([np.clip(np.round(V[:, 6] * 127), 0, 255), V[:, 7]], 1).astype('u1'); ix = inv.reshape(-1).astype('<u2')
    OUT[name] = dict(lo=[round(float(x), 4) for x in lo], hi=[round(float(x), 4) for x in hi], n=len(V), t=len(ix) // 3, d=base64.b64encode(q.tobytes() + nn.tobytes() + e.tobytes() + ix.tobytes()).decode()); print(name, len(V), len(ix) // 3, OUT[name]['lo'], OUT[name]['hi'])
def mini(root, model, want):
    im = np.array(Image.open(root + '/Textures/colormap.png').convert('RGB')) / 255; j, B = load(root + '/character-%s.glb' % model); found = []
    for n in j['nodes']:
        if 'mesh' not in n: continue
        sk = [j['nodes'][k]['name'] for k in j['skins'][n['skin']]['joints']]
        for p in j['meshes'][n['mesh']]['primitives']:
            A = p['attributes']; P, N, U, J, W = [acc(j, B, A[k]) for k in ('POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0')]; I = acc(j, B, p['indices']).reshape(-1, 3)
            for T in comps(P, I):
                v = T[0][0]; found.append((sk[J[v][W[v].argmax()]], len(T), P[T.reshape(-1)].min(0), T, P, N, U))
    for name, bone, tris, test in want:
        for b, t, lo, T, P, N, U in found:
            if b == bone and t == tris and test(lo):
                rgb = im[(U[:, 1] % 1 * 511).round().astype(int), (U[:, 0] % 1 * 511).round().astype(int)]; col = np.round(U[:, 0] % 1 * 16 - .5).astype(int) * 100 + np.round(U[:, 1] % 1 * 4 - .5).astype(int); L = rgb @ [.3, .59, .11]; used = np.unique(T); cells, cnt = np.unique(col[used], return_counts=True); order = cells[np.argsort(-cnt)]; s = np.zeros(len(P)); c = np.ones(len(P))
                for k, ce in enumerate(order[:2]):
                    m = np.isin(col, [ce]) & np.isin(np.arange(len(P)), used); s[m] = k; c[m] = L[m] / L[m].mean()
                print('   cells', name, [(int(a), int(b)) for a, b in zip(cells, cnt)]); put(name, P, N, c, T, s); break
        else: raise SystemExit('missing ' + name)
def kay(f, want):
    j, B = load(f)
    for name, node, mat, test in want:
        n = next(x for x in j['nodes'] if x['name'] == node); Ps = []; Ns = []; Ts = []; o = 0; S = []
        for p in j['meshes'][n['mesh']]['primitives']:
            m = j['materials'][p['material']]['name']
            if m not in mat: continue
            P = acc(j, B, p['attributes']['POSITION']); N = acc(j, B, p['attributes']['NORMAL']); I = acc(j, B, p['indices']).reshape(-1, 3)
            if test: I = I[[test(P[t].mean(0)) for t in I]]
            Ps.append(P); Ns.append(N); Ts.append(I + o); S.append(np.full(len(P), mat.index(m))); o += len(P)
        P = np.concatenate(Ps); N = np.concatenate(Ns); put(name, P, N, np.ones(len(P)), np.concatenate(Ts), np.concatenate(S))
a, d, g, out = sys.argv[1:5]; any_ = lambda lo: True; hi_ = lambda lo: lo[0] >= 0; lo_ = lambda lo: lo[0] < 0; r = os.path.join(a, 'Models/GLB format')
mini(r, 'male-b', [('m_head', 'head', 76, any_), ('m_ear', 'head', 24, hi_), ('m_eye', 'head', 6, hi_), ('m_torso', 'torso', 22, any_), ('m_belt', 'torso', 28, any_), ('m_sleeve', 'arm-left', 22, any_), ('m_cuff', 'arm-left', 28, any_), ('m_hand', 'arm-left', 30, any_), ('m_leg', 'leg-left', 38, any_), ('m_turn', 'leg-left', 28, any_), ('m_shoe', 'leg-left', 54, any_)])
mini(r, 'female-d', [('m_eyef', 'head', 6, hi_), ('m_long', 'arm-left', 60, any_), ('m_skirt', 'torso', 28, any_)])
c = os.path.join(d, 'Models/Characters/gltf'); G = lambda n: os.path.join(g, 'Models/Characters/%s/gltf/character_%s.gltf' % (n, n.lower()))
kay(os.path.join(c, 'character_rogue.gltf'), [('k_head', 'character_rogueHead', ['PinkLight'], None), ('k_eye', 'character_rogueHead', ['Black'], lambda q: q[0] > 0)])
kay(G('Bear'), [('k_body', 'character_bear', ['BrownDark'], None), ('k_arm', 'character_bearArmLeft', ['BrownDark'], None)])
json.dump(OUT, open(out, 'w'), separators=(',', ':')); print('bytes', os.path.getsize(out))
