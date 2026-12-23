# Renders do site no estilo Village: paradas do voo, lazer e sacada, em 08h / 17h / noite.
# uso: ./bl/bin/python bl3d/voo.py <trabalho> [lista]    trabalho = paradas | lazer | sacada | voo:<hora>
import sys, os, math
S = '/tmp/claude-0/s/896661208227/scratchpad/'
JOB = sys.argv[1] if len(sys.argv) > 1 else 'paradas'
SEL = sys.argv[2].split(',') if len(sys.argv) > 2 else None
sys.argv = ['build.py', '48', 'nenhum']
exec(compile(open(S + 'bl3d/build.py').read(), 'build.py', 'exec'))
sys.path.insert(0, S + 'bl3d'); from sunpos import sunpos
OUT = os.environ.get('OUTD', S + 'site_r/'); os.makedirs(OUT, exist_ok=True)

# ---------- iluminação noturna ----------
WN = wd.node_tree; BG = WN.nodes['Background']
LUZES = []
def pt(loc, w, col=(1, .72, .45), r=.08, typ='POINT'):
    L = bpy.data.lights.new('lz', typ); L.energy = w; L.color = col; L.shadow_soft_size = r
    o = bpy.data.objects.new('lz', L); o.location = loc; sc.collection.objects.link(o); o.hide_render = True; LUZES.append(o); return o
for u in D['units']:
    T = unit_T(u)
    for ww in (-1.15, 2.35): pt(T(-3.25, ww, 2.25), 18)              # arandelas do deck
    pt(T(6.62, -1.94, 2.25), 14)                                      # arandela da porta
    pt(T(4.0, 1.2, 2.6), 22, (1, .8, .6))                             # garagem
    pt(T(-4.0, .45, 5.6), 10)                                          # forro da sacada dos fundos
    pt(T(6.2, .45, 5.6), 10)                                           # forro da sacada da suíte
for i, (x, y) in enumerate(D['palms']):                               # balizadores nos coqueiros
    if math.dist((x, y), _gm) < 12: continue
    pt((x + .5, y + .3, H(x, y) + .25), 26, (1, .78, .5), .05)
_pc = cen(pool)
for k, v in enumerate(pool[::max(1, len(pool)//7)]):                  # refletores da piscina
    pt((v[0] + (_pc[0]-v[0])*.12, v[1] + (_pc[1]-v[1])*.12, zw - .45), 90, (.55, .85, 1), .15)
pt(TB(0, 1.2, pz + 2.6), 60, (1, .75, .45), .2)                       # pergolado do bar
for t in (0, .5, 1):                                                  # portaria
    px_, py_ = lerp(G0, G1, t); pt((px_, py_, _zg + 3.0), 45, (1, .8, .6), .1)
NOITE_MATS = {M['inter']: ((1, .66, .38), 2.2), M['sconce']: ((1, .8, .55), 40)}

def hora(h):
    noite = h == 'noite'
    for o in LUZES: o.hide_render = not noite
    for m, (c, s) in NOITE_MATS.items():
        b_ = m.node_tree.nodes['Principled BSDF']; b_.inputs['Emission Color'].default_value = (*c, 1); b_.inputs['Emission Strength'].default_value = s if noite else 0
    cm_ = bpy.data.materials.get('nuvens')
    if cm_: cm_.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = .015 if noite else .9
    if noite:
        for l in list(WN.links):
            if l.to_node == BG: WN.links.remove(l)
        BG.inputs['Color'].default_value = (.006, .011, .026, 1); BG.inputs['Strength'].default_value = 2.2
        set_sun(55, 40); sun.energy = .16; sun.color = (.62, .74, 1)
        sc.view_settings.exposure = 1.1
    else:
        if not any(l.to_node == BG for l in WN.links): WN.links.new(sky.outputs['Color'], BG.inputs['Color'])
        BG.inputs['Strength'].default_value = .09; sun.energy = 3.2; sun.color = (1, 1, 1)
        e, a = sunpos(2026, 12, 21, 8 if h == '08h' else 16.5)
        set_sun(max(e, 6), a); sc.view_settings.exposure = -.55 if h == '08h' else -.05
    sc.cycles.samples = int(os.environ.get('SN' if noite else 'SD', '64' if noite else '32'))

def look(loc, tgt, lens):
    cam.location = loc; cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler(); cam_d.lens = lens
def rend(path, res):
    if os.path.exists(path) and not os.environ.get('FORCE'): return
    sc.render.use_persistent_data = True
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = int(os.environ.get('PCT', '100'))
    sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGB'; sc.render.image_settings.color_depth = '8'
    sc.render.filepath = path; bpy.ops.render.render(write_still=True); print('render', path, flush=True)

# paradas do voo (sentido horário em volta do lote, o mar ao norte)
PARADAS = [
 ((-80, -90, 75), (0, 0, 2), 24),            # 0 visão geral
 ((-15, -175, 120), (15, 110, 0), 24),       # 1 rumo ao mar
 ((58, -34, 46), (22, -8, 0), 28),           # 2 lazer
 ((4, -48, 34), (-2, 14, 3), 22),            # 3 chalés
 ((-56, 60, 34), (-20, 20, 0), 26),          # 4 portaria
 ((-330, -330, 340), (0, 40, 0), 26),        # 5 acima de Tibau
]
def gz(p):  # z relativo ao terreno quando negativo
    return (p[0], p[1], H(p[0], p[1]) - p[2]) if p[2] < 0 else p
# lazer (vistas do chão)
_bar_c = TB(-2.6, -5.2, zw + 1.45); _bar_t = TB(0, .4, zw + .8)
LAZ = {
 'piscina': ((14.5, -3.0, -1.65), (31, -13, -1.2), 20),
 'bar': (_bar_c, _bar_t, 22),
 'chales': ((24, -1, -5.0), (8.4, 3.3, -4.5), 20),
 'portaria': ((-29.5, 34.2, -1.65), (-22.6, 24.5, -3.4), 20),
}
# sacadas do pavimento superior de 4 chalés (lado voltado para dentro do condomínio)
SACS = {3: 't', 8: 't', 17: 'f', 20: 't'}
def sac(uid):
    TU = unit_T([u for u in D['units'] if u['id'] == uid][0])
    return (TU(-3.9, .45, 4.6), TU(-30, -1.0, 2.4), 16) if SACS[uid] == 't' else (TU(6.3, .45, 4.6), TU(30, -.5, 2.4), 16)
SO = os.environ.get('SO', '').split(',') if os.environ.get('SO') else None
HORAS = os.environ.get('HRS', '08h,17h,noite').split(',')
if JOB == 'paradas':
    for h in (SEL or HORAS):
        hora(h)
        for i, (l, t, lens) in enumerate(PARADAS):
            if SO and str(i) not in SO: continue
            if os.path.exists(OUT + 'p%d-%s.png' % (i, h)) and not os.environ.get('FORCE'): continue
            look(l, t, lens); rend(OUT + 'p%d-%s.png' % (i, h), (1920, 1080))
elif JOB == 'lazer':
    for h in HORAS:
        hora(h)
        for k, (l, t, lens) in LAZ.items():
            if SEL and k not in SEL: continue
            look(gz(l), gz(t), lens); rend(OUT + 'l-%s-%s.png' % (k, h), (1600, 900))
elif JOB == 'sacada':
    for h in HORAS:
        hora(h)
        for uid in SACS:
            look(*sac(uid)); rend(OUT + 's-%02d-%s.png' % (uid, h), (1600, 800))
elif JOB.startswith('voo:'):
    # quadros entre as paradas: interpolação suave de posição e alvo (Catmull-Rom fechado)
    h = JOB[4:]; hora(h); Q = int(os.environ.get('Q', '48')); sc.cycles.samples = int(os.environ.get('VS', '16'))
    n = len(PARADAS); os.makedirs(OUT + 'voo-' + h, exist_ok=True)
    def cr(p0, p1, p2, p3, t):
        return tuple(.5*((2*b) + (-a+c)*t + (2*a-5*b+4*c-d)*t*t + (-a+3*b-3*c+d)*t**3) for a, b, c, d in zip(p0, p1, p2, p3))
    import math as _m
    for f in range(n*Q):
        if SEL and str(f) not in SEL and not (int(SEL[0]) <= f < int(SEL[-1])): continue
        fn = OUT + 'voo-%s/%04d.png' % (h, f)
        if os.path.exists(fn): continue
        i, t = f // Q, (f % Q)/Q; t = t*t*(3 - 2*t)
        P = [PARADAS[(i + k) % n] for k in (-1, 0, 1, 2)]
        loc = cr(*[p[0] for p in P], t); tgt = cr(*[p[1] for p in P], t); lens = P[1][2] + (P[2][2]-P[1][2])*t
        if i == 3:  # chalés -> portaria: contorna o lote por fora, a oeste, sem baixar sobre os telhados
            (xa, ya, za), (xb, yb, zb) = P[1][0], P[2][0]; dx, dy = xb-xa, yb-ya; L_ = _m.hypot(dx, dy); k_ = _m.sin(_m.pi*t)**2
            loc = (xa + dx*t - dy/L_*52*k_, ya + dy*t + dx/L_*52*k_, za + (zb-za)*t + 24*k_); tgt = tuple(a_ + (b_-a_)*t for a_, b_ in zip(P[1][1], P[2][1]))
        look(loc, tgt, lens); rend(fn, (1280, 720))
