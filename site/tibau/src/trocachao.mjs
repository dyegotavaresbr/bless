// troca a malha do chão de satélite (entorno, entorno17) mantendo materiais; atualiza a imagem z18h. uso: node trocachao.mjs base.glb chao.glb z18h.webp saida.glb
import fs from 'fs'; import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, prune, unpartition } from '@gltf-transform/functions';
const [b, n, img, s] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).setVertexLayout('separate');
const A = await io.read(b), N = await io.read(n), R = A.getRoot(), nos = ['entorno', 'entorno17'], velhos = nos.map((k) => R.listNodes().find((x) => x.getName() === k));
const antes = new Set(R.listNodes()); mergeDocuments(A, N);
nos.forEach((k, i) => { const v = velhos[i], x = R.listNodes().find((q) => !antes.has(q) && q.getName() === k), mat = v.getMesh().listPrimitives()[0].getMaterial(); const m = x.getMesh(); m.listPrimitives().forEach((p) => p.setMaterial(mat)); console.log(k, v.getMesh().listPrimitives()[0].getAttribute('POSITION').getCount(), '->', m.listPrimitives()[0].getAttribute('POSITION').getCount(), x.getTranslation(), x.getScale()); v.setMesh(m); x.dispose(); });
const [c0, ...cs] = R.listScenes(); cs.forEach((c) => c.dispose()); R.setDefaultScene(c0);
const t = R.listTextures().find((x) => x.getName() === 'z18h'); t.setImage(new Uint8Array(fs.readFileSync(img))).setMimeType('image/webp');
await A.transform(prune({ keepAttributes: true, keepLeaves: false }), unpartition()); await io.write(s, A); console.log('nós', R.listNodes().length, 'mat', R.listMaterials().length, 'tex', R.listTextures().map((x) => x.getName()).join(' '));
