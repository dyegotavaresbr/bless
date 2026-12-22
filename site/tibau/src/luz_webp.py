# .npy (luz linear do Cycles) -> webp sRGB normalizado + luz.json com o ganho k de cada mapa
import numpy as np, json, glob, os, sys, cv2
from PIL import Image
S = '/tmp/claude-0/s/896661208227/scratchpad/'
DST = sys.argv[1]
os.makedirs(DST, exist_ok=True)
K = {}
def mascara(at, res):
    import struct
    b = open(S + 'bake/chale.glb', 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20+n]); d = b[28+n:]; m = np.zeros((res, res), np.uint8)
    def ac(i):
        a = j['accessors'][i]; v = j['bufferViews'][a['bufferView']]; t = np.dtype({5123: '<u2', 5125: '<u4', 5126: '<f4'}[a['componentType']]); k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3}[a['type']]
        return np.frombuffer(d, t, a['count']*k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    for nd in j['nodes']:
        if 'mesh' not in nd or nd.get('extras', {}).get('luz') != at: continue
        for p in j['meshes'][nd['mesh']]['primitives']:
            if j['materials'][p['material']]['name'] not in ('parede', 'forro', 'laje', 'porcelanato', 'piso', 'piso_garagem'): continue
            uv = ac(p['attributes']['TEXCOORD_1'])*res; ix = ac(p['indices']).astype(int).reshape(-1, 3); cv2.fillPoly(m, [np.round(uv[t]).astype('i4') for t in ix], 1); cv2.polylines(m, [np.round(uv[t]).astype('i4') for t in ix], True, 1, 3)
    return m.astype('f4')
for f in sorted(glob.glob(S + 'bake/dn/int[01]-*.npy') + [f for g in ('ca', 'cb', 'lote') for f in glob.glob(S + f'bake/dn/{g}-*.npy')]):
    c = os.path.basename(f)[:-4]
    a = np.load(f).astype('f4')
    if c.startswith('int'):   # paredes, forros e pisos claros: o verde do gramado rebatido volta ao neutro (só nas faces desses materiais)
        v = cv2.GaussianBlur(mascara(c[:4], a.shape[0]), (0, 0), 1.5)[..., None]; b = a.copy(); b[..., 1] = np.minimum(a[..., 1], (a[..., 0]*.5 + a[..., 2]*.5)*1.005)
        verde = a[..., 1:2] > (a[..., 0:1]*.5 + a[..., 2:3]*.5)*1.03; y = b @ np.array([.3, .59, .11], 'f4'); n = y[..., None]*np.array([1.04, 1., .91], 'f4'); t = np.clip((a[..., 1:2]/np.maximum(a[..., 0:1], 1e-6) - .97)/.08, 0, 1)
        b = b*(1-t) + n*t; a = a*(1-v) + np.where(a > 0, b, 0)*v
    m = a.max(-1); k = float(min(np.percentile(m[m > 0], 99.5), 4*np.percentile(m[m > 0], 95)))   # luminárias não roubam a escala das paredes
    x = np.clip(a / k, 0, 1)
    x = np.where(x <= .0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - .055)
    Image.fromarray((x * 255 + .5).astype('u1')).save(f'{DST}/luz-{c}.webp', quality=90, method=6)
    K[c] = round(k, 4); print(c, a.shape, K[c], os.path.getsize(f'{DST}/luz-{c}.webp'))
json.dump(K, open(f'{DST}/luz.json', 'w'))
