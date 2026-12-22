# Denoise dos mapas de luz (.npy) com o OpenImageDenoise do Blender. As ilhas do UV viram "albedo" auxiliar, para uma peça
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
L = ctypes.CDLL(sys.argv[1]); GLB = sys.argv[2]
for f_, r_, a_ in (('oidnNewDevice', ctypes.c_void_p, None), ('oidnNewFilter', ctypes.c_void_p, [ctypes.c_void_p, ctypes.c_char_p]), ('oidnCommitDevice', None, [ctypes.c_void_p]),
    ('oidnSetSharedFilterImage', None, [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_void_p, ctypes.c_int] + [ctypes.c_size_t]*5), ('oidnSetFilterBool', None, [ctypes.c_void_p, ctypes.c_char_p, ctypes.c_bool]),
    ('oidnCommitFilter', None, [ctypes.c_void_p]), ('oidnExecuteFilter', None, [ctypes.c_void_p]), ('oidnGetDeviceError', None, [ctypes.c_void_p, ctypes.POINTER(ctypes.c_char_p)])):
    fn = getattr(L, f_); fn.restype = r_
    if a_: fn.argtypes = a_
dev = L.oidnNewDevice(1); L.oidnCommitDevice(dev); LB = {}
for f in sys.argv[3:]:
    a = np.load(f).astype('f4'); h = a.shape[0]; at = os.path.basename(f).split('-')[0]
    if at not in LB:
        lab = ilhas(GLB, at, h); l_ = lab.astype('f4'); K = np.ones((3, 3), 'u1')
        bom = (cv2.erode(l_, K) == l_) & (cv2.dilate(l_, K) == l_) & (lab > 0)   # miolo das ilhas: a borda (mistura no bake) repete o miolo
        b5 = (cv2.erode(l_, np.ones((5, 5), 'u1')) == l_) & (cv2.dilate(l_, np.ones((5, 5), 'u1')) == l_) & (lab > 0); t5 = np.bincount(lab[b5], minlength=lab.max()+1) > 40; bom &= b5 | ~t5[lab]   # ilhas largas: despreza 2 px de borda
        tem = np.zeros(lab.max()+1, bool); tem[np.unique(lab[bom])] = True; bom |= (lab > 0) & ~tem[lab]
        z_ = a.max(-1) <= 0; ac = np.bincount(lab[(lab > 0) & ~z_], minlength=lab.max()+1) > 0; bom &= ~(z_ & ac[lab])   # pixel não assado em ilha iluminada: usa o vizinho
        _, nx = cv2.distanceTransformWithLabels((~bom).astype('u1'), cv2.DIST_L2, 5, labelType=cv2.DIST_LABEL_PIXEL)
        yy, xx = np.nonzero(bom); tab = np.zeros((nx.max()+1, 2), 'i4'); tab[nx[yy, xx]] = np.c_[yy, xx]; pr = tab[nx]
        cor = np.random.default_rng(1).uniform(.05, .95, (lab.max()+1, 3)).astype('f4'); LB[at] = (pr, np.ascontiguousarray(cor[lab[pr[..., 0], pr[..., 1]]])); print(at, 'ilhas', lab.max(), 'ocupação', round((lab > 0).mean(), 3))
    pr, alb = LB[at]; ench = lambda q: np.ascontiguousarray(q[pr[..., 0], pr[..., 1]])
    a = ench(a); o = np.zeros_like(a); nor = np.zeros_like(a); nor[..., 2] = 1
    flt = L.oidnNewFilter(dev, b'RT'); L.oidnSetFilterBool(flt, b'hdr', True); L.oidnSetFilterBool(flt, b'cleanAux', True)
    for nm, buf in ((b'color', a), (b'albedo', alb), (b'normal', nor), (b'output', o)): L.oidnSetSharedFilterImage(flt, nm, buf.ctypes.data, 3, h, h, 0, 0, 0)
    L.oidnCommitFilter(flt); L.oidnExecuteFilter(flt); e = ctypes.c_char_p(); L.oidnGetDeviceError(dev, ctypes.byref(e))
    if e.value: print('ERRO', e.value); continue
    os.makedirs(os.path.dirname(f) + '/dn', exist_ok=True); np.save(os.path.dirname(f) + '/dn/' + os.path.basename(f), ench(o).astype('f2')); print('ok', f, flush=True)
