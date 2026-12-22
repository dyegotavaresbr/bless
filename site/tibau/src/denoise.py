# Denoise dos mapas de luz (.npy) com o OpenImageDenoise do Blender. A luz é filtrada sem a cor (bake/cor), que volta intacta no fim. As ilhas do UV viram "albedo" auxiliar, para uma peça
# não manchar a vizinha no atlas; fora das ilhas repete o pixel mais próximo. uso: denoise.py <lib OIDN> <glb> <npys...>
import ctypes, numpy as np, sys, os, cv2, json, struct
def ilhas(glb, at, res):
    b = open(glb, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); d = b[28+n:]; lab = np.zeros((res, res), np.int32); k0 = 1
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5121: 'u1', 5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(d, t, a['count']*k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    for nd in j['nodes']:
        if 'mesh' not in nd or nd.get('extras', {}).get('luz') != at: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            uv = ac(p['attributes']['TEXCOORD_1']); ix = ac(p['indices']).astype(int).reshape(-1, 3)
            _, q = np.unique(np.round(uv*65536).astype('i8') @ np.array([1 << 20, 1]), return_inverse=True); q = q.ravel(); t = q[ix]; m = q.max()+1
            _, c = connected_components(coo_matrix((np.ones(len(t)*2), (np.r_[t[:, 0], t[:, 1]], np.r_[t[:, 1], t[:, 2]])), shape=(m, m)), directed=False)
            pts = np.round((uv[ix]*res - .5)*16).astype('i4')
            for f in range(len(ix)): cv2.fillConvexPoly(lab, pts[f], int(k0 + c[t[f, 0]]), lineType=8, shift=4)
            k0 += c.max()+1
    return lab
L = ctypes.CDLL(sys.argv[1]); GLB = sys.argv[2]; CORES = '/tmp/claude-0/s/896661208227/scratchpad/bake/cor'
for f_, r_, a_ in (('oidnNewDevice', ctypes.c_void_p, None), ('oidnNewFilter', ctypes.c_void_p, [ctypes.c_void_p, ctypes.c_char_p]), ('oidnCommitDevice', None, [ctypes.c_void_p]),
    ('oidnSetSharedFilterImage', None, [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_int] + [ctypes.c_size_t]*5), ('oidnSetFilterBool', None, [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]),
    ('oidnCommitFilter', None, [ctypes.c_void_p]), ('oidnExecuteFilter', None, [ctypes.c_void_p]), ('oidnGetDeviceError', None, [ctypes.c_void_p, ctypes.POINTER(ctypes.c_char_p)])):
    fn = getattr(L, f_); fn.restype = r_
    if a_: fn.argtypes = a_
dev = L.oidnNewDevice(1); L.oidnCommitDevice(dev); LB = {}; LAB = {}
def prox(m):   # índice do pixel válido mais próximo
    _, nx = cv2.distanceTransformWithLabels((~m).astype('u1'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL); yy, xx = np.nonzero(m); t = np.zeros((nx.max()+1, 2), 'i4'); t[nx[yy, xx]] = np.c_[yy, xx]; return t[nx]
for f in sys.argv[3:]:
    a = np.load(f).astype('f4'); h = a.shape[0]; at = os.path.basename(f).split('-')[0]; D = os.path.dirname(f)
    if at not in LB:
        lab = ilhas(GLB, at, h); C = CORES; alb = np.load(f'{C}/{at}.npy').astype('f4'); cob = np.load(f'{C}/{at}-cob.npy') & (lab > 0)
        # ilhas finas (menos de ~10 px): a luz é difundida só dentro da própria ilha
        ig = lambda y, x: (lab == np.roll(lab, (y, x), (0, 1))) & cob & np.roll(cob, (y, x), (0, 1))
        V = [(y, x, ig(y, x)[..., None].astype('f4')) for y, x in ((0, 1), (0, -1), (1, 0), (-1, 0))]
        meio = np.minimum(*[cv2.erode(np.where(cob, lab, 0).astype('f4'), np.ones(k, 'u1')) for k in ((11, 11), (11, 11))]) == lab; larga = np.bincount(lab[meio & cob], minlength=lab.max()+1) > 0
        fina = (cob & ~larga[lab])[..., None].astype('f4'); cr = np.random.default_rng(1).uniform(.05, .95, (lab.max()+1, 3)).astype('f4'); pr = prox(cob); aux = np.ascontiguousarray(cr[lab[pr[..., 0], pr[..., 1]]])
        LAB[at] = lab; LB[at] = (cob, alb, V, fina, pr, aux); print(at, 'ilhas', lab.max(), 'coberto', round(cob.mean(), 3), 'fino', round(fina.mean(), 3), flush=True)
    cob, alb, V, fina, pr, aux = LB[at]; m = cob[..., None].astype('f4'); al = np.maximum(alb, .02); lz = a/al*m
    # faces escondidas dentro de outras peças têm luz zero e aparecem como risco preto nas frestas: recebem a luz visível mais próxima da mesma ilha (ou a mediana)
    ref = f'{D}/{at}-dia.npy' if at.startswith('int') else f'{D}/{at}-17h.npy'   # mapa de dia que diz o que está escondido
    if os.path.exists(ref):
        dia = np.load(ref).astype('f4')/al; lab_ = LAB[at]; oc = cob & (dia.mean(-1) < 2e-3)
        fe = cv2.morphologyEx(oc.astype('u1'), cv2.MORPH_CLOSE, np.ones((5, 5), 'u1')) > 0; di = cv2.dilate(fe.astype('u1'), np.ones((5, 5), 'u1')) > 0; oc = cob & di
        vi = cob & ~oc; so = np.bincount(lab_[vi], minlength=lab_.max()+1) == 0; oc &= ~so[lab_] | (cob & (dia.mean(-1) < 2e-3)); vi = cob & ~oc   # ilha fina toda na borda: fica como estava
        vo = vi & (cv2.morphologyEx(vi.astype('u1'), cv2.MORPH_OPEN, np.ones((7, 7), 'u1')) > 0); tem = np.bincount(lab_[vo], minlength=lab_.max()+1) > 0   # farelos visíveis no meio do escondido não contam
        perto = cv2.dilate(oc.astype('u1'), np.ones((9, 9), 'u1')) > 0; fa = vi & ~vo & tem[lab_] & perto; oc |= fa; vi &= ~fa
        vf = vi[..., None].astype('f4'); num, den = lz*vf, vf.copy()   # média só dentro da própria ilha
        for _ in range(30):
            a_, b_ = num.copy(), den.copy()
            for y, x, v in V: a_ += np.roll(num, (y, x), (0, 1))*v; b_ += np.roll(den, (y, x), (0, 1))*v
            num, den = a_/5, b_/5
        sv_ = num/np.maximum(den, 1e-9)
        from scipy.ndimage import median as medl; ly = lz.mean(-1); mi = np.nan_to_num(medl(ly, np.where(vi, lab_, -1), np.arange(lab_.max()+1)), nan=0.)   # fita de LED atrás do painel não vaza: teto na mediana da ilha
        sv_ *= np.minimum(1, 1.15*mi[lab_]/np.maximum(sv_.mean(-1), 1e-6))[..., None]
        q = prox(vi); med = np.median(lz[vi], 0)*.5; cheio = np.where((lab_[q[..., 0], q[..., 1]] == lab_)[..., None], sv_[q[..., 0], q[..., 1]], med); lz = np.where(oc[..., None], cheio, lz); print('escondido', round(oc.mean(), 3))
    def difunde(q, n, peso):
        for _ in range(n):
            s_, w_ = q.copy(), np.ones_like(m)
            for y, x, v in V: s_ += np.roll(q, (y, x), (0, 1))*v; w_ += v
            q = q*(1-peso) + s_/w_*peso
        return q
    # fora das ilhas: luz já suavizada (repetir pixel ruidoso criaria riscos), com a borda da ilha mais próxima
    sv = difunde(lz, 24, 1.); fo = sv[pr[..., 0], pr[..., 1]]; e = np.ascontiguousarray(np.where(cob[..., None], lz, fo)); o = np.zeros_like(e); nor = np.zeros_like(e); nor[..., 2] = 1
    flt = L.oidnNewFilter(dev, b'RT'); L.oidnSetFilterBool(flt, b'hdr', True); L.oidnSetFilterBool(flt, b'cleanAux', True)
    for nm, buf in ((b'color', e), (b'albedo', aux), (b'normal', nor), (b'output', o)): L.oidnSetSharedFilterImage(flt, nm, buf.ctypes.data, 3, h, h, 0, 0, 0)
    L.oidnCommitFilter(flt); L.oidnExecuteFilter(flt); er = ctypes.c_char_p(); L.oidnGetDeviceError(dev, ctypes.byref(er))
    if er.value: print('ERRO', er.value); continue
    o = o*(1-fina) + difunde(lz*fina, 160, fina)*fina; r = (o*al*m)[pr[..., 0], pr[..., 1]]
    os.makedirs(D + '/dn', exist_ok=True); np.save(D + '/dn/' + os.path.basename(f), r.astype('f2')); print('ok', f, flush=True)
