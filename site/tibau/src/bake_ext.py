# Condomínio para o tour 3D: um objeto por chalé (para esconder o do "Por dentro"), atlas 'luz' por grupo
# (ca = Bloco A, chalés 1-11; cb = Bloco B, 12-22; lote = chão, lazer, piscina, muros, portaria), bake por horário.
# uso: ./bl/bin/python bl3d/bake_ext.py RES AMOSTRAS horas(08h,12h,17h,noite) [so_glb]
import sys, os, json
S = '/tmp/claude-0/s/896661208227/scratchpad/'
RES = int(sys.argv[1]); AM = int(sys.argv[2]); HB = sys.argv[3].split(','); SO_GLB = len(sys.argv) > 4
sys.argv = ['voo.py', 'nada']
exec(compile(open(S + 'bl3d/voo.py').read(), 'voo.py', 'exec'))
import bake_lib as BL
SO_G = os.environ.get('GRUPOS', 'ca,cb,lote').split(',')   # quais atlas assar (os demais só iluminam a cena)
OUT = S + os.environ.get('SAIDA', 'bake/'); os.makedirs(OUT, exist_ok=True)
ob = bpy.data.objects
G = {'ca': {}, 'cb': {}, 'lote': {}}
for o in list(ob):
    if o.type != 'MESH': continue
    n = o.name
    if n.startswith('chale_'):
        i = int(n[6:8]); G['ca' if i <= 11 else 'cb'].setdefault(f'chale_{i:02d}', []).append(o)
    elif n in ('terreno_lote', 'lazer', 'casco_piscina', 'muros_ruas', 'guarita'):
        G['lote'].setdefault(n, []).append(o)
SEM = {'vidro', 'vidro_carro', 'agua', 'agua.001', 'aro', 'farol'}
LM = {}
for g, grupos in G.items():
    novos = BL.juntar(grupos)
    for o in novos: o['luz'] = g
    BL.uv_luz(novos, .0008)
    LM[g] = novos
    print('grupo', g, len(novos), flush=True)
# horários: o sol de 21/12 em Tibau, como os renders
def hora_bake(h):
    if h in ('08h', '17h', 'noite'):
        hora(h)
        if h == 'noite': BG.inputs['Strength'].default_value = 1; sun.energy = .06   # o tour clareia a noite no navegador; os renders é que usam o céu mais forte
    else:
        hora('17h'); e, a = sunpos(2026, 12, 21, int(h[:2])); set_sun(max(e, 6), a)
# GLB: chalés e lote com UV1, mais coqueiros, água, entorno de satélite (o 'entorno' fino perto, 'entorno17' longe)
bpy.ops.object.select_all(action='DESELECT')
sel = [o for L in LM.values() for o in L] + [ob[n] for n in ('agua_piscina', 'entorno', 'entorno17') if n in ob]
for o in sel: o.hide_viewport = False; o.select_set(True)
bpy.context.view_layer.objects.active = sel[0]
bpy.ops.export_scene.gltf(filepath=OUT + 'condominio.glb', export_format='GLB', use_selection=True, export_apply=True, export_yup=True,
                          export_texcoords=True, export_normals=True, export_extras=True, export_materials='EXPORT', export_image_format='WEBP')
# medidas para o site: chalés (posição, ângulo, espelho), piscina, portaria, coqueiros
json.dump({'units': [{'id': i + 1, 'p': u['p'], 'ang': u['ang'], 'm': u['m'], 'z': u['z']} for i, u in enumerate(D['units'])],
           'pool': [list(v) for v in pool], 'zw': zw, 'pz': pz, 'G0': list(G0), 'G1': list(G1), 'zg': _zg, 'palms': D['palms'], 'coq': COQ, 'carros': CARROS,
           'polys': {k: D['polys'][k] for k in ('beachpool', 'gourmet', 'guarita', 'grass')}, 'lot': D['lot'], 'outer': D['outer'], 'gate': D['gate'],
           'laz': {k: [list(gz(v[0])), list(gz(v[1])), v[2]] for k, v in LAZ.items()}, 'paradas': [[list(a), list(b), c] for a, b, c in PARADAS],
           'bar': [list(TB(0, 0, zw)), list(TB(1, 0, zw))], 'hz': {f'{x},{y}': round(H(x, y), 3) for x in range(-60, 61, 2) for y in range(-60, 61, 2)}},
          open(OUT + 'condominio.json', 'w'))
print('glb', flush=True)
k = {}
if not SO_GLB:
    for g, L in LM.items():
        if g not in SO_G: continue
        alvo = [o for o in L if o.data.materials[0].name not in SEM]
        if not BL.pronto(OUT + f'cor/{g}.npy', alvo, RES) and not (os.path.exists(OUT + f'cor/{g}.uv') and open(OUT + f'cor/{g}.uv').read() == BL.marca_uv(alvo)): BL.cor(alvo, RES, OUT + f'cor/{g}'); print('cor', g, flush=True)
    for h in HB:
        hora_bake(h)
        for g, L in LM.items():
            if g not in SO_G: continue
            alvo = [o for o in L if o.data.materials[0].name not in SEM]
            if BL.pronto(OUT + f'{g}-{h}.npy', alvo, RES): continue
            a = BL.bake(alvo, RES, AM)
            BL.salvar(a, OUT + f'{g}-{h}.npy'); BL.marcar(OUT + f'{g}-{h}.npy', alvo); print('bake', g, h, flush=True)
print('fim', flush=True)
