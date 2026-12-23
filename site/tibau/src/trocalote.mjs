// troca o grupo "lote" (lazer, casco, muros, guarita, chão) e a lâmina d'água de um GLB pelos de outro. uso: node trocalote.mjs base.glb novo.glb saida.glb
import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions'; import { mergeDocuments, prune, unpartition } from '@gltf-transform/functions';
const [b, n, s] = process.argv.slice(2), io = new NodeIO().registerExtensions(ALL_EXTENSIONS).setVertexLayout('separate');
const troca = (x) => x.getExtras().luz === 'lote' || /^agua_piscina/.test(x.getName());
const A = await io.read(b), N = await io.read(n);
let k = 0; for (const x of N.getRoot().listNodes()) if (!troca(x)) { x.dispose(); k++; }
await N.transform(prune({ keepAttributes: true })); console.log('novos', N.getRoot().listNodes().map((x) => x.getName()).join(' '));
const velhos = A.getRoot().listNodes().filter(troca); console.log('velhos', velhos.length); velhos.forEach((x) => x.dispose());
mergeDocuments(A, N); const [c0, ...cs] = A.getRoot().listScenes();
for (const c of cs) { for (const x of c.listChildren()) c0.addChild(x); c.dispose(); }
A.getRoot().setDefaultScene(c0); await A.transform(prune({ keepAttributes: true, keepLeaves: false }), unpartition()); await io.write(s, A);
console.log('nós', A.getRoot().listNodes().length, 'materiais', A.getRoot().listMaterials().map((m) => m.getName()).join(' '));
