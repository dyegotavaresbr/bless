# copas das árvores do bairro: núcleo + tufos de folhas; e a lista de árvores (raio, altura, cor quantizada)
import numpy as np, json, math
A = '/tmp/claude-0/s/896661208227/scratchpad/ativos/'; B = json.load(open(A+'bairro_in.json'))
def ico(n):
    t = (1+5**.5)/2; v = [(-1, t, 0), (1, t, 0), (-1, -t, 0), (1, -t, 0), (0, -1, t), (0, 1, t), (0, -1, -t), (0, 1, -t), (t, 0, -1), (t, 0, 1), (-t, 0, -1), (-t, 0, 1)]; v = [np.array(q)/np.linalg.norm(q) for q in v]
    f = [(0, 11, 5), (0, 5, 1), (0, 1, 7), (0, 7, 10), (0, 10, 11), (1, 5, 9), (5, 11, 4), (11, 10, 2), (10, 7, 6), (7, 1, 8), (3, 9, 4), (3, 4, 2), (3, 2, 6), (3, 6, 8), (3, 8, 9), (4, 9, 5), (2, 4, 11), (6, 2, 10), (8, 6, 7), (9, 8, 1)]
    for _ in range(n):
        c = {}; g = []
        def md(a, b):
            k = (min(a, b), max(a, b))
            if k not in c: q = v[a]+v[b]; v.append(q/np.linalg.norm(q)); c[k] = len(v)-1
            return c[k]
        for a, b, d in f: x, y, z = md(a, b), md(b, d), md(d, a); g += [(a, x, z), (b, y, x), (d, z, y), (x, y, z)]
        f = g
    return np.array(v), np.array(f)
def copa(nome, seed, sub, nt, tronco):
    r = np.random.default_rng(seed); v, f = ico(sub); dirs = r.normal(size=(9, 3)); dirs /= np.linalg.norm(dirs, axis=1)[:, None]; amp = r.uniform(.10, .24, 9)
    rad = lambda q: .80+sum(a*np.exp(-7*(1-q@d)) for a, d in zip(amp, dirs))
    ctr = np.array([0, 0, .62]); esc = np.array([1, 1, .42]); pos = lambda q: q*rad(q)[:, None]*esc+ctr
    V = [pos(v)]; N = [v*[1, 1, .8]+[0, 0, .35]]; h = V[0][:, 2]; C = [np.repeat((.42+.62*np.clip((h-.25)/.7, 0, 1))[:, None], 3, 1)*r.uniform(.85, 1.1, (len(v), 1))]; F = [f]; b = len(v)
    q = r.normal(size=(nt, 3)); q /= np.linalg.norm(q, axis=1)[:, None]; q[:, 2] = np.where(q[:, 2] < -.35, -q[:, 2], q[:, 2]); p = pos(q)*1.0
    for k in range(nt):                                  # tufos: triângulos tangentes e inclinados que quebram a silhueta
        n = q[k]; t = np.cross(n, r.normal(size=3)); t /= np.linalg.norm(t); w = np.cross(n, t); s = r.uniform(.10, .19); inc = n*r.uniform(-.2, .9)*s
        V.append(np.array([p[k]-t*s*.8, p[k]+t*s*.8, p[k]+w*s*1.1+inc])); N.append(np.repeat((n*[1, 1, .8]+[0, 0, .35])[None], 3, 0)); c = (.45+.70*np.clip((p[k][2]-.25)/.7, 0, 1))*r.uniform(.72, 1.35); C.append(np.array([[c*r.uniform(.95, 1.12), c, c*.85]]*3)); F.append(np.array([[b, b+1, b+2]])); b += 3
    if tronco:
        a = np.arange(5)*2*math.pi/5; T = [[math.cos(x)*.05, math.sin(x)*.05, z] for z in (0, .5) for x in a]; V.append(np.array(T)); N.append(np.array([[math.cos(x), math.sin(x), 0] for _ in (0, 1) for x in a])); C.append(np.full((10, 3), .5)*[1.2, .8, .7]); F.append(np.array([t for j in range(5) for t in ((b+j, b+(j+1) % 5, b+5+(j+1) % 5), (b+j, b+5+(j+1) % 5, b+5+j))])); b += 10
    N = np.concatenate(N); N /= np.linalg.norm(N, axis=1)[:, None]; np.savez(A+nome+'.npz', v=np.concatenate(V).astype('f4'), n=N.astype('f4'), c=np.concatenate(C).astype('f4'), f=np.concatenate(F).astype('i4')); print(nome, b, sum(len(x) for x in F))
for k in range(3): copa(f'copa_{k}', k+4, 2, 420, True)
copa('copa_3', 12, 1, 90, False); copa('copa_longe', 9, 1, 26, False)
import cv2, os
S = A+'../'; im = cv2.imread(S+'sat/z18h.jpg'); SAT = json.load(open(S+'sat/sat.json')); esc_ = im.shape[0]/SAT['h']; T, SH = math.radians(1.127), (-.375, -.425); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV)
def cor_em(X, Y):
    x, y = X*math.cos(T)-Y*math.sin(T)+SH[0], X*math.sin(T)+Y*math.cos(T)+SH[1]; u, v = int((SAT['cu']+x/SAT['mpp'])*esc_), int((SAT['cv']-y/SAT['mpp'])*esc_); return im[v-1:v+2, u-1:u+2].reshape(-1, 3).mean(0)[::-1], hsv[v, u]
def dentro(p, P):
    c = False; j = len(P)-1
    for i in range(len(P)):
        if (P[i][1] > p[1]) != (P[j][1] > p[1]) and p[0] < (P[j][0]-P[i][0])*(p[1]-P[i][1])/(P[j][1]-P[i][1])+P[i][0]: c = not c
        j = i
    return c
he, he2 = np.load(A+'he.npy'), np.load(A+'he2.npy')
def HE(x, y):
    g, o, s = (he2, 120, 2) if max(abs(x), abs(y)) < 118 else (he, 1000, 8); u, v = (x+o)/s, (y+o)/s; j, i = int(u), int(v); fx, fy = u-j, v-i; return float(g[i, j]*(1-fx)*(1-fy)+g[i, j+1]*fx*(1-fy)+g[i+1, j]*(1-fx)*fy+g[i+1, j+1]*fx*fy)
D = json.load(open(S+'bl3d/scene.json')); lote = np.array(D['outer'] if len(D['outer']) > 2 else D['lot']); cl = lote.mean(0); lote = cl+(lote-cl)*1.06; casas = [(np.array(c['p']), c['d']) for c in B['casas'] if c['d'] < 260]
r = np.random.default_rng(2); L = []; ocup = {}
for x, y, z, rr, cr, cg, cb in sorted(B['arv'], key=lambda q: -q[3]):
    R = max(1.5, min(4.6, rr*1.5))*r.uniform(.9, 1.15); k = (int(x//1.0), int(y//1.0))
    if any(math.hypot(x-a, y-b) < .62*(R+s) for i in range(-6, 7) for j in range(-6, 7) for a, b, s in ocup.get((k[0]+i, k[1]+j), ())): continue
    ocup.setdefault(k, []).append((x, y, R)); g = np.array([cr, cg, cb], float); g = g*.55+np.array([92, 118, 58])*.45; g *= 122/max(60, g.sum()/3)*.9; g = np.minimum(np.round(g/14)*14, 200)
    L.append([round(x, 1), round(y, 1), round(z, 2), round(R, 2), round(R*r.uniform(1.15, 1.5)+.5, 2), int(r.integers(3)), [int(v) for v in g]])
M = []                                                   # moitas da caatinga onde a imagem é escura/verde (perto do lote)
for _ in range(60000):
    a, d = r.uniform(0, 2*math.pi), 215*math.sqrt(r.uniform(0, 1)); x, y = d*math.cos(a), d*math.sin(a); c, h = cor_em(x, y)
    if len(M) >= 1500: break
    if not (h[2] < 132 or (32 < h[0] < 90 and h[1] > 50)) or h[2] < 40 or (h[1] < 45): continue
    if dentro((x, y), lote) or any(abs(P[:, 0].mean()-x) < 25 and dentro((x, y), P.mean(0)+(P-P.mean(0))*1.12) for P, _d in casas): continue
    R = r.uniform(.25, .75)*(1.35 if r.random() < .12 else 1); g = c*.5+np.array([98, 104, 62])*.5; g = np.minimum(np.round(g/14)*14, 160); M.append([round(x, 1), round(y, 1), round(HE(x, y)-.22, 2), round(R, 2), round(R*r.uniform(.9, 1.4), 2), 3, [int(v) for v in g]])
print('moitas', len(M)); L += M
json.dump(L, open(A+'arvores.json', 'w'), separators=(',', ':')); print('árvores', len(L), 'perto', sum(math.hypot(q[0], q[1]) < 260 for q in L), 'cores', len({tuple(q[6]) for q in L}))
