# Encosta o chão de satélite na face do muro do lote: os vértices rebaixados sob o lote que fazem divisa com o lado de fora
# formavam um serrilhado de vãos por onde se via o casco da piscina. uso: encosta.py entrada.glb saida.glb
import sys, json, struct, numpy as np
b = bytearray(open(sys.argv[1], 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); base = 28+n
AFUNDA, MEIO = 2.45, 29.9   # rebaixo usado no build e meia-largura do lote até o eixo do muro
def ac(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, t, a['count']*k, base + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
L0, L1 = np.array([-22.094, -36.054]), np.array([36.054, -22.094]); U = (L1-L0)/np.linalg.norm(L1-L0); W = np.array([-U[1], U[0]])
extra = []
for m in j['meshes']:
    for p in m['primitives']:
        if j['materials'][p['material']]['name'] != 'satelite': continue
        P = ac(p['attributes']['POSITION']); T = ac(p['attributes']['TEXCOORD_0']); I = ac(p['indices']).reshape(-1, 3).astype(int)
        X = np.c_[P[:, 0], -P[:, 2]].astype('f8'); S = np.c_[X @ U, X @ W]; M = np.abs(S).max(1) - MEIO
        af = M < .1                                        # rebaixados no build (inlot_m com 0,6 m de folga)
        A = np.c_[X, np.ones(len(X))]; perto = M < 40; K = np.linalg.lstsq(A[perto], T[perto], rcond=None)[0]; print('uv afim, erro', np.abs(A[perto] @ K - T[perto]).max())
        mist = af[I].any(1) & ~af[I].all(1); borda = np.zeros(len(P), bool); borda[I[mist].ravel()] = True; borda &= af
        # iguala cópias do mesmo vértice
        s = S.copy(); q = s[borda]; e = np.abs(q).argmax(1); r = np.arange(len(q)); q[r, e] = np.sign(q[r, e])*(MEIO+.02)
        o = 1-e; canto = np.abs(q[r, o]) > MEIO-1.1; q[r[canto], o[canto]] = np.sign(q[r[canto], o[canto]])*(MEIO+.02); s[borda] = q
        x = s @ np.stack([U, W]); P[borda, 0] = x[borda, 0]; P[borda, 2] = -x[borda, 1]; P[borda, 1] += AFUNDA
        T[borda] = (np.c_[x, np.ones(len(x))] @ K)[borda]
        # por dentro do muro o satélite não aparece: some com as faces que ligavam a borda ao fundo rebaixado
        d = af[I].all(1); I_ = ac(p['indices']).reshape(-1, 3); I_[d & borda[I].any(1)] = I_[d & borda[I].any(1)][:, :1]
        print('verts na divisa', borda.sum(), 'faces internas', (d & borda[I].any(1)).sum(), 'desloc máx', np.abs(s-S).max())
        # junto da piscina as células nem existem: estende a borda aberta da malha até o muro
        I = ac(p['indices']).reshape(-1, 3).astype(int); I = I[(I[:, 0] != I[:, 1])]; sn = np.c_[np.c_[P[:, 0], -P[:, 2]] @ U, np.c_[P[:, 0], -P[:, 2]] @ W]; Mn = np.abs(sn).max(1) - MEIO
        _, q = np.unique(np.round(P*500).astype('i8'), axis=0, return_inverse=True); q = q.ravel()
        E = np.r_[I[:, [0, 1]], I[:, [1, 2]], I[:, [2, 0]]]; k = np.sort(q[E], 1); _, inv, ct = np.unique(k, axis=0, return_inverse=True, return_counts=True)
        E = E[(ct[inv.ravel()] == 1) & (Mn[E].max(1) < 2.4) & (Mn[E].min(1) > -.5) & (Mn[E].max(1) > .05)]; print('bordas abertas', len(E))
        vs = np.unique(E); sp = sn[vs].copy(); e = np.abs(sp).argmax(1); r = np.arange(len(vs)); sp[r, e] = np.sign(sp[r, e])*(MEIO-.05); x = sp @ np.stack([U, W])
        NP = np.c_[x[:, 0], P[vs, 1], -x[:, 1]]; NT = np.c_[x, np.ones(len(x))] @ K; mp = {v: len(P)+k for k, v in enumerate(vs)}
        NI = np.array([t for u, v in E for t in ((v, u, mp[u]), (v, mp[u], mp[v]))]); extra.append((p, {'POSITION': np.r_[P, NP], 'TEXCOORD_0': np.r_[T, NT], 'NORMAL': np.r_[ac(p['attributes']['NORMAL']), ac(p['attributes']['NORMAL'])[vs]]}, np.r_[ac(p['indices']).reshape(-1, 3), NI].astype('<u4')))
        assert set(p['attributes']) == {'POSITION', 'TEXCOORD_0', 'NORMAL'}, p['attributes']
bin_ = bytearray(b[base:])
def novo(d, tgt, tipo, ct, mm=False):
    d = np.ascontiguousarray(d); bin_.extend(b'\0'*(-len(bin_) % 4)); j['bufferViews'].append({'buffer': 0, 'byteOffset': len(bin_), 'byteLength': d.nbytes, 'target': tgt}); bin_.extend(d.tobytes())
    a = {'bufferView': len(j['bufferViews'])-1, 'componentType': ct, 'count': d.size if tipo == 'SCALAR' else len(d), 'type': tipo}
    if mm: a['min'] = d.min(0).tolist(); a['max'] = d.max(0).tolist()
    j['accessors'].append(a); return len(j['accessors'])-1
for p, A_, I_ in extra:
    for k, v in A_.items(): p['attributes'][k] = novo(v.astype('<f4'), 34962, 'VEC%d' % v.shape[1], 5126, k == 'POSITION')
    p['indices'] = novo(I_.ravel(), 34963, 'SCALAR', 5125)
bin_.extend(b'\0'*(-len(bin_) % 4)); j['buffers'][0]['byteLength'] = len(bin_); js = json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(); js += b' '*(-len(js) % 4)
open(sys.argv[2], 'wb').write(struct.pack('<4sII', b'glTF', 2, 28+len(js)+len(bin_)) + struct.pack('<I4s', len(js), b'JSON') + js + struct.pack('<I4s', len(bin_), b'BIN\0') + bin_)
