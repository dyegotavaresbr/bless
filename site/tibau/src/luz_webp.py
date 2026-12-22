# .npy (luz linear do Cycles) -> webp sRGB normalizado + luz.json com o ganho k de cada mapa
import numpy as np, json, glob, os, sys
from PIL import Image
S = '/tmp/claude-0/s/896661208227/scratchpad/'
DST = sys.argv[1]
os.makedirs(DST, exist_ok=True)
K = {}
for f in sorted(glob.glob(S + 'bake/dn/int[01]-*.npy') + [f for g in ('ca', 'cb', 'lote') for f in glob.glob(S + f'bake/dn/{g}-*.npy')]):
    c = os.path.basename(f)[:-4]
    a = np.load(f).astype('f4')
    if c.startswith('int'):   # o verde do gramado rebatido nas paredes claras (garagem) volta ao neutro; plantas e estofados ficam
        mx = a.max(-1); sat = (mx - a.min(-1)) / np.maximum(mx, 1e-6); g = a[..., 1]; v = np.clip((g - np.maximum(a[..., 0], a[..., 2]) * .985) / np.maximum(g, 1e-6) * 40, 0, 1) * np.clip((.55 - sat) / .1, 0, 1)
        y = a @ np.array([.3, .59, .11], 'f4'); a = a * (1 - v[..., None]) + v[..., None] * y[..., None] * np.array([1.05, .99, .90], 'f4')
    m = a.max(-1); k = float(np.percentile(m[m > 0], 99.5))
    x = np.clip(a / k, 0, 1)
    x = np.where(x <= .0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - .055)
    Image.fromarray((x * 255 + .5).astype('u1')).save(f'{DST}/luz-{c}.webp', quality=90, method=6)
    K[c] = round(k, 4); print(c, a.shape, K[c], os.path.getsize(f'{DST}/luz-{c}.webp'))
json.dump(K, open(f'{DST}/luz.json', 'w'))
