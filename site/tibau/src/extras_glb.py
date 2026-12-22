# carros, coqueiros e copas para o tour (instanciados no navegador) -> bake/extras.glb
import bpy, sys, numpy as np
S = '/tmp/claude-0/s/896661208227/scratchpad/'; sys.path.insert(0, S+'bl3d'); bpy.ops.wm.read_factory_settings(use_empty=True)
import carro_bl as C, palmeira_bl as P
sc = bpy.context.scene; mb = bpy.data.materials.new('base')
def add(n, me): o = bpy.data.objects.new(n, me); sc.collection.objects.link(o); o.select_set(True); bpy.context.view_layer.objects.active = o
for t in ('hatch', 'suv'):
    for n, me in C.malhas(t):
        if not me.materials: me.materials.append(bpy.data.materials.new('casca'))
        add(n, me)
for k in range(3):
    me = P.malha(k); me.materials.clear(); me.materials.append(mb); add(f'coqueiro_{k}', me)
for n in ('copa_0', 'copa_1', 'copa_2', 'copa_3', 'copa_longe'):
    Z = np.load(S+f'ativos/{n}.npz'); me = bpy.data.meshes.new(n); me.from_pydata(Z['v'].tolist(), [], Z['f'].tolist()); a = me.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[Z['c'], np.ones(len(Z['c']))].astype('f4').ravel())
    me.shade_smooth(); me.normals_split_custom_set_from_vertices(Z['n'].tolist()); me.materials.append(mb); add(n, me)
bpy.ops.export_scene.gltf(filepath=S+'bake/extras.glb', export_format='GLB', use_selection=True, export_yup=True, export_texcoords=True, export_normals=True, export_vertex_color='ACTIVE', export_materials='EXPORT')
