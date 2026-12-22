# só o chão de satélite (entorno e entorno17), para trocar no GLB do tour. uso: ./bl/bin/python bl3d/ent_glb.py saida.glb
import sys, os
S = '/tmp/claude-0/s/896661208227/scratchpad/'; SAI = os.path.abspath(sys.argv[1]); sys.argv = ['build.py', '48', 'nenhum']
exec(compile(open(S + 'bl3d/build.py').read(), 'build.py', 'exec'))
bpy.ops.object.select_all(action='DESELECT')
for n in ('entorno', 'entorno17'): o = bpy.data.objects[n]; o.hide_viewport = False; o.select_set(True); bpy.context.view_layer.objects.active = o
bpy.ops.export_scene.gltf(filepath=SAI, export_format='GLB', use_selection=True, export_apply=True, export_yup=True, export_texcoords=True, export_normals=True, export_materials='EXPORT', export_image_format='NONE')
