# Ilhas do UV de luz mais finas que ~3 px do mapa não recebem amostra confiável no bake (frisos pretos ou da cor da vizinha).
# Aqui elas passam a apontar para a luz da face vizinha mais próxima do mesmo material. uso: uvfino.py entrada.glb saida.glb [res]
import sys, json, struct, numpy as np, cv2
from scipy.spatial import cKDTree; from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
ent, sai = sys.argv[1:3]; RES = int(sys.argv[3]) if len(sys.argv) > 3 else 2048
b = bytearray(open(ent, 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); base = 28+n
def ac(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, t, a['count']*k, base + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
CD = '/tmp/claude-0/s/896661208227/scratchpad/bake/cor/'; COB = lambda at: np.load(CD + at + '-cob.npy')   # pixels de fato assados
P = {}; feito = set()
for nd in j['nodes']:
    if 'mesh' in nd and nd.get('extras', {}).get('luz'):
        for p in j['meshes'][nd['mesh']]['primitives']:
            if 'TEXCOORD_1' in p['attributes'] and p['attributes']['TEXCOORD_1'] not in feito: feito.add(p['attributes']['TEXCOORD_1']); P.setdefault(nd['extras']['luz'], []).append(p)
for at, L in P.items():
    lab = np.zeros((RES, RES), 'i4'); k0 = 1; D = []
    for p in L:
        uv = ac(p['attributes']['TEXCOORD_1']); ix = ac(p['indices']).astype(int).reshape(-1, 3)
        _, q = np.unique(np.round(uv*65536).astype('i8') @ np.array([1 << 20, 1]), return_inverse=True); q = q.ravel(); t = q[ix]; m = q.max()+1
        _, c = connected_components(coo_matrix((np.ones(len(t)*2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(m, m)), directed=False)
        pts = np.round((uv[ix]*RES - .5)*16).astype('i4')
        for f in range(len(ix)): cv2.fillConvexPoly(lab, pts[f], int(k0 + c[t[f, 0]]), lineType=8, shift=4)
        D.append((p, uv, ix, k0 + c[q])); k0 += c.max()+1
    l16 = lab.astype('f4'); K = np.ones((3, 3), 'u1'); bom = (cv2.erode(l16, K) == l16) & (cv2.dilate(l16, K) == l16) & (lab > 0)   # 3x3 inteiro na mesma ilha
    # largura real da ilha em px = área / maior extensão (o preenchimento engorda a borda, não serve para medir)
    ar = np.zeros(k0); mn = np.full((k0, 2), 9.); mx = np.full((k0, 2), -9.)
    for p, uv, ix, isl in D:
        T = uv[ix].astype('f8'); e1, e2 = T[:, 1]-T[:, 0], T[:, 2]-T[:, 0]; np.add.at(ar, isl[ix[:, 0]], np.abs(e1[:, 0]*e2[:, 1]-e1[:, 1]*e2[:, 0])/2); np.minimum.at(mn, isl, uv); np.maximum.at(mx, isl, uv)
    larg = ar*RES/np.maximum((mx-mn).max(1), 1e-9); conf = np.zeros(k0, bool); conf[np.unique(lab[bom | (COB(at) & (lab > 0))])] = True; conf &= larg >= 1.1
    for f in sys.argv[4:]:   # mapas prontos: não copiar de face escondida (preta)
        if at+'-' in f: a_ = np.load(f).astype('f4').max(-1); bom &= a_ > .004*np.percentile(a_, 99)
    conf[0] = False
    mud = tot = 0
    for p, uv, ix, isl in D:
        pos = ac(p['attributes']['POSITION']); nor = ac(p['attributes']['NORMAL']); it = isl[ix[:, 0]]; tc = np.nonzero(conf[it])[0]; tot += len(ix); fino = np.unique(it[~conf[it]])
        if not len(fino) or not len(tc): continue
        S = []
        for g in (2, 6, 14):
            w = np.array([(a, c_, g-a-c_) for a in range(g+1) for c_ in range(g+1-a)], 'f4'); w = (w + .15)/(g + .45); S.append(w)
        W = np.concatenate(S); T = ix[tc]
        if len(T)*len(W) > 4e6: W = S[0] if len(T)*len(S[1]) > 4e6 else S[1]
        su = np.einsum('kw,twd->tkd', W, uv[T]).reshape(-1, 2); sp = np.einsum('kw,twd->tkd', W, pos[T]).reshape(-1, 3); sn = np.repeat(nor[T[:, 0]], len(W), 0); si = np.repeat(it[tc], len(W))
        px = np.clip((su*RES).astype(int), 0, RES-1); ok = bom[px[:, 1], px[:, 0]] & (lab[px[:, 1], px[:, 0]] == si); su, sp, sn, si = su[ok], sp[ok], sn[ok], si[ok]
        if not len(su): continue
        kd = cKDTree(sp); ns = np.zeros((len(fino)), int); mp = np.full(k0, -1); mp[fino] = np.arange(len(fino)); tf = mp[it]; novo = uv.copy()
        ordem = np.argsort(tf, kind='stable'); lim = np.searchsorted(tf[ordem], np.arange(len(fino)+1))
        for k in range(len(fino)):
            fs = ordem[lim[k]:lim[k+1]]; vs = np.unique(ix[fs]); ce = pos[vs].mean(0); nm = nor[vs].mean(0)
            d, i = kd.query(np.vstack([ce, pos[vs][:6]]), k=min(24, len(sp))); d, i = np.atleast_2d(d).ravel(), np.atleast_2d(i).ravel(); s = d*(1 + .8*(1 - sn[i] @ nm)) + .015*(1 - sn[i] @ nm); q = s.argmin()
            if d[q] > .6: continue
            al = np.nonzero(si == si[i[q]])[0]; dd = ((pos[vs][:, None] - sp[al][None])**2).sum(-1) if len(al)*len(vs) < 3e6 else None
            novo[vs] = su[al[dd.argmin(1)]] if dd is not None else su[i[q]]; mud += len(fs)
        a = j['accessors'][p['attributes']['TEXCOORD_1']]; v = j['bufferViews'][a['bufferView']]; o = base + v.get('byteOffset', 0) + a.get('byteOffset', 0); r = novo.astype('<f4').tobytes()
        pend = globals().setdefault('PEND', []); pend.append((o, r))
    print(at, 'ilhas', k0-1, 'finas', int((~conf[1:]).sum()), 'triângulos refeitos', mud, '/', tot, flush=True)
b2 = bytearray(bytes(b))
for o, r in PEND: b2[o:o+len(r)] = r
open(sai, 'wb').write(b2)
