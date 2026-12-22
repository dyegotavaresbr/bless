# monta no Blender os carros gerados por carro.py: casca (textura), fundo, retrovisores e rodas com raios
import bpy, bmesh, numpy as np, math
from mathutils import Vector, Matrix
AT = '/tmp/claude-0/s/896661208227/scratchpad/ativos/'
CORES = {'branco': (.62, .62, .61), 'prata': (.40, .42, .44), 'preto': (.012, .012, .014), 'grafite': (.075, .08, .088), 'vermelho': (.33, .018, .016), 'azul': (.022, .07, .19)}
def _mat(n, c, r, me=0):
    m = bpy.data.materials.get(n) or bpy.data.materials.new(n); b = m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value = (*c, 1); b.inputs['Roughness'].default_value = r; b.inputs['Metallic'].default_value = me; return m
def mat_casca(tipo, cor):
    n = f'carro_{tipo}_{cor}'; m = bpy.data.materials.get(n)
    if m: return m
    m = bpy.data.materials.new(n); nt = m.node_tree; b = nt.nodes['Principled BSDF']; t = nt.nodes.new('ShaderNodeTexImage')
    t.image = bpy.data.images.get(f'carro_{tipo}.png') or bpy.data.images.load(AT+f'carro_{tipo}.png'); t.image.alpha_mode = 'CHANNEL_PACKED'
    mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; ia = [i for i in mx.inputs if i.name == 'A' and i.type == 'RGBA'][0]; ib = [i for i in mx.inputs if i.name == 'B' and i.type == 'RGBA'][0]
    nt.links.new(t.outputs['Color'], ia); ib.default_value = (*CORES[cor], 1); nt.links.new(t.outputs['Alpha'], mx.inputs['Factor'])
    nt.links.new([o for o in mx.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
    r = nt.nodes.new('ShaderNodeTexImage'); r.image = bpy.data.images.get(f'carro_{tipo}_rm.png') or bpy.data.images.load(AT+f'carro_{tipo}_rm.png'); r.image.colorspace_settings.name = 'Non-Color'
    sp = nt.nodes.new('ShaderNodeSeparateColor'); nt.links.new(r.outputs['Color'], sp.inputs['Color']); nt.links.new(sp.outputs['Green'], b.inputs['Roughness'])
    b.inputs['Coat Weight'].default_value = 1; b.inputs['Coat Roughness'].default_value = .03
    nt.links.new(t.outputs['Alpha'], b.inputs['Coat Weight']); return m
def malhas(tipo):
    """-> lista de (nome, mesh, material fixo ou None=casca)"""
    if bpy.data.meshes.get(f'carro_{tipo}'): return [(n, bpy.data.meshes[n]) for n in (f'carro_{tipo}', f'carro_{tipo}_partes')]
    Z = np.load(AT+f'carro_{tipo}.npz'); me = bpy.data.meshes.new(f'carro_{tipo}'); me.from_pydata(Z['v'].tolist(), [], Z['f'].tolist())
    uvl = me.uv_layers.new(name='UVMap'); li = np.empty(len(me.loops), 'i4'); me.loops.foreach_get('vertex_index', li); u = Z['uv'][li].copy(); u[:, 1] = 1-u[:, 1]; uvl.data.foreach_set('uv', u.ravel())
    me.shade_smooth(); me.normals_split_custom_set_from_vertices(Z['n'].tolist())
    L, Wd, H, R, xf, xr, xa, za, wa = [float(q) for q in Z['meta']]
    bm = bmesh.new(); mats = [_mat('carro_escuro', (.012, .012, .013), .85), _mat('carro_pneu', (.018, .018, .019), .8), _mat('carro_aro', (.42, .43, .45), .28, .9), _mat('carro_disco', (.10, .10, .105), .45, .7)]
    vs = [bm.verts.new(q) for q in Z['fv']]
    for f in Z['ff']:
        try: bm.faces.new([vs[k] for k in f])
        except ValueError: pass
    def rev(prof, cx, y0, sg, mi, seg=36, a0=0, a1=2*math.pi):     # sólido de revolução em torno de y
        rings = []
        for k in range(seg+1 if a1-a0 < 6.28 else seg):
            a = a0+(a1-a0)*k/seg; rings.append([bm.verts.new((cx+r*math.cos(a), y0+sg*y, R+r*math.sin(a))) for r, y in prof])
        n = len(rings)
        for k in range(n if a1-a0 >= 6.28 else n-1):
            A, B = rings[k], rings[(k+1) % n]
            for i in range(len(prof)-1):
                q = [A[i], A[i+1], B[i+1], B[i]]; f = bm.faces.new(q if sg > 0 else q[::-1]); f.material_index = mi; f.smooth = True
    ra = R*.68
    for cx in (xf, xr):
        for sg in (1, -1):
            y0 = sg*(Wd/2-.215)
            rev([(ra, .02), (R-.012, .012), (R, .035), (R, .165), (R-.012, .188), (ra+.012, .196), (ra, .19), (ra-.012, .185)], cx, y0, sg, 1)
            rev([(ra-.0, .188), (ra-.018, .190), (ra-.030, .165), (ra-.036, .06)], cx, y0, sg, 2)
            rev([(ra-.03, .062), (.02, .062), (.0005, .062)], cx, y0, sg, 3)
            rev([(.052, .10), (.050, .172), (.040, .180), (.0005, .182)], cx, y0, sg, 2, 20)
            for k in range(5):                                      # raios duplos
                for da in (-.13, .13):
                    a = k*2*math.pi/5+.31; P = []
                    for r, w_, yy in ((.040, .020, .176), (ra-.020, .017, .182)):
                        ang = a+da*(1 if r > .1 else 1.6)
                        for s in (-1, 1): P.append((cx+r*math.cos(ang)-s*w_*math.sin(ang), y0+sg*yy, R+r*math.sin(ang)+s*w_*math.cos(ang)))
                    o = [bm.verts.new(q) for q in (P[0], P[1], P[3], P[2])]; i_ = [bm.verts.new((q[0], q[1]-sg*.035, q[2])) for q in (P[0], P[1], P[3], P[2])]
                    for f in ([o], [i_[::-1]], *[[[o[j], i_[j], i_[(j+1) % 4], o[(j+1) % 4]]] for j in range(4)]):
                        fc = bm.faces.new(f[0]); fc.material_index = 2
    ini = len(bm.faces)
    bm.normal_update()
    for f in list(bm.faces):                                        # raios com normal para fora
        if f.material_index == 2 and len(f.verts) == 4 and not f.smooth and abs(f.normal.y) > .7:
            c = f.calc_center_median(); 
            if (abs(c.y) > Wd/2-.05) and f.normal.y*c.y < 0: f.normal_flip()
    for sg in (1, -1):                                              # retrovisores
        r_ = bmesh.ops.create_uvsphere(bm, u_segments=16, v_segments=10, radius=1, matrix=Matrix.Translation((xa-.12, sg*(wa+.075), za+.085)) @ Matrix.Diagonal((.065, .105, .068, 1)))
        for v in r_['verts']:
            for f in v.link_faces: f.material_index = 0; f.smooth = True
    m2 = bpy.data.meshes.new(f'carro_{tipo}_partes'); bm.to_mesh(m2); bm.free()
    for q in mats: m2.materials.append(q)
    return [(me.name, me), (m2.name, m2)]
def por(nome, tipo, cor, matriz):
    """instancia um carro (malhas compartilhadas; a cor fica no slot do objeto)"""
    out = []; (n0, m0), (n1, m1) = malhas(tipo)
    if not m0.materials: m0.materials.append(None)
    for n, me in ((nome, m0), (nome+'_partes', m1)):
        o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); o.matrix_world = matriz; out.append(o)
    out[0].material_slots[0].link = 'OBJECT'; out[0].material_slots[0].material = mat_casca(tipo, cor); return out
