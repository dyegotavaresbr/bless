# coqueiro-da-baía com folíolos de verdade (3 variantes): malha + cor por vértice -> ativos/coqueiro_<k>.npz
import numpy as np, math
S = '/tmp/claude-0/s/896661208227/scratchpad/ativos/'
def lin(h): c = np.array([int(h[i:i+2], 16)/255 for i in (0, 2, 4)]); return np.where(c > .04045, ((c+.055)/1.055)**2.4, c/12.92)
nz = lambda v: v/(np.linalg.norm(v)+1e-9)
def gerar(k, H, curva, nf, seed):
    r = np.random.default_rng(seed); V, C, F, N = [], [], [], []
    def add(p, c, n=(0, 0, 1)): V.append(p); C.append(c); N.append(n); return len(V)-1
    la = r.uniform(0, 6.28); dx = np.array([math.cos(la), math.sin(la), 0])
    eixo = lambda t: dx*curva*(t**1.8) + dx*(-.12*math.sin(t*math.pi)) + np.array([0, 0, t*H])
    # tronco: anéis das cicatrizes foliares, base engrossada
    NS, SD = 44, 9; c0, c1, cb = lin('9a8d7b'), lin('6f6455'), lin('5d5346'); prev = None
    for i in range(NS+1):
        t = i/NS; p = eixo(t); R = .135-.045*t+.12*math.exp(-t*H/.35); an = i % 2; R *= 1.05 if an else .965
        cor = (c1 if an else c0)*r.uniform(.88, 1.1); cor = cor*(1-.45*math.exp(-t*H/.5))+cb*.45*math.exp(-t*H/.5)
        a0 = [add(p+np.array([math.cos(q)*R, math.sin(q)*R, 0]), cor*(1+.10*math.sin(q*3+i)), (math.cos(q), math.sin(q), .1)) for q in np.arange(SD)*2*math.pi/SD]
        if prev:
            for j in range(SD): a, b, c, d = prev[j], prev[(j+1) % SD], a0[(j+1) % SD], a0[j]; F += [(a, b, c), (a, c, d)]
        prev = a0
    topo = eixo(1.0)
    # palmas: da flecha central às velhas caídas, em ângulo áureo
    g0, g1, ye, sec, rq = lin('3f6a22'), lin('7a9c3a'), lin('a9ab4c'), lin('9a7b45'), lin('a8ad62')
    for f in range(nf):
        u = (f+.5)/nf; a = f*2.39996+r.uniform(-.15, .15); el = math.radians(78-112*u**1.05+r.uniform(-5, 5)); L = (3.1+1.35*math.sin(math.pi*min(1, u*.9+.18)))*r.uniform(.92, 1.06); peso = .55+.75*u+r.uniform(-.1, .1)
        hd = np.array([math.cos(a), math.sin(a), 0]); lad = np.array([-math.sin(a), math.cos(a), 0]); torc = r.uniform(-.35, .35)
        velha = max(0, (u-.80)/.20); NK = 28; p = topo+np.array([0, 0, .10+.25*(1-u)])+hd*.08; ang = el; pts, tg = [], []
        for i in range(NK+1): pts.append(p.copy()); d = hd*math.cos(ang)+np.array([0, 0, math.sin(ang)]); tg.append(d); p = p+d*L/NK; ang -= peso*1.75/NK*(.35+1.3*i/NK)*(math.cos(ang)*.75+.25); ang = max(ang, -1.45)
        pr = None
        for i in range(NK+1):                                             # ráquis
            t = i/NK; w = .036*(1-t)+.006; up = nz(np.cross(tg[i], lad)); up = up if up[2] > 0 or abs(tg[i][2]) > .9 else -up; c = rq*(1-velha)+sec*velha
            q = [add(pts[i]+lad*w-up*.01, c*.8, up), add(pts[i]+up*w*.9, c*1.05, up), add(pts[i]-lad*w-up*.01, c*.8, up)]
            if pr:
                for j in (0, 1): F += [(pr[j], q[j], q[j+1]), (pr[j], q[j+1], pr[j+1])]
            pr = q
        nl = 30
        for i in range(nl):                                               # folíolos dos dois lados, em V, pendendo com o peso
            t = .14+.86*(i+.5)/nl; x = t*NK; j = min(NK-1, int(x)); b = pts[j]+(pts[j+1]-pts[j])*(x-j); T = tg[j]; up = nz(np.cross(T, lad)); up = up if up @ np.array([0, 0, 1]) >= 0 else -up
            ll = (.20+.62*math.sin(math.pi*min(1, t*.86+.10))**.8)*r.uniform(.9, 1.08); wd = .031+.010*math.sin(math.pi*t)
            for s in (1, -1):
                la_ = nz(lad*math.cos(torc)+up*math.sin(torc)); d = nz(la_*s*(.92-.45*t)+T*(.42+.55*t)+up*(.34-.30*u)+np.array([0, 0, -.05])); ja = r.uniform(-.07, .07); d = nz(d+T*ja)
                m1 = b+d*ll*.5+np.array([0, 0, -.05*ll]); e = m1+nz(d+np.array([0, 0, -.62-.35*u]))*ll*.5; wv = nz(np.cross(d, up))*wd; n = nz(np.cross(wv, d)); n = n if n[2] > 0 else -n
                mist = r.uniform(0, 1); c = g0*(1-mist*.45)+g1*mist*.45; c = c*(1-.55*max(0, .30-u)/.30)+g1*.55*max(0, .30-u)/.30; c = c*(1-velha)+(sec*.6+ye*.4)*velha; c = c*r.uniform(.85, 1.15); pt = c*.65+ye*.35
                sombra = .62+.38*min(1, t*2.2); q = [add(b-wv*.55, c*sombra, n), add(b+wv*.55, c*sombra, n), add(m1+wv, c, n), add(m1-wv, c, n), add(e, pt, n)]
                F += [(q[0], q[1], q[2]), (q[0], q[2], q[3]), (q[3], q[2], q[4])]
    # cachos de coco e bainhas
    def esfera(c, R, cor):
        base = []
        for i in range(5):
            th = math.pi*i/4
            for j in range(7): q = j/7*6.283; n = np.array([math.sin(th)*math.cos(q), math.sin(th)*math.sin(q), math.cos(th)]); base.append(add(c+n*R*np.array([1, 1, 1.18]), cor*(.75+.35*n[2]), n))
        for i in range(4):
            for j in range(7): a, b = base[i*7+j], base[i*7+(j+1) % 7]; c_, d_ = base[(i+1)*7+(j+1) % 7], base[(i+1)*7+j]; F.extend([(a, d_, c_), (a, c_, b)])
    for i in range(9): q = r.uniform(0, 6.28); esfera(topo+np.array([math.cos(q)*r.uniform(.2, .34), math.sin(q)*r.uniform(.2, .34), -r.uniform(.05, .42)]), r.uniform(.095, .125), lin(r.choice(['7f9a3c', '93a044', 'a58a3e'])))
    esfera(topo+np.array([0, 0, .02]), .19, lin('8a7a50'))
    V = np.array(V, 'f4'); F = np.array(F); Nn = np.array(N); g = np.cross(V[F[:, 1]]-V[F[:, 0]], V[F[:, 2]]-V[F[:, 0]]); inv = (g*Nn[F].mean(1)).sum(1) < 0; F[inv] = F[inv][:, ::-1]; np.savez(S+f'coqueiro_{k}.npz', v=V, c=np.clip(np.array(C, 'f4'), 0, 1), n=np.array(N, 'f4'), f=np.array(F, 'i4'), topo=topo); print(k, len(V), len(F), topo)
gerar(0, 7.2, .9, 25, 3); gerar(1, 8.4, 1.7, 27, 8); gerar(2, 6.2, .5, 24, 21)
