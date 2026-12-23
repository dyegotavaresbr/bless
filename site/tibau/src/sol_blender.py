# Sol na planta do chalé (térreo e superior) com o sol real de Tibau, 3 datas x 6h..17h.
# uso: ./bl/bin/python bl3d/sol.py [teste]
import sys, os, math
S0 = '/tmp/claude-0/s/896661208227/scratchpad/'
TESTE = len(sys.argv) > 1 and sys.argv[1] == 'teste'
sys.argv = ['interior.py', '--', '24']
exec(compile(open(S0 + 'bl3d/interior.py').read(), 'interior.py', 'exec'))
sys.path.insert(0, S0 + 'bl3d'); from sunpos import sunpos
OUT = S0 + 'bl3d/site_r/sol/'; os.makedirs(OUT, exist_ok=True)
# chalé do Bloco A (ângulo 166°, sem espelhamento): eixo da planta x -> fundos, Blender Y = -z
A = math.radians(166); nX = (-math.cos(A), -math.sin(A)); nY = (-math.sin(A), math.cos(A))   # direções no mundo (leste, norte)
nY = (-(-math.sin(A)), -(math.cos(A)))   # -w, com w = (-sin a, cos a)
def sol(e, a):
    e_, a_ = math.radians(e), math.radians(a)
    d = (math.sin(a_)*math.cos(e_), math.cos(a_)*math.cos(e_), math.sin(e_))
    dI = Vector((d[0]*nX[0] + d[1]*nX[1], d[0]*nY[0] + d[1]*nY[1], d[2]))
    so.rotation_euler = (-dI).to_track_quat('-Z', 'Y').to_euler()
    sky.sun_elevation = e_; sky.sun_rotation = math.atan2(dI.y, dI.x)
    sun.energy = 3.5 if e > 3 else 1.5
for o in sc.objects:                       # só o sol e o céu: apaga luminárias e LEDs
    if o.type == 'LIGHT' and o is not so: o.hide_render = True
for k in ('led', 'ledw', 'lamp'):
    bpy.data.materials[M[k].name].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value = 0
nt.nodes['Background'].inputs['Strength'].default_value = float(os.environ.get('SKY', '.2'))
cam_d.type = 'ORTHO'; cam_d.ortho_scale = 17.2; cam.location = (7.35, -2.6, 30); cam.rotation_euler = (0, 0, 0); cam_d.clip_end = 100
sc.render.resolution_x, sc.render.resolution_y = 1600, 720; sc.render.resolution_percentage = int(os.environ.get('PCT', '100'))
sc.render.film_transparent = True; sc.render.image_settings.file_format = 'PNG'; sc.render.image_settings.color_mode = 'RGBA'
sc.view_settings.exposure = float(os.environ.get('EXP', '.75'))
PISOS = {
 'superior': lambda t, o: t.startswith('C_') or t.startswith('S_') and t.endswith('_alto'),
 'terreo': lambda t, o: t.startswith('C_') or t.startswith('S_') or t == 'S_laje' or t.startswith('T_') and t.endswith('_alto'),
}
DATAS = [('2026-12-21', (2026, 12, 21)), ('2026-03-20', (2026, 3, 20)), ('2026-06-21', (2026, 6, 21))]
cimaN = math.degrees(math.atan2(nY[0], nY[1])) % 360
print('azimute para cima na imagem', round(cimaN, 1), flush=True)
for piso, pred in PISOS.items():
    for o in OBJS:
        hh = pred(o['tag'], o) or o['tag'] == 'X'
        o.hide_render = o['tag'] == 'X'; o.visible_camera = o.visible_diffuse = o.visible_glossy = not hh   # o que está acima do corte some da câmera mas segue fazendo sombra
        if o.active_material and o.active_material.name.startswith('vidro'): o.visible_shadow = False        # o sol atravessa as esquadrias
    for did, dt in DATAS:
        for h in ((int(os.environ.get('TH', '15')),) if TESTE else range(6, 18)):
            fn = OUT + '%s-%s-%02d.png' % (piso, did, h)
            if os.path.exists(fn) and not TESTE: continue
            e, a = sunpos(*dt, h); sol(e, a)
            sc.render.filepath = fn; bpy.ops.render.render(write_still=True); print('render', fn, e, a, flush=True)
        if TESTE: break
