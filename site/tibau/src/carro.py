# Carro procedural (python do sistema, numpy): casca em loft com caixas de roda, e a pintura/vidros/faróis avaliados em 3D
# numa textura do próprio loft (u ao longo do carro, v em volta da seção). Saída: ativos/carro_<tipo>.npz + carro_<tipo>.png
# eixo x = comprimento (frente em +x), y = largura, z = altura; centro em (0,0), pneus no z=0. alfa da textura = 1 onde é lataria (recebe a cor)
import numpy as np, sys
from PIL import Image
S = '/tmp/claude-0/s/896661208227/scratchpad/ativos/'
def pch(xs, ys):
    from scipy.interpolate import PchipInterpolator
    return PchipInterpolator(xs, ys)
T = {
 'hatch': dict(L=3.98, W=1.75, H=1.49, R=.315, xf=1.24, xr=-1.27,
   top=[(-1.99,.62),(-1.965,.80),(-1.93,.96),(-1.86,1.04),(-1.62,1.34),(-1.42,1.425),(-1.0,1.475),(-.45,1.49),(.1,1.455),(.42,1.385),(.95,1.10),(1.13,1.005),(1.45,.955),(1.75,.875),(1.90,.775),(1.965,.66),(1.99,.55)],
   belt=[(-1.99,.90),(-1.5,.985),(-.6,.945),(.5,.915),(1.05,.90),(1.99,.70)], A=(.98,1.02,.36,1.40), C=(-1.52,.98,-1.22,1.42), B=-.22, ws=(1.10,.34), rw=(-1.86,-1.55)),
 'suv': dict(L=4.22, W=1.80, H=1.62, R=.345, xf=1.31, xr=-1.30,
   top=[(-2.11,.70),(-2.09,.90),(-2.05,1.06),(-1.98,1.13),(-1.78,1.46),(-1.60,1.555),(-1.1,1.61),(-.45,1.62),(.12,1.585),(.42,1.52),(.94,1.215),(1.10,1.13),(1.45,1.085),(1.82,1.01),(2.00,.90),(2.08,.76),(2.11,.62)],
   belt=[(-2.11,1.00),(-1.6,1.10),(-.6,1.05),(.5,1.015),(1.05,1.0),(2.11,.80)], A=(.98,1.13,.37,1.53), C=(-1.66,1.10,-1.36,1.55), B=-.22, ws=(1.07,.34), rw=(-1.98,-1.72)),
}
def gerar(nome):
    p = T[nome]; L, Wd = p['L'], p['W']; top = pch(*zip(*p['top'])); belt = pch(*zip(*p['belt'])); hx = L/2; R = p['R']; Ra = R+.055
    zs = .20 if nome == 'hatch' else .24
    def bot(x):                                       # barra inferior: soleira, para-choques e arcos das rodas
        z = zs + .10*np.clip((np.abs(x)-(hx-.30))/.30, 0, 1)**2
        for c in (p['xf'], p['xr']):
            d = Ra**2-(x-c)**2; z = np.maximum(z, np.where(d > 0, R+np.sqrt(np.maximum(d, 0)), 0))
        return z
    def larg(x):                                      # meia largura em planta
        t = np.clip((np.abs(x)-(hx-.72))/.72, 0, 1); s = np.where(x > 0, .30, .20)
        return Wd/2*(1-s*t**2.6)
    # estações: densas nos arcos e nas pontas
    xs = [np.linspace(-hx, hx, 74)]
    for c in (p['xf'], p['xr']): xs.append(c+Ra*np.cos(np.linspace(0, np.pi, 22))*1.0); xs.append(np.array([c-Ra-.012, c+Ra+.012]))
    e = hx*(1-np.array([0, .002, .006, .012, .022])); xs += [e, -e]
    x = np.unique(np.round(np.concatenate(xs), 4)); x = x[np.r_[True, np.diff(x) > .0035]]
    NV = 46
    def secao(x):                                     # -> (NV,3) da base externa (v=0) ao eixo do teto (v=1)
        zb, zt, w, bl = bot(x), float(top(x)), larg(x), float(belt(x)); bl = min(bl, zt-.05); zb = min(zb, bl-.06)
        cab = np.clip((zt-bl-.10)/.30, 0, 1)
        # controle: base, meio da porta (barriga), linha de cintura, ombro, montante, canto do teto, eixo
        wt = w*(1-.05) if cab < .02 else w*(1-.05)-cab*.155
        ztc = zt-.012-.028*cab
        P = [(w-.030, zb), (w-.004, zb+(bl-zb)*.28), (w, zb+(bl-zb)*.55), (w-.012, zb+(bl-zb)*.86), (w-.035, bl), (w-.06-.012*cab, bl+(ztc-bl)*.16),
             (wt+.055*cab-.0*(1-cab), bl+(ztc-bl)*.62), (wt-.02, ztc-.030*cab), (wt-.10, ztc+.010), (wt*.55, zt-.004), (0, zt)]
        P = np.array(P); 
        # curva suave (Catmull-Rom centrípeta reamostrada por comprimento)
        Q = []; E = np.vstack([2*P[0]-P[1], P, [-(P[-2][0]), P[-2][1]]])
        for i in range(1, len(E)-2):
            for t in np.linspace(0, 1, 12, endpoint=False):
                a, b, c, d = E[i-1], E[i], E[i+1], E[i+2]; Q.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
        Q.append(P[-1]); Q = np.array(Q); Q[:, 1] = np.minimum(Q[:, 1], zt); Q[:, 0] = np.maximum(Q[:, 0], 0)
        # v fixo por trecho: 0..0.42 lataria lateral, 0.42..0.70 cabine, 0.70..1 teto (mantém as linhas alinhadas entre estações)
        cort = [0, 4*12, 7*12, 10*12]; vv = [0, .42, .72, 1]; out = []
        for v in np.linspace(0, 1, NV):
            k = min(2, int(np.searchsorted(vv, v, 'right')-1)); f = (v-vv[k])/(vv[k+1]-vv[k]); a, b = cort[k], cort[k+1]
            s = np.r_[0, np.cumsum(np.hypot(*np.diff(Q[a:b+1], axis=0).T))]; q = f*s[-1]
            out.append([np.interp(q, s, Q[a:b+1, 0]), np.interp(q, s, Q[a:b+1, 1])])
        return np.array(out)
    G = np.array([np.c_[np.full(NV, a), secao(a)] for a in x])      # (NX,NV,3)
    # frente e traseira abauladas: recua x conforme y e z
    t = np.clip((np.abs(G[..., 0])-(hx-.55))/.55, 0, 1); yy = G[..., 1]/(Wd/2)
    G[..., 0] -= np.sign(G[..., 0])*t*(.16*yy**2 + .05*np.clip((.38-G[..., 2])/.2, 0, 1)**2)
    NX = len(x); us = np.linspace(0, 1, NX)
    # ---- textura: 3 regiões. loft (2048x1024) em cima; embaixo as projeções de frente e de trás (1024x512 cada)
    TW, TH = 2048, 1024; Z0c, Z1c, Yc = .12, 1.22, .98
    def amostra(A, w, h):
        a = np.linspace(0, NX-1, w); b = np.linspace(0, NV-1, h); i = np.minimum(a.astype(int), NX-2); j = np.minimum(b.astype(int), NV-2); fa = (a-i)[:, None, None]; fb = (b-j)[None, :, None]
        return A[i][:, j]*(1-fa)*(1-fb)+A[i+1][:, j]*fa*(1-fb)+A[i][:, j+1]*(1-fa)*fb+A[i+1][:, j+1]*fa*fb
    N = np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1)); N /= np.linalg.norm(N, axis=-1, keepdims=True)+1e-9
    if N[NX//2, NV//3, 1] < 0: N = -N
    hz, zl, zg = float(top(hx-.22)), float(top(-hx+.12))-.13, zs+.19
    preto = (.012, .012, .014); vid = (.028, .036, .042)
    class Tela:
        def __init__(s, sh): s.cor = np.ones(sh+(3,)); s.pin = np.ones(sh); s.rug = np.full(sh, .28)
        def p(s, m, c, r=.4, a=0): s.cor[m] = c; s.pin[m] = a; s.rug[m] = r
    def frente(t, X, Y, Z, ok):
        zfar = hz-.085+.05*(Y/(Wd/2)); f = ok & (Y > .42) & (np.abs(Z-zfar) < .048+.04*(Y-.42))
        t.p(f, (.05, .055, .06), .08); t.p(f & (np.abs(Z-zfar) < .026) & (np.abs((Y*7.5) % 1-.5) < .36), (.80, .86, .90), .06); t.p(f & (np.abs(Z-(zfar-.042)) < .009), (1.0, .98, .92), .1)
        g = ok & (Y < .41) & (np.abs(Z-(hz-.10)) < .040); t.p(g, (.015, .015, .017), .5); t.p(g & (((Z*62) % 1) < .30), (.10, .10, .105), .3); t.p(ok & (Y < .43) & (np.abs(Z-(hz-.055)) < .006), (.62, .63, .65), .2)
        t.p(ok & (np.hypot(Y, Z-(hz-.10)) < .046), (.60, .61, .63), .2); t.p(ok & (np.hypot(Y, Z-(hz-.10)) < .034), (.06, .06, .065), .3)
        m = ok & (Y < .60-(zg-Z)*.7) & (np.abs(Z-zg) < .075); t.p(m, (.015, .015, .017), .7); t.p(m & (((Z*42) % 1) < .22), (.05, .05, .055), .5)
        t.p(ok & (Y < .205) & (np.abs(Z-(zg+.02)) < .066), (.70, .70, .70), .5); t.p(ok & (Y < .16) & (np.abs(Z-(zg+.010)) < .028) & (np.abs((Y*20) % 1-.5) < .30), (.06, .06, .065), .6); t.p(ok & (Y < .205) & (np.abs(Z-(zg+.070)) < .014), (.03, .08, .32), .5)
        t.p(ok & (np.hypot(Y-.70, (Z-zg)*1.1) < .062), (.02, .02, .022), .6); t.p(ok & (np.hypot(Y-.70, (Z-zg)*1.1) < .038), (.75, .78, .8), .12)
        t.p(ok & (Z < zs+.055), (.03, .03, .032), .75)
    def traseira(t, X, Y, Z, ok):
        l = ok & (Y > .48) & (np.abs(Z-zl) < .078); t.p(l, (.36, .008, .010), .10); t.p(l & (np.abs(Z-zl+.034) < .013), (.80, .74, .70), .12); t.p(l & (np.abs(Z-zl-.034) < .012), (.80, .02, .02), .1)
        t.p(ok & (Y < .47) & (np.abs(Z-(zl+.045)) < .010), (.50, .51, .53), .2)
        t.p(ok & (Y < .30) & (np.abs(Z-(zl-.075)) < .072), (.02, .02, .022), .6)
        t.p(ok & (Y < .205) & (np.abs(Z-(zl-.075)) < .062), (.70, .70, .70), .5); t.p(ok & (Y < .16) & (np.abs(Z-(zl-.085)) < .028) & (np.abs((Y*20) % 1-.5) < .30), (.06, .06, .065), .6); t.p(ok & (Y < .205) & (np.abs(Z-(zl-.028)) < .013), (.03, .08, .32), .5)
        t.p(ok & (np.abs(Z-(zl-.19)) < .005) & (Y < .70), (.02, .02, .02), .8); t.p(ok & (Z < zs+.16), (.03, .03, .032), .75); t.p(ok & (np.abs(Z-(zs+.20)) < .02) & (Y > .50) & (Y < .76), (.45, .01, .01), .2)
    Pm = amostra(G, TW, TH); X, Y, Z = Pm[..., 0], Pm[..., 1], Pm[..., 2]
    V = np.broadcast_to(np.linspace(0, 1, TH)[None], X.shape); X0 = np.broadcast_to(np.interp(np.linspace(0, NX-1, TW), np.arange(NX), x)[:, None], X.shape)
    t = Tela(X.shape); bl, tp = belt(X0), top(X0); lin = lambda q, z: q[0]+(q[2]-q[0])*(z-q[1])/(q[3]-q[1])
    lat = (V > .40) & (V < .80); xa, xc = lin(p['A'], Z), lin(p['C'], Z)
    zt_ = np.where(X0 > .42, np.inf, tp-.075)
    def lateral(f): return lat & (X0 < xa-f*1.2) & (X0 > xc+f) & (Z > bl+.005+f) & (Z < zt_-f*.8) & (V < .70-f*.45)
    wsl = lambda f: (V > .775+f) & (X0 < p['ws'][0]-f*1.3) & (X0 > p['ws'][1]+f*1.3); rwl = lambda f: (V > .785+f) & (X0 > p['rw'][0]+f*1.3) & (X0 < p['rw'][1]-f*1.0)
    for f, c, r in ((0, preto, .35), (.024, vid, .05)): t.p(lateral(f), c, r); t.p(wsl(f), c, r); t.p(rwl(f), c, r)
    t.p(lateral(0) & (np.abs(X0-p['B']) < .045), preto, .3); t.p(lateral(0) & (np.abs(X0-(p['C'][0]+.36)) < .014), preto, .3)
    for c in (p['xf'], p['xr']): t.p((np.hypot(X-c, Z-R) < Ra+(.045 if nome == 'suv' else .010)) & (V < .40), (.03, .03, .032), .75)
    t.p((Z < zs+(.10 if nome == 'suv' else .05)) & (V < .4), (.03, .03, .032), .75)
    corpo = (Z < bl) & (V < .42) & (Z > zs+.12); li = lambda d, e=.0045: np.abs(d) < e
    q = corpo & (li(X0-(p['A'][0]-.03)) | li(X0-p['B']) | li(X0-(p['C'][0]+.34))) & (np.hypot(X-p['xr'], Z-R) > Ra+.03) & (np.hypot(X-p['xf'], Z-R) > Ra+.03)
    q |= (V < .4) & li(Z-(zs+.125), .004) & (X0 < p['A'][0]-.03) & (X0 > p['C'][0]+.34); t.p(q, (.02, .02, .022), .8)
    for xm in (p['B']+.86, p['B']-.16-.14):
        m = li(X0-xm, .085) & li(Z-(bl-.085), .016) & (V < .42); t.cor[m] *= .80; t.p(li(X0-xm, .09) & li(Z-(bl-.105), .005) & (V < .42), (.03, .03, .03), .7)
    t.p((X0 > p['ws'][0]+.02) & (V > .42) & li(Y-(Wd/2-.17-.10*(X0-1.0)), .004) & (X < hx-.22), (.02, .02, .02), .8)
    frente(t, X, Y, Z, (X > hx-.50) & (V < .97) & (Z < hz+.06)); traseira(t, X, Y, Z, (X < -hx+.40) & (V < .97))
    yy, zz = np.meshgrid(np.linspace(0, Yc, 1024), np.linspace(Z0c, Z1c, 512), indexing='ij'); fr, tr = Tela(yy.shape), Tela(yy.shape)
    frente(fr, None, yy, zz, np.ones(yy.shape, bool)); traseira(tr, None, yy, zz, np.ones(yy.shape, bool))
    if nome: tr.p((yy < .60) & (zz > float(top(p['rw'][0]))+.02), vid, .05)
    junta = lambda k: np.concatenate([getattr(t, k), np.concatenate([getattr(fr, k), getattr(tr, k)], 0)], 1)
    cor, pin, rug = junta('cor'), junta('pin'), junta('rug'); HT = TH+512
    s = lambda c: np.where(c <= .0031308, c*12.92, 1.055*np.power(np.clip(c, 0, 1), 1/2.4)-.055)
    im = np.dstack([s(cor), pin]); im = (np.clip(im, 0, 1)*255+.5).astype('u1').transpose(1, 0, 2)           # linha 0 = v 0 (em cima: convenção glTF)
    Image.fromarray(im, 'RGBA').save(S+f'carro_{nome}.png')
    rm = np.dstack([np.ones_like(rug), rug, np.zeros_like(rug)]); Image.fromarray((rm*255).astype('u1').transpose(1, 0, 2)).resize((1024, HT//2), Image.LANCZOS).save(S+f'carro_{nome}_rm.png')
    # ---- malha: dois lados + tampas (frente/trás) + fundo escuro. faces voltadas para a frente/trás usam a projeção
    vert, uv, face, norm = [], [], [], []; ix = {}
    m = np.array([1, -1, 1.])
    def pt(P_, n_, u_, k):
        if k not in ix: ix[k] = len(vert); vert.append(P_); norm.append(n_); uv.append(u_)
        return ix[k]
    def uvf(P_, sg): return ((min(abs(P_[1]), Yc)/Yc*.4985+(0 if sg > 0 else .5)+.0005), (TH+(np.clip(P_[2], Z0c, Z1c)-Z0c)/(Z1c-Z0c)*510+1)/HT)
    ux = lambda i, j: (us[i], (np.linspace(0, 1, NV)[j]*(TH-1)+.5)/HT)
    def quad(L4, sg):
        c = np.array([G[i, j] for i, j in L4]); n_ = np.cross(c[2]-c[0], c[3]-c[1]); n_ /= np.linalg.norm(n_)+1e-12
        ref = np.mean([N[i, j] for i, j in L4], 0); inv = n_@ref < 0
        proj = 0 if abs(ref[0]) < .42 or abs(c[:, 0]).min() < hx-.60 else int(np.sign(ref[0]))
        if proj < 0 and c[:, 2].mean() > zl+.16: proj = 0
        for lado in (0, 1):
            f = [pt(G[i, j]*(m if lado else 1), N[i, j]*(m if lado else 1), uvf(G[i, j], proj) if proj else ux(i, j), (i, j, lado, proj)) for i, j in L4]
            face.append(f[::-1] if inv != bool(lado) else f)
    for i in range(NX-1):
        for j in range(NV-1): quad([(i, j), (i+1, j), (i+1, j+1), (i, j+1)], 0)
    for i, sg in ((0, -1), (NX-1, 1)):                      # tampas: tira do contorno até y=0
        for j in range(NV-1):
            for a0, a1 in ((1., .6), (.6, 0.)):
                for lado in (0, 1):
                    P4 = [G[i, j]*[1, a0, 1], G[i, j+1]*[1, a0, 1], G[i, j+1]*[1, a1, 1], G[i, j]*[1, a1, 1]]; P4 = [np.array([p_[0]+sg*.05*(1-(a if k in (0, 1) else b_)**2)*0, p_[1], p_[2]]) for k, (p_, a, b_) in enumerate([(q_, a0, a1) for q_ in P4])]
                    f = [pt(q_*(m if lado else 1), np.array([sg, 0, 0.]), uvf(q_, sg), ('t', i, jj, a, lado)) for q_, jj, a in zip(P4, (j, j+1, j+1, j), (a0, a0, a1, a1))]
                    c = np.array([vert[k] for k in f]); inv = np.cross(c[2]-c[0], c[3]-c[1])[0]*sg < 0; face.append(f[::-1] if inv else f)
    fv, ff = [], []
    Bp = G[:, 0]
    for i in range(NX): a = Bp[i]; fv += [a, a*np.array([1, .62, 1]), a*np.array([1, -.62, 1]), a*m]
    for i in range(NX-1):
        for j in range(3): ff.append([4*i+j, 4*i+1+j, 4*i+5+j, 4*i+4+j])
    # retrovisores
    np.savez(S+f'carro_{nome}.npz', v=np.array(vert, 'f4'), uv=np.array(uv, 'f4'), f=np.array(face, 'i4'), n=np.array(norm, 'f4'), fv=np.array(fv, 'f4'), ff=np.array(ff, 'i4'),
             meta=np.array([L, Wd, p['H'], R, p['xf'], p['xr'], p['A'][0], float(belt(p['A'][0])), larg(p['A'][0])], 'f4'))
    print(nome, NX, NV, len(vert), len(face))
for k in T: gerar(k)
