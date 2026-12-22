# entorno: pegadas reais (Overture/Google Open Buildings) + telhados achados no satélite -> ativos/bairro_in.json (coordenadas da cena)
# e o chão do satélite sem os telhados (que agora são 3D) -> sat/z18h.jpg.  rodar com ./ov/bin/python
import json, math, cv2, numpy as np
from shapely.geometry import Polygon, Point, MultiPolygon, box
from shapely.strtree import STRtree
S = '/tmp/claude-0/s/896661208227/scratchpad/'; SAT = json.load(open(S+'sat/sat.json')); im = cv2.imread(S+'sat/z18b.jpg'); H_, W_ = im.shape[:2]
CU, CV, M = SAT['cu'], SAT['cv'], SAT['mpp']; n = 2**18
def fr(lon, lat): return (lon+180)/360*n, (1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
cx, cy = map(int, fr(-37.25240031, -4.84146364)); r = 5
px = lambda lon, lat: tuple((a-b+r)*256 for a, b in zip(fr(lon, lat), (cx, cy)))
T, SH = math.radians(-1.127), (-.375, -.425)
def cena(p): x, y = (p[0]-CU)*M-SH[0], (CV-p[1])*M-SH[1]; return (x*math.cos(T)-y*math.sin(T), x*math.sin(T)+y*math.cos(T))
P = []
for b in json.load(open(S+'ov_building.json')):
    g = b['g']; 
    for q in ([g['coordinates']] if g['type'] == 'Polygon' else g['coordinates']): P.append(np.array([px(*v[:2]) for v in q[0]][:-1]))
# deslocamento global pegada x telhado: maximiza a vermelhidão/claridade dentro das pegadas
lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype('f4'); hsv = cv2.cvtColor(im, cv2.COLOR_BGR2HSV).astype('f4')
tel = ((hsv[..., 0] < 14) & (hsv[..., 1] > 105) & (hsv[..., 2] > 95)) | ((hsv[..., 1] < 62) & (hsv[..., 2] > 205)); tel = tel.astype('f4')
mk = np.zeros((H_, W_), 'u1'); [cv2.fillPoly(mk, [np.int32(np.round(p))], 1) for p in P]; mf = mk.astype('f4')
c0, c1 = 900, 2100; bs = (-1, 0, 0)
for dx in range(-9, 10):
    for dy in range(-9, 10):
        v = (tel[c0+dy:c1+dy, c0+dx:c1+dx]*mf[c0:c1, c0:c1]).sum()/mf[c0:c1, c0:c1].sum(); bs = max(bs, (v, dx, dy))
print('deslocamento px', bs, 'sem', (tel[c0:c1, c0:c1]*mf[c0:c1, c0:c1]).sum()/mf[c0:c1, c0:c1].sum()); dx, dy = bs[1:]
P = [p+[dx, dy] for p in P]
# refino por casa (±4 px)
R_ = []
for p in P:
    a, b = np.floor(p.min(0)-7).astype(int), np.ceil(p.max(0)+7).astype(int)
    if (a < 0).any() or b[0] >= W_ or b[1] >= H_: continue
    m = np.zeros((b[1]-a[1], b[0]-a[0]), 'f4'); cv2.fillPoly(m, [np.int32(np.round(p-a))], 1); t = tel[a[1]:b[1], a[0]:b[0]]; be = (-1, 0, 0)
    for ex in range(-4, 5):
        for ey in range(-4, 5): v = (np.roll(m, (ey, ex), (0, 1))*t).sum()/max(1, m.sum())-.006*math.hypot(ex, ey); be = max(be, (v, ex, ey))
    R_.append(p+([be[1], be[2]] if be[0] > .45 else [0, 0]))
Q = [Polygon(p).buffer(0) for p in R_]; Q = [q for q in Q if q.geom_type == 'Polygon' and q.area*M*M > 14]
arv = STRtree(Q); ext = 0
for b in SAT['b']:                                       # telhados sem pegada no Overture
    p = Polygon([(CU+x/M, CV-y/M) for x, y in b['p']]).buffer(0)
    if p.is_empty or p.geom_type != 'Polygon': continue
    A = p.area*M*M; rt = p.minimum_rotated_rectangle
    if not 45 < A < 700 or p.area/rt.area < .66: continue
    if sum(p.intersection(Q[i]).area for i in arv.query(p)) > .22*p.area: continue
    rt = rt.buffer(-.04*math.sqrt(rt.area), join_style=2); Q.append(rt); ext += 1
# telhados que ainda sobraram na imagem: segmenta por cor, separa os geminados (watershed) e aproxima por retângulo/polígono
ja = np.zeros((H_, W_), 'u1'); [cv2.fillPoly(ja, [np.int32(np.round(np.array(q.exterior.coords)))], 1) for q in Q]; ja = cv2.dilate(ja, np.ones((3, 3), 'u1'))
h_, s_, v_ = hsv[..., 0], hsv[..., 1], hsv[..., 2]; ker = np.ones((3, 3), 'u1'); res = 0
for cl, mm in (('t', ((h_ < 9.5) | (h_ > 174)) & (s_ > 118) & (v_ > 105)), ('l', ((s_ < 40) & (v_ > 212)) | ((s_ < 105) & (v_ > 236)))):
    mm = mm.astype('u1')*(1-ja); mm = cv2.morphologyEx(cv2.morphologyEx(mm, cv2.MORPH_CLOSE, ker), cv2.MORPH_OPEN, np.ones((5, 5), 'u1'))
    dt = cv2.distanceTransform(mm, cv2.DIST_L2, 5); pk = ((dt == cv2.dilate(dt, np.ones((13, 13)))) & (dt > 3.2)).astype('u1'); _, mar = cv2.connectedComponents(cv2.dilate(pk, ker)); mar = mar+1; mar[(mm == 0)] = 1; mar[(mm > 0) & (cv2.dilate(pk, ker) == 0)] = 0
    ws = cv2.watershed(im, mar.astype('i4')); ids = np.unique(ws); ob_ = __import__('scipy.ndimage', fromlist=['x']).find_objects(np.where(ws > 1, ws, 0))
    for k, sl in enumerate(ob_):
        if sl is None: continue
        c = (ws[sl] == k+1).astype('u1'); A = c.sum()*M*M
        if not 38 < A < 1100: continue
        ct = max(cv2.findContours(c, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)[0], key=cv2.contourArea)[:, 0]+[sl[1].start, sl[0].start]
        (rx, ry), (rw, rh), _a = cv2.minAreaRect(ct.astype('f4')); ret = c.sum()/max(1, (rw+1)*(rh+1))
        if min(rw, rh)*M < 4 or max(rw, rh)/max(1, min(rw, rh)) > 4.5 or ret < .62: continue
        pg = Polygon(cv2.boxPoints(((rx+.5, ry+.5), (rw+.4, rh+.4), _a))) if ret > .72 else Polygon(ct).simplify(2.2).buffer(0)
        if pg.geom_type == 'Polygon' and not pg.is_empty: Q.append(pg); res += 1
# vizinhos imediatos que a cor não separou: marcados à mão sobre a imagem (coordenadas do recorte de conferência)
MAO = [[(165,307),(197,299),(210,332),(176,343)],[(206,299),(233,290),(246,330),(216,342)],[(235,289),(262,281),(275,322),(248,330)],[(275,277),(306,267),(320,306),(288,318)],[(330,261),(355,252),(369,288),(342,297)],[(365,250),(393,240),(404,277),(378,288)],[(399,238),(428,227),(441,266),(412,276)],[(435,226),(463,216),(480,256),(446,268)],[(140,318),(161,312),(172,342),(150,356)],
 [(80,218),(98,206),(113,222),(95,236)],[(112,214),(131,203),(146,221),(127,234)],[(134,205),(156,197),(170,216),(147,229)],[(159,202),(178,192),(201,213),(181,226)],[(188,192),(206,181),(233,203),(214,218)],
 [(315,75),(357,59),(366,84),(323,98)],[(435,44),(460,34),(475,69),(447,77)],[(387,47),(400,41),(407,54),(394,61)],[(585,103),(597,97),(626,130),(612,141)],[(745,70),(760,63),(795,97),(782,105)],[(770,62),(785,55),(812,83),(800,92)],[(700,268),(752,250),(764,281),(712,298)],[(535,332),(600,310),(606,330),(545,356)]]
dp = lambda v: (int(CU)-300+v[0]/1.5, int(CV)-250+v[1]/1.5); MAOP = [Polygon([dp(v) for v in q]) for q in MAO]
Q = [q for q in Q if sum(q.intersection(m).area for m in MAOP) < .5*q.area and not q.contains(Point(dp((585, 448))))]+MAOP
def fina(q):
    c = np.array(q.minimum_rotated_rectangle.exterior.coords); a_, b_ = np.hypot(*(c[1]-c[0])), np.hypot(*(c[2]-c[1])); return max(a_, b_)/max(.01, min(a_, b_)) > 6
Q = [q for q in Q if not fina(q)]
print('achados na imagem', res)
# sem sobreposição: a maior fica
Q.sort(key=lambda q: -q.area); fim = []; arv = STRtree(Q); perdidas = set()
for i, q in enumerate(Q):
    d = q
    for j in arv.query(q):
        if j < i and j not in perdidas and Q[j].intersects(d): d = d.difference(Q[j].buffer(.12))
    if d.geom_type == 'MultiPolygon': d = max(d.geoms, key=lambda g: g.area)
    if d.is_empty or d.area*M*M < 14 or d.area < .45*q.area: perdidas.add(i); continue
    fim.append(Polygon(d.exterior).simplify(1.0))
D = json.load(open(S+'bl3d/scene.json')); lote = Polygon(D['outer'] if len(D['outer']) > 2 else D['lot']).buffer(2.5)
he, he2 = np.load(S+'ativos/he.npy'), np.load(S+'ativos/he2.npy')
def HE(x, y):
    g, o, s = (he2, 120, 2) if max(abs(x), abs(y)) < 118 else (he, 1000, 8); u, v = (x+o)/s, (y+o)/s; j, i = int(u), int(v); i = min(max(i, 0), g.shape[0]-2); j = min(max(j, 0), g.shape[1]-2); fx, fy = u-j, v-i
    return float(g[i, j]*(1-fx)*(1-fy)+g[i, j+1]*fx*(1-fy)+g[i+1, j]*(1-fx)*fy+g[i+1, j+1]*fx*fy)
rg = np.random.default_rng(5); out = []; masc = np.zeros((H_, W_), 'u1')
for q in fim:
    c = np.array(q.exterior.coords)[:-1]; w = [cena(v) for v in c]; pw = Polygon(w)
    if not pw.is_valid or pw.intersects(lote): continue
    if pw.exterior.is_ccw is False: w = w[::-1]
    m = np.zeros((H_, W_), 'u1') if False else None; a, b = np.floor(c.min(0)-2).astype(int), np.ceil(c.max(0)+2).astype(int); a = np.maximum(a, 0)
    k = np.zeros((b[1]-a[1], b[0]-a[0]), 'u1'); cv2.fillPoly(k, [np.int32(np.round(c-a))], 1); k2 = cv2.erode(k, np.ones((3, 3), 'u1')); k2 = k2 if k2.sum() > 8 else k; rec = im[a[1]:b[1], a[0]:b[0]]; pxs = rec[k2[:rec.shape[0], :rec.shape[1]] > 0].astype('f4')
    if len(pxs) < 4: continue
    lu = pxs.sum(1); sel = pxs[lu >= np.percentile(lu, 35)]; cor = np.median(sel, 0)[::-1]; hs = cv2.cvtColor(np.uint8([[cor[::-1]]]), cv2.COLOR_BGR2HSV)[0, 0].astype(int)
    tipo = 't' if (hs[0] < 17 or hs[0] > 172) and hs[1] > 78 else 'l' if hs[1] < 78 or hs[2] > 200 else 'x'
    if tipo == 'x':                                      # mato/terra: pegada velha ou telhado velho
        if 30 < hs[0] < 95: continue
        tipo = 't'; cor = np.array([178, 104, 74.])
    cv2.fillPoly(masc, [np.int32(np.round(c))], 1); zs = [HE(*v) for v in w]
    out.append({'p': [[round(v, 3) for v in q_] for q_ in w], 'z0': round(min(zs)-.15, 3), 'z1': round(max(zs)-.15, 3), 'c': [int(v) for v in cor], 't': tipo, 'a': round(pw.area, 1), 'd': round(math.hypot(pw.centroid.x, pw.centroid.y), 1), 'ret': round(pw.area/pw.minimum_rotated_rectangle.area, 3)})
# copas: pontos do satélite fora das casas e do lote
casas = [Polygon(o['p']) for o in out]; tr = STRtree(casas); arvs = []
for x, y, rr in SAT['t']:
    X, Y = cena((CU+x/M, CV-y/M)); 
    if lote.contains(Point(X, Y)) or max(abs(X), abs(Y)) > 830: continue
    p = Point(X, Y); 
    if any(casas[i].buffer(.6).contains(p) for i in tr.query(p.buffer(1))): continue
    u, v = int(CU+x/M), int(CV-y/M)
    if not (2 < u < W_-3 and 2 < v < H_-3): continue
    c = im[v-1:v+2, u-1:u+2].reshape(-1, 3).mean(0)[::-1]; arvs.append([round(X, 1), round(Y, 1), round(HE(X, Y)-.2, 2), rr, *[int(q) for q in c]])
json.dump({'casas': out, 'arv': arvs}, open(S+'ativos/bairro_in.json', 'w'), separators=(',', ':'))
from collections import Counter; print('casas', len(out), 'extra', ext, Counter(o['t'] for o in out), 'copas', len(arvs), 'perto', sum(o['d'] < 300 for o in out))
# chão: tira os telhados e escurece o pé das casas
md = cv2.dilate(masc, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7, 7))); small = cv2.resize(im, None, fx=.5, fy=.5, interpolation=cv2.INTER_AREA); ms = cv2.resize(md, (W_//2, H_//2), interpolation=cv2.INTER_NEAREST); inp = cv2.inpaint(small, ms, 4, cv2.INPAINT_TELEA); inp = cv2.resize(inp, (W_, H_), interpolation=cv2.INTER_CUBIC).astype('f4')
nz = cv2.GaussianBlur(rg.normal(0, 1, (H_, W_)).astype('f4'), (0, 0), 1.1)*26; inp += nz[..., None]; al = cv2.GaussianBlur(md.astype('f4'), (0, 0), 1.2)[..., None]; ch = im.astype('f4')*(1-al)+inp*al
ao = cv2.GaussianBlur(masc.astype('f4'), (0, 0), 2.6)[..., None]; ch *= 1-.22*ao
g = cv2.resize(np.clip(ch, 0, 255).astype('u1'), (4096, 4096), interpolation=cv2.INTER_LANCZOS4).astype('f4'); g = np.clip(g+.55*(g-cv2.GaussianBlur(g, (0, 0), 1.6))+cv2.GaussianBlur(rg.normal(0, 1, (4096, 4096)).astype('f4'), (0, 0), .7)[..., None]*5, 0, 255).astype('u1'); cv2.imwrite(S+'sat/z18h.jpg', g, [1, 90])
ov = im.copy(); [cv2.polylines(ov, [np.int32(np.round(np.array(q.exterior.coords)))], True, (0, 255, 255), 1) for q in fim]
s = 4096/W_; u, v = int(CU*s), int(CV*s); cv2.imwrite(S+'d.jpg', np.hstack([cv2.resize(ov[int(CV)-250:int(CV)+250, int(CU)-300:int(CU)+300], (900, 750)), cv2.resize(g[v-364:v+364, u-436:u+436], (900, 750))]))
