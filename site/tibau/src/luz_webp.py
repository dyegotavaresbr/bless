# .npy (luz linear do Cycles) -> webp sRGB normalizado + luz.json com o ganho k de cada mapa
import numpy as np, json, glob, os, sys
from PIL import Image
S = '/tmp/claude-0/s/896661208227/scratchpad/'
DST = sys.argv[1]
os.makedirs(DST, exist_ok=True)
K = {}
for f in sorted(glob.glob(S + 'bl3d/bake/dn/*.npy') + glob.glob(S + 'bake/dn/int[01]-*.npy')):
    c = os.path.basename(f)[:-4]
    a = np.load(f).astype('f4')
    m = a.max(-1); k = float(np.percentile(m[m > 0], 99.5))
    x = np.clip(a / k, 0, 1)
    x = np.where(x <= .0031308, x * 12.92, 1.055 * np.power(x, 1 / 2.4) - .055)
    Image.fromarray((x * 255 + .5).astype('u1')).save(f'{DST}/luz-{c}.webp', quality=90, method=6)
    K[c] = round(k, 4); print(c, a.shape, K[c], os.path.getsize(f'{DST}/luz-{c}.webp'))
json.dump(K, open(f'{DST}/luz.json', 'w'))
