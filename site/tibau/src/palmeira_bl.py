import bpy, numpy as np
AT = '/tmp/claude-0/s/896661208227/scratchpad/ativos/'
def malha(k):
    n = f'coqueiro_{k}'
    if bpy.data.meshes.get(n): return bpy.data.meshes[n]
    Z = np.load(AT+n+'.npz'); me = bpy.data.meshes.new(n); me.from_pydata(Z['v'].tolist(), [], Z['f'].tolist())
    a = me.color_attributes.new('Cor', 'FLOAT_COLOR', 'POINT'); a.data.foreach_set('color', np.c_[Z['c'], np.ones(len(Z['c']))].astype('f4').ravel())
    me.shade_smooth(); me.normals_split_custom_set_from_vertices(Z['n'].tolist())
    m = bpy.data.materials.get('coqueiro')
    if not m:
        m = bpy.data.materials.new('coqueiro'); nt = m.node_tree; b = nt.nodes['Principled BSDF']; at = nt.nodes.new('ShaderNodeVertexColor'); at.layer_name = 'Cor'
        nt.links.new(at.outputs['Color'], b.inputs['Base Color']); b.inputs['Roughness'].default_value = .42; b.inputs['Specular IOR Level'].default_value = .35
        tr = nt.nodes.new('ShaderNodeBsdfTranslucent'); nt.links.new(at.outputs['Color'], tr.inputs['Color']); mx = nt.nodes.new('ShaderNodeMixShader'); mx.inputs[0].default_value = .28
        nt.links.new(b.outputs[0], mx.inputs[1]); nt.links.new(tr.outputs[0], mx.inputs[2]); nt.links.new(mx.outputs[0], nt.nodes['Material Output'].inputs['Surface'])
    me.materials.append(m); return me
def por(nome, k, matriz):
    o = bpy.data.objects.new(nome, malha(k)); bpy.context.scene.collection.objects.link(o); o.matrix_world = matriz; return o
