# Tibau Paradise — interior do chalé decorado (planta do folder), renders Cycles + GLB para o site
# coordenadas da planta: x = profundidade (0 frente da garagem -> 14,3 fundos), z = largura (0 -> 5,2), y = altura
# Blender: X = x, Y = -z, Z = y  (o glTF volta para x, y, z)
import bpy, bmesh, json, math, random, sys, addon_utils
from mathutils import Vector, Matrix
S = '/tmp/claude-0/s/896661208227/scratchpad/'
P = json.load(open(S + 'plan.json'))
addon_utils.enable('cycles', default_set=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('cycles', default_set=True)
sc = bpy.context.scene
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
GLB = 'glb' in ARGS
FH, WH, DW, LEN, WT = 2.9, 2.7, 5.2, 14.3, .14
rnd = random.Random(5)

def srgb(h):
    h = h.lstrip('#'); c = [int(h[i:i+2], 16)/255 for i in (0, 2, 4)]
    return tuple(((v+.055)/1.055)**2.4 if v > .04045 else v/12.92 for v in c)
# ---------- materiais ----------
def mat(name, col, rough=.6, metal=0, trans=0, ior=1.45, emis=None, alpha=1, sheen=0, coat=0):
    m = bpy.data.materials.new(name); b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if trans: b.inputs['Transmission Weight'].default_value = trans; b.inputs['IOR'].default_value = ior
    if emis: b.inputs['Emission Color'].default_value = (*emis[0], 1); b.inputs['Emission Strength'].default_value = emis[1]
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    if sheen: b.inputs['Sheen Weight'].default_value = sheen
    if coat: b.inputs['Coat Weight'].default_value = coat
    return m
def NT(m): return m.node_tree, m.node_tree.nodes['Principled BSDF']
def ocoord(nt, scale=1.0, rot=None):
    tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (scale,)*3
    if rot: mp.inputs['Rotation'].default_value = rot
    nt.links.new(tc.outputs['Object'], mp.inputs['Vector']); return mp.outputs['Vector']
def mixc(nt, fac, a, b):
    n = nt.nodes.new('ShaderNodeMix'); n.data_type = 'RGBA'
    ia = [i for i in n.inputs if i.name == 'A' and i.type == 'RGBA'][0]; ib = [i for i in n.inputs if i.name == 'B' and i.type == 'RGBA'][0]
    for sock, v in ((n.inputs['Factor'], fac), (ia, a), (ib, b)):
        if isinstance(v, (int, float)): sock.default_value = v
        elif isinstance(v, tuple): sock.default_value = (*v[:3], 1)
        else: nt.links.new(v, sock)
    return [o for o in n.outputs if o.type == 'RGBA'][0]
def noise(nt, vec, scale, detail=4, rough=.5):
    n = nt.nodes.new('ShaderNodeTexNoise'); nt.links.new(vec, n.inputs['Vector']); n.inputs['Scale'].default_value = scale; n.inputs['Detail'].default_value = detail; n.inputs['Roughness'].default_value = rough; return n
def bump(nt, h, strength=.3, dist=.01, inv=False):
    b = nt.nodes.new('ShaderNodeBump'); b.invert = inv; nt.links.new(h, b.inputs['Height']); b.inputs['Strength'].default_value = strength; b.inputs['Distance'].default_value = dist; return b.outputs['Normal']
def brick(nt, vec, c1, c2, mortar, w, h, msz=.003, bias=0, off=.5):
    b = nt.nodes.new('ShaderNodeTexBrick'); nt.links.new(vec, b.inputs['Vector'])
    b.inputs['Color1'].default_value = (*c1, 1); b.inputs['Color2'].default_value = (*c2, 1); b.inputs['Mortar'].default_value = (*mortar, 1)
    b.inputs['Scale'].default_value = 1; b.inputs['Mortar Size'].default_value = msz; b.inputs['Brick Width'].default_value = w; b.inputs['Row Height'].default_value = h; b.inputs['Bias'].default_value = bias; b.offset = off
    return b
def ramp(nt, fac, c0, c1, p0=0, p1=1):
    r = nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(fac, r.inputs['Fac'])
    r.color_ramp.elements[0].position = p0; r.color_ramp.elements[0].color = (*c0, 1); r.color_ramp.elements[1].position = p1; r.color_ramp.elements[1].color = (*c1, 1); return r.outputs['Color']
def wood(name, c0, c1, scale=1.0, rough=.45, axis='X'):
    m = mat(name, c0, rough)
    if GLB: return m
    nt, b = NT(m); tc = nt.nodes.new('ShaderNodeTexCoord'); mp = nt.nodes.new('ShaderNodeMapping')
    mp.inputs['Scale'].default_value = (34*scale, 34*scale, 1.2*scale); nt.links.new(tc.outputs['Object'], mp.inputs['Vector'])
    n1 = noise(nt, mp.outputs['Vector'], 1.0, 8, .62); n2 = noise(nt, mp.outputs['Vector'], 4.0, 2, .5)
    col = ramp(nt, n1.outputs['Fac'], c0, c1, .3, .7); col = mixc(nt, .08, col, n2.outputs['Color'])
    nt.links.new(col, b.inputs['Base Color']); nt.links.new(bump(nt, n1.outputs['Fac'], .05, .002), b.inputs['Normal'])
    return m
def fabric(name, col, scale=900, rough=.85, sheen=.6):
    m = mat(name, col, rough, sheen=sheen)
    if GLB: return m
    nt, b = NT(m); v = ocoord(nt)
    br = brick(nt, v, col, tuple(x*.9 for x in col), tuple(x*.82 for x in col), 1/scale, 1/scale, .0004, 0, .5)
    nz = noise(nt, v, 14, 3)
    nt.links.new(mixc(nt, .15, br.outputs['Color'], tuple(x*.92 for x in col)), b.inputs['Base Color'])
    nt.links.new(bump(nt, br.outputs['Fac'], .25, .001, True), b.inputs['Normal'])
    return m
def jute(name, col):
    m = mat(name, col, .95)
    if GLB: return m
    nt, b = NT(m); v = ocoord(nt)
    tc = nt.nodes.new('ShaderNodeTexCoord'); wv = nt.nodes.new('ShaderNodeTexWave'); wv.wave_type = 'RINGS'; nt.links.new(v, wv.inputs['Vector'])
    wv.inputs['Scale'].default_value = 30; wv.inputs['Distortion'].default_value = 1.5
    nz = noise(nt, v, 220, 2)
    c = ramp(nt, wv.outputs['Fac'], tuple(x*.75 for x in col), col, .2, .8); c = mixc(nt, .25, c, nz.outputs['Color'])
    nt.links.new(c, b.inputs['Base Color']); nt.links.new(bump(nt, wv.outputs['Fac'], .5, .004), b.inputs['Normal'])
    return m
def paint(name, col, rough=.9):
    m = mat(name, col, rough)
    if GLB: return m
    nt, b = NT(m); v = ocoord(nt); nz = noise(nt, v, 60, 6)
    nt.links.new(bump(nt, nz.outputs['Fac'], .04, .002), b.inputs['Normal'])
    return m
def tiles(name, c1, c2, size, rough=.25, grout=None):
    m = mat(name, c1, rough)
    if GLB: return m
    nt, b = NT(m); v = ocoord(nt); br = brick(nt, v, c1, c2, grout or tuple(x*.85 for x in c1), size, size, .0015, .1, 0)
    nz = noise(nt, v, 3, 4); nt.links.new(mixc(nt, .1, br.outputs['Color'], nz.outputs['Color']), b.inputs['Base Color'])
    nt.links.new(bump(nt, br.outputs['Fac'], .3, .002, True), b.inputs['Normal'])
    return m
def stone(name):
    m = mat(name, srgb('b7aa97'), .9)
    if GLB: return m
    nt, b = NT(m); v = ocoord(nt)
    vo = nt.nodes.new('ShaderNodeTexVoronoi'); nt.links.new(v, vo.inputs['Vector']); vo.inputs['Scale'].default_value = 6; vo.feature = 'DISTANCE_TO_EDGE'
    vc = nt.nodes.new('ShaderNodeTexVoronoi'); nt.links.new(v, vc.inputs['Vector']); vc.inputs['Scale'].default_value = 6
    nz = noise(nt, v, 30, 6)
    col = ramp(nt, vc.outputs['Distance'], srgb('8f8273'), srgb('d6cab6'), 0, 1); col = mixc(nt, .3, col, nz.outputs['Color'])
    edge = ramp(nt, vo.outputs['Distance'], (0, 0, 0), (1, 1, 1), 0, .06)
    nt.links.new(mixc(nt, edge, srgb('4d443b'), col), b.inputs['Base Color'])
    mm = nt.nodes.new('ShaderNodeMath'); mm.operation = 'ADD'; nt.links.new(edge, mm.inputs[0]); nt.links.new(nz.outputs['Fac'], mm.inputs[1])
    nt.links.new(bump(nt, mm.outputs['Value'], .7, .02), b.inputs['Normal'])
    return m

M = {
 'wall': paint('parede', srgb('dfd3bd')), 'wallb': paint('parede_branca', srgb('e3ddd3')), 'ceil': paint('forro', srgb('e8e5de'), .95),
 'floor': tiles('porcelanato', srgb('ddd2bf'), srgb('d6cab5'), .9, .22, srgb('c3b7a2')), 'floorg': tiles('piso_garagem', srgb('b9b3a9'), srgb('b1aba0'), .6, .6),
 'btile': tiles('revest_banho', srgb('ece7de'), srgb('e6e0d5'), .3, .15), 'slab': mat('laje', srgb('d9d4cb'), .8),
 'wood': wood('freijo', srgb('7a5a3e'), srgb('987553')), 'woodd': wood('madeira_esc', srgb('6e4a2e'), srgb('8a6040'), 1.2), 'woodl': wood('carvalho', srgb('a88a69'), srgb('bfa283'), .8),
 'stone': stone('pedra'), 'gran': mat('granito', srgb('d8cfc0'), .3, coat=.3),
 'boucle': fabric('boucle', srgb('efeae2'), 300, .95, .8), 'linen': fabric('linho', srgb('e3d8c6'), 700), 'linenw': fabric('linho_branco', srgb('f4f1ec'), 700),
 'grey': fabric('tecido_cinza', srgb('8e8983'), 700), 'green': fabric('veludo_verde', srgb('5e6e4f'), 500, .7, 1.0), 'greenl': fabric('tecido_verde', srgb('8f9c7f'), 700),
 'cush': fabric('almofada_bege', srgb('d9c7a8'), 600), 'jute': jute('juta', srgb('c4a477')), 'rattan': jute('rattan', srgb('b58a55')),
 'metal': mat('metal_preto', srgb('1e1e1e'), .35, .9), 'chrome': mat('cromado', srgb('dddddd'), .08, 1), 'gold': mat('dourado', srgb('c9a46a'), .25, 1),
 'mirror': mat('espelho', srgb('f2f2f2'), .0, 1), 'metalon': mat('metalon_branco', srgb('eeeeec'), .3, .35), 'glass': mat('vidro', srgb('eef6f8'), .0, 0, 1, 1.5), 'tv': mat('tv', srgb('050505'), .08, coat=1),
 'ceram': mat('loucas', srgb('f7f7f5'), .12, coat=.5), 'inox': mat('inox', srgb('2d2f31'), .25, .9),
 'led': mat('led', srgb('ffffff'), .5, emis=(srgb('fff1dd'), 18)), 'ledw': mat('led_quente', srgb('ffd9a0'), .5, emis=(srgb('ffc78a'), 9)),
 'lamp': mat('cupula', srgb('f0e2c8'), .7, emis=(srgb('ffcf94'), 4)), 'curt': mat('cortina', srgb('f3efe8'), .9, trans=.0),
 'plant': mat('folhagem', srgb('3e5e2c'), .55), 'pampas': mat('pampas', srgb('d9c2a0'), .95), 'paintg': mat('quadro', srgb('6f8fa6'), .6),
 'car': mat('carro', srgb('e6e6e6'), .2, .5, coat=1), 'black': mat('preto', srgb('151515'), .6), 'grass': mat('grama', srgb('4f7a2e'), .9),
}
if not GLB:  # cortina translúcida
    nt, b = NT(M['curt']); b.inputs['Transmission Weight'].default_value = .55; b.inputs['Roughness'].default_value = .9
    b.inputs['Subsurface Weight'].default_value = .0
    # quadro: gradiente de mar
    nt, b = NT(M['paintg']); v = ocoord(nt); sep = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(v, sep.inputs['Vector'])
    nt.links.new(ramp(nt, sep.outputs['Z'], srgb('3d6b84'), srgb('e4d2b0'), .0, 1.0), b.inputs['Base Color'])

# ---------- geometria ----------
OBJS = []
def W(x, z, y): return (x, -z, y)
def mkobj(name, bm, m, tag, bev=0, smooth=False, segs=3):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); me.materials.append(m)
    o = bpy.data.objects.new(name, me); sc.collection.objects.link(o); o['tag'] = tag
    if bev:
        md = o.modifiers.new('bv', 'BEVEL'); md.width = bev; md.segments = segs; md.limit_method = 'ANGLE'; md.harden_normals = False
    if smooth or bev:
        for p in me.polygons: p.use_smooth = True
    OBJS.append(o); return o
def poly_prism(tag, pts, y0, y1, m, bev=0, smooth=False, name='p'):  # pts em (x,z)
    bm = bmesh.new(); b = [bm.verts.new(W(x, z, y0)) for x, z in pts]; t = [bm.verts.new(W(x, z, y1)) for x, z in pts]
    n = len(pts)
    for k in range(n): bm.faces.new([b[k], b[(k+1) % n], t[(k+1) % n], t[k]])
    bm.faces.new(t); bm.faces.new(list(reversed(b)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return mkobj(name, bm, m, tag, bev, smooth)
def box(tag, x0, z0, x1, z1, y0, y1, m, bev=0, name='box'):
    if not GLB and any(k in tag for k in ('paredes', 'vidros', 'esq')) and not tag.endswith('_alto'):
        cy = (FH if y0 >= FH-.05 else 0) + 1.25
        if y0 < cy < y1:
            box(tag + '_alto', x0, z0, x1, z1, cy, y1, m, bev, name); y1 = cy
        elif y0 >= cy: tag = tag + '_alto'
    return poly_prism(tag, [(x0, z0), (x1, z0), (x1, z1), (x0, z1)], y0, y1, m, bev, False, name)
def rrect_pts(cx, cz, w, d, r, seg=8):
    r = min(r, w/2-1e-4, d/2-1e-4); pts = []
    for qx, qz, a0 in ((cx+w/2-r, cz+d/2-r, 0), (cx-w/2+r, cz+d/2-r, 90), (cx-w/2+r, cz-d/2+r, 180), (cx+w/2-r, cz-d/2+r, 270)):
        for k in range(seg+1):
            a = math.radians(a0 + 90*k/seg); pts.append((qx + r*math.cos(a), qz + r*math.sin(a)))
    return pts
def rrect(tag, cx, cz, w, d, r, y0, y1, m, bev=0, name='rr'):
    return poly_prism(tag, rrect_pts(cx, cz, w, d, r), y0, y1, m, bev, True, name)
def cyl(tag, cx, cz, r, y0, y1, m, seg=32, bev=0, name='cyl', r2=None):
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=y1-y0, matrix=Matrix.Translation(W(cx, cz, (y0+y1)/2)))
    return mkobj(name, bm, m, tag, bev, True)
def sphere(tag, cx, cz, y, r, m, sq=1.0, name='sph'):
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=24, v_segments=14, radius=r, matrix=Matrix.Translation(W(cx, cz, y)) @ Matrix.Diagonal((1, 1, sq, 1)))
    return mkobj(name, bm, m, tag, 0, True)
def vpanel(tag, x0, z0, x1, z1, y0, y1, th, m, shape='rect', bev=0, name='pan'):
    """painel vertical ao longo da reta (x0,z0)->(x1,z1); shape 'arch' = topo em arco"""
    L = math.hypot(x1-x0, z1-z0); ux, uz = (x1-x0)/L, (z1-z0)/L; nx, nz = -uz, ux
    prof = []
    if shape == 'arch':
        r = L/2; hs = y1 - y0 - r
        prof = [(0, 0), (L, 0)] + [(r + r*math.cos(math.pi*k/24), hs + r*math.sin(math.pi*k/24)) for k in range(25)]
    elif shape == 'blob':  # espelho orgânico
        for k in range(40):
            a = 2*math.pi*k/40; rr_ = 1 + .08*math.sin(3*a+.5) + .05*math.cos(2*a)
            prof.append((L/2 + L/2*rr_*math.cos(a), (y1-y0)/2 + (y1-y0)/2*rr_*math.sin(a)))
    else: prof = [(0, 0), (L, 0), (L, y1-y0), (0, y1-y0)]
    bm = bmesh.new()
    f0 = [bm.verts.new(W(x0+ux*u, z0+uz*u, y0+v)) for u, v in prof]
    f1 = [bm.verts.new(W(x0+ux*u+nx*th, z0+uz*u+nz*th, y0+v)) for u, v in prof]
    n = len(prof)
    for k in range(n): bm.faces.new([f0[k], f0[(k+1) % n], f1[(k+1) % n], f1[k]])
    bm.faces.new(f0); bm.faces.new(list(reversed(f1)))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    o = mkobj(name, bm, m, tag, bev, True)
    for p in o.data.polygons:
        if len(p.vertices) > 4 or shape == 'rect': p.use_smooth = False   # frente plana: com normal suavizada o espelho refletia deformado
    return o
def curtain(tag, x0, z0, x1, z1, y0, y1, m, waves=None, depth=.06, name='cortina'):
    L = math.hypot(x1-x0, z1-z0); ux, uz = (x1-x0)/L, (z1-z0)/L; nx, nz = -uz, ux
    nw = waves or max(4, int(L/.12)); nu = nw*6; bm = bmesh.new(); V = {}
    for i in range(nu+1):
        u = L*i/nu; off = depth*math.sin(2*math.pi*i/6)
        for j, y in enumerate((y0, (y0+y1)/2, y1)): V[i, j] = bm.verts.new(W(x0+ux*u+nx*off, z0+uz*u+nz*off, y))
    for i in range(nu):
        for j in range(2): bm.faces.new([V[i, j], V[i+1, j], V[i+1, j+1], V[i, j+1]])
    o = mkobj(name, bm, m, tag, 0, True); s = o.modifiers.new('s', 'SOLIDIFY'); s.thickness = .004; return o
def plant(tag, cx, cz, y0, h, r, name='planta'):
    cyl(tag, cx, cz, r*.55, y0, y0+h*.28, M['ceram'], 24, .01, 'vaso')
    for k in range(int(26*h)):
        a = rnd.uniform(0, 6.28); t = rnd.uniform(.25, 1.0); L_ = rnd.uniform(.18, .32)*max(.6, h)
        bx, bz, by = cx + math.cos(a)*r*t*.8, cz + math.sin(a)*r*t*.8, y0 + h*.28 + h*.72*t
        bm = bmesh.new(); ca, sa = math.cos(a), math.sin(a)
        pts = [(0, 0), (L_*.5, .07), (L_, 0), (L_*.5, -.07)]
        vs = [bm.verts.new(W(bx + ca*u - sa*v, bz + sa*u + ca*v, by + u*.35 - u*u*.6)) for u, v in pts]
        bm.faces.new(vs); mkobj('folha', bm, M['plant'], tag, 0, True)

# ---------- paredes, pisos, forros a partir da planta ----------
def wall_seg(tag, x0, z0, x1, z1, y0, y1, m=None, name='parede', ext=True):
    m = m or M['wall']
    if abs(x1-x0) < 1e-6 and abs(z1-z0) < 1e-6: return
    e = WT/2 - .006 if ext else .03; t = WT/2 if ext else WT/2 - .003
    if abs(z1-z0) < 1e-6: box(tag, min(x0, x1)-e, z0-t, max(x0, x1)+e, z0+t, y0, y1, m, 0, name)
    else: box(tag, x0-t, min(z0, z1)-e, x0+t, max(z0, z1)+e, y0, y1, m, 0, name)
def paredes_unidas(tag, segs, y0, y1):
    """união das paredes numa malha só: sem faces sobrepostas (que saíam pretas nos encontros)"""
    e = WT/2; R_ = [(min(a, c)-e, min(b, d)-e, max(a, c)+e, max(b, d)+e) if (a, b) != (c, d) else None for a, b, c, d in segs]; R_ = [r for r in R_ if r]
    # pontas que encostam num vão terminam no batente, não passam dele
    R_ = [(x0+e if x1-x0 > z1-z0 and abs(z1-z0-WT) < 1e-6 and not enc((x0+e, (z0+z1)/2), i, segs) else x0, z0+e if z1-z0 > x1-x0 and not enc(((x0+x1)/2, z0+e), i, segs) else z0,
           x1-e if x1-x0 > z1-z0 and not enc((x1-e, (z0+z1)/2), i, segs) else x1, z1-e if z1-z0 > x1-x0 and not enc(((x0+x1)/2, z1-e), i, segs) else z1) for i, (x0, z0, x1, z1) in enumerate(R_)]
    def un(v):
        o = []
        for q in sorted(v):
            if not o or q-o[-1] > 1e-4: o.append(q)
        return o
    X = un([r[k] for r in R_ for k in (0, 2)]); Z = un([r[k] for r in R_ for k in (1, 3)])
    on = [[any(r[0] < (X[i]+X[i+1])/2 < r[2] and r[1] < (Z[j]+Z[j+1])/2 < r[3] for r in R_) for j in range(len(Z)-1)] for i in range(len(X)-1)]
    ok = lambda i, j: 0 <= i < len(X)-1 and 0 <= j < len(Z)-1 and on[i][j]
    bm = bmesh.new(); V = {}
    def v(i, j, h):
        if (i, j, h) not in V: V[i, j, h] = bm.verts.new(W(X[i], Z[j], y1 if h else y0))
        return V[i, j, h]
    for i in range(len(X)-1):
        for j in range(len(Z)-1):
            if not on[i][j]: continue
            for h in (0, 1): bm.faces.new([v(i, j, h), v(i+1, j, h), v(i+1, j+1, h), v(i, j+1, h)])
            for di, dj, p, q in ((-1, 0, (i, j), (i, j+1)), (1, 0, (i+1, j), (i+1, j+1)), (0, -1, (i, j), (i+1, j)), (0, 1, (i, j+1), (i+1, j+1))):
                if not ok(i+di, j+dj): bm.faces.new([v(*p, 0), v(*q, 0), v(*q, 1), v(*p, 1)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.dissolve_limit(bm, angle_limit=.01, verts=bm.verts[:], edges=bm.edges[:])
    return mkobj('parede', bm, M['wall'], tag, 0, False)
def enc(pt, i, segs):
    """a ponta toca outra parede?"""
    k = [s for s in segs if (s[0], s[1]) != (s[2], s[3])]
    return any(n != i and min(s[0], s[2])-.08 <= pt[0] <= max(s[0], s[2])+.08 and min(s[1], s[3])-.08 <= pt[1] <= max(s[1], s[3])+.08 for n, s in enumerate(k))
BATH = {'lavabo', 'bsoc', 'bsui', 'servico'}
def room_of(f, x, z):
    for r in P['ROOMS']:
        if r['f'] == f and any(a <= x <= c and b <= z <= d for a, b, c, d in r['rs']): return r['k']
# portas: (pavimento, x0, z0) -> (dobradiça no início do vão?, sentido da folha aberta)
PORTAS = {(0, 5.33, .3): (False, -1), (0, 5.33, 1.75): (True, -1), (1, 3.45, .6): (False, -1), (1, 5.8, 4.04): (False, -1), (1, 7.6, 4.04): (False, -1),
          (1, 8.6, 1): (True, -1), (1, 3.55, 4.2): (True, -1), (1, 8.72, 3.2): (True, -1)}
for f in (0, 1):
    y0 = f*FH; tg = 'T' if f == 0 else 'S'
    paredes_unidas(tg + '_paredes', P['WALLS'][f], y0, y0+WH)
    for x0, z0, x1, z1, t in P['OPEN'][f]:
        if t == 'n': continue
        wall_seg(tg + '_paredes', x0, z0, x1, z1, y0+2.15, y0+WH-.002, ext=False)                       # verga
        if t == 'j': wall_seg(tg + '_paredes', x0, z0, x1, z1, y0, y0+1.1, ext=False)                  # peitoril
        hz = abs(z1-z0) < 1e-6
        if t in 'vj':                                                                     # caixilho + vidro
            gy0 = y0 + (1.1 if t == 'j' else 0)
            if hz: box(tg + '_vidros', x0, z0-.01, x1, z0+.01, gy0, y0+2.15, M['glass'], 0, 'vidro'); [box(tg + '_esq', xx-.025, z0-.03, xx+.025, z0+.03, gy0, y0+2.15, M['metal'], 0, 'caixilho') for xx in (x0, (x0+x1)/2, x1)]
            else:
                zm = (z0+z1)/2
                if t == 'v':                                                              # porta de correr aberta: as duas folhas do mesmo lado, passagem livre
                    for dx, zz0, zz1 in ((-.018, z0, zm), (.018, z0+.05, zm+.05)):
                        box(tg + '_vidros', x0+dx-.006, zz0, x0+dx+.006, zz1, gy0+.04, y0+2.1, M['glass'], 0, 'vidro')
                        for zz in (zz0+.02, zz1-.02): box(tg + '_esq', x0+dx-.014, zz-.02, x0+dx+.014, zz+.02, gy0, y0+2.1, M['metal'], 0, 'caixilho')
                        box(tg + '_esq', x0+dx-.014, zz0, x0+dx+.014, zz1, gy0, gy0+.05, M['metal'], 0, 'caixilho')
                    for zz in (z0+.015, z1-.015): box(tg + '_esq', x0-.04, zz-.015, x0+.04, zz+.015, gy0, y0+2.15, M['metal'], 0, 'caixilho')
                else:
                    box(tg + '_vidros', x0-.01, z0, x0+.01, z1, gy0, y0+2.15, M['glass'], 0, 'vidro'); [box(tg + '_esq', x0-.03, zz-.025, x0+.03, zz+.025, gy0, y0+2.15, M['metal'], 0, 'caixilho') for zz in (z0, zm, z1)]
            if hz: box(tg + '_esq', x0, z0-.03, x1, z0+.03, y0+2.1, y0+2.15, M['metal'], 0, 'caixilho')
            else: box(tg + '_esq', x0-.04, z0, x0+.04, z1, y0+2.1, y0+2.15, M['metal'], 0, 'caixilho')
        if t == 'd':  # porta de madeira ABERTA (o tour anda pela casa) + batentes e alizares
            lado = PORTAS[(f, x0, z0)]                                                    # (dobradiça no início/fim do vão, para que lado abre)
            ini, sg = lado; L = (x1-x0 if hz else z1-z0) - .08
            if hz:
                h = x0+.06 if ini else x1-.06; box(tg + '_mov', h-.018, min(z0, z0+sg*L), h+.018, max(z0, z0+sg*L), y0+.01, y0+2.1, M['woodl'], .003, 'porta')
                for q in (-.022, .022): cyl(tg + '_mov', h+q*1.9, z0+sg*(L-.08), .016, y0+1.0, y0+1.03, M['chrome'], 12)
                for xx in (x0, x1-.04): box(tg + '_paredes', xx, z0-.085, xx+.04, z0+.085, y0, y0+2.15, M['woodl'], 0, 'batente')
                box(tg + '_paredes', x0+.04, z0-.085, x1-.04, z0+.085, y0+2.11, y0+2.15, M['woodl'], 0, 'batente')
            else:
                h = z0+.06 if ini else z1-.06; box(tg + '_mov', min(x0, x0+sg*L), h-.018, max(x0, x0+sg*L), h+.018, y0+.01, y0+2.1, M['woodl'], .003, 'porta')
                for q in (-.022, .022): cyl(tg + '_mov', x0+sg*(L-.08), h+q*1.9, .016, y0+1.0, y0+1.03, M['chrome'], 12)
                for zz in (z0, z1-.04): box(tg + '_paredes', x0-.085, zz, x0+.085, zz+.04, y0, y0+2.15, M['woodl'], 0, 'batente')
                box(tg + '_paredes', x0-.085, z0+.04, x0+.085, z1-.04, y0+2.11, y0+2.15, M['woodl'], 0, 'batente')
    # pisos por ambiente
    for r in P['ROOMS']:
        if r['f'] != f: continue
        m = M['floorg'] if r['k'] == 'garagem' else M['btile'] if r['k'] in BATH else M['floor']
        if r['k'] in ('varanda', 'varsui', 'varq2'): m = M['floor']
        for a, b, c, d in r['rs']: box(tg + '_piso', a, b, c, d, y0-.02, y0+.005, m, 0, 'piso')
    # forro (escondido nos cortes) e laje do superior
    for r in P['ROOMS']:
        if r['f'] != f or r['k'] in ('garagem',) and f == 1 or r['k'] == 'escada': continue
        for a, b, c, d in r['rs']: box('C_forro', a, b, c, d, y0+WH, y0+WH+.03, M['ceil'], 0, 'forro')
    # rodapé claro
box('C_forro', 9.42, 3.2, 12.7, 5.2, FH+WH+.004, FH+WH+.03, M['ceil'], 0, 'forro')
for a, b, c, d in ((9.44, 3.12, 12.72, 3.279), (9.44, 5.121, 12.72, 5.27), (12.571, 3.2, 12.77, 5.2), (9.415, 3.29, 9.585, 5.19)): box('T_paredes', a, b, c, d, WH-.03, FH-(.022 if c < 9.6 else -.002), M['wall'], 0, 'faixa')
box('S_piso', 9.48, 4.27, 9.6, 5.2, FH-.02, FH+.005, M['floor'], 0, 'piso')
# laje térreo/superior (vista de baixo na garagem e varanda)
for a, b, c, d in [[0, 1.35, 9.5, DW], [1.45, 0, 9.5, 1.35], [9.5, 0, 12.7, 3.2], [12.7, 0, 14.3, 3.2]]: box('S_laje', a, b, c, d, FH-.17, FH-.025, M['slab'], 0, 'laje')
for a, b, c, d in [[0, 0, LEN, DW]]: box('T_base', a, b, c, d, -.3, -.02, M['slab'], 0, 'base')
# paredes externas dos fundos/frente que a planta não lista como parede de ambiente: muretas e guarda-corpos de vidro
box('T_mov', 14.27, 0, 14.33, 3.3, 0, .12, M['wallb'])
def metalon(x0, z0, x1, z1):  # guarda-corpo das sacadas: 6 tubos 50x30 brancos + corrimão + montantes (fotos da obra)
    hz = abs(z1-z0) < 1e-6
    for k in range(6):
        yy = FH + .12 + k*.165
        box('S_metalon', x0, z0-.015, x1, z0+.015, yy, yy+.05, M['metalon'], .003, 'metalon') if hz else box('S_metalon', x0-.015, z0, x0+.015, z1, yy, yy+.05, M['metalon'], .003, 'metalon')
    box('S_metalon', x0, z0-.03, x1, z0+.03, FH+1.04, FH+1.1, M['metalon'], .003, 'corrimao') if hz else box('S_metalon', x0-.03, z0, x0+.03, z1, FH+1.04, FH+1.1, M['metalon'], .003, 'corrimao')
    L = (x1-x0) if hz else (z1-z0); n = max(2, int(L/1.1)+1)
    for k in range(n):
        t = .03 + (L-.06)*k/(n-1)
        box('S_metalon', x0+t-.025, z0-.04, x0+t+.025, z0+.02, FH, FH+1.1, M['metalon'], .003, 'montante') if hz else box('S_metalon', x0-.04, z0+t-.025, x0+.02, z0+t+.025, FH, FH+1.1, M['metalon'], .003, 'montante')
metalon(1.45, 0, 3.45, 0); metalon(14.3, 0, 14.3, 3.2); metalon(12.7, 3.2, 14.3, 3.2)

# ---------- iluminação embutida: painéis LED por ambiente ----------
LIGHTS = []
def ceiling_light(f, cx, cz, size=.5, power=60, temp='fff4e6'):
    y = f*FH + WH - .005
    box('C_led', cx-size/2, cz-size/2, cx+size/2, cz+size/2, y-.012, y, M['led'], 0, 'led')
    if not GLB:
        L = bpy.data.lights.new('area', 'AREA'); L.shape = 'SQUARE'; L.size = size; L.energy = power; L.color = srgb(temp)
        o = bpy.data.objects.new('area', L); o.location = W(cx, cz, y-.02); sc.collection.objects.link(o); o.rotation_euler = (0, 0, 0); o.rotation_euler = (math.pi, 0, 0); LIGHTS.append(o)
        o.rotation_euler = (0, 0, 0)  # área aponta para -Z por padrão
for r in P['ROOMS']:
    a, b, c, d = r['rs'][0]
    if r['k'] in ('garagem',): continue
    ceiling_light(1 if r['k'] == 'escada' else r['f'], (a+c)/2, (b+d)/2, .5 if (c-a)*(d-b) > 4 else .3, 48 if (c-a)*(d-b) > 4 else 18)

# ================= MOBILIÁRIO =================
T_, S_ = 'T_mov', 'S_mov'
# ---------- SUÍTE (x 8,6–12,7, z 0–3,2) ----------
y1 = FH
bx0, bx1, bz1 = 10.3, 11.9, 2.15        # cama queen 1,60 x 2,05 com cabeceira na parede z=0
rrect(S_, (bx0+bx1)/2, 1.12, 1.92, 2.18, .32, y1+.08, y1+.38, M['boucle'], .03, 'base_cama')          # base curva estofada (flutuante)
rrect(S_, (bx0+bx1)/2, 1.12, 1.6, 2.0, .2, y1+.02, y1+.08, M['black'], 0, 'rodape_cama')
rrect(S_, (bx0+bx1)/2, 1.12, 1.6, 1.98, .08, y1+.38, y1+.62, M['linenw'], .05, 'colchao')
rrect(S_, (bx0+bx1)/2, 1.38, 1.7, 1.5, .1, y1+.6, y1+.66, M['linen'], .04, 'edredom')                   # edredom bege dobrado nos pés
rrect(S_, (bx0+bx1)/2, 1.92, 1.74, .42, .1, y1+.62, y1+.72, M['grey'], .04, 'manta')
for k, (cxp, m_) in enumerate(((10.72, M['linenw']), (11.48, M['linenw']))):   # travesseiros
    rrect(S_, cxp, .38, .72, .34, .12, y1+.62, y1+.8, m_, .06, 'travesseiro')
for cxp in (10.75, 11.45): rrect(S_, cxp, .58, .55, .16, .07, y1+.64, y1+.98, M['grey'], .06, 'almofada')
rrect(S_, 11.1, .68, .38, .12, .05, y1+.66, y1+.9, M['cush'], .05, 'almofada_p')
# cabeceira estofada arredondada + painel de madeira em arco com LED atrás
vpanel(S_, 10.05, .09, 12.15, .09, y1+.3, y1+1.35, .14, M['boucle'], 'rect', .05, 'cabeceira')
vpanel(S_, 9.7, .075, 12.5, .075, y1+.0, y1+2.45, .03, M['woodl'], 'arch', .005, 'painel_arco')
vpanel(S_, 9.75, .071, 12.45, .071, y1+.05, y1+2.4, .004, M['ledw'], 'arch', 0, 'led_arco')
# criados-mudos e luminárias de rattan
for cx in (9.95, 12.25):
    rrect(S_, cx, .33, .48, .42, .04, y1+.12, y1+.58, M['wallb'], .015, 'criado')
    box(S_, cx-.22, .52, cx+.22, .55, y1+.34, y1+.36, M['gold'])
    cyl(S_, cx, .3, .05, y1+.58, y1+.62, M['wood'], 16)
    cyl(S_, cx, .3, .012, y1+.62, y1+.92, M['gold'], 8)
    cyl(S_, cx, .3, .12, y1+.86, y1+1.1, M['lamp'], 24, 0, 'cupula', .09)
    if not GLB:
        L = bpy.data.lights.new('abaj', 'POINT'); L.energy = 18; L.color = srgb('ffc27a'); L.shadow_soft_size = .08
        o = bpy.data.objects.new('abaj', L); o.location = W(cx, .3, y1+.98); sc.collection.objects.link(o)
# tapete redondo de juta sob a cama
cyl(S_, 11.1, 1.75, 1.25, y1+.005, y1+.02, M['jute'], 64, 0, 'tapete')
# painel de TV ripado + rack suspenso na parede oposta (z=3,2)
for k in range(30):
    xx = 9.85 + k*.075; box(S_, xx, 3.06, xx+.055, 3.13, y1+.0, y1+WH, M['wood'], 0, 'ripa')
box(S_, 10.25, 2.72, 12.0, 3.06, y1+.38, y1+.62, M['wood'], .01, 'rack')
box(S_, 10.6, 3.02, 11.75, 3.06, y1+1.05, y1+1.72, M['tv'], .005, 'tv')
box(S_, 10.55, 3.04, 11.8, 3.06, y1+1.0, y1+1.77, M['black'], 0)
# guarda-roupa (porta de correr em madeira) junto à entrada
box(S_, 8.68, .08, 9.68, .68, y1, y1+2.6, M['woodd'], .008, 'armario')
for k in range(5): box(S_, 8.68 + k*.2, .68, 8.7 + k*.2, .69, y1+.05, y1+2.55, M['wood'])
# espelho orgânico com moldura de madeira na parede da porta (x=8,6)
vpanel(S_, 8.70, 1.7, 8.70, 2.4, y1+.35, y1+2.05, .03, M['wood'], 'blob', 0, 'moldura')
vpanel(S_, 8.735, 1.75, 8.735, 2.35, y1+.42, y1+1.98, .01, M['mirror'], 'blob', 0, 'espelho')
# vaso com capim-dos-pampas, quadro, cortinas de linho na porta da varanda
curtain(S_, 12.57, .14, 12.57, .72, y1+.02, y1+2.6, M['curt']); curtain(S_, 12.57, 2.42, 12.57, 3.08, y1+.02, y1+2.6, M['curt'])
box(S_, 12.545, .1, 12.595, 3.12, y1+2.6, y1+2.63, M['metal'])
def tela(tag, eixo, fixo, a0, a1, y0, y1_, lado, img):
    """quadro na parede: eixo 'x' (corre em x, parede z=fixo) ou 'z'; lado = sentido para dentro do cômodo"""
    m = bpy.data.materials.get('tela_' + img)
    if not m:
        m = mat('tela_' + img, (1, 1, 1), .8); nt, b = NT(m); t = nt.nodes.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(S + 'bl3d/q_%s.png' % img); nt.links.new(t.outputs['Color'], b.inputs['Base Color'])
    e = .035; p0, p1 = sorted((fixo, fixo + lado*.03))
    if eixo == 'x': box(tag, a0-e, p0, a1+e, p1, y0-e, y1_+e, M['wood'], .004, 'moldura')
    else: box(tag, p0, a0-e, p1, a1+e, y0-e, y1_+e, M['wood'], .004, 'moldura')
    f_ = fixo + lado*.033; bm = bmesh.new(); uvl = bm.loops.layers.uv.new('UVMap')
    P4 = [(a0, y0), (a1, y0), (a1, y1_), (a0, y1_)]; UV = [(0, 0), (1, 0), (1, 1), (0, 1)]
    esp = (eixo == 'x') == (lado < 0)                                                      # espelha para a arte não ficar invertida
    vs = [bm.verts.new(W(u, f_, v) if eixo == 'x' else W(f_, u, v)) for u, v in P4]; fc = bm.faces.new(vs)
    bm.normal_update(); alvo = Vector(W(0, lado, 0)) if eixo == 'x' else Vector(W(lado, 0, 0))
    if fc.normal.dot(alvo) < 0: fc.normal_flip()
    for l in fc.loops:
        k = vs.index(l.vert); u, v = UV[k]; l[uvl].uv = (u if esp else 1-u, v)
    return mkobj('tela', bm, m, tag, 0, False)
tela(S_, 'x', 5.13, 4.75, 5.3, y1+1.2, y1+1.96, -1, 'dunas'); tela(S_, 'x', 5.13, 5.55, 6.1, y1+1.2, y1+1.96, -1, 'folhas')     # hall do superior
tela('T_mov', 'x', 5.13, 7.95, 9.15, 1.05, 1.85, -1, 'mar')                                                                  # estar/jantar, parede inteira dos fundos
# varanda da suíte: 2 poltronas de rattan + mesinha
def armchair(tag, cx, cz, ang, y0):
    ca, sa = math.cos(ang), math.sin(ang)
    T = lambda u, v: (cx + ca*u - sa*v, cz + sa*u + ca*v)
    rrect(tag, cx, cz, .66, .66, .14, y0+.18, y0+.42, M['rattan'], .02, 'poltrona')
    rrect(tag, cx, cz, .58, .58, .12, y0+.42, y0+.52, M['cush'], .04, 'assento')
    bx, bz = T(-.3, 0); rrect(tag, bx, bz, .14 if abs(ca) > .5 else .66, .66 if abs(ca) > .5 else .14, .06, y0+.42, y0+.9, M['rattan'], .02, 'encosto')
    bx, bz = T(-.2, 0); rrect(tag, bx, bz, .12 if abs(ca) > .5 else .5, .5 if abs(ca) > .5 else .12, .05, y0+.5, y0+.85, M['cush'], .04, 'encosto_alm')
    for du, dv in ((-.28, -.28), (.28, -.28), (-.28, .28), (.28, .28)):
        px, pz = T(du, dv); cyl(tag, px, pz, .018, y0, y0+.18, M['metal'], 8)
armchair(S_, 13.35, .55, 0, y1); armchair(S_, 13.35, 2.55, 0, y1)
cyl(S_, 13.45, 1.55, .25, y1, y1+.45, M['rattan'], 32, .02, 'mesinha', .2)
plant(S_, 14.0, 2.9, y1, .9, .3)
# ---------- QUARTO 3 (x 3,55–6,55, z 0–4,04): duas camas de solteiro com cabeceiras em arco ----------
for zc, duv in ((.62, M['cush']), (2.18, M['greenl'])):
    rrect(S_, 5.42, zc, 1.9, .95, .05, y1+.12, y1+.38, M['linen'], .02, 'box')
    rrect(S_, 5.42, zc, 1.88, .92, .05, y1+.38, y1+.56, M['linenw'], .04, 'colchao')
    rrect(S_, 5.2, zc, 1.3, .98, .06, y1+.54, y1+.6, duv, .03, 'edredom')
    rrect(S_, 6.12, zc, .3, .62, .1, y1+.56, y1+.74, M['grey'], .05, 'travesseiro')
    vpanel(S_, 6.475, zc-.55, 6.475, zc+.55, y1, y1+1.45, -.03, M['wood'], 'arch', .005, 'cabeceira')
    vpanel(S_, 6.479, zc-.57, 6.479, zc+.57, y1+.02, y1+1.45, -.004, M['ledw'], 'arch', 0, 'led')
cyl(S_, 6.2, 1.4, .2, y1+.55, y1+.58, M['wallb'], 32); cyl(S_, 6.2, 1.4, .2, y1+.1, y1+.12, M['wallb'], 32)
for a_ in range(3): cyl(S_, 6.2 + .17*math.cos(a_*2.09), 1.4 + .17*math.sin(a_*2.09), .01, y1, y1+.55, M['gold'], 6)
cyl(S_, 6.2, 1.4, .1, y1+.75, y1+.95, M['lamp'], 20, 0, 'cupula', .08); cyl(S_, 6.2, 1.4, .01, y1+.58, y1+.75, M['wood'], 6)
cyl(S_, 4.8, 1.4, .8, y1+.005, y1+.02, M['jute'], 64, 0, 'tapete')
box(S_, 3.62, 3.38, 5.72, 3.98, y1, y1+2.5, M['woodl'], .008, 'armario')
for k in range(26): box(S_, 3.64 + k*.08, 3.36, 3.68 + k*.08, 3.38, y1+.03, y1+2.47, M['wood'])
vpanel(S_, 3.63, 1.6, 3.63, 2.2, y1+1.3, y1+1.32, .2, M['wood']); plant(S_, 3.75, 1.9, y1+1.32, .35, .12)
# ---------- QUARTO 2 (x 0–3,55, z 1,45–5,2) ----------
for zc, duv in ((3.2, M['green']), (4.55, M['cush'])):
    rrect(S_, 1.27, zc, 1.95, .95, .05, y1+.12, y1+.38, M['linen'], .02, 'box')
    rrect(S_, 1.27, zc, 1.93, .92, .05, y1+.38, y1+.56, M['linenw'], .04, 'colchao')
    rrect(S_, 1.55, zc, 1.35, .98, .06, y1+.54, y1+.6, duv, .03, 'edredom')
    rrect(S_, .55, zc, .3, .62, .1, y1+.56, y1+.74, M['grey'], .05, 'travesseiro')
    vpanel(S_, .17, zc-.5, .17, zc+.5, y1, y1+1.05, .03, M['wood'], 'arch', .005, 'cabeceira')
box(S_, .15, 1.55, 3.35, 2.1, y1, y1+2.4, M['woodd'], .008, 'armario')
for k in range(40): box(S_, .17 + k*.08, 2.1, .21 + k*.08, 2.12, y1+.03, y1+2.37, M['wood'])
cyl(S_, 2.4, 3.9, .7, y1+.005, y1+.02, M['jute'], 64, 0, 'tapete')
vpanel(S_, 3.475, 2.22, 3.475, 2.88, y1+.4, y1+2.0, -.03, M['wood'], 'blob'); vpanel(S_, 3.44, 2.27, 3.44, 2.83, y1+.47, y1+1.93, -.01, M['mirror'], 'blob', 0, 'espelho')  # parede cega ao lado do armário
curtain(S_, .1, 1.95, .1, 4.65, y1+1.0, y1+2.55, M['curt'])
# ---------- BANHEIROS (suíte e social) ----------
def bathroom(tag, z0, z1, y0, vaso):
    x0, x1 = 6.62, 8.53; xb = 7.52
    box(tag, 7.62, z0+.07, 8.5, z0+.55, y0+.5, y0+.85, M['wood'], .01, 'gabinete')
    box(tag, 7.6, z0+.07, 8.52, z0+.57, y0+.85, y0+.88, M['gran'], .005, 'tampo')
    rrect(tag, 8.06, z0+.32, .42, .32, .12, y0+.88, y0+1.0, M['ceram'], .01, 'cuba')
    cyl(tag, 8.06, z0+.13, .012, y0+.88, y0+1.12, M['chrome'], 8); box(tag, 8.05, z0+.13, 8.07, z0+.27, y0+1.1, y0+1.12, M['chrome'])
    vpanel(tag, 7.76, z0+.073, 8.36, z0+.073, y0+1.15, y0+1.95, .02, M['gold'], 'blob'); vpanel(tag, 7.79, z0+.095, 8.33, z0+.095, y0+1.2, y0+1.9, .005, M['mirror'], 'blob')
    if vaso == 'z': rrect(tag, 7.86, z1-.42, .37, .5, .16, y0, y0+.41, M['ceram'], .02, 'vaso'); box(tag, 7.67, z1-.24, 8.05, z1-.07, y0, y0+.78, M['ceram'], .02, 'caixa')
    else: rrect(tag, 8.2, 3.05, .5, .37, .16, y0, y0+.41, M['ceram'], .02, 'vaso'); box(tag, 8.36, 2.86, 8.53, 3.24, y0, y0+.78, M['ceram'], .02, 'caixa')
    box(tag, xb-.005, z0+.07, xb+.005, z1-.75, y0+.02, y0+2.0, M['glass'], 0, 'box_vidro'); box(tag, xb-.012, z0+.07, xb+.012, z1-.75, y0+2.0, y0+2.02, M['chrome'])
    cyl(tag, 7.05, (z0+z1)/2, .11, y0+2.12, y0+2.135, M['chrome'], 24); cyl(tag, 7.05, (z0+z1)/2, .012, y0+2.135, y0+WH, M['chrome'], 8)
    box(tag, x0, z0+.07, xb, z1-.07, y0+.005, y0+.02, M['stone'], 0, 'piso_box'); box(tag, x0, z0+.07, x0+.03, z1-.07, y0+.02, y0+2.3, M['stone'], 0, 'parede_box')
bathroom(S_, 0, 1.95, y1, 'z'); bathroom(S_, 1.95, 4.04, y1, 'x')
# lavabo térreo
box(T_, 3.5, 1.5, 3.92, 2.05, .8, .84, M['gran'], .005); rrect(T_, 3.71, 1.78, .3, .26, .1, .84, .95, M['ceram'], .01)
box(T_, 3.5, 1.5, 3.92, 2.05, .5, .8, M['woodd'], .01); rrect(T_, 4.78, 2.42, .36, .5, .14, 0, .42, M['ceram'], .02)
vpanel(T_, 3.47, 1.55, 3.47, 2.0, 1.1, 1.9, .02, M['mirror'], 'blob')
# área de serviço
box(T_, 4.75, .1, 5.28, .66, 0, .88, M['ceram'], .02, 'lavadora'); cyl(T_, 5.0, .67, .17, .35, .55, M['glass'], 24)
box(T_, 3.55, .1, 4.25, .7, .55, .9, M['ceram'], .02, 'tanque'); box(T_, 3.55, .05, 5.3, .4, 1.6, 2.2, M['wallb'], .01)
# ---------- SALA DE ESTAR (x 8,7–11,3, z 0–3,3) ----------
# parede de pedra com TV e rack suspenso de madeira (parede z=0), sofá curvo de frente
box(T_, 8.77, .07, 11.23, .13, 0, WH, M['stone'], 0, 'pedra')
box(T_, 8.95, .13, 11.05, .55, .35, .6, M['wood'], .01, 'rack')
box(T_, 9.45, .13, 10.55, .17, 1.15, 1.8, M['tv'], .005, 'tv')
for yy in (2.0,): box(T_, 9.0, .13, 11.0, .37, yy, yy+.04, M['wood'], 0, 'prateleira'); box(T_, 9.0, .32, 11.0, .37, yy-.01, yy, M['ledw'])
plant(T_, 9.15, .25, 2.04, .3, .12); plant(T_, 11.05, .45, 0, 1.3, .35)
# sofá orgânico em "C" abraçando a mesa de centro, aberto e voltado para a TV (parede z=0)
SC = (9.95, 1.6); arc = lambda R, k, n=32: (SC[0] + R*.92*math.cos(math.pi*(.2+.6*k/n)), SC[1] + R*math.sin(math.pi*(.2+.6*k/n)))
poly_prism(T_, [arc(1.5, k) for k in range(33)] + [arc(.85, k) for k in range(33)][::-1], .05, .42, M['boucle'], .04, True, 'sofa_base')
poly_prism(T_, [arc(1.52, k) for k in range(33)] + [arc(1.25, k) for k in range(33)][::-1], .05, .82, M['boucle'], .05, True, 'sofa_encosto')
for k in range(4):
    cx_, cz_ = arc(1.12, 4 + 8*k); rrect(T_, cx_, cz_, .42, .42, .1, .42, .78, [M['cush'], M['grey'], M['linenw'], M['cush']][k], .06, 'almofada')
cyl(T_, 9.95, 1.65, 1.1, .005, .02, M['jute'], 64, 0, 'tapete')
cyl(T_, 9.95, 1.7, .38, .0, .38, M['woodl'], 48, .02, 'mesa_centro')
cyl(T_, 9.95, 1.7, .32, .38, .4, M['stone'], 48)
# luminária pendente de rattan
cyl(T_, 9.95, 1.7, .005, 1.9, WH, M['black'], 6); sphere(T_, 9.95, 1.7, 1.75, .3, M['rattan'], .6, 'pendente')
# quadro grande apoiado (barcos) e cortina da porta de vidro
curtain(T_, 11.17, .16, 11.17, .82, .02, WH-.05, M['curt']); curtain(T_, 11.17, 2.52, 11.17, 3.2, .02, WH-.05, M['curt'])
# ---------- ESCADA em U e adega ----------
rs = FH/17; E_ = P['ESC']; XE, pp = E_['x0'], E_['p']
def degrau(x0, x1, z0, z1, y, base):
    box(T_, x0-.02, z0, x1, z1, y-.04, y, M['wood'], .006, 'degrau'); box(T_, x0, z0+.005, x1, z1-.005, base, y-.04, M['wallb'], 0, 'espelho_degrau')
for i in range(8): degrau(XE+i*pp, XE+(i+1)*pp, E_['za'], E_['zb'], (i+1)*rs, 0)
degrau(E_['x1'], E_['x2'], E_['za']-.02, E_['zd'], 9*rs, 0)
for i in range(8): degrau(E_['x1']-(i+1)*pp, E_['x1']-i*pp, E_['zc'], E_['zd'], (10+i)*rs, max(0, (10+i)*rs - .32))
def corrimao(z, x0, y0, x1, y1, h=.92, n=5, tag=T_):   # guarda-corpo inclinado: montantes, travessas e corrimão de madeira
    def barra(dy, r, m, seg=10):
        a_, b_ = Vector(W(x0, z, y0+dy)), Vector(W(x1, z, y1+dy)); d = b_-a_; bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((a_+b_)/2) @ d.to_track_quat('Z', 'Y').to_matrix().to_4x4()); mkobj('corrimao', bm, m, tag, 0, True)
    barra(h, .024, M['wood'], 14)
    for k in range(1, 4): barra(h*k/4, .008, M['metal'])
    for k in range(n):
        t = k/(n-1); cyl(tag, x0+(x1-x0)*t, z, .012, y0+(y1-y0)*t-.02, y0+(y1-y0)*t+h, M['metal'], 10)
corrimao(3.345, XE+.05, rs, E_['x1']-.05, 8.6*rs)                                        # 1º lance, lado aberto para o estar
corrimao(4.25, E_['x1']-.45, 11.6*rs, XE+.02, FH, .92, 5, S_)                              # 2º lance, sobre a parede central
corrimao(9.52, 3.36, FH, 4.2, FH) if False else None
for k, (h, r, m) in enumerate(((.98, .024, M['wood']), (.25, .008, M['metal']), (.5, .008, M['metal']), (.75, .008, M['metal']))):   # hall: guarda-corpo na borda do vão
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=12, radius1=r, radius2=r, depth=.92, matrix=Matrix.Translation(W(9.53, 3.78, FH+h)) @ Matrix.Rotation(math.pi/2, 4, 'X')); mkobj('guarda', bm, m, S_, 0, True)
for zz in (3.35, 3.78, 4.22): cyl(S_, 9.53, zz, .014, FH, FH+.98, M['metal'], 10)
for i in range(6):  # adega sob o 2º lance
    if i < 5: box(T_, 9.72 + i*.33, 4.62, 10.03 + i*.33, 5.1, .06, 1.38 - max(0, i-3)*.1, M['woodd'], .005, 'adega')
    if i < 5: [cyl(T_, 9.8 + i*.33 + q*.15, 4.6, .036, .2 + j*.27, .22 + j*.27, M['black'], 12) for j in range(4) for q in (0, 1)]
# ---------- JANTAR (mesa 6,45–7,4 x 1,35–3,2) ----------
box(T_, 6.4, 1.3, 7.45, 3.25, .72, .77, M['wood'], .01, 'mesa'); box(T_, 6.85, 1.5, 7.0, 3.05, 0, .72, M['woodd'], .01)
def chair(tag, cx, cz, ang, y0=0):
    ca, sa = math.cos(ang), math.sin(ang); T = lambda u, v: (cx + ca*u - sa*v, cz + sa*u + ca*v)
    rrect(tag, cx, cz, .46, .46, .1, y0+.44, y0+.52, M['green'], .03, 'assento')
    bx, bz = T(-.22, 0)
    if abs(ca) > .5: rrect(tag, bx, bz, .07, .46, .03, y0+.52, y0+.92, M['green'], .03, 'encosto')
    else: rrect(tag, bx, bz, .46, .07, .03, y0+.52, y0+.92, M['green'], .03, 'encosto')
    for du, dv in ((-.18, -.18), (.18, -.18), (-.18, .18), (.18, .18)):
        px, pz = T(du, dv); cyl(tag, px, pz, .018, y0, y0+.44, M['wood'], 8)
for zc in (1.75, 2.8): chair(T_, 6.05, zc, 0); chair(T_, 7.8, zc, math.pi)
chair(T_, 6.92, .95, math.pi/2); chair(T_, 6.92, 3.6, -math.pi/2)
sphere(T_, 6.92, 2.27, 1.85, .32, M['rattan'], .55, 'pendente'); cyl(T_, 6.92, 2.27, .005, 2.0, WH, M['black'], 6)
for k in range(3): cyl(T_, 6.75 + k*.17, 2.27, .035, .77, .98, M['glass'], 12)
# ---------- COZINHA (bancada na parede z=5,2, x 4,65–6,8; geladeira 6,8–7,55) ----------
box(T_, 4.62, 4.58, 6.8, 5.14, .1, .87, M['woodl'], .006, 'armarios'); box(T_, 4.62, 4.58, 6.8, 5.14, 0, .1, M['black'])
box(T_, 4.6, 4.55, 6.82, 5.14, .87, .9, M['gran'], .004, 'bancada')
box(T_, 4.62, 4.8, 6.8, 5.14, 1.5, 2.25, M['woodl'], .006, 'aereo'); box(T_, 4.62, 5.1, 6.8, 5.14, .9, 1.5, M['stone'])
box(T_, 4.62, 4.8, 6.8, 4.83, 1.48, 1.5, M['ledw'])
box(T_, 5.05, 4.7, 5.6, 5.05, .9, .905, M['black'], 0, 'cooktop'); box(T_, 5.05, 4.82, 5.6, 5.12, 1.5, 1.52, M['inox'])
rrect(T_, 6.25, 4.85, .5, .38, .04, .84, .905, M['inox'], 0, 'cuba'); cyl(T_, 6.25, 5.05, .015, .9, 1.25, M['metal'], 8)
box(T_, 6.85, 4.4, 7.6, 5.14, 0, 1.85, M['inox'], .01, 'geladeira'); box(T_, 7.22, 4.39, 7.23, 5.0, .05, 1.8, M['black'])
box(T_, 6.85, 4.4, 7.6, 5.14, 1.85, 2.5, M['woodl'], .006)
for yy in (.5, 1.0, 1.5, 2.0): box(T_, 7.62, 4.4, 7.68, 5.14, yy, yy+.03, M['wood']) if False else None
plant(T_, 4.8, 4.7, .9, .35, .12)
# ---------- VARANDA TÉRREA (x 11,3–14,3, z 0–3,3) ----------
armchair(T_, 12.6, .6, math.pi/2, 0); armchair(T_, 12.6, 2.7, -math.pi/2, 0)
cyl(T_, 12.6, 1.65, .3, 0, .48, M['rattan'], 32, .02, 'mesa_vime', .26)
plant(T_, 11.6, .35, 0, 1.0, .3); plant(T_, 14.0, 3.0, 0, .7, .25)
for k, cc in enumerate((M['wood'], M['woodl'])):  # remos decorativos na parede
    box(T_, 12.1 + k*.25, 3.24, 12.14 + k*.25, 3.27, .6, 2.1, cc); rrect(T_, 12.12 + k*.25, 3.25, .14, .02, .05, 2.1, 2.45, M['paintg'])
# ---------- GARAGEM: carro ----------
rrect('X', 1.91, 3.925, 4.0, 1.7, .3, .24, .8, M['car'], .06, 'carro'); rrect('X', 2.15, 3.925, 2.3, 1.4, .3, .8, 1.35, M['car'], .08, 'cabine')
for xx in (1.13, 3.69):
    for zz in (2.12, 3.66): rrect('X', xx, zz, .5, .2, .05, 0, .3, M['black'], 0, 'roda')
# chão externo (grama) e céu
if not GLB:
    box('X', -30, -30, 50, 40, -.35, -.31, M['grass'])
    xc = box('XC', -30, -30, 50, 40, -.33, -.31, M['wallb']); xc.is_shadow_catcher = True

# ---------- luz, câmera ----------
wd = bpy.data.worlds.new('ceu'); sc.world = wd; nt = wd.node_tree
sky = nt.nodes.new('ShaderNodeTexSky'); sky.sky_type = 'MULTIPLE_SCATTERING'; sky.sun_elevation = math.radians(35); sky.sun_rotation = math.radians(200)
nt.links.new(sky.outputs['Color'], nt.nodes['Background'].inputs['Color']); nt.nodes['Background'].inputs['Strength'].default_value = .45
sun = bpy.data.lights.new('sol', 'SUN'); sun.energy = 3.5; sun.angle = math.radians(1.5); so = bpy.data.objects.new('sol', sun); sc.collection.objects.link(so)
so.rotation_euler = (math.radians(55), 0, math.radians(110))
sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.use_denoising = True
sc.cycles.max_bounces = 10; sc.cycles.diffuse_bounces = 5; sc.cycles.glossy_bounces = 4; sc.cycles.transmission_bounces = 8
sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'; sc.view_settings.exposure = .4
sc.render.image_settings.file_format = 'JPEG'; sc.render.image_settings.quality = 92
cam_d = bpy.data.cameras.new('cam'); cam_d.clip_start = .05; cam = bpy.data.objects.new('cam', cam_d); sc.collection.objects.link(cam); sc.camera = cam
def hide_tag(pred):
    for o in OBJS:
        h = pred(o['tag'], o); o.hide_render = h
def shot(name, loc, tgt, lens, res=(1600, 1000), hide=lambda t, o: False, exp=.4, samples=None):
    cut = name.startswith('corte')
    hide_tag(lambda t, o: hide(t, o) or (t == 'X' and cut) or (t == 'XC' and not cut)); sc.view_settings.exposure = exp
    sc.render.film_transparent = cut; sc.render.image_settings.file_format = 'PNG' if cut else 'JPEG'
    sc.render.image_settings.color_mode = 'RGBA' if cut else 'RGB'
    cam.location = W(*loc[:2], loc[2]) if False else Vector(W(loc[0], loc[2], loc[1])); t = Vector(W(tgt[0], tgt[2], tgt[1]))
    cam.rotation_euler = (t - cam.location).to_track_quat('-Z', 'Y').to_euler(); cam_d.lens = lens
    sc.render.resolution_x, sc.render.resolution_y = res; sc.render.resolution_percentage = int(__import__('os').environ.get('PCT', '100'))
    if samples: sc.cycles.samples = samples
    sc.render.filepath = S + 'bl3d/ri_' + name + ('.png' if cut else '.jpg'); bpy.ops.render.render(write_still=True); print('render', name, flush=True)
SAMP = int(ARGS[0]) if ARGS and ARGS[0].isdigit() else 64
sc.cycles.samples = SAMP
# loc/tgt = (x, y altura, z)
SHOTS = {
 'd_esc0': ((9.0, 1.6, 2.6), (12.0, 1.3, 4.0), 15, (1200, 800), lambda t, o: False, .4),
 'd_esc1': ((12.15, 9*FH/17+1.6, 4.75), (9.0, FH+1.0, 4.8), 15, (1200, 800), lambda t, o: False, .4),
 'd_hall': ((9.3, FH+1.6, 4.7), (4.0, FH+1.2, 4.6), 15, (1200, 800), lambda t, o: False, .4),
 'd_suite': ((9.1, FH+1.6, 3.7), (11.2, FH+.8, 1.0), 14, (1200, 800), lambda t, o: False, .4),
 'd_estar': ((9.2, 1.6, .9), (8.7, 1.2, 5.2), 14, (1200, 800), lambda t, o: False, .4),
 'd_topo': ((9.6, FH+14, 2.6), (9.601, FH, 2.601), 34, (1500, 700), lambda t, o: t.startswith('C_'), .4),
 'suite1': ((9.15, FH+1.4, 2.75), (11.6, FH+.8, .35), 14, (1600, 1000), lambda t, o: t.startswith('C_') and False, .55),
 'suite2': ((12.45, FH+1.5, 3.0), (9.3, FH+.85, .7), 14, (1600, 1000), lambda t, o: False, .55),
 'suite3': ((11.1, FH+1.35, 3.05), (11.1, FH+.95, 0), 14, (1600, 1000), lambda t, o: False, .55),
 'quarto': ((3.85, FH+1.5, 3.15), (6.4, FH+.7, .9), 14, (1600, 1000), lambda t, o: False, .6),
 'sala': ((11.0, 1.45, 3.1), (9.4, .9, .1), 15, (1600, 1000), lambda t, o: False, .55),
 'cozinha': ((8.4, 1.5, 1.0), (5.2, 1.0, 4.6), 15, (1600, 1000), lambda t, o: False, .55),
 'corte_sup': ((11.0, 19.5, 11.5), (7.1, FH, 2.5), 30, (1600, 1000), lambda t, o: t.startswith('C_') or t.startswith('S_') and t.endswith('_alto'), .35),
 'corte_ter': ((11.0, 16.6, 11.5), (7.1, 0, 2.5), 30, (1600, 1000), lambda t, o: t.startswith('C_') or t.startswith('S_') or t == 'S_laje' or t.startswith('T_') and t.endswith('_alto'), .35),
}
if GLB:
    # aplica modificadores e junta por grupo (T_/S_ x categoria) para o site
    bpy.ops.object.select_all(action='DESELECT')
    dg = bpy.context.evaluated_depsgraph_get()
    groups = {}
    for o in OBJS:
        if o['tag'].startswith('C_') or o['tag'] == 'X': continue
        mn_ = o.active_material.name; groups.setdefault((o['tag'], mn_) if mn_ != 'espelho' else (o['tag'], mn_, len(groups)), []).append(o)   # espelhos separados: um plano por objeto
    for (tag, mn, *_), L in groups.items():
        bm = bmesh.new()
        for o in L:
            ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); me.transform(o.matrix_world); bm.from_mesh(me); bpy.data.meshes.remove(me)
        me = bpy.data.meshes.new(tag); bm.to_mesh(me); bm.free(); me.materials.append(bpy.data.materials[mn])
        ob = bpy.data.objects.new(tag + '|' + mn, me); sc.collection.objects.link(ob); ob.select_set(True)
    bpy.ops.export_scene.gltf(filepath=S + 'bl3d/chale_int.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True)
    print('glb ok')
else:
    for k in ([q for q in ARGS[1].split(',') if q in SHOTS] if len(ARGS) > 1 else []):
        l, t, lens, res, hide, exp = SHOTS[k]; shot(k, l, t, lens, res, hide, exp)
    bpy.ops.wm.save_as_mainfile(filepath=S + 'bl3d/interior.blend')
