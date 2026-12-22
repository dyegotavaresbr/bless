# Luz assada (Cycles) para o tour 3D do site, no padrão do Village: um atlas UV 'luz' (2º canal) por grupo de malhas,
# bake DIFFUSE (direta + indireta + cor) em resolução dobrada, reduzido 2x (supersampling) e normalizado por k.
import bpy, bmesh, numpy as np, math, os

def juntar(grupos, prefixo=''):
    """grupos: {nome: [objetos]} -> um objeto por (grupo, material), modificadores aplicados, coordenadas de mundo"""
    dg = bpy.context.evaluated_depsgraph_get(); sc = bpy.context.scene; novos = []
    for nome, L in grupos.items():
        pm = {}
        for o in L:
            ev = o.evaluated_get(dg); me = bpy.data.meshes.new_from_object(ev); me.transform(o.matrix_world)
            for i, m in enumerate(me.materials):
                if m is None: continue
                bm = pm.setdefault(m.name, bmesh.new()); tmp = me.copy()
                bt = bmesh.new(); bt.from_mesh(tmp)
                bmesh.ops.delete(bt, geom=[f for f in bt.faces if f.material_index != i], context='FACES')
                for f in bt.faces: f.material_index = 0
                if bt.faces:
                    t2 = bpy.data.meshes.new('t'); bt.to_mesh(t2); bm.from_mesh(t2); bpy.data.meshes.remove(t2)
                bt.free(); bpy.data.meshes.remove(tmp)
            bpy.data.meshes.remove(me)
        for mn, bm in pm.items():
            if not bm.faces: bm.free(); continue
            me = bpy.data.meshes.new(prefixo + nome); bm.to_mesh(me); bm.free(); me.materials.append(bpy.data.materials[mn])
            for p in me.polygons: p.use_smooth = False
            ob = bpy.data.objects.new(f'{prefixo}{nome}|{mn}', me); sc.collection.objects.link(ob); ob['grupo'] = nome; novos.append(ob)
        for o in L: o.hide_render = True; o.hide_viewport = True; o['fonte'] = True
    return novos

def uv_luz(objs, margem=0.0015):
    """UV0 de reserva + 'luz' (UV1), desdobrado e empacotado junto num atlas só"""
    for o in objs:
        me = o.data
        if not me.uv_layers: me.uv_layers.new(name='UVMap')
        if 'luz' not in me.uv_layers: me.uv_layers.new(name='luz')
        me.uv_layers.active = me.uv_layers['luz']
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.hide_viewport = False; o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(60), island_margin=margem, area_weight=0.0, correct_aspect=True, scale_to_bounds=False)
    try: bpy.ops.uv.pack_islands(udim_source='CLOSEST_UDIM', rotate=True, margin_method='FRACTION', margin=margem, shape_method='CONCAVE')
    except TypeError: bpy.ops.uv.pack_islands(rotate=True, margin=margem)
    bpy.ops.object.mode_set(mode='OBJECT')

def bake(objs, res, amostras, margem_px=0):   # margem 0: o Blender aplica a margem peça a peça e pinta por cima das ilhas vizinhas; a borda é preenchida no denoise.py
    sc = bpy.context.scene; sc.cycles.samples = amostras; sc.cycles.use_adaptive_sampling = False
    sc.cycles.use_denoising = False
    img = bpy.data.images.new('luz_bake', res, res, alpha=True, float_buffer=True)
    for o in objs:
        for m in o.data.materials:
            nt = m.node_tree; n = nt.nodes.get('__luz') or nt.nodes.new('ShaderNodeTexImage'); n.name = '__luz'; n.image = img
            nt.nodes.active = n; n.select = True
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    b = sc.render.bake; b.margin = margem_px; b.margin_type = 'EXTEND'; b.use_clear = True
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT', 'COLOR'}, uv_layer='luz', margin=margem_px, use_clear=True)
    a = np.empty(res * res * 4, np.float32); img.pixels.foreach_get(a)
    bpy.data.images.remove(img)
    return a.reshape(res, res, 4)[::-1]   # de cima para baixo (convenção de imagem; glTF com flipY=false)

def salvar(a, caminho_npy):
    """reduz 2x (média só dos pixels assados, pelo alfa) e salva float16"""
    h = a.shape[0] // 2; w = (a[..., 3:] > .5).astype(np.float32)
    r = ((a[..., :3]*w).reshape(h, 2, h, 2, 3).sum(axis=(1, 3)) / np.maximum(w.reshape(h, 2, h, 2, 1).sum(axis=(1, 3)), 1)).astype(np.float16)
    np.save(caminho_npy, r); return caminho_npy

def limpar_bake_nodes():
    for m in bpy.data.materials:
        if m.node_tree and '__luz' in m.node_tree.nodes: m.node_tree.nodes.remove(m.node_tree.nodes['__luz'])

def marca_uv(objs):
    """impressão digital do desdobramento 'luz' (retomada segura depois de uma queda)"""
    import hashlib
    h = hashlib.md5()
    for o in objs:
        me = o.data; u = np.empty(len(me.loops)*2, 'f4'); me.uv_layers['luz'].data.foreach_get('uv', u); h.update(np.round(u, 3).astype('f4').tobytes())
    return h.hexdigest()

def pronto(caminho, objs, res):
    """retomada: True se o mapa salvo tem o tamanho pedido e foi assado com este mesmo desdobramento UV"""
    if not os.path.exists(caminho) or not os.path.exists(caminho + '.uv'): return False
    if np.load(caminho, mmap_mode='r').shape[0] != res//2: return False
    c = open(caminho + '.uv').read().strip(); ok = c in ('ok', marca_uv(objs)); print('retomada', os.path.basename(caminho), ok, flush=True); return ok

def marcar(caminho, objs): open(caminho + '.uv', 'w').write(marca_uv(objs))

def cor(objs, res, prefixo):
    """albedo (sem ruído) e cobertura do mesmo atlas: o denoise.py filtra a luz separada da textura. Grava prefixo.npy e prefixo-cob.npy"""
    sc = bpy.context.scene; sc.cycles.samples = 4; sc.cycles.use_adaptive_sampling = False; sc.cycles.use_denoising = False
    img = bpy.data.images.new('cor', res, res, alpha=True, float_buffer=True)
    for o in objs:
        for m in o.data.materials:
            nt = m.node_tree; n = nt.nodes.get('__luz') or nt.nodes.new('ShaderNodeTexImage'); n.name = '__luz'; n.image = img; nt.nodes.active = n; n.select = True
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.bake(type='DIFFUSE', pass_filter={'COLOR'}, uv_layer='luz', margin=0, use_clear=True)
    a = np.empty(res*res*4, np.float32); img.pixels.foreach_get(a); bpy.data.images.remove(img); a = a.reshape(res, res, 4)[::-1]; h = res//2
    os.makedirs(os.path.dirname(prefixo), exist_ok=True); salvar(a, prefixo + '.npy'); np.save(prefixo + '-cob.npy', a[..., 3].reshape(h, 2, h, 2).mean(axis=(1, 3)) > 0); marcar(prefixo, objs)
