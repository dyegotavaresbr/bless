# Chalé por dentro para o tour 3D: junta por (andar/grupo, material), atlas 'luz', bake dia e noite, GLB com UV1.
# uso: ./bl/bin/python bl3d/bake_int.py [RES] [AMOSTRAS]
import bpy, sys, os, json, math
S = '/tmp/claude-0/s/896661208227/scratchpad/'
sys.path.insert(0, S + 'bl3d'); import bake_lib as BL
RES = int(sys.argv[1]) if len(sys.argv) > 1 else 4096
AM = int(sys.argv[2]) if len(sys.argv) > 2 else 64
OUT = S + 'bake/'; os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.open_mainfile(filepath=S + 'bl3d/interior.blend')
sc = bpy.context.scene
OBJS = [o for o in bpy.data.objects if o.type == 'MESH' and 'tag' in o.keys()]
for o in OBJS: o.hide_render = o['tag'] == 'XC'
grupos = {}
for o in OBJS:
    t = o['tag']
    if t in ('X', 'XC'): continue
    grupos.setdefault(t, []).append(o)
novos = BL.juntar(grupos)
print('malhas', len(novos), flush=True)
AT = {'int0': [o for o in novos if o['grupo'].startswith('T')], 'int1': [o for o in novos if not o['grupo'].startswith('T')]}   # um atlas por pavimento
for g, L in AT.items():
    for o in L: o['luz'] = g
    BL.uv_luz(L, .0012)
SEM = {'vidro', 'espelho', 'led', 'led_quente', 'cupula', 'cromado', 'dourado', 'inox', 'metal_preto'}
usa = lambda o: o.data.materials[0].name not in SEM and not o.data.materials[0].name.startswith('tela_')
bpy.ops.object.select_all(action='DESELECT')
for o in novos: o.hide_viewport = False; o.select_set(True)
bpy.context.view_layer.objects.active = novos[0]
bpy.ops.export_scene.gltf(filepath=OUT + 'chale.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                          export_texcoords=True, export_normals=True, export_extras=True, export_materials='EXPORT', export_image_format='WEBP')
json.dump({'semluz': sorted(SEM)}, open(OUT + 'chale.json', 'w'))
# dia: o céu e o sol dos renders, luzes do teto acesas como nas fotos
wd = sc.world; BG = wd.node_tree.nodes['Background']
k = {}
for nome in ('dia', 'noite'):
    if nome == 'noite':
        for l in list(wd.node_tree.links):
            if l.to_node == BG: wd.node_tree.links.remove(l)
        BG.inputs['Color'].default_value = (.004, .007, .016, 1); BG.inputs['Strength'].default_value = 1
        for o in bpy.data.objects:
            if o.type == 'LIGHT' and o.data.type == 'SUN': o.data.energy = .03; o.data.color = (.62, .74, 1)
        L = bpy.data.lights.new('garagem', 'AREA'); L.shape = 'SQUARE'; L.size = .5; L.energy = 30; L.color = (1, .85, .66)   # luminária da garagem, só à noite
        gl = bpy.data.objects.new('garagem', L); gl.location = (2.29, -3.33, 2.62); sc.collection.objects.link(gl)
        for mn, s in (('led', 26), ('led_quente', 14), ('cupula', 7)):
            m = bpy.data.materials.get(mn)
            if m: m.node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = s
    for g, L in AT.items():
        if BL.pronto(OUT + f'{g}-{nome}.npy', [o for o in L if usa(o)], RES): continue
        a = BL.bake([o for o in L if usa(o)], RES, AM)
        BL.salvar(a, OUT + f'{g}-{nome}.npy'); BL.marcar(OUT + f'{g}-{nome}.npy', [o for o in L if usa(o)]); print('bake', g, nome, flush=True)
print('fim', flush=True)
