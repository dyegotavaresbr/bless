# Mar contínuo nas imagens de satélite dos renders (mesma regra do shader do tour): as passagens do satélite deixam emendas retas na água.
import cv2, json, numpy as np
S = '/tmp/claude-0/s/896661208227/scratchpad/'
DEM = np.load(S + 'dem/dem.npy').astype('f4'); DJ = json.load(open(S + 'dem/dem.json')); DEM = cv2.blur(DEM, (5, 5))
ss = lambda a, b, v: (lambda t: t*t*(3-2*t))(np.clip((v-a)/(b-a), 0, 1))
rng = np.random.default_rng(3)
def nuv(x, y):  # manchas suaves, iguais nas duas imagens (coordenada do mundo)
    r = np.zeros(x.shape, 'f4')
    for k, (fx, fy, p) in enumerate([(.0061, .0023, .4), (-.0032, .0071, 1.9), (.0117, .0094, 3.1), (.021, -.013, .7), (-.017, .026, 5.)]): r += np.sin(x*fx + y*fy + p + 1.7*np.sin(y*fx*.6 + p)).astype('f4')/(1+k*.5)
    return .5 + r/6
def faz(ent, sai, cu, cv, mpp, W):
    im = cv2.imread(S + 'sat/' + ent); n = im.shape[0]; k = W/n
    v, u = np.mgrid[0:n, 0:n].astype('f4'); x = ((u+.5)*k - cu)*mpp; y = (cv - (v+.5)*k)*mpp
    d = cv2.remap(DEM, DJ['cu'] + x/DJ['mpp'], DJ['cv'] - y/DJ['mpp'], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
    L = (im.astype('f4')/255)**2.2; B, G, R = L[..., 0], L[..., 1], L[..., 2]
    c = cv2.GaussianBlur(1 - R/np.maximum(.002, np.maximum(G, B)), (0, 0), 1.5)
    az = cv2.GaussianBlur(B/np.maximum(.002, G), (0, 0), 1.5); m = np.maximum(1 - ss(.2, 1., d), (1 - ss(7., 11., d))*ss(.5, .8, az))*ss(.04, .22, c); far = ss(700, 2600, np.hypot(x, y))[..., None]
    alvo = (np.array([.125, .115, .035])*(1-far) + np.array([.085, .055, .012])*far)*(.85 + .3*nuv(x, y))[..., None]/.62
    o = L*(1-m[..., None]) + alvo*m[..., None]
    cv2.imwrite(S + 'sat/' + sai, (np.clip(o, 0, 1)**(1/2.2)*255 + rng.uniform(0, 1, o.shape)).clip(0, 255).astype('u1'), [cv2.IMWRITE_JPEG_QUALITY, 92]); return m
s = json.load(open(S + 'sat/sat.json')); faz('z18h.jpg', 'z18m.jpg', s['cu'], s['cv'], s['mpp'], s['w'])
faz('z17c.jpg', 'z17m.jpg', 2768.6 + 37.5/1.1901, 2771.1 + 21.6/1.1901, 1.1901, 5376)
cv2.imwrite(S + 'c5.jpg', np.hstack([cv2.resize(cv2.imread(S + 'sat/' + f), (900, 900), interpolation=cv2.INTER_AREA) for f in ('z17m.jpg', 'z18m.jpg')]))
