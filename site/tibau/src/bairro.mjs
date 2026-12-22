// bairro extrudado: pegadas reais -> casas com telhado cerâmico (duas/quatro águas) ou laje com platibanda, sobre o relevo.
// saída: ativos/bairro.glb (cor por vértice; telha com textura) e ativos/bairro_*.bin (para os renders do Blender)
import fs from 'fs';
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, dedup, weld } from '@gltf-transform/functions';
import _ss from 'straight-skeleton'; const { SkeletonBuilder } = _ss;
const A = '../ativos/', D = JSON.parse(fs.readFileSync(A + 'bairro_in.json'));
await SkeletonBuilder.init();
let s0 = 12345; const rnd = () => ((s0 = (s0 * 1664525 + 1013904223) >>> 0) / 4294967296), entre = (a, b) => a + (b - a) * rnd();
const lin = (v) => { v /= 255; return v > 0.04045 ? ((v + 0.055) / 1.055) ** 2.4 : v / 12.92; };
const hex = (h) => [0, 2, 4].map((i) => lin(parseInt(h.slice(i, i + 2), 16)));
const PAREDE = ['f1ece1', 'f1ece1', 'efe3c8', 'e8d6ac', 'e3e6e4', 'eccfb6', 'e6e2d6', 'd3e0d2', 'd9c08f', 'e9e9e6', 'dba98a', 'c9d8e2'].map(hex);
const G = {}; // grupo -> {p,n,c,uv,i}
const grupo = (k) => (G[k] = G[k] || { p: [], n: [], c: [], uv: [], i: [] });
const setor = (c, d) => (d < 330 ? 'perto' : 'longe' + (c[0] > 0 ? 'E' : 'O') + (c[1] > 0 ? 'N' : 'S'));
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cruz = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norma = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const esc = (c, k) => c.map((x) => Math.min(1, x * k));
function poli(g, P, cores, uvs, quer) { // polígono convexo ou quase (leque), normal orientada por quer(n)
  let n = [0, 0, 0]; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); }
  n = norma(n); let inv = quer && !quer(n); if (inv) n = n.map((x) => -x);
  const b = g.p.length / 3; P.forEach((v, k) => { g.p.push(v[0], v[2], -v[1]); g.n.push(n[0], n[2], -n[1]); const c = Array.isArray(cores[0]) ? cores[k] : cores; g.c.push(...c); g.uv.push(...(uvs ? uvs[k] : [0, 0])); });
  // orelhas (para faces côncavas do esqueleto) no plano dominante
  const ax = Math.abs(n[2]) > 0.5 ? [0, 1] : Math.abs(n[0]) > Math.abs(n[1]) ? [1, 2] : [0, 2], q = P.map((v) => [v[ax[0]], v[ax[1]]]); const area = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  let id = P.map((_, k) => k), S = 0; for (let k = 0; k < q.length; k++) { const a = q[k], c = q[(k + 1) % q.length]; S += a[0] * c[1] - c[0] * a[1]; } const sg = Math.sign(S) || 1; let guarda = 0;
  const tri = (x, y, z) => { if (inv) g.i.push(b + x, b + z, b + y); else g.i.push(b + x, b + y, b + z); };
  while (id.length > 3 && guarda++ < 200) { let ok = false; for (let k = 0; k < id.length; k++) { const x = id[(k + id.length - 1) % id.length], y = id[k], z = id[(k + 1) % id.length]; if (area(q[x], q[y], q[z]) * sg <= 1e-9) continue; if (id.some((w) => w !== x && w !== y && w !== z && area(q[x], q[y], q[w]) * sg >= 0 && area(q[y], q[z], q[w]) * sg >= 0 && area(q[z], q[x], q[w]) * sg >= 0)) continue; tri(x, y, z); id.splice(k, 1); ok = true; break; } if (!ok) break; }
  if (id.length === 3) tri(...id); else for (let k = 1; k + 1 < id.length; k++) tri(id[0], id[k], id[k + 1]);
}
function deslocar(P, d) { // offset para fora (CCW), com limite no canto
  const n = P.length; return P.map((b, k) => { const a = P[(k + n - 1) % n], c = P[(k + 1) % n]; const u = norma([b[0] - a[0], b[1] - a[1], 0]), v = norma([c[0] - b[0], c[1] - b[1], 0]); const n1 = [u[1], -u[0]], n2 = [v[1], -v[0]]; let m = [n1[0] + n2[0], n1[1] + n2[1]]; const l = Math.hypot(...m) || 1; m = [m[0] / l, m[1] / l]; const k_ = Math.min(2, 1 / Math.max(0.35, m[0] * n1[0] + m[1] * n1[1])); return [b[0] + m[0] * d * k_, b[1] + m[1] * d * k_]; });
}
const cima = (n) => n[2] > 0; let nT = 0, nL = 0, falha = 0;
for (const c of D.casas) {
  let P = c.p.map((v) => [...v]); let S = 0; P.forEach((a, k) => { const b = P[(k + 1) % P.length]; S += a[0] * b[1] - b[0] * a[1]; }); if (S < 0) P.reverse();
  P = P.filter((v, k) => Math.hypot(v[0] - P[(k + 1) % P.length][0], v[1] - P[(k + 1) % P.length][1]) > 0.25); if (P.length < 3) continue;
  const cen = [P.reduce((s, v) => s + v[0], 0) / P.length, P.reduce((s, v) => s + v[1], 0) / P.length], st = setor(cen, c.d), pt = grupo('casas_' + st), tl = grupo('telhas_' + st), perto = c.d < 480;
  const creme = c.t === 'l' && c.c[0] - c.c[2] > 48, telha = (c.t === 't' || creme) && c.a < 900 && P.length < 11;
  const pav = (!telha && c.a > 260) || c.a > 480 || (c.a > 90 && rnd() < 0.13) ? 2 : 1, h = pav * 2.85 + entre(0.05, 0.4), z0 = c.z0 - 0.6, zt = c.z1 + h;
  const cp = creme || !telha ? PAREDE[rnd() < 0.7 ? 0 : 9] : PAREDE[(rnd() * PAREDE.length) | 0], tom = entre(0.86, 1.0); const alto = telha ? zt : zt + 0.55;
  let cr = c.c.map(lin); const lum = (cr[0] + cr[1] + cr[2]) / 3; if (telha && !creme) { cr = [0.5, 0.17, 0.085].map((v, k) => v * 0.45 + cr[k] * 0.55); } else { const mx = Math.max(...cr); if (mx > 0.72) cr = cr.map((v) => v * 0.72 / mx); } cr = esc(cr, entre(0.92, 1.1));
  // paredes: base encardida, sombra sob o beiral
  P.forEach((a, k) => { const b = P[(k + 1) % P.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), nr = [(b[1] - a[1]) / L, -(b[0] - a[0]) / L]; const fora = (n) => n[0] * nr[0] + n[1] * nr[1] > 0, base = esc(cp, 0.62 * tom), meio = esc(cp, tom), topo = esc(cp, telha ? 0.72 * tom : tom); const zm = c.z1 + 0.7, zs = alto - 0.5;
    poli(pt, [[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], zm], [a[0], a[1], zm]], [base, base, meio, meio], null, fora); poli(pt, [[a[0], a[1], zm], [b[0], b[1], zm], [b[0], b[1], zs], [a[0], a[1], zs]], meio, null, fora); poli(pt, [[a[0], a[1], zs], [b[0], b[1], zs], [b[0], b[1], alto], [a[0], a[1], alto]], [meio, meio, topo, topo], null, fora);
    if (!perto || L < 2.4) return; const ux = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], qd = (t0, t1, za, zb, e, cor) => poli(pt, [[t0, za], [t1, za], [t1, zb], [t0, zb]].map(([t, z]) => [a[0] + ux[0] * t + nr[0] * e, a[1] + ux[1] * t + nr[1] * e, z]), cor, null, fora);
    const nv = Math.max(1, Math.round(L / entre(3, 4.2))), vid = hex('27323a'), mad = hex('6d4a30'), br = hex('f0eee8'); const porta = k % 3 === 0 ? (rnd() * nv) | 0 : -1;
    for (let f = 0; f < pav; f++) for (let j = 0; j < nv; j++) { const m = L * (j + 0.5) / nv, zb = c.z1 + 0.15 + f * 2.85; if (f === 0 && j === porta) { const w = L > 5 && rnd() < 0.4 ? 1.25 : 0.45; if (m - w < 0.2 || m + w > L - 0.2) continue; qd(m - w - 0.07, m + w + 0.07, zb, zb + 2.17, 0.02, br); qd(m - w, m + w, zb, zb + 2.1, 0.04, w > 1 ? hex('b9bcbd') : mad); } else { if (rnd() < 0.22) continue; const w = Math.min(entre(0.5, 0.85), L / 2 - 0.3); qd(m - w - 0.07, m + w + 0.07, zb + 0.98, zb + 2.17, 0.02, br); qd(m - w, m - 0.03, zb + 1.05, zb + 2.1, 0.04, vid); qd(m + 0.03, m + w, zb + 1.05, zb + 2.1, 0.04, vid); } } });
  if (telha) {
    const be = 0.5, inc = creme ? 0.3 : 0.36, E = deslocar(P, be), zb = zt - be * inc; let faces = null;
    const ret = P.length === 4 && c.ret > 0.88, l1 = Math.hypot(E[1][0] - E[0][0], E[1][1] - E[0][1]), l2 = Math.hypot(E[2][0] - E[1][0], E[2][1] - E[1][1]);
    if (ret && rnd() < 0.55) { // duas águas, cumeeira ao longo do lado maior; empena fechada
      const r = l1 >= l2 ? E : [E[1], E[2], E[3], E[0]], w = Math.min(l1, l2) / 2, zc = zb + w * inc, m1 = [(r[0][0] + r[3][0]) / 2, (r[0][1] + r[3][1]) / 2, zc], m2 = [(r[1][0] + r[2][0]) / 2, (r[1][1] + r[2][1]) / 2, zc];
      faces = [[[...r[0], zb], [...r[1], zb], m2, m1], [[...r[2], zb], [...r[3], zb], m1, m2]];
      const p_ = l1 >= l2 ? P : [P[1], P[2], P[3], P[0]]; for (const [a, b, o] of [[p_[3], p_[0], 1], [p_[1], p_[2], -1]]) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, zt + (w - be) * inc - 0.02], d = [r[1][0] - r[0][0], r[1][1] - r[0][1]]; poli(pt, [[...a, zt - 0.02], [...b, zt - 0.02], m], esc(cp, 0.85 * tom), null, (n) => (n[0] * d[0] + n[1] * d[1]) * o < 0); }
    } else { try { const o = E[0], anel = E.map((v) => [v[0] - o[0], v[1] - o[1]]); anel.push(anel[0]); const r = SkeletonBuilder.buildFromPolygon([anel]); if (r) faces = r.polygons.map((f) => f.map((k) => { const v = r.vertices[k]; return [v[0] + o[0], v[1] + o[1], zb + v[2] * inc]; })); } catch (e) { /* laje */ } }
    if (faces && faces.length) { nT++;
      for (const f of faces) { // beiral = aresta com os dois vértices mais baixos; u ao longo dela, v subindo a água
        let k0 = 0, me = 1e9; f.forEach((v, k) => { const q = f[(k + 1) % f.length], z = v[2] + q[2] - 1e-3 * Math.hypot(q[0] - v[0], q[1] - v[1]); if (z < me) { me = z; k0 = k; } }); const a = f[k0], b = f[(k0 + 1) % f.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], kv = Math.hypot(1, inc);
        const uv = f.map((v) => [((v[0] - a[0]) * ux[0] + (v[1] - a[1]) * ux[1]) / 2, Math.abs(-(v[0] - a[0]) * ux[1] + (v[1] - a[1]) * ux[0]) * kv / 2]); const cs = f.map((v) => esc(cr, 1.12 * (0.9 + 0.12 * Math.min(1, (v[2] - zb) / 1.2)))); poli(tl, f, cs, uv, cima);
        poli(pt, [[a[0], a[1], zb - 0.16], [b[0], b[1], zb - 0.16], [b[0], b[1], zb + 0.01], [a[0], a[1], zb + 0.01]], esc(cr, 0.55), null, (n) => n[0] * ((a[0] + b[0]) / 2 - cen[0]) + n[1] * ((a[1] + b[1]) / 2 - cen[1]) > 0);
        if (perto && f.length > 2) for (let k = 0; k < f.length; k++) { const p = f[k], q = f[(k + 1) % f.length]; if (k === k0 || p[2] + q[2] < 2 * zb + 0.3 || p[0] > q[0]) continue; const w = norma([q[1] - p[1], p[0] - q[0], 0]).map((v) => v * 0.13), t = [0, 0, 0.07]; // cumeeira e espigões
          const s1 = [p, q].map((v) => [v[0] + w[0], v[1] + w[1], v[2] - 0.0]), s2 = [p, q].map((v) => [v[0] - w[0], v[1] - w[1], v[2] - 0.0]), m = [p, q].map((v) => [v[0], v[1], v[2] + t[2]]); const cc = esc(cr, 1.2); poli(pt, [s1[0], s1[1], m[1], m[0]], cc, null, cima); poli(pt, [s2[0], s2[1], m[1], m[0]], cc, null, cima); }
      }
      if (perto && rnd() < 0.3) caixa(pt, cen, zt + entre(0.6, 1.2)); continue; }
    falha++;
  }
  nL++; // laje com platibanda (ou o telhado não fechou)
  const I = deslocar(P, -0.16), top = esc(cp, 0.98); poli(pt, I.map((v) => [...v, zt + 0.12]), telha ? cr : esc(cr, 0.95), null, cima);
  P.forEach((a, k) => { const k1 = (k + 1) % P.length, b = P[k1]; poli(pt, [[...a, alto], [...b, alto], [...I[k1], alto], [...I[k], alto]], top, null, cima); poli(pt, [[...I[k], alto], [...I[k1], alto], [...I[k1], zt + 0.1], [...I[k], zt + 0.1]], esc(cp, 0.7), null, (n) => n[0] * (cen[0] - a[0]) + n[1] * (cen[1] - a[1]) > 0); });
  if (perto && c.a > 45 && rnd() < 0.6) caixa(pt, [cen[0] + entre(-1, 1), cen[1] + entre(-1, 1)], zt + 0.12);
}
function caixa(g, c, z) { const r = entre(0.55, 0.75), n = 10, h = 1.05, cor = rnd() < 0.6 ? hex('2f6ea8') : hex('dfe3e4'); const an = (q, zz) => Array.from({ length: n }, (_, k) => [c[0] + Math.cos(k / n * 6.2832) * r * q, c[1] + Math.sin(k / n * 6.2832) * r * q, zz]); const a = an(0.85, z), b = an(1, z + h), t = an(0.55, z + h + 0.18); for (let k = 0; k < n; k++) { const q = (k + 1) % n, m = [(a[k][0] + a[q][0]) / 2 - c[0], (a[k][1] + a[q][1]) / 2 - c[1]], fo = (v) => v[0] * m[0] + v[1] * m[1] > 0; poli(g, [a[k], a[q], b[q], b[k]], cor, null, fo); poli(g, [b[k], b[q], t[q], t[k]], esc(cor, 1.1), null, cima); } poli(g, t, esc(cor, 1.1), null, cima); }
const doc = new Document(), buf = doc.createBuffer(), sc = doc.createScene('bairro'); doc.createExtension(KHRMeshQuantization).setRequired(true);
const mc = doc.createMaterial('bairro_casa').setRoughnessFactor(0.9).setMetallicFactor(0), mt = doc.createMaterial('bairro_telha').setRoughnessFactor(0.85).setMetallicFactor(0).setBaseColorTexture(doc.createTexture('telha').setImage(fs.readFileSync(A + 'telha.webp')).setMimeType('image/webp'));
let tri = 0; const cab = {};
for (const [k, g] of Object.entries(G)) { if (!g.i.length) continue; tri += g.i.length / 3; const te = /^telhas/.test(k), ac = (t, a) => doc.createAccessor().setType(t).setArray(a).setBuffer(buf); const pr = doc.createPrimitive().setAttribute('POSITION', ac('VEC3', new Float32Array(g.p))).setAttribute('NORMAL', ac('VEC3', new Float32Array(g.n))).setAttribute('COLOR_0', ac('VEC3', new Float32Array(g.c))).setIndices(ac('SCALAR', new Uint32Array(g.i))).setMaterial(te ? mt : mc); if (te) pr.setAttribute('TEXCOORD_0', ac('VEC2', new Float32Array(g.uv))); sc.addChild(doc.createNode(k).setMesh(doc.createMesh(k).addPrimitive(pr)));
  for (const [q, T] of [['p', Float32Array], ['c', Float32Array], ['uv', Float32Array], ['i', Uint32Array]]) fs.writeFileSync(`${A}b_${k}.${q}.bin`, Buffer.from(new T(g[q]).buffer)); }
fs.writeFileSync(A + 'b_grupos.json', JSON.stringify(Object.keys(G)));
const { EXTTextureWebP } = await import('@gltf-transform/extensions'); doc.createExtension(EXTTextureWebP).setRequired(true);
await doc.transform(weld(), quantize({ quantizePosition: 16, quantizeNormal: 8, quantizeColor: 8, quantizeTexcoord: 14 }));
await new NodeIO().registerExtensions([KHRMeshQuantization, EXTTextureWebP]).write(A + 'bairro.glb', doc); console.log('telhado', nT, 'laje', nL, 'falha', falha, 'tri', tri, (fs.statSync(A + 'bairro.glb').size / 1e6).toFixed(2), 'MB');
