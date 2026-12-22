# Muro, borda da piscina e piso são blocos encostados: a face de encontro não recebe luz e aparecia como risco tracejado nas emendas.
# Remove essas faces; onde há degrau entre os blocos fica só a faixa exposta, com a luz da face que ela toca. uso: emendas.py entrada.glb saida.glb
import sys, json, struct, numpy as np
from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
b = bytearray(open(sys.argv[1], 'rb').read()); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); base = 28+n
def ac(i):
    a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
    return np.frombuffer(b, t, a['count']*k, base + v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
for nd in j['nodes']:
    if nd.get('extras', {}).get('luz') != 'lote' or 'mesh' not in nd: continue
    for p in j['meshes'][nd['mesh']]['primitives']:
        mt = j['materials'][p['material']]['name']
        if mt not in ('muro', 'borda', 'deck'): continue
        P, N, U, I = ac(p['attributes']['POSITION']), ac(p['attributes']['NORMAL']), ac(p['attributes']['TEXCOORD_1']), ac(p['indices']).reshape(-1, 3); T = I.astype(int); m = len(P)
        _, c = connected_components(coo_matrix((np.ones(len(T)*2), (np.r_[T[:, 0], T[:, 1]], np.r_[T[:, 1], T[:, 2]])), shape=(m, m)), directed=False)
        ct = np.bincount(c[T[:, 0]], minlength=c.max()+1); od = np.argsort(c, kind='stable'); li = np.searchsorted(c[od], np.arange(c.max()+2)); V = [od[li[k]:li[k+1]] for k in range(c.max()+1)]
        G = {}
        for k in range(len(V)):
            vs = V[k]
            if ct[k] != 2 or len(vs) != 4 or abs(N[vs[0], 1]) > .2: continue
            xz = np.unique(np.round(P[vs][:, [0, 2]]*200).astype(int), axis=0)
            if len(xz) == 2: G.setdefault(tuple(xz.ravel()), []).append(k)
        fora = set(); faixa = 0
        topo = [k for k in range(len(V)) if (N[V[k][0], 1] > .9 if mt != 'muro' else abs(N[V[k][0], 1]) < .2)]; viz = np.concatenate([V[k] for k in topo])
        for L in G.values():
            if len(L) != 2 or N[V[L[0]][0]] @ N[V[L[1]][0]] > -.9: continue
            h = [P[V[k], 1].max() for k in L]; a, z = (L[0], L[1]) if h[0] >= h[1] else (L[1], L[0]); fora.add(z); lim = min(h)
            if abs(h[0]-h[1]) < 5e-4: fora.add(a); continue
            vs = V[a]; mid = (P[vs, 1].max()+P[vs, 1].min())/2; al = vs[P[vs, 1] > mid]; bx = vs[P[vs, 1] <= mid]; P[bx, 1] = np.maximum(P[bx, 1], lim); cand = viz[(c[viz] != a) & (c[viz] != z)]; faixa += 1
            for v in al:
                q = cand[((P[cand]-P[v])**2).sum(1).argmin()]; ce = U[V[c[q]]].mean(0); U[v] = U[q] + (ce-U[q])*.06
            for v in bx: U[v] = U[al[((P[al][:, [0, 2]]-P[v][[0, 2]])**2).sum(1).argmin()]]
        s = np.isin(c[T[:, 0]], list(fora)); I[s] = I[s][:, :1]; print(mt, 'faces', len(V), 'pares', len(G), 'removidas', len(fora), 'faixas', faixa)
open(sys.argv[2], 'wb').write(b)
