# Tibau Paradise — cena fiel ao DXF (implantação + guarita), renderizada no Cycles
import os, bpy, bmesh, json, math, random, sys, addon_utils
from mathutils import Vector, Matrix
S = '/tmp/claude-0/s/896661208227/scratchpad/bl3d/'
D = json.load(open(S + 'scene.json'))
ROT = D['rot']; CX, CY = D['center']
rnd = random.Random(7)
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles', default_set=True)
sc = bpy.context.scene

def Wl(x, y):  # coordenada local do DXF -> mundo
    x -= CX; y -= CY; c, s = math.cos(ROT), math.sin(ROT); return (x*c - y*s, x*s + y*c)
def Lw(x, y):  # mundo -> local DXF
    c, s = math.cos(-ROT), math.sin(-ROT); return (x*c - y*s + CX, x*s + y*c + CY)

# ---------- terreno: IDW dos níveis do projeto ----------
CTRL = [(p[0], p[1], z) for p, z in D['ctrl']]
for k in range(24):  # anel distante: cota média do bairro
    a = k/24*2*math.pi; CTRL.append((math.cos(a)*160, math.sin(a)*160, 2.6))
def H(x, y):
    sw = sz = 0
    for px, py, z in CTRL:
        d2 = (x-px)**2 + (y-py)**2
        if d2 < 1e-4: return z
        w = 1/(d2**1.6); sw += w; sz += w*z
    v = sz/sw
    r = math.hypot(x, y)
    if r > 120:  # sobe suavemente para o interior/dunas ao sul, desce para o mar ao norte
        t = min(1, (r-120)/400); v = v*(1-t) + (2.6 + 0.012*(-y)*0.3)*t
    return v

# platô do lazer: terreno nivelado ao redor da piscina (deck e gramado no nível da borda)
_P = D['polys']['pool'][0]; _PC = (sum(v[0] for v in _P)/len(_P), sum(v[1] for v in _P)/len(_P))
_H0 = H
PZ0 = max([_H0(*v) for v in _P] + [_H0(*_PC)]) + .06
def _dpool(x, y):
    best = 1e9; inside = False
    for k in range(len(_P)):
        (x1, y1), (x2, y2) = _P[k-1], _P[k]
        if (y1 > y) != (y2 > y) and x < x1 + (y-y1)*(x2-x1)/(y2-y1): inside = not inside
        dx, dy = x2-x1, y2-y1; t = max(0, min(1, ((x-x1)*dx + (y-y1)*dy)/((dx*dx + dy*dy) or 1)))
        best = min(best, math.hypot(x - x1 - t*dx, y - y1 - t*dy))
    return 0 if inside else best
def H(x, y):
    v = _H0(x, y)
    if math.hypot(x-_PC[0], y-_PC[1]) > 30: return v
    d = _dpool(x, y); w = 1 if d < 4 else max(0, 1 - (d-4)/8); w = w*w*(3-2*w)
    return v*(1-w) + (PZ0-.06)*w

# ---------- relevo real (SRTM/terrarium z15, 4,8 m/px) para o entorno: cota do lote = 33 m ----------
import numpy as _np
_DEM = _np.load(S + '../dem/dem.npy'); _DJ = json.load(open(S + '../dem/dem.json'))
_k = _np.pad(_DEM, 2, mode='edge'); _DEM = sum(_k[a:a+_DEM.shape[0], b:b+_DEM.shape[1]] for a in range(5) for b in range(5))/25
def GD(x, y):
    u = _DJ['cu'] + x/_DJ['mpp']; v = _DJ['cv'] - y/_DJ['mpp']
    i, j = int(math.floor(v)), int(math.floor(u)); fy, fx = v-i, u-j
    i = max(0, min(_DEM.shape[0]-2, i)); j = max(0, min(_DEM.shape[1]-2, j))
    d = _DEM[i, j]*(1-fx)*(1-fy) + _DEM[i, j+1]*fx*(1-fy) + _DEM[i+1, j]*(1-fx)*fy + _DEM[i+1, j+1]*fx*fy
    return max(d, -.5) - 33.0 + 2.6
# alinhamento satélite x projeto: os quatro muros da quadra e os telhados já construídos, lidos na imagem (giro de 6,3°)
_AT, _AS = math.radians(-6.3), (-1.0, -.6)
def ALN(x, y):   # imagem -> cena
    x, y = x - _AS[0], y - _AS[1]; return (x*math.cos(_AT) - y*math.sin(_AT), x*math.sin(_AT) + y*math.cos(_AT))
def ALI(x, y):   # cena -> imagem
    return (x*math.cos(_AT) + y*math.sin(_AT) + _AS[0], -x*math.sin(_AT) + y*math.cos(_AT) + _AS[1])
def HE(x, y):    # cota do entorno, em coordenadas da cena
    r = math.hypot(x, y)
    if r < 75: return H(x, y)
    t = min(1, (r-75)/90); t = t*t*(3-2*t)
    return H(x, y)*(1-t) + GD(*ALI(x, y))*t
# ---------- materiais ----------
def mat(name, col, rough=.6, metal=0, alpha=1, trans=0, ior=1.45, emis=None):
    m = bpy.data.materials.new(name)
    nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if emis: b.inputs['Emission Color'].default_value = (*emis[0], 1); b.inputs['Emission Strength'].default_value = emis[1]
    return m
def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((v+.055)/1.055)**2.4 if v > .04045 else v/12.92 for v in c)
def NT(m): return m.node_tree, m.node_tree.nodes['Principled BSDF']
def nn(nt, t, **kw):
    n = nt.nodes.new(t)
    for k, v in kw.items(): setattr(n, k, v)
    return n
def mixc(nt, fac, a, b):  # mistura de cores (fac, A, B podem ser sockets ou tuplas)
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
    ia = [i for i in n.inputs if i.name == 'A' and i.type == 'RGBA'][0]; ib = [i for i in n.inputs if i.name == 'B' and i.type == 'RGBA'][0]
    for sock, v in ((n.inputs['Factor'], fac), (ia, a), (ib, b)):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v[:3], 1) if sock.type == 'RGBA' else v
        else: nt.links.new(v, sock)
    return [o for o in n.outputs if o.type == 'RGBA'][0]
def ocoord(nt, scale=1.0):
    tc = nt.nodes.new('ShaderNodeTexCoord')
    if scale == 1.0: return tc.outputs['Object']
    mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3; nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']
def vcoord(nt):  # coordenada que acompanha a face: paredes usam (comprimento, altura) em vez de (x, y), que esticava o desenho
    g = nt.nodes.new('ShaderNodeNewGeometry'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(g.outputs['True Normal'], sp.inputs[0])
    ng = nt.nodes.new('ShaderNodeMath'); ng.operation = 'MULTIPLY'; ng.inputs[1].default_value = -1; nt.links.new(sp.outputs['Y'], ng.inputs[0])
    tg = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(ng.outputs[0], tg.inputs['X']); nt.links.new(sp.outputs['X'], tg.inputs['Y'])
    P = ocoord(nt); d = nt.nodes.new('ShaderNodeVectorMath'); d.operation = 'DOT_PRODUCT'; nt.links.new(P, d.inputs[0]); nt.links.new(tg.outputs[0], d.inputs[1])
    pz_ = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(P, pz_.inputs[0])
    uv = nt.nodes.new('ShaderNodeCombineXYZ'); nt.links.new(d.outputs['Value'], uv.inputs['X']); nt.links.new(pz_.outputs['Z'], uv.inputs['Y'])
    ab = nt.nodes.new('ShaderNodeMath'); ab.operation = 'ABSOLUTE'; nt.links.new(sp.outputs['Z'], ab.inputs[0])
    gt = nt.nodes.new('ShaderNodeMath'); gt.operation = 'GREATER_THAN'; gt.inputs[1].default_value = .5; nt.links.new(ab.outputs[0], gt.inputs[0])
    mx_ = nt.nodes.new('ShaderNodeMix'); mx_.data_type = 'VECTOR'; nt.links.new(gt.outputs[0], mx_.inputs['Factor'])
    ia = [i for i in mx_.inputs if i.name == 'A' and i.type == 'VECTOR'][0]; ib = [i for i in mx_.inputs if i.name == 'B' and i.type == 'VECTOR'][0]
    nt.links.new(uv.outputs[0], ia); nt.links.new(P, ib); return [o for o in mx_.outputs if o.type == 'VECTOR'][0]
def brick(nt, vec, c1, c2, mortar, w, h, msz=.004, bias=0):
    b = nt.nodes.new('ShaderNodeTexBrick'); nt.links.new(vec, b.inputs['Vector'])
    b.inputs['Color1'].default_value = (*c1, 1); b.inputs['Color2'].default_value = (*c2, 1); b.inputs['Mortar'].default_value = (*mortar, 1)
    b.inputs['Scale'].default_value = 1; b.inputs['Mortar Size'].default_value = msz; b.inputs['Brick Width'].default_value = w; b.inputs['Row Height'].default_value = h
    b.inputs['Bias'].default_value = bias; b.offset = .5; return b
def bump(nt, h, strength=.3, dist=.02):
    b = nt.nodes.new('ShaderNodeBump'); b.invert = True; nt.links.new(h, b.inputs['Height']); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; return b.outputs['Normal']
def noise(nt, vec, scale, detail=4):
    n = nt.nodes.new('ShaderNodeTexNoise'); nt.links.new(vec, n.inputs['Vector']); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; return n
M = {
 'white': mat('branco', srgb('dcd8cf'), .62), 'white2': mat('branco2', srgb('d3cfc6'), .7),
 'slab': mat('laje', srgb('d9d6cf'), .7), 'glass': mat('vidro', srgb('1d2a33'), .06, 0, 1, 0),
 'rail': mat('guarda', srgb('aab4b8'), .15, 0, 1, .85, 1.5), 'railm': mat('metalon_branco', srgb('eeeeec'), .3, .35), 'cobo': mat('cobogo', srgb('e9e6e0'), .8), 'metal': mat('metal', srgb('2a2c2e'), .35, .8),
 'door': mat('porta', srgb('6b4a32'), .5), 'paver': mat('piso', srgb('b9b2a6'), .85),
 'stone': mat('pedra', srgb('8a7a68'), .85), 'ocre': mat('ocre', srgb('c39a66'), .85), 'stonedk': mat('pedra_esc', srgb('4f4842'), .9),
 'water': mat('agua', srgb('1d6fb8'), .03, 0, 1, .9, 1.33), 'water2': mat('agua2', srgb('35a7d8'), .03, 0, 1, .85, 1.33),
 'tile': mat('borda', srgb('e8dcc6'), .6), 'roofc': mat('telha', srgb('b85a33'), .7),
 'trunk': mat('tronco', srgb('8d8274'), .9), 'leaf': mat('folha', srgb('4d7a2c'), .55),
 'leaf2': mat('folha2', srgb('6a8f34'), .6), 'asph': mat('rua', srgb('8b8680'), .9),
 'sand': mat('areia', srgb('d8c39d'), .95), 'cliff': mat('falesia', srgb('c3713f'), .95),
 'scrub': mat('mato', srgb('b9a983'), .95), 'wood': mat('madeira', srgb('8a5a35'), .6),
 'grassg': mat('grama', srgb('5f8f37'), .9), 'car_r': mat('car_r', srgb('a41d1d'), .25, .3),
 'car_w': mat('car_w', srgb('dcdcdc'), .25, .3), 'car_k': mat('car_k', srgb('222428'), .25, .3),
 'car_y': mat('car_y', srgb('e0b21c'), .25, .3), 'tire': mat('pneu', srgb('111111'), .8),
 'wall': mat('muro', srgb('dbd5c8'), .8), 'umb': mat('ombrelone', srgb('f3efe6'), .7),
}
# chão do bairro: areia + mato ralo (ruído)
_nt = M['scrub'].node_tree; _n = _nt.nodes.new('ShaderNodeTexNoise'); _n.inputs['Scale'].default_value = .03
_n.inputs['Detail'].default_value = 6; _r = _nt.nodes.new('ShaderNodeValToRGB')
_r.color_ramp.elements[0].position = .42; _r.color_ramp.elements[0].color = (*srgb('cdb791'), 1)
_r.color_ramp.elements[1].position = .62; _r.color_ramp.elements[1].color = (*srgb('7d8648'), 1)
_tc = _nt.nodes.new('ShaderNodeTexCoord'); _nt.links.new(_tc.outputs['Object'], _n.inputs['Vector'])
_nt.links.new(_n.outputs['Fac'], _r.inputs['Fac']); _nt.links.new(_r.outputs['Color'], _nt.nodes['Principled BSDF'].inputs['Base Color'])
WALLC = [mat('casa%d' % i, srgb(c), .85) for i, c in enumerate(['f2ede3', 'efe2c4', 'e9d7a8', 'dfe6e8', 'f0d9c8', 'e8e8e0', 'cfe0d2'])]
GLB = 'glb' in sys.argv[-1]
# ---------- materiais realistas (lazer) ----------
def mosaic(name, c1, c2, base_rough=.15):
    m = mat(name, c1, base_rough); nt, b = NT(m); v = vcoord(nt)
    br = brick(nt, v, c1, c2, srgb('d8e2e6'), .025, .025, .0015, .2)
    nz = noise(nt, v, .6, 3); col = mixc(nt, .25, br.outputs['Color'], nz.outputs['Color'])
    if not GLB: nt.links.new(col, b.inputs['Base Color']); nt.links.new(bump(nt, br.outputs['Fac'], .15, .01), b.inputs['Normal'])
    return m
M['mos1'] = mosaic('mosaico_esc', srgb('124f93'), srgb('1a5fa6'))
M['mos2'] = mosaic('mosaico', srgb('1f7fc0'), srgb('2f93cf'))
M['mos3'] = mosaic('mosaico_cl', srgb('45b0dc'), srgb('5fc0e2'))
# superfície d'água: refração + ondulação
M['wsurf'] = mat('agua', srgb('e9f6fa'), .02, 0, 1, 1.0, 1.333)
if not GLB:
    nt, b = NT(M['wsurf']); v = ocoord(nt); n1 = noise(nt, v, .9, 3); n2 = noise(nt, v, 3.5, 2)
    mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'ADD'; nt.links.new(n1.outputs['Fac'], mm.inputs[0]); nt.links.new(n2.outputs['Fac'], mm.inputs[1])
    nt.links.new(bump(nt, mm.outputs['Value'], .22, .05), b.inputs['Normal'])
# granilite (mesas e bancos de concreto) e piso intertravado
def granite(name, c, sc_=180):
    m = mat(name, c, .75); nt, b = NT(m); v = ocoord(nt); nz = noise(nt, v, sc_, 2)
    r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(nz.outputs['Fac'], r.inputs['Fac'])
    r.color_ramp.elements[0].position = .35; r.color_ramp.elements[0].color = (*[x*.72 for x in c], 1)
    r.color_ramp.elements[1].position = .65; r.color_ramp.elements[1].color = (*[min(1, x*1.08) for x in c], 1)
    if not GLB: nt.links.new(r.outputs['Color'], b.inputs['Base Color']); nt.links.new(bump(nt, nz.outputs['Fac'], .25, .004), b.inputs['Normal'])
    return m
M['gran'] = granite('granilite', srgb('d9cfbd'))
M['deck'] = mat('deck', srgb('ddcfb2'), .7)
if not GLB:
    nt, b = NT(M['deck']); rot = nt.nodes.new('ShaderNodeMapping'); rot.inputs['Rotation'].default_value = (0, 0, ROT); nt.links.new(ocoord(nt), rot.inputs['Vector'])
    br = brick(nt, rot.outputs['Vector'], srgb('e4d6b8'), srgb('d5c4a0'), srgb('b9ab8e'), .4, .4, .004, .2)
    nz = noise(nt, ocoord(nt), 25, 4); nt.links.new(mixc(nt, .15, br.outputs['Color'], nz.outputs['Color']), b.inputs['Base Color'])
    nt.links.new(bump(nt, br.outputs['Fac'], .3, .006), b.inputs['Normal'])
M['coco'] = mat('coco', srgb('7d7a3a'), .6); M['inter'] = mat('interior', srgb('5a524a'), .8); M['curt'] = mat('cortina', srgb('ece4d4'), .9)
M['sconce'] = mat('arandela', srgb('2b2b2b'), .4, .6)
if not GLB:
    # reboco/pintura acrílica branca com leve textura
    for key, sc_ in (('white', 22), ('white2', 22)):
        nt, b = NT(M[key]); nz = noise(nt, ocoord(nt), sc_, 6); nz2 = noise(nt, ocoord(nt), .35, 3)
        nt.links.new(bump(nt, nz.outputs['Fac'], .06, .004), b.inputs['Normal'])
        base = b.inputs['Base Color'].default_value[:3]
        nt.links.new(mixc(nt, nz2.outputs['Fac'], tuple(x*.93 for x in base), base), b.inputs['Base Color'])
    # vidro real (reflexo + transparência) — interiores e cortinas atrás
    nt, b = NT(M['glass']); b.inputs['Base Color'].default_value = (*srgb('dfe9ea'), 1); b.inputs['Transmission Weight'].default_value = 1
    b.inputs['Roughness'].default_value = .01; b.inputs['IOR'].default_value = 1.52
    nt, b = NT(M['inter']); nz = noise(nt, ocoord(nt), 1.5, 3)
    nt.links.new(mixc(nt, nz.outputs['Fac'], srgb('3b342e'), srgb('8a7b6a')), b.inputs['Base Color'])
    # porcelanato 60x60 nos decks
    nt, b = NT(M['slab']); br = brick(nt, ocoord(nt), srgb('d4cfc6'), srgb('cbc5bb'), srgb('a9a399'), .6, .6, .003, 0)
    nt.links.new(br.outputs['Color'], b.inputs['Base Color']); nt.links.new(bump(nt, br.outputs['Fac'], .2, .004), b.inputs['Normal']); b.inputs['Roughness'].default_value = .35
M['cush'] = mat('almofada', srgb('2f6fa6'), .8)
M['brick'] = mat('tijolo', srgb('9c4a2e'), .85)
if not GLB:
    nt, b = NT(M['brick']); br = brick(nt, vcoord(nt), srgb('a3502f'), srgb('8a3f26'), srgb('cfc6b8'), .23, .075, .008, .1)
    nt.links.new(br.outputs['Color'], b.inputs['Base Color']); nt.links.new(bump(nt, br.outputs['Fac'], .4, .01), b.inputs['Normal'])
    # muro em bloco (juntas leves)
    nt, b = NT(M['wall']); br = brick(nt, vcoord(nt), srgb('dbd5c8'), srgb('d5cec0'), srgb('c6beaf'), .4, .2, .006, 0)
    nt.links.new(br.outputs['Color'], b.inputs['Base Color']); nt.links.new(bump(nt, br.outputs['Fac'], .2, .01), b.inputs['Normal'])
    # folhas de coqueiro com textura e transparência
    nt, b = NT(M['leaf']); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(S + 'frond.png')
    hs = nt.nodes.new('ShaderNodeHueSaturation'); nt.links.new(t.outputs['Color'], hs.inputs['Color']); hs.inputs['Value'].default_value = .85
    nt.links.new(hs.outputs['Color'], b.inputs['Base Color']); nt.links.new(t.outputs['Alpha'], b.inputs['Alpha'])
    b.inputs['Subsurface Weight'].default_value = 0; b.inputs['Roughness'].default_value = .5
    M['leaf2'] = M['leaf'].copy(); M['leaf2'].name = 'folha2'
    nt2, _ = NT(M['leaf2']); [n for n in nt2.nodes if n.type == 'HUE_SAT'][0].inputs['Hue'].default_value = .53
    # tronco anelado
    nt, b = NT(M['trunk']); w = nt.nodes.new('ShaderNodeTexWave'); nt.links.new(ocoord(nt), w.inputs['Vector'])
    w.wave_type = 'BANDS'; w.bands_direction = 'Z'; w.inputs["Scale"].default_value = 4; w.inputs["Distortion"].default_value = 2
    nt.links.new(bump(nt, w.outputs['Fac'], .25, .02), b.inputs['Normal'])
    nt.links.new(mixc(nt, w.outputs['Fac'], srgb('857a6b'), srgb('9b9080')), b.inputs['Base Color'])

def obj(name, bm, mats):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free()
    if name in ('terreno_lote', 'entorno', 'arvores', 'agua_piscina'): me.shade_smooth()
    for m in mats: me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); return o

class MB:  # acumulador de malha com índice de material
    def __init__(s, mats): s.bm = bmesh.new(); s.mats = list(mats); s.idx = {m.name: i for i, m in enumerate(mats)}
    def mi(s, m):
        if m.name not in s.idx: s.idx[m.name] = len(s.mats); s.mats.append(m)
        return s.idx[m.name]
    def box8(s, pts, m):  # 8 cantos (x0y0z0,x1y0z0,x1y1z0,x0y1z0, mesmo em z1)
        v = [s.bm.verts.new(p) for p in pts]; i = s.mi(m)
        F = [(0, 3, 2, 1), (4, 5, 6, 7), (0, 1, 5, 4), (1, 2, 6, 5), (2, 3, 7, 6), (3, 0, 4, 7)]
        for f in F:
            fc = s.bm.faces.new([v[k] for k in f]); fc.material_index = i
    def box(s, x0, x1, y0, y1, z0, z1, m, T=None):
        P = [(x0, y0, z0), (x1, y0, z0), (x1, y1, z0), (x0, y1, z0), (x0, y0, z1), (x1, y0, z1), (x1, y1, z1), (x0, y1, z1)]
        if T: P = [T(*p) for p in P]
        s.box8(P, m)
    def prism(s, poly, z0, z1, m, mtop=None):  # polígono extrudado (tampa via triangulação)
        n = len(poly); i = s.mi(m); it = s.mi(mtop or m)
        b = [s.bm.verts.new((x, y, z0)) for x, y in poly]; t = [s.bm.verts.new((x, y, z1)) for x, y in poly]
        for k in range(n):
            f = s.bm.faces.new([b[k], b[(k+1) % n], t[(k+1) % n], t[k]]); f.material_index = i
        try:
            ft = s.bm.faces.new(t); ft.material_index = it
            fb = s.bm.faces.new(list(reversed(b))); fb.material_index = i
        except ValueError: pass
    def face(s, poly, z, m):
        if poly is None or len(poly) < 3: return
        f = s.bm.faces.new([s.bm.verts.new((x, y, z)) for x, y in poly]); f.material_index = s.mi(m)
    def done(s, name, recalc=True):
        if recalc: bmesh.ops.recalc_face_normals(s.bm, faces=s.bm.faces[:])
        return obj(name, s.bm, s.mats)

def area(p): return sum(p[i-1][0]*p[i][1] - p[i][0]*p[i-1][1] for i in range(len(p)))/2
def ccw(p): return p if area(p) > 0 else p[::-1]

# ---------- chalés ----------
def unit_T(u):
    a = u['ang']; m = u['m']; px, py = u['p']; z0 = u['z']
    n = (math.cos(a), math.sin(a)); w = (-math.sin(a)*m, math.cos(a)*m)
    return lambda N, Wd, Z: (px + n[0]*N + w[0]*Wd, py + n[1]*N + w[1]*Wd, z0 + Z)
GLB = 'glb' in sys.argv[-1]
def car(CAR, T, n0, w0, col):  # carro simples: carroceria + cabine + rodas
    CAR.box(n0, n0+4.2, w0, w0+1.75, .3, .95, col, T)
    CAR.box(n0+.9, n0+3.1, w0+.12, w0+1.63, .95, 1.42, M['glass'], T)
    for dn in (.7, 3.4):
        for dw in (.05, 1.5): CAR.box(n0+dn, n0+dn+.6, w0+dw, w0+dw+.2, 0, .6, M['tire'], T)
cars = [M['car_w'], M['car_r'], M['car_k'], M['car_y'], M['car_w'], M['car_k']]
M['cglass'] = mat('vidro_carro', srgb('1b2228'), .05, .0); M['rim'] = mat('aro', srgb('b8bcc0'), .25, 1.0)
M['hl'] = mat('farol', srgb('f2f2ee'), .1, emis=None) if False else mat('farol', srgb('f2f2ee'), .1)
M['tl'] = mat('lanterna', srgb('8f0f12'), .2); M['plast'] = mat('plastico', srgb('202224'), .6)
for k in ('car_r', 'car_w', 'car_k', 'car_y'):
    bb = M[k].node_tree.nodes['Principled BSDF']; bb.inputs['Coat Weight'].default_value = 1; bb.inputs['Coat Roughness'].default_value = .03
    bb.inputs['Metallic'].default_value = .55; bb.inputs['Roughness'].default_value = .32
def car2(name, T, n0, w0, col, L=4.25, Wd=1.78):
    """hatch/SUV compacto: perfil lateral extrudado com chanfros (modificador bevel), estufa de vidro, rodas com aro"""
    bm = bmesh.new(); mats = [col, M['cglass'], M['tire'], M['rim'], M['hl'], M['tl'], M['plast']]
    def prism_nw(prof, wa, wb, mi):  # prof: [(n,z)] fechado; extrusão em w
        A = [bm.verts.new(T(n0+n, w0+wa, z)) for n, z in prof]; B = [bm.verts.new(T(n0+n, w0+wb, z)) for n, z in prof]
        k = len(prof)
        for i in range(k): f = bm.faces.new([A[i], A[(i+1) % k], B[(i+1) % k], B[i]]); f.material_index = mi
        f = bm.faces.new(A); f.material_index = mi; f = bm.faces.new(B[::-1]); f.material_index = mi
    # carroceria (frente em n = L, voltada para a rua)
    body = [(0, .34), (L, .34), (L, .62), (L-.08, .78), (L-.95, .92), (2.75, .98), (.25, .98), (0, .86)]
    prism_nw(body, 0, Wd, 0)
    roof = [(.32, .98), (2.62, .98), (1.95, 1.5), (.55, 1.52), (.3, 1.32)]
    prism_nw(roof, .1, Wd-.1, 1)                                   # estufa (vidros)
    prism_nw([(.6, 1.5), (1.9, 1.5), (1.85, 1.56), (.65, 1.57)], .14, Wd-.14, 0)   # teto
    for pa, pb in ((.33, .4), (1.35, 1.42), (2.55, 2.62)):          # colunas
        prism_nw([(pa, .98), (pb, .98), (pb-.03, 1.5), (pa-.03, 1.5)], .09, .12, 0); prism_nw([(pa, .98), (pb, .98), (pb-.03, 1.5), (pa-.03, 1.5)], Wd-.12, Wd-.09, 0)
    prism_nw([(L-.02, .66), (L+.01, .66), (L+.01, .74), (L-.02, .76)], .12, .42, 4); prism_nw([(L-.02, .66), (L+.01, .66), (L+.01, .74), (L-.02, .76)], Wd-.42, Wd-.12, 4)
    prism_nw([(-.01, .72), (.02, .72), (.02, .84), (-.01, .84)], .1, .35, 5); prism_nw([(-.01, .72), (.02, .72), (.02, .84), (-.01, .84)], Wd-.35, Wd-.1, 5)
    prism_nw([(-.03, .3), (L+.03, .3), (L+.03, .44), (-.03, .44)], -.01, Wd+.01, 6)   # para-choques/saias
    o = obj(name, bm, mats)
    bv = o.modifiers.new('bv', 'BEVEL'); bv.width = .045; bv.segments = 3; bv.limit_method = 'ANGLE'
    for p in o.data.polygons: p.use_smooth = True
    # rodas
    for dn in (.78, L-.82):
        for wa, wb in ((-.02, .22), (Wd-.22, Wd+.02)):
            wb_ = bmesh.new(); c = T(n0+dn, w0+(wa+wb)/2, .33); a0 = T(n0+dn, w0+wa, .33); a1 = T(n0+dn, w0+wb, .33)
            ax = Vector(a1) - Vector(a0); rot = Vector((0, 0, 1)).rotation_difference(ax.normalized()).to_matrix().to_4x4()
            bmesh.ops.create_cone(wb_, cap_ends=True, segments=28, radius1=.33, radius2=.33, depth=ax.length, matrix=Matrix.Translation(Vector(c)) @ rot)
            ow = obj(name + '_roda', wb_, [M['tire']]); ow.data.shade_smooth()
            rb = bmesh.new(); bmesh.ops.create_cone(rb, cap_ends=True, segments=20, radius1=.21, radius2=.21, depth=ax.length+.012, matrix=Matrix.Translation(Vector(c)) @ rot)
            orr = obj(name + '_aro', rb, [M['rim']]); orr.data.shade_smooth()

def uniao(CX):
    """casca externa da união de caixas alinhadas aos eixos: sem faces internas nem coplanares (que queimavam/manchavam a luz assada)"""
    import numpy as np
    ax = [sorted({round(v, 4) for c in CX for v in c[2*k:2*k+2]}) for k in range(3)]; ix = [{v: i for i, v in enumerate(a)} for a in ax]
    M_ = np.zeros([len(a)+1 for a in ax], bool)
    for c in CX: q = [ix[k//2][round(c[k], 4)] for k in range(6)]; M_[q[0]+1:q[1]+1, q[2]+1:q[3]+1, q[4]+1:q[5]+1] = True
    out = []
    for k in range(3):
        a, b = [i for i in range(3) if i != k]
        for i in range(M_.shape[k]):
            j = min(i+1, M_.shape[k]-1); A = np.take(M_, i, k); B = np.take(M_, j, k) if i+1 < M_.shape[k] else np.zeros_like(A)
            for lado, F in ((1, A & ~B), (-1, B & ~A)):
                F = F.copy()
                for p in range(F.shape[0]):
                    for q in range(F.shape[1]):
                        if not F[p, q]: continue
                        q1 = q
                        while q1+1 < F.shape[1] and F[p, q1+1]: q1 += 1
                        p1 = p
                        while p1+1 < F.shape[0] and F[p1+1, q:q1+1].all(): p1 += 1
                        F[p:p1+1, q:q1+1] = False; P = []
                        for u_, v_ in ((p-1, q-1), (p1, q-1), (p1, q1), (p-1, q1)): t = [0, 0, 0]; t[k] = ax[k][i]; t[a] = ax[a][u_]; t[b] = ax[b][v_]; P.append(tuple(t))
                        out.append((P, k, lado))
    return out
import sys as _s; _s.path.insert(0, S.rstrip('/')); import carro_bl, palmeira_bl
CARROS = []
W0, W1 = -1.92, 2.83
for u in D['units']:
    CH = MB([M['white']])
    T = unit_T(u); CAIXAS = []
    def b(x0, x1, y0, y1, z0, z1, m, T_=None, solta=False):
        if m is M['white'] and not solta: CAIXAS.append((x0, x1, y0, y1, z0, z1))
        else: CH.box(x0, x1, y0, y1, z0, z1, m, T_)
    wt, gl, sl = M['white'], M['glass'], M['slab']
    # térreo — recuado sob o superior nos fundos, como nas fotos
    b(-3.0, 1.3, W0, W1, 0, 2.95, wt, T)                  # corpo térreo (sala/cozinha)
    b(1.3, 6.4, W0, -.55, 0, 2.95, wt, T)                 # faixa de acesso social + lavabo
    b(1.3, 6.81, -.55, W1, -.05, .08, M['paver'], T)      # piso garagem
    b(1.3, 6.81, W1-.15, W1, 0, 2.95, wt, T)              # parede de divisa da garagem
    b(-5.99, -3.0, W0, W1, -.05, .22, sl, T)              # deck posterior elevado (AR-CONC)
    b(-3.6, -3.0, W0, W0+.18, 0, 2.95, wt, T); b(-3.6, -3.0, W1-.18, W1, 0, 2.95, wt, T)   # paredes laterais da varanda
    # superior
    b(-3.6, 5.6, W0, W1, 2.95, 5.9, wt, T)
    b(1.3, 6.81, W0, W1, 2.75, 3.05, wt, T)               # laje sobre a garagem / varanda frontal
    b(-4.59, -3.6, W0, W1, 2.78, 3.0, wt, T)              # sacada posterior em balanço
    b(5.45, 6.81, W0, W1, 5.9, 6.1, wt, T)                # aba frontal
    b(-4.7, -3.6, W0, W1, 5.9, 6.1, wt, T)                # aba posterior sobre a sacada
    b(-3.6, 5.6, W0, W1, 5.9, 6.45, wt, T)                # platibanda
    b(-3.45, 5.45, W0+.15, W1-.15, 6.45, 6.47, M['white2'], T)
    b(-.94, .96, -1.78, 1.07, 6.45, 7.55, wt, T)          # castelo da caixa d'água
    # guarda-corpos em metalon branco (fotos da obra): 6 tubos 50x30 horizontais + corrimão, montantes recuados
    for nn, z0_, sg in ((6.74, 3.05, -1), (-4.53, 3.0, 1)):
        for k in range(6):
            zz = .12 + k*.165; b(nn-.015, nn+.015, W0+.04, W1-.04, z0_+zz, z0_+zz+.05, M['railm'], T)
        b(nn-.03, nn+.03, W0+.02, W1-.02, z0_+1.04, z0_+1.1, M['railm'], T)                     # corrimão
        for wj in (W0+.05, W0+(W1-W0)*.36, W0+(W1-W0)*.68, W1-.05):
            p0 = nn + sg*.06; b(min(nn, p0)-.02, max(nn, p0)+.02, wj-.025, wj+.025, z0_, z0_+1.1, M['railm'], T)
    # esquadrias (vidro com caixilho branco)
    def win(n0, w0, w1, z0, z1, face, sill=False):
        f_ = 1 if face > 0 else -1
        N = lambda a, c: (n0 + f_*a, n0 + f_*c) if f_ > 0 else (n0 + f_*c, n0 + f_*a)
        b(*N(0, .012), w0, w1, z0, z1, M['inter'], T)                       # ambiente interno
        cw = (w1-w0)*.22
        for c0, c1 in ((w0+.05, w0+.05+cw), (w1-.05-cw, w1-.05)): b(*N(.012, .03), c0, c1, z0+.05, z1-.06, M['curt'], T)   # cortinas
        b(*N(.045, .055), w0, w1, z0, z1, gl, T)                             # vidro
        for ww in (w0, w1-.05, (w0+w1)/2-.025): b(*N(.012, .075), ww, ww+.05, z0, z1, M['white'], T, True)   # caixilho
        b(*N(.012, .075), w0, w1, z0, z0+.05, M['white'], T, True); b(*N(.012, .075), w0, w1, z1-.05, z1, M['white'], T, True)
        if sill: b(*N(0, .12), w0-.05, w1+.05, z0-.04, z0, M['white2'], T)
    win(5.6, -1.1, 2.3, 3.1, 5.35, 1)                     # porta-janela da suíte (frente)
    b(6.4, 6.44, -1.65, -.8, 0, 2.2, M['door'], T)        # porta social
    b(6.36, 6.38, -.95, -.6, .3, 2.5, M['inter'], T)       # fundo escuro do cobogó
    for k in range(13): b(6.38, 6.48, -.95, -.6, .3 + k*.183, .3 + k*.183 + .035, M['cobo'], T)
    for k in range(3): b(6.38, 6.48, -.95 + k*.1575, -.95 + k*.1575 + .035, .3, 2.5, M['cobo'], T)
    win(1.3, -.2, 1.0, 1.2, 2.2, 1, True)                 # janela da cozinha p/ garagem
    win(-3.0, -.9, 2.1, .22, 2.45, -1)                    # porta de correr sala -> deck
    win(-3.6, -.7, 2.1, 3.05, 5.3, -1)                    # porta-janela quarto (fundos)
    win(-3.6, -1.65, -1.15, 4.0, 5.1, -1, True)
    for ww, sg in ((W0, -1), (W1, 1)):                    # frestas verticais nas laterais dos desencontros
        for nn in (-2.6, 4.2):
            w_ = (ww-.04, ww) if sg < 0 else (ww, ww+.04)
            b(nn, nn+.25, w_[0], w_[1], 3.3, 5.5, gl, T); b(nn, nn+.25, w_[0], w_[1], .8, 2.4, gl, T)
    for ww in (-1.15, 2.35): b(-3.06, -3.0, ww-.06, ww+.06, 2.2, 2.42, M['sconce'], T)   # arandelas
    b(6.4, 6.46, -2.0, -1.88, 2.2, 2.4, M['sconce'], T)
    if not GLB:  # mesa redonda + 2 poltronas azuis na varanda (imagens do projeto)
        tn, tw = -4.6, .5
        b(tn-.3, tn+.3, tw-.3, tw+.3, .92, .95, M['white2'], T); b(tn-.03, tn+.03, tw-.03, tw+.03, .22, .92, M['metal'], T)
        for dw in (-.75, .75):
            b(tn-.28, tn+.28, tw+dw-.28, tw+dw+.28, .62, .7, M['cush'], T); b(tn-.32, tn-.24, tw+dw-.28, tw+dw+.28, .7, 1.15, M['cush'], T)
            for a_ in (-.25, .25):
                for c_ in (-.25, .25): b(tn+a_-.02, tn+a_+.02, tw+dw+c_-.02, tw+dw+c_+.02, .22, .62, M['metal'], T)
    bmesh.ops.recalc_face_normals(CH.bm, faces=CH.bm.faces[:])
    for P_, k_, l_ in uniao(CAIXAS):
        f_ = CH.bm.faces.new([CH.bm.verts.new(T(*q_)) for q_ in P_]); f_.material_index = 0; f_.normal_update()
        n_ = [0, 0, 0]; n_[k_] = l_; o_ = Vector(T(0, 0, 0)); d_ = Vector(T(*n_)) - o_
        if f_.normal.dot(d_) < 0: f_.normal_flip()
    # carro na garagem (~80% das casas): malhas compartilhadas de carro.py
    ca_ = {'id': u['id'], 'on': rnd.random() < .8, 't': 'suv' if (u['id']*7) % 5 in (0, 2) else 'hatch', 'c': ('branco', 'prata', 'grafite', 'preto', 'branco', 'vermelho', 'prata', 'azul')[(u['id']*3) % 8]}
    pc_ = T(4.9 + rnd.uniform(-.06, .08), 1.78 + rnd.uniform(-.04, .02), .08); ca_['p'] = [round(v, 3) for v in pc_]; ca_['ang'] = round(u['ang'] + rnd.uniform(-.02, .02), 4); CARROS.append(ca_)
    if ca_['on']: carro_bl.por('carro_%02d' % u['id'], ca_['t'], ca_['c'], Matrix.Translation(pc_) @ Matrix.Rotation(ca_['ang'], 4, 'Z'))
    CH.done('chale_%02d' % u['id'], False)

# ---------- piso do condomínio (textura gerada do DXF) + terreno ----------
G = json.load(open(S + 'ground.json')); X0, Y0, SZ = G['X0'], G['Y0'], G['SZ']
img = bpy.data.images.load(S + ('ground_web.jpg' if GLB else 'ground.jpg'))
mg = bpy.data.materials.new('chao'); nt = mg.node_tree
tx = nt.nodes.new('ShaderNodeTexImage'); tx.image = img
nt.links.new(tx.outputs['Color'], nt.nodes['Principled BSDF'].inputs['Base Color'])
nt.nodes['Principled BSDF'].inputs['Roughness'].default_value = .85
bm = bmesh.new(); uvl = bm.loops.layers.uv.new()
N = 70 if GLB else 140; step = SZ/N; V = {}
for i in range(N+1):
    for j in range(N+1):
        lx, ly = X0 + i*step, Y0 + j*step; wx, wy = Wl(lx, ly); V[i, j] = bm.verts.new((wx, wy, H(wx, wy)))
def inpoly(x, y, p):
    c = False
    for k in range(len(p)):
        (x1, y1), (x2, y2) = p[k-1], p[k]
        if (y1 > y) != (y2 > y) and x < x1 + (y-y1)*(x2-x1)/(y2-y1): c = not c
    return c
HOLES = D['polys']['pool'] + D['polys']['pool2'] + D['polys']['beachpool']
def inpool(x, y): return any(inpoly(x, y, p) for p in HOLES)
def inlot_m(x, y, m=.6):
    lx, ly = Lw(x, y); return 21.5-m < lx < 80.3+m and 58.8-m < ly < 117.6+m
for i in range(N):
    for j in range(N):
        if any(inpool(V[a, c].co.x, V[a, c].co.y) for a, c in ((i, j), (i+1, j), (i+1, j+1), (i, j+1))): continue  # vão da piscina
        if not any(inlot_m(V[a, c].co.x, V[a, c].co.y) for a, c in ((i, j), (i+1, j), (i+1, j+1), (i, j+1))): continue  # fora do muro: só o mapa de satélite
        f = bm.faces.new([V[i, j], V[i+1, j], V[i+1, j+1], V[i, j+1]])
        for l, (a, c) in zip(f.loops, [(i, j), (i+1, j), (i+1, j+1), (i, j+1)]): l[uvl].uv = (a/N, c/N)
obj('terreno_lote', bm, [mg])
if not GLB:  # grama, piso intertravado e deck procedurais guiados pela planta (máscara de cor)
    nt = mg.node_tree; b_ = nt.nodes['Principled BSDF']; sp = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(tx.outputs['Color'], sp.inputs['Color'])
    def mth(op, a, b, clamp=False):
        n = nt.nodes.new('ShaderNodeMath'); n.operation = op; n.use_clamp = clamp
        for k, v in enumerate((a, b)):
            if isinstance(v, (int, float)): n.inputs[k].default_value = v
            else: nt.links.new(v, n.inputs[k])
        return n.outputs['Value']
    gm = mth('MULTIPLY', mth('SUBTRACT', sp.outputs['Green'], sp.outputs['Red']), 9, True)            # grama
    tm = mth('MULTIPLY', mth('SUBTRACT', mth('SUBTRACT', sp.outputs['Red'], sp.outputs['Blue']), .22), 7, True)  # deck bege
    v = ocoord(nt)
    pav = brick(nt, v, srgb('bdb6aa'), srgb('a9a295'), srgb('8d877d'), .2, .1, .006, .1)       # intertravado cinza
    rot = nt.nodes.new('ShaderNodeMapping'); rot.inputs['Rotation'].default_value = (0, 0, ROT + .785); nt.links.new(v, rot.inputs['Vector'])
    dk = brick(nt, rot.outputs['Vector'], srgb('e3d3b4'), srgb('d6c29d'), srgb('b8a888'), .3, .15, .005, .15)   # deck bege (travertino)
    gn = noise(nt, v, 1.4, 6); gn2 = noise(nt, v, 90, 2)
    gr = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(mth('ADD', mth('MULTIPLY', gn.outputs['Fac'], .7), mth('MULTIPLY', gn2.outputs['Fac'], .3)), gr.inputs['Fac'])
    gr.color_ramp.elements[0].position = .3; gr.color_ramp.elements[0].color = (*srgb('3d6b1f'), 1)
    gr.color_ramp.elements[1].position = .75; gr.color_ramp.elements[1].color = (*srgb('6f9a36'), 1)
    grass = gr.outputs['Color']
    col = mixc(nt, gm, mixc(nt, tm, pav.outputs['Color'], dk.outputs['Color']), grass)
    nt.links.new(col, b_.inputs['Base Color'])
    hgt = mth('ADD', mth('MULTIPLY', gn2.outputs['Fac'], gm), mth('MULTIPLY', mth('SUBTRACT', 1, gm), mth('MAXIMUM', mth('MULTIPLY', pav.outputs['Fac'], mth('SUBTRACT', 1, tm)), mth('MULTIPLY', dk.outputs['Fac'], tm))))
    nt.links.new(bump(nt, hgt, .35, .01), b_.inputs['Normal'])
    b_.inputs['Roughness'].default_value = .8

# chão real: imagem de satélite (Esri World Imagery) alinhada pela quadra do condomínio
SAT = json.load(open(S + '../sat/sat.json')); CU, CV, MPP, IW, IH = SAT['cu'], SAT['cv'], SAT['mpp'], SAT['w'], SAT['h']
def satmat(name, path):
    m = bpy.data.materials.new(name); nt = m.node_tree; t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(path)
    t.extension = 'EXTEND'; b_ = nt.nodes['Principled BSDF']; b_.inputs['Roughness'].default_value = .9
    hs = nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Saturation'].default_value = .86; hs.inputs['Value'].default_value = .66
    bc = nt.nodes.new('ShaderNodeMix'); bc.data_type = 'RGBA'; bc.blend_type = 'MULTIPLY'; bc.inputs['Factor'].default_value = 1   # grão do solo: quebra o borrão da imagem de perto
    n1, n2 = noise(nt, ocoord(nt), 2.2, 6), noise(nt, ocoord(nt), .35, 3); mr = nt.nodes.new('ShaderNodeMapRange'); md = nt.nodes.new('ShaderNodeMath'); md.operation = 'ADD'; nt.links.new(n1.outputs['Fac'], md.inputs[0]); nt.links.new(n2.outputs['Fac'], md.inputs[1])
    nt.links.new(md.outputs[0], mr.inputs['Value']); mr.inputs['From Min'].default_value = .70; mr.inputs['From Max'].default_value = 1.3; mr.inputs['To Min'].default_value = .62; mr.inputs['To Max'].default_value = 1.30
    bcA = [i for i in bc.inputs if i.name == 'A' and i.type == 'RGBA'][0]; bcB = [i for i in bc.inputs if i.name == 'B' and i.type == 'RGBA'][0]; nt.links.new(mr.outputs['Result'], bcB); nt.links.new(bump(nt, n1.outputs['Fac'], .5, .12), b_.inputs['Normal'])
    nt.links.new(t.outputs['Color'], hs.inputs['Color']); nt.links.new(hs.outputs['Color'], bcA); nt.links.new([o for o in bc.outputs if o.type == 'RGBA'][0], b_.inputs['Base Color'])
    return m
M['sat'] = satmat('satelite', S + '../sat/' + ('z18h.jpg' if GLB else 'z18m.jpg'))
M['sat17'] = satmat('satelite17', S + '../sat/' + ('z17g.jpg' if GLB else 'z17m.jpg'))
def UVs(x, y): return ((CU + x/MPP)/IW, 1 - (CV - y/MPP)/IH)
bm = bmesh.new(); uvl = bm.loops.layers.uv.new(); n = 90 if GLB else 160; V = {}
X0s, X1s = -CU*MPP, (IW-CU)*MPP; Y0s, Y1s = -(IH-CV)*MPP, CV*MPP
for i in range(n+1):
    for j in range(n+1):
        x = X0s + (X1s-X0s)*i/n; y = Y0s + (Y1s-Y0s)*j/n; V[i, j] = bm.verts.new((x, y, HE(*ALN(x, y)) - .15))
# perto do lote a malha é 12x mais fina (1,5 m), para o chão encostar no muro e na calçada sem buracos
FN = 12; _i = lambda v: int((v - X0s)/(X1s-X0s)*n); _j = lambda v: int((v - Y0s)/(Y1s-Y0s)*n); I0, I1, J0, J1 = _i(-75), _i(75)+1, _j(-75), _j(75)+1
for i in range(n):
    for j in range(n):
        if I0 <= i < I1 and J0 <= j < J1: continue
        f = bm.faces.new([V[i, j], V[i+1, j], V[i+1, j+1], V[i, j+1]])
        for l in f.loops: l[uvl].uv = UVs(l.vert.co.x, l.vert.co.y)
VF = {}
for a_ in range((I1-I0)*FN+1):
    for b_ in range((J1-J0)*FN+1):
        gi, gj = I0 + a_/FN, J0 + b_/FN; x = X0s + (X1s-X0s)*gi/n; y = Y0s + (Y1s-Y0s)*gj/n; z = HE(*ALN(x, y)) - .15
        if gi in (I0, I1): k0 = min(int(gj), J1-1); z = V[int(gi), k0].co.z*(1-(gj-k0)) + V[int(gi), k0+1].co.z*(gj-k0)
        elif gj in (J0, J1): k0 = min(int(gi), I1-1); z = V[k0, int(gj)].co.z*(1-(gi-k0)) + V[k0+1, int(gj)].co.z*(gi-k0)
        VF[a_, b_] = bm.verts.new((x, y, z))
for a_ in range((I1-I0)*FN):
    for b_ in range((J1-J0)*FN):
        q_ = [VF[a_, b_], VF[a_+1, b_], VF[a_+1, b_+1], VF[a_, b_+1]]
        f = bm.faces.new(q_)
        for l in f.loops: l[uvl].uv = UVs(l.vert.co.x, l.vert.co.y)
for v_ in [v_ for v_ in bm.verts if not v_.link_faces]: bm.verts.remove(v_)
for v_ in bm.verts:
    X_, Y_ = ALN(v_.co.x, v_.co.y); v_.co = (X_, Y_, v_.co.z - (2.45 if inlot_m(X_, Y_, .6) else 0))
if not GLB:  # encosta o chão no muro (no GLB quem faz é encosta.py): a primeira fileira sob o lote sobe e vai para o eixo do muro
    _ux = Vector((D['lot'][1][0]-D['lot'][0][0], D['lot'][1][1]-D['lot'][0][1])).normalized(); _uy = Vector((-_ux.y, _ux.x)); _MX = 29.9; _af = {v_: inlot_m(v_.co.x, v_.co.y, .6) for v_ in bm.verts}
    _bd = [v_ for v_ in bm.verts if _af[v_] and any(not _af[q_] for f_ in v_.link_faces for q_ in f_.verts)]; _bs = set(_bd)
    for f_ in {f_ for v_ in _bd for f_ in v_.link_faces if all(_af[q_] for q_ in f_.verts)}: bm.faces.remove(f_)
    for v_ in _bd:
        a_, b_ = v_.co.xy @ _ux, v_.co.xy @ _uy
        if abs(a_) >= abs(b_): a_ = math.copysign(_MX, a_); b_ = math.copysign(_MX, b_) if abs(b_) > _MX-1.1 else b_
        else: b_ = math.copysign(_MX, b_); a_ = math.copysign(_MX, a_) if abs(a_) > _MX-1.1 else a_
        p_ = _ux*a_ + _uy*b_; v_.co = (p_.x, p_.y, v_.co.z + 2.45); dx_, dy_ = p_.x*math.cos(_AT) + p_.y*math.sin(_AT), -p_.x*math.sin(_AT) + p_.y*math.cos(_AT)
        for l in v_.link_loops: l[uvl].uv = UVs(dx_ + _AS[0], dy_ + _AS[1])
obj('entorno', bm, [M['sat']])
# imagem z17 (4 km, inclui o mar e a praia) por baixo
C17 = (2768.6 + 37.5/1.1901, 2771.1 + 21.6/1.1901); M17 = 1.1901; S17 = 5376
bm = bmesh.new(); uvl = bm.loops.layers.uv.new()
n17 = 110; V = {}
x0, x1, y0, y1 = -C17[0]*M17, (S17-C17[0])*M17, -(S17-C17[1])*M17, C17[1]*M17
for i in range(n17+1):
    for j in range(n17+1):
        x = x0 + (x1-x0)*i/n17; y = y0 + (y1-y0)*j/n17; ins = X0s+30 < x < X1s-30 and Y0s+30 < y < Y1s-30; V[i, j] = bm.verts.new((x, y, HE(*ALN(x, y)) - (9 if ins else .8)))
for i in range(n17):
    for j in range(n17):
        f = bm.faces.new([V[i, j], V[i+1, j], V[i+1, j+1], V[i, j+1]])
        for l in f.loops: l[uvl].uv = ((l.vert.co.x - x0)/(x1-x0), (l.vert.co.y - y0)/(y1-y0))
for v_ in bm.verts: v_.co = (*ALN(v_.co.x, v_.co.y), v_.co.z)
obj('entorno17', bm, [M['sat17']])
if not GLB:  # mar aberto além da imagem de satélite, até o horizonte, clareando com a distância
    m_ = bpy.data.materials.new('mar_aberto'); nt = m_.node_tree; b_ = nt.nodes['Principled BSDF']; b_.inputs['Roughness'].default_value = .9
    cd_ = nt.nodes.new('ShaderNodeCameraData'); mr = nt.nodes.new('ShaderNodeMapRange'); mr.inputs['From Min'].default_value = 2500; mr.inputs['From Max'].default_value = 26000; mr.interpolation_type = 'SMOOTHSTEP'
    nt.links.new(cd_.outputs['View Distance'], mr.inputs['Value']); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; nt.links.new(mr.outputs['Result'], mx.inputs['Factor'])
    a_, c_ = [i for i in mx.inputs if i.type == 'RGBA']; a_.default_value = (.013, .058, .09, 1); c_.default_value = (.22, .33, .42, 1); nt.links.new([o for o in mx.outputs if o.type == 'RGBA'][0], b_.inputs['Base Color'])
    bm = bmesh.new(); R_ = 45000; bm.faces.new([bm.verts.new((sx*R_, sy*R_, -34)) for sx, sy in ((-1, -1), (1, -1), (1, 1), (-1, 1))]); obj('mar_aberto', bm, [m_])

# ---------- calçadas, ruas e muros ----------
EX = MB([M['paver']])
lot = D['lot']; outer = D['outer']
def seg_strip(a, b, w, zoff, m, steps=None):
    L = math.dist(a, b); k = steps or max(2, int(L/4)); dx, dy = (b[0]-a[0])/L, (b[1]-a[1])/L; nx, ny = -dy*w/2, dx*w/2
    for s in range(k):
        p0 = (a[0]+(b[0]-a[0])*s/k, a[1]+(b[1]-a[1])*s/k); p1 = (a[0]+(b[0]-a[0])*(s+1)/k, a[1]+(b[1]-a[1])*(s+1)/k)
        q = [(p0[0]-nx, p0[1]-ny), (p1[0]-nx, p1[1]-ny), (p1[0]+nx, p1[1]+ny), (p0[0]+nx, p0[1]+ny)]
        EX.prism(q, min(H(*c) for c in q)-.3, max(H(*c) for c in q)+zoff, m)
# ruas ao redor (malha urbana alinhada ao lote, quadras de 66 m + ruas de 12 m)
ux, uy = math.cos(ROT), math.sin(ROT); vx, vy = -uy, ux
P = lambda a, b: (a*ux + b*vx, a*uy + b*vy)
# muros do lote: gradil sobre mureta na rua do portão (lado de cima), muro cego nos outros
wl = M['wall']
def wall(a, b, h, m, thick=.2):
    L = math.dist(a, b); k = max(2, int(L/1.5)); dx, dy = (b[0]-a[0])/L, (b[1]-a[1])/L; nx, ny = -dy*thick/2, dx*thick/2
    for s in range(k):
        p0 = (a[0]+(b[0]-a[0])*s/k, a[1]+(b[1]-a[1])*s/k); p1 = (a[0]+(b[0]-a[0])*(s+1)/k, a[1]+(b[1]-a[1])*(s+1)/k)
        z = min(H(*p0), H(*p1))
        q = [(p0[0]-nx, p0[1]-ny), (p1[0]-nx, p1[1]-ny), (p1[0]+nx, p1[1]+ny), (p0[0]+nx, p0[1]+ny)]
        EX.prism(q, z-.3, z+h, m)
gate = D['gate']
L0, L1, L2, L3 = lot
wall(L0, L1, 2.3, wl); wall(L1, L2, 2.3, wl); wall(L3, L0, 2.3, wl)
# frente: mureta + gradil preto (exceto vão do portão)
def gradil(a, b):  # muro igual aos demais (não é cerca)
    wall(a, b, 2.3, wl); return
    L = math.dist(a, b); k = int(L/(.3 if GLB else .12))
    for s in range(k+1):
        x = a[0]+(b[0]-a[0])*s/k; y = a[1]+(b[1]-a[1])*s/k; z = H(x, y)
        EX.box(x-.02, x+.02, y-.02, y+.02, z+.6, z+2.1, M['metal'])
    wall_top = lambda: None
def lerp(a, b, t): return (a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t)
def proj(p, a, b):
    L2_ = (b[0]-a[0])**2 + (b[1]-a[1])**2; return ((p[0]-a[0])*(b[0]-a[0]) + (p[1]-a[1])*(b[1]-a[1]))/L2_
tA, tB = sorted([proj(gate[0], L2, L3), proj(gate[1], L2, L3)])
gradil(L2, lerp(L2, L3, tB)); gradil(lerp(L2, L3, tA), L3)
# portões (alumínio branco) no vão
G0, G1 = lerp(L2, L3, tA), lerp(L2, L3, tB)
_dx, _dy = G1[0]-G0[0], G1[1]-G0[1]; _L = math.hypot(_dx, _dy); _nx, _ny = -_dy/_L*.06, _dx/_L*.06
_zg = H(*G0)
for k in range(15):
    z = _zg + .1 + k*.15
    EX.prism([(G0[0]-_nx, G0[1]-_ny), (G1[0]-_nx, G1[1]-_ny), (G1[0]+_nx, G1[1]+_ny), (G0[0]+_nx, G0[1]+_ny)], z, z+.1, M['metal'])
for t in (0, .5, 1):
    px, py = lerp(G0, G1, t); EX.box(px-.06, px+.06, py-.06, py+.06, _zg, _zg+2.4, M['metal'])
EX.done('muros_ruas')

# ---------- lazer: piscina (casco em pastilha + lâmina d'água), ilha, prainha, deck, gourmet ----------
LZ = MB([M['tile']])
_pool = D['polys']['pool'][0]
pz = max([H(*v) for v in _pool] + [H(sum(v[0] for v in _pool)/len(_pool), sum(v[1] for v in _pool)/len(_pool))]) + .06
print('pz', pz)
def cen(p): return (sum(v[0] for v in p)/len(p), sum(v[1] for v in p)/len(p))
PS = MB([M['mos2']])  # casco da piscina (não projeta sombra: simula a luz difusa que atravessa a água)
def walls(p, z0, z1, m):
    for k in range(len(p)):
        a0, a1 = p[k-1], p[k]; f = [PS.bm.verts.new((a0[0], a0[1], z0)), PS.bm.verts.new((a1[0], a1[1], z0)), PS.bm.verts.new((a1[0], a1[1], z1)), PS.bm.verts.new((a0[0], a0[1], z1))]
        PS.bm.faces.new(f).material_index = PS.mi(m)
def coping(p, z0, z1, w=.35):  # borda contínua com cantos em meia-esquadria (sem peças sobrepostas), recortada na face interna do muro
    p = [v for k, v in enumerate(p) if math.dist(v, p[k-1]) > .01]; n_ = len(p); out = []
    for k in range(n_):
        a0, a1, a2 = p[k-1], p[k], p[(k+1) % n_]
        l1, l2 = math.dist(a0, a1), math.dist(a1, a2)
        n1 = ((a1[1]-a0[1])/l1, -(a1[0]-a0[0])/l1); n2 = ((a2[1]-a1[1])/l2, -(a2[0]-a1[0])/l2)
        q = max(1 + n1[0]*n2[0] + n1[1]*n2[1], .5)
        out.append((a1[0] + (n1[0]+n2[0])/q*w, a1[1] + (n1[1]+n2[1])/q*w))
    for k in range(n_):
        q = clipW([p[k], p[(k+1) % n_], out[(k+1) % n_], out[k]], .1)
        if q: LZ.prism(q, z0, z1, M['tile'])
def inlot(x, y):
    lx, ly = Lw(x, y); return 21.5 < lx < 80.3 and 58.8 < ly < 117.6
def clipW(p, m=.12):  # recorta a lâmina d'água no limite interno do muro (coordenadas locais do DXF)
    q = [Lw(*v) for v in p]
    for ax, lim, keep in ((0, 21.5+m, 1), (0, 80.3-m, -1), (1, 58.8+m, 1), (1, 117.6-m, -1)):
        out = []
        for k in range(len(q)):
            a, b = q[k-1], q[k]; ia = (a[ax]-lim)*keep >= 0; ib = (b[ax]-lim)*keep >= 0
            if ia != ib:
                t = (lim-a[ax])/(b[ax]-a[ax]); out.append((a[0]+(b[0]-a[0])*t, a[1]+(b[1]-a[1])*t))
            if ib: out.append(b)
        q = out
        if len(q) < 3: return None
    return [Wl(*v) for v in q]
zw = pz - (.04 if GLB else .1)                              # nível d'água
WS = MB([M['wsurf']])
pool = ccw(D['polys']['pool'][0])
def deckring(p, w, z):
    n_ = len(p); out = []
    for k in range(n_):
        a0, a1, a2 = p[k-1], p[k], p[(k+1) % n_]
        e1 = (a1[1]-a0[1], -(a1[0]-a0[0])); e2 = (a2[1]-a1[1], -(a2[0]-a1[0]))
        l1 = math.hypot(*e1) or 1; l2 = math.hypot(*e2) or 1; nx, ny = e1[0]/l1 + e2[0]/l2, e1[1]/l1 + e2[1]/l2; ln = math.hypot(nx, ny) or 1
        out.append((a1[0] + nx/ln*w, a1[1] + ny/ln*w))
    for k in range(n_):
        q = clipW([p[k-1], p[k], out[k], out[k-1]], .1)   # recorte na face interna do muro
        if not q: continue
        LZ.prism(q, min(H(*c) for c in q) - .4, z - (k*5 % 17)*.0004, M['deck'])   # desnível < 7 mm: onde o anel se cruza não há faces coincidentes
_bx = [v[0] for v in pool]; _by = [v[1] for v in pool]   # fundo: retângulo sob todo o casco (paredes delimitam a área visível)
PS.prism([(min(_bx)-.5, min(_by)-.5), (max(_bx)+.5, min(_by)-.5), (max(_bx)+.5, max(_by)+.5), (min(_bx)-.5, max(_by)+.5)], pz-1.55, pz-1.45, M['mos1'])                  # fundo (pastilha azul escura)
walls(pool, pz-1.5, pz-.02, M['mos2']); coping(pool, pz-.3, pz+.03); deckring(pool, 2.8, pz-.02)
WS.face(clipW(pool), zw, M['wsurf'])
for ip, p in enumerate(D['polys'].get('pool2', [])):                        # patamar raso (anel claro)
    p = ccw(p); pc = clipW(p, .05)
    if pc: PS.prism(ccw(pc), pz-1.5, pz-.62, M['mos3'])
    if not any(inpoly(*v_, pool) for v_ in p): walls(p, pz-.7, pz-.02, M['mos3']); coping(p, pz-.3, pz+.026 - ip*.004)
    WS.face(clipW(p), zw - (0 if not any(inpoly(*v_, pool) for v_ in p) else .003), M['wsurf'])  # todo patamar raso coberto de água
for p in D['polys'].get('beachpool', []):                    # prainha
    p = ccw(p); pc = clipW(p, .05)
    if pc: PS.prism(ccw(pc), pz-1.5, pz-.28, M['mos3'])
    WS.face(clipW(p), zw - (0 if not any(inpoly(*v_, pool) for v_ in p) else .004), M['wsurf'])  # prainha sempre com lâmina d'água
for p in D['polys'].get('grass', []):
    if abs(area(p)) < 20:  # ilha branca com coqueiros
        LZ.prism(ccw(p), pz-1.5, pz+.12, M['white']); coping(ccw(p)[::-1], pz-.02, pz+.15, .12)
_wo = WS.done('agua_piscina', False); _wo.visible_shadow = False
PS.done('casco_piscina', False).visible_shadow = False
# gourmet: laje, pilares, fundo fechado, bancada de granito, churrasqueira de tijolo, mesas
gp = sorted(D['polys'].get('gourmet', []), key=lambda p: -abs(area(p)))
ux, uy = math.cos(ROT), math.sin(ROT); vx, vy = -uy, ux
_cols = []
for gi, p in enumerate(gp):
    p = ccw(p); xs = [v[0] for v in p]; ys = [v[1] for v in p]
    zt = 3.4 + gi*.15
    LZ.prism(p, pz-.05 - gi*.004, pz+.08 - gi*.004, M['gran'])                  # piso
    LZ.prism(p, pz+zt, pz+zt+.3, M['white'])                 # laje
    LZ.prism(p, pz+zt+.3, pz+zt+.32, M['white2'])
    for v in p[::max(1, len(p)//8)]:
        cx, cy = v[0]*.92 + sum(xs)/len(xs)*.08, v[1]*.92 + sum(ys)/len(ys)*.08
        if any(math.dist((cx, cy), c_) < .8 for c_ in _cols): continue   # pilar repetido: faces coincidentes saíam pretas
        _cols.append((cx, cy))
        LZ.box(cx-.15, cx+.15, cy-.15, cy+.15, pz, pz+zt, M['white'])
gc = cen(ccw(gp[0])); us = [(v[0]-gc[0])*ux + (v[1]-gc[1])*uy for v in gp[0]]; vs = [(v[0]-gc[0])*vx + (v[1]-gc[1])*vy for v in gp[0]]
GT = lambda a, b, z: (gc[0] + ux*a + vx*b, gc[1] + uy*a + vy*b, pz + z)
u0, u1, v0 = min(us), max(us), min(vs)
LZ.box(u0+.3, u1-.3, v0-.1, v0+.1, 0, 3.4, M['white'], GT)                           # parede de fundo
LZ.box(u0+1, u0+5, v0+.1, v0+.75, 0, .9, M['white2'], GT); LZ.box(u0+.95, u0+5.05, v0+.05, v0+.8, .9, .94, M['stonedk'], GT)  # bancada + granito
LZ.box(u0+5.2, u0+6.8, v0+.1, v0+.9, 0, 1.0, M['brick'], GT)                         # churrasqueira
LZ.box(u0+5.35, u0+6.65, v0+.1, v0+.75, 1.0, 1.75, M['brick'], GT); LZ.box(u0+5.45, u0+6.55, v0+.74, v0+.76, 1.05, 1.6, M['metal'], GT)
LZ.box(u0+5.6, u0+6.4, v0+.1, v0+.6, 1.75, 3.4, M['brick'], GT)                       # coifa/chaminé
for k in range(2):                                                                     # mesas de madeira + cadeiras
    a = u0 + 8.0 + k*2.6; b = v0 + 2.6
    LZ.box(a-.8, a+.8, b-.45, b+.45, .72, .77, M['wood'], GT); LZ.box(a-.05, a+.05, b-.05, b+.05, 0, .72, M['metal'], GT)
    for s_ in (-1, 1):
        for d_ in (-.45, .45): LZ.box(a+d_-.22, a+d_+.22, b+s_*.75-.22, b+s_*.75+.22, .45, .5, M['wood'], GT); LZ.box(a+d_-.2, a+d_+.2, b+s_*.95-.03, b+s_*.95+.03, .5, .95, M['wood'], GT); LZ.box(a+d_-.02, a+d_+.02, b+s_*.75-.02, b+s_*.75+.02, 0, .45, M['metal'], GT)
# mobiliário do deck: espreguiçadeiras com almofada azul, ombrelones e mesas redondas de granilite
pcx, pcy = cen(pool)
def cyl(cx, cy, r, z0, z1, m, seg=24):
    LZ.prism([(cx + r*math.cos(t/seg*6.2832), cy + r*math.sin(t/seg*6.2832)) for t in range(seg)], z0, z1, m)
def lounger(x, y, ang):
    T_ = lambda a, b, z: (x + math.cos(ang)*a - math.sin(ang)*b, y + math.sin(ang)*a + math.cos(ang)*b, pz + z)
    LZ.box(-.95, .95, -.35, .35, .22, .3, M['white2'], T_); LZ.box(-.9, .55, -.32, .32, .3, .38, M['cush'], T_)
    for a_ in (-.85, .85):
        for b_ in (-.3, .3): LZ.box(a_-.03, a_+.03, b_-.03, b_+.03, 0, .22, M['white2'], T_)
    LZ.box8([T_(.5, -.33, .32), T_(.62, -.33, .3), T_(.62, .33, .3), T_(.5, .33, .32), T_(.95, -.33, .95), T_(1.07, -.33, .93), T_(1.07, .33, .93), T_(.95, .33, .95)], M['cush'])
def umbrella(x, y):
    LZ.box(x-.03, x+.03, y-.03, y+.03, pz, pz+2.4, M['metal'])
    bmesh.ops.create_cone(LZ.bm, cap_ends=True, segments=16, radius1=1.4, radius2=.05, depth=.45, matrix=Matrix.Translation((x, y, pz+2.45)))
    for f in LZ.bm.faces:
        if f.material_index == 0 and abs(f.calc_center_median().z - (pz+2.45)) < .3 and math.hypot(f.calc_center_median().x-x, f.calc_center_median().y-y) < 1.5: f.material_index = LZ.mi(M['umb'])
def table(x, y):
    cyl(x, y, .55, pz+.72, pz+.8, M['gran']); cyl(x, y, .14, pz, pz+.72, M['gran'], 12); cyl(x, y, .3, pz, pz+.05, M['gran'], 12)
    for a_ in (0, math.pi):
        arc = [(x + math.cos(a_ - .75 + t*.15)*1.25, y + math.sin(a_ - .75 + t*.15)*1.25) for t in range(11)]
        arc += [(x + math.cos(a_ + .75 - t*.15)*.88, y + math.sin(a_ + .75 - t*.15)*.88) for t in range(11)]
        LZ.prism(arc, pz+.4, pz+.47, M['gran'])
        for th in (a_ - .5, a_ + .5): cyl(x + math.cos(th)*1.06, y + math.sin(th)*1.06, .09, pz, pz+.4, M['gran'], 8)
NP = len(pool); used = []
# bar molhado: balcão na borda da piscina (lado da gourmet) com bancos submersos e bar de apoio no deck
_g = (sum(cen(p_)[0] for p_ in gp)/len(gp), sum(cen(p_)[1] for p_ in gp)/len(gp)) if gp else (pcx, pcy-10)
_bv = min(pool, key=lambda v_: math.dist(v_, _g)); _bi = pool.index(_bv)
_pa, _pb = pool[(_bi-3) % NP], pool[(_bi+3) % NP]
_tx, _ty = _pb[0]-_pa[0], _pb[1]-_pa[1]; _tl = math.hypot(_tx, _ty) or 1; _tx /= _tl; _ty /= _tl
_nx, _ny = _ty, -_tx
if (_bv[0]+_nx-pcx)**2 + (_bv[1]+_ny-pcy)**2 < (_bv[0]-pcx)**2 + (_bv[1]-pcy)**2: _nx, _ny = -_nx, -_ny   # normal para fora da piscina
TB = lambda a, b_, z: (_bv[0] + _tx*a + _nx*b_, _bv[1] + _ty*a + _ny*b_, z)
LZ.box(-1.7, 1.7, -.45, .1, pz-1.45, zw+.42, M['white'], TB)                 # balcão dentro d'água
LZ.box(-1.78, 1.78, -.55, .2, zw+.42, zw+.48, M['gran'], TB)                 # tampo de granito
for a_ in (-1.2, -.4, .4, 1.2):                                               # bancos submersos
    x_, y_, _ = TB(a_, -1.05, 0); cyl(x_, y_, .1, pz-1.45, zw-.55, M['white'], 12); cyl(x_, y_, .2, zw-.55, zw-.47, M['white'], 16)
LZ.box(-1.6, 1.6, .9, 1.5, pz, pz+1.0, M['wood'], TB); LZ.box(-1.65, 1.65, .85, 1.55, pz+1.0, pz+1.05, M['gran'], TB)   # bar de apoio
for a_ in (-1.75, 1.75):
    for b_ in (-.5, 1.6): LZ.box(a_-.06, a_+.06, b_-.06, b_+.06, pz if b_ > 0 else pz-1.45, pz+2.75, M['wood'], TB)   # pergolado
for k in range(9): LZ.box(-1.95, 1.95, -.6 + k*.28, -.55 + k*.28, pz+2.75, pz+2.9, M['wood'], TB)
LZ.box(-1.95, 1.95, -.62, -.5, pz+2.6, pz+2.75, M['wood'], TB); LZ.box(-1.95, 1.95, 1.54, 1.66, pz+2.6, pz+2.75, M['wood'], TB)
used.append(_bv)
for k in range(36):
    v = pool[int(k/36*NP)]; dx, dy = v[0]-pcx, v[1]-pcy; d = math.hypot(dx, dy) or 1; ang = math.atan2(dy, dx)
    if any(math.dist(v, u_) < 3.2 for u_ in used): continue
    x, y = v[0]+dx/d*1.7, v[1]+dy/d*1.7
    if not inlot(x, y) or inpool(x, y) or any(math.dist((x, y), pm) < 1.4 for pm in D['palms']): continue
    if dx < -2:   # lado do gramado (oeste): mesas redondas
        x2, y2 = v[0]+dx/d*2.6, v[1]+dy/d*2.6; table(x2, y2); used.append(v)
    elif dy > 2:  # lado norte: espreguiçadeiras em par com ombrelone
        lounger(x, y, ang); px_, py_ = -dy/d, dx/d; lounger(x+px_*.9, y+py_*.9, ang); umbrella(x+px_*1.9, y+py_*1.9); used.append(v)
LZ.done('lazer')

# ---------- guarita / castelo d'água (Prancha 7) ----------
GU = MB([M['white']])
gq = ccw(D['polys']['guarita'][0]); zg = 4.0
GU.prism(gq, zg-.2, zg+2.7, M['white'])                  # térreo (apoio, lixo, gás)
GU.prism(gq, zg+2.7, zg+2.9, M['white2'])
xs = [v[0] for v in gq]; ys = [v[1] for v in gq]
# torre 3x3 m (texturato ocre) junto ao portão, ~10 m, com reservatório de 20.000 L no topo
gx, gy = lerp(G0, G1, -.2); dirx, diry = (G1[0]-G0[0]), (G1[1]-G0[1]); Lg = math.hypot(dirx, diry); dirx /= Lg; diry /= Lg
nx_, ny_ = -diry, dirx
cx_, cy_ = gx + nx_*1.6, gy + ny_*1.6     # recuo para dentro do lote
TT = lambda a, b, z: (cx_ + dirx*a + nx_*b, cy_ + diry*a + ny_*b, zg + z)
GU.box(-1.5, 1.5, -1.5, 1.5, -.3, 10.0, M['ocre'], TT)
GU.box(-4.6, -1.5, -1.6, 1.2, -.3, 6.0, M['stonedk'], TT)          # bloco em pedra decorativa
GU.box(-6.4, -4.6, -1.6, 1.2, -.3, 2.9, M['ocre'], TT)             # apoio (lixo/gás)
GU.box(-6.5, -1.4, -1.7, 1.3, 2.9, 3.05, M['white'], TT)
for z0, z1 in ((.9, 2.0), (3.6, 4.7)):                               # janelas (guarita no 1º pav.)
    GU.box(-.55, .55, -1.56, -1.5, z0, z1, M['glass'], TT)
GU.box(1.0, 1.52, -.5, .5, .0, 2.1, M['door'], TT)
# pórtico branco 8,45 x 3,9 a 5,10–5,40 sobre o portão
mx, my = lerp(G0, G1, .5)
TP = lambda a, b, z: (mx + dirx*a + nx_*b, my + diry*a + ny_*b, zg + z)
a0 = -Lg/2 - 1.5
GU.box(a0, Lg/2 + .5, -2.6, 1.3, 5.1, 5.4, M['white'], TP)
GU.box(Lg/2 + .2, Lg/2 + .5, -2.6, 1.3, -.2, 5.1, M['white'], TP)   # pilar-parede branco na outra ponta
GU.done('guarita')

# ---------- coqueiros ----------
PL = MB([M['trunk']]); PUV = PL.bm.loops.layers.uv.new()
def palm(x, y, h, seed):
    r = random.Random(seed); z0 = H(x, y); lean = r.uniform(0, .9); la = r.uniform(0, 6.28)
    segs = 10; prev = None
    pts = []
    for k in range(segs+1):
        t = k/segs; pts.append((x + math.cos(la)*lean*t*t*h*.15, y + math.sin(la)*lean*t*t*h*.15, z0 + t*h))
    for k in range(segs):
        A_, B_ = Vector(pts[k]), Vector(pts[k+1]); d_ = B_-A_; rr = .17 - .05*k/segs
        mtx = Matrix.Translation((A_+B_)/2) @ d_.to_track_quat('Z', 'Y').to_matrix().to_4x4()
        r_ = bmesh.ops.create_cone(PL.bm, cap_ends=False, segments=8, radius1=rr+.012, radius2=rr, depth=d_.length*1.02, matrix=mtx)
        for v in r_['verts']:
            for f in v.link_faces: f.material_index = PL.mi(M['trunk'])
    tx_, ty_, tz_ = pts[-1]
    nf = 13 if GLB else 19
    for f in range(nf):
        a = f/nf*2*math.pi + r.uniform(-.2, .2); L = r.uniform(3.2, 4.4); droop = r.uniform(.5, 1.1)
        m = M['leaf'] if f % 2 else M['leaf2']
        ca, sa = math.cos(a), math.sin(a)
        prevL = prevR = None
        NK = 8 if GLB else 14
        for k in range(NK+1):
            t = k/NK; d = t*L; z = tz_ + .35 + math.sin(t*2.2)*.9*(1-droop*.3) - (t**2)*droop*2.4
            w = (.55 if GLB else .95)*math.sin(math.pi*min(1, t*1.1+.05))
            cxl, cyl = tx_ + ca*d, ty_ + sa*d
            Lp = PL.bm.verts.new((cxl - sa*w, cyl + ca*w, z - (.1 if GLB else .45)*w)); Rp = PL.bm.verts.new((cxl + sa*w, cyl - ca*w, z - (.1 if GLB else .45)*w))
            C = PL.bm.verts.new((cxl, cyl, z + .08))
            if prevL:
                for q, uq in (([prevL[0], prevL[1], C, Lp], [(0, tp), (.5, tp), (.5, t), (0, t)]), ([prevL[1], prevL[2], Rp, C], [(.5, tp), (1, tp), (1, t), (.5, t)])):
                    fc = PL.bm.faces.new(q); fc.material_index = PL.mi(m)
                    for l_, uv_ in zip(fc.loops, uq): l_[PUV].uv = uv_
            prevL = (Lp, C, Rp); tp = t
    # cocos
    for c_ in range(4):
        a_ = c_*1.57 + r.uniform(0, .5)
        r_ = bmesh.ops.create_icosphere(PL.bm, subdivisions=1, radius=.13, matrix=Matrix.Translation((tx_ + math.cos(a_)*.22, ty_ + math.sin(a_)*.22, tz_ - .1)))
        for v in r_['verts']:
            for f in v.link_faces: f.material_index = PL.mi(M['coco'])
_gm = lerp(G0, G1, .5)
COQ = []
for i, (x, y) in enumerate(D['palms']):
    h_ = rnd.uniform(6.5, 9.5)
    if math.dist((x, y), _gm) < 12: continue   # sem coqueiros junto da guarita
    k_ = (i*5+1) % 3; tp_ = palmeira_bl.np.load(palmeira_bl.AT + f'coqueiro_{k_}.npz')['topo']; s_ = .70 + (h_-6.5)/3*.22
    pr_ = min(D['units'], key=lambda u: math.dist(unit_T(u)(1, .45, 0)[:2], (x, y))); cu_ = unit_T(pr_)(1, .45, 0); fuga = math.atan2(y - cu_[1], x - cu_[0])   # inclina para longe das casas
    ro_ = fuga - math.atan2(tp_[1], tp_[0]) + rnd.uniform(-.7, .7); q_ = {'p': [round(x, 3), round(y, 3), round(H(x, y) - .06, 3)], 'k': k_, 's': round(s_, 3), 'r': round(ro_, 3)}; COQ.append(q_)
    palmeira_bl.por(f'coqueiro_{i:02d}', k_, Matrix.Translation(q_['p']) @ Matrix.Rotation(ro_, 4, 'Z') @ Matrix.Scale(s_, 4))
# coqueiros e cajueiros no bairro
M['tree'] = granite('copa', srgb('4f7a2e'), 3) if not GLB else mat('copa', srgb('4d7a2c'), .6); TR = MB([M['tree']])
def tree(x, y, s):
    z = H(x, y); TR.box(x-.15, x+.15, y-.15, y+.15, z, z+s*.6, M['trunk'])
    r_ = bmesh.ops.create_icosphere(TR.bm, subdivisions=1 if GLB or math.hypot(x, y) > 140 else (3 if math.hypot(x, y) < 70 else 2), radius=s*.7, matrix=Matrix.Translation((x, y, z+s*.9)))
    if not GLB and math.hypot(x, y) < 140:
        for v in r_['verts']: v.co += Vector((rnd.uniform(-.2, .2), rnd.uniform(-.2, .2), rnd.uniform(-.15, .1)))*s
    for v in r_['verts']:
        for f in v.link_faces: f.material_index = TR.mi(M['tree'])
PL.bm.free()

# ---------- bairro real extrudado sobre o relevo (entorno_prep.py + tb/bairro.mjs) e copas das árvores ----------
import numpy as _np
_AV = S + '../ativos/'
def _matb(nome, tex):
    m = bpy.data.materials.new(nome); nt = m.node_tree; b_ = nt.nodes['Principled BSDF']; b_.inputs['Roughness'].default_value = .88; vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Cor'; src = vc.outputs['Color']
    if tex:
        t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(_AV + 'telha.png'); mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        ia = [i for i in mx.inputs if i.name == 'A' and i.type == 'RGBA'][0]; ib = [i for i in mx.inputs if i.name == 'B' and i.type == 'RGBA'][0]; nt.links.new(src, ia); nt.links.new(t.outputs['Color'], ib); src = [o for o in mx.outputs if o.type == 'RGBA'][0]
        nt.links.new(bump(nt, t.outputs['Color'], .4, .03), b_.inputs['Normal'])
    nt.links.new(src, b_.inputs['Base Color']); return m
if os.path.exists(_AV + 'b_grupos.json') and not GLB:
    _mc, _mt = _matb('bairro_casa', False), _matb('bairro_telha', True)
    for g_ in json.load(open(_AV + 'b_grupos.json')):
        L_ = {q: _np.fromfile(f'{_AV}b_{g_}.{q}.bin', 'u4' if q == 'i' else 'f4') for q in ('p', 'c', 'uv', 'i')}
        if not len(L_['i']): continue
        P_ = L_['p'].reshape(-1, 3); P_ = _np.c_[P_[:, 0], -P_[:, 2], P_[:, 1]]; me = bpy.data.meshes.new('bairro_' + g_); me.from_pydata(P_.tolist(), [], L_['i'].reshape(-1, 3).tolist())
        ca_ = me.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT'); ca_.data.foreach_set('color', _np.c_[L_['c'].reshape(-1, 3), _np.ones(len(P_))].astype('f4').ravel())
        ul_ = me.uv_layers.new(name='UVMap'); ul_.data.foreach_set('uv', L_['uv'].reshape(-1, 2)[L_['i']].ravel()); me.materials.append(_mt if g_.startswith('telhas') else _mc)
        sc.collection.objects.link(bpy.data.objects.new('bairro_' + g_, me))
    _ar = json.load(open(_AV + 'arvores.json')); _cp = []
    for k_ in range(4):
        Z_ = _np.load(_AV + f'copa_{k_}.npz'); me = bpy.data.meshes.new(f'copa_{k_}'); me.from_pydata(Z_['v'].tolist(), [], Z_['f'].tolist()); ca_ = me.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT'); ca_.data.foreach_set('color', _np.c_[Z_['c'], _np.ones(len(Z_['c']))].astype('f4').ravel())
        me.shade_smooth(); me.normals_split_custom_set_from_vertices(Z_['n'].tolist()); _cp.append(me)
    _mk = {}
    for i_, (x, y, z, r_, hh_, k_, c_) in enumerate(_ar):
        o_ = bpy.data.objects.new(f'copa_{i_}', _cp[k_]); sc.collection.objects.link(o_); o_.matrix_world = Matrix.Translation((x, y, z)) @ Matrix.Rotation(i_*2.4, 4, 'Z') @ Matrix.Diagonal((r_, r_, hh_, 1))
        q_ = tuple(c_)
        if q_ not in _mk:
            m = _matb(f'copa_m{len(_mk)}', False); nt = m.node_tree; b_ = nt.nodes['Principled BSDF']; src = b_.inputs['Base Color'].links[0].from_socket; mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
            ia = [i for i in mx.inputs if i.name == 'A' and i.type == 'RGBA'][0]; ib = [i for i in mx.inputs if i.name == 'B' and i.type == 'RGBA'][0]; nt.links.new(src, ia); ib.default_value = (*[(v/255)**2.2 for v in q_], 1); nt.links.new([o for o in mx.outputs if o.type == 'RGBA'][0], b_.inputs['Base Color']); _mk[q_] = m
        if not o_.data.materials: o_.data.materials.append(None)
        o_.material_slots[0].link = 'OBJECT'; o_.material_slots[0].material = _mk[q_]

# ---------- luz, céu, render ----------
wd = bpy.data.worlds.new('ceu'); sc.world = wd; nt = wd.node_tree
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'
bg = nt.nodes['Background']; nt.links.new(sky.outputs['Color'], bg.inputs['Color']); bg.inputs['Strength'].default_value = .09
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 3.2; sun.angle = math.radians(1.2)
so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
if not GLB:  # camada de nuvens (cúmulos esparsos), sem sombra
    cm = bpy.data.materials.new('nuvens'); nt = cm.node_tree; b_ = nt.nodes['Principled BSDF']; out = nt.nodes['Material Output']
    nz = noise(nt, ocoord(nt, .0012), 1, 8); nz.inputs['Roughness'].default_value = .62
    rp = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(nz.outputs['Fac'], rp.inputs['Fac'])
    rp.color_ramp.elements[0].position = .52; rp.color_ramp.elements[1].position = .7
    b_.inputs['Base Color'].default_value = (1, 1, 1, 1); b_.inputs['Emission Color'].default_value = (1, 1, 1, 1); b_.inputs['Emission Strength'].default_value = .9
    nt.links.new(rp.outputs['Color'], b_.inputs['Alpha'])
    bm = bmesh.new(); bm.faces.new([bm.verts.new(p) for p in ((-9000, -9000, 900), (9000, -9000, 900), (9000, 9000, 900), (-9000, 9000, 900))])
    co = obj('nuvens', bm, [cm]); co.visible_shadow = False
def set_sun(elev, azim):  # azimute: graus a partir do norte, horário
    e, a = math.radians(elev), math.radians(azim)
    d = Vector((math.sin(a)*math.cos(e), math.cos(a)*math.cos(e), math.sin(e)))
    so.rotation_euler = (-d).to_track_quat('-Z', 'Y').to_euler()
    sky.sun_elevation = e; sky.sun_rotation = math.radians(90) - a + 0  # sky usa ângulo a partir de +X
set_sun(48, 75)
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'
sc.cycles.samples = int(sys.argv[-2]) if len(sys.argv) > 2 and sys.argv[-2].isdigit() else 48
sc.cycles.use_denoising = True; sc.cycles.max_bounces = 12; sc.cycles.transmission_bounces = 12
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = -.3
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 90
cam_d = bpy.data.cameras.new('cam'); cam_d.clip_end = 90000; cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
def shot(name, loc, target, lens=28, res=(1600, 900), sun=None):
    if sun: set_sun(*sun)
    if len(loc) == 2 or loc[2] < 0: loc = (loc[0], loc[1], H(loc[0], loc[1]) + (-loc[2] if len(loc) == 3 else 1.7))
    if len(target) == 3 and target[2] < 0: target = (target[0], target[1], H(target[0], target[1]) - target[2])
    cam.location = loc; cam.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam_d.lens = lens; sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = int(__import__('os').environ.get('PCT', '100'))
    sc.render.filepath = S + 'r_' + name + '.jpg'; bpy.ops.render.render(write_still=True); print('render', name)
bpy.ops.wm.save_as_mainfile(filepath=S + 'tibau.blend')
which = sys.argv[-1].split(',') if len(sys.argv) > 1 else []
SH = {
 'earth': ((-37.5, -489, 273), (-37.5, -21.6, 3), 26, None, (55, 80)),
 'aerea': ((-80, -90, 75), (0, 0, 2), 24, None, (48, 75)),
 'mar': ((-130, -150, 95), (120, 140, 0), 24, None, (45, 80)),
 'portaria': ((-22.5, 35.0, -1.65), (-25.5, 24.5, -5), 20, None, (38, 70)),
 'lazer': ((14.5, -3.0, -1.65), (31, -13, -1.2), 20, None, (42, 300)),
 'lz1': ((14.5, -3.0, -1.65), (31, -13, -1.2), 20, None, (42, 300)),
 'lz2': ((12.5, -12.5, -1.7), (32, -6, -1.4), 20, None, (42, 300)),
 'lz3': ((9, 7, -8), (28, -12, -.5), 22, None, (42, 300)),
 'lzt': ((26, -7, 28), (26, -6.99, 0), 30, (1000, 1000), (60, 300)),
 'fileira': ((24, -1, -5.0), (8.4, 3.3, -4.5), 20, None, (45, 80)),
 'rua': ((-25, -22, -1.7), (-20, 8, -4.5), 22, None, (40, 250)),
 'garagens': ((-29.5, 6.0, -1.6), (-15.5, 15.0, -2.2), 22, None, (40, 250)),
 'fim': ((-75, -95, 60), (0, 5, 0), 24, None, (7, 285)),
 'top': ((0, 0, 260), (0, 0.01, 0), 22, (1200, 1200), (70, 80)),
}
for k in which:
    if k in SH:
        l, t, lens, res, sn = SH[k]; shot(k, l, t, lens, res or (1600, 900), sn)

if GLB:
    # saia do terreno do lote até o chão, e grade de alturas p/ o site
    for o in bpy.data.objects: o.select_set(o.type == 'MESH' and o.name not in ('mar',))
    bpy.ops.export_scene.gltf(filepath=S + 'tibau.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    hg = [[round(H(-720 + 12*i, -720 + 12*j), 1) for i in range(121)] for j in range(121)]
    json.dump({'x0': -720, 'y0': -720, 'step': 12, 'n': 121, 'h': hg}, open(S + 'hgrid.json', 'w'), separators=(',', ':'))
    print('glb ok')
