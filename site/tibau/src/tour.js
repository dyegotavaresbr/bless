// Tour 3D do Tibau Paradise (Bless, dez/2026), no modelo do "Explorar em 3D" do Village do Conde.
// three.js r158 empacotado com o site (esbuild). Modos: Condomínio (órbita, vistas e chalés que acendem no hover), Chalé
// (o chalé cortado no pavimento, no lugar dele), Planta (de cima, com nomes e áreas), Por dentro (primeira pessoa:
// W A S D / setas, clique no chão, controle no celular) e Lazer (piscina, bar molhado, jardim e portaria).
// Luz: a do Cycles assada no Blender (mapas de luz no 2º canal de UV), por horário (08h, 12h, 17h e noite) no condomínio
// e dia/noite no chalé. Rota do sol: posição real do sol em Tibau (NOAA), com céu e sombra dos coqueiros.
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';
import PLANO from './plano.json';
import COND from './condominio.json';

const V = new URL(import.meta.url).searchParams.get('v') || '1';
const raiz = document.querySelector('.ct');
const canvas = raiz.querySelector('.ct-cena');
const $ = (s) => raiz.querySelector(s);
const $$ = (s) => [...raiz.querySelectorAll(s)];
const TOQUE = matchMedia('(pointer: coarse)').matches;
const REDUZ = matchMedia('(prefers-reduced-motion: reduce)').matches;
if (TOQUE) document.documentElement.classList.add('toque');

// ---------------------------------------------------------------- medidas (cena = Blender: x leste, y norte; three: x, z = -y)
const B = (x, y, z) => new THREE.Vector3(x, z, -y);
const OLHO = 1.6, FH = 2.9, CORTE = 1.3;
const FRENTE = 6.81, MEIO_W = 2.145;     // encaixe da planta (x = 0 na frente da garagem) no chalé do condomínio
const UN = COND.units;
const bloco = (i) => (i <= 11 ? 'A' : 'B');
const nome2 = (i) => String(i).padStart(2, '0');
const ETAPA = (i) => (i <= 11 ? 'julho de 2026' : i <= 18 ? 'dezembro de 2027' : 'janeiro de 2027');
const area = (rs) => rs.reduce((s, [a, b, c, d]) => s + (c - a) * (d - b), 0);
const m2 = (v) => `${v.toFixed(2).replace('.', ',')} m²`;
// cômodos da planta (x, z em metros; f = pavimento), com o ponto de entrada e para onde olhar
const ENTRADA = {
  garagem: [[2.2, 1.0], [2.2, 4.6]], servico: [[4.4, 1.15], [4.4, 0.2]], lavabo: [[4.0, 2.2], [5.2, 2.2]],
  cozinha: [[8.2, 1.2], [5.2, 4.6]], jantar: [[8.3, 0.6], [6.4, 2.6]], estar: [[11.0, 3.0], [9.2, 0.2]],
  escada: [[9.0, 4.4], [12.3, 4.4]], varanda: [[12.9, 2.9], [12.9, -3]],
  quarto2: [[3.2, 4.8], [0.6, 2.2]], varq2: [[2.4, 1.2], [2.4, -3]], quarto3: [[5.0, 3.7], [5.0, 0.3]],
  bsoc: [[7.2, 3.7], [7.6, 2.0]], bsui: [[8.3, 1.3], [6.8, 0.6]], suite: [[9.15, 2.75], [11.6, 0.35]],
  varsui: [[12.9, 2.6], [16, 1.6]], circ: [[4.0, 4.6], [9.2, 4.6]],
};
const COMODOS = PLANO.ROOMS.map((r) => {
  const [p, o] = ENTRADA[r.k] || [[(r.rs[0][0] + r.rs[0][2]) / 2, (r.rs[0][1] + r.rs[0][3]) / 2], [r.rs[0][0], r.rs[0][1]]];
  const big = r.rs.reduce((m, q) => ((q[2] - q[0]) * (q[3] - q[1]) > (m[2] - m[0]) * (m[3] - m[1]) ? q : m), r.rs[0]);
  return { id: r.k, f: r.f, nome: r.n, curto: r.n.replace('Banheiro da suíte', 'Banho suíte').replace('Banheiro social', 'Banho social').replace('Varanda do quarto 2', 'Varanda Q2').replace('Varanda da suíte', 'Varanda suíte').replace('Área de serviço', 'Serviço').replace('Escada e adega', 'Escada').replace('Sala de estar', 'Estar'),
    area: m2(area(r.rs)), rs: r.rs, c: [(big[0] + big[2]) / 2, (big[1] + big[3]) / 2], ponto: p, olhar: o };
});
const CHIPS = ['estar', 'jantar', 'cozinha', 'varanda', 'suite', 'quarto2', 'quarto3', 'varsui', 'garagem'];
// vistas do condomínio: as paradas do voo da home (mesmas câmeras do Blender)
const P_ = COND.paradas;
const VISTAS = {
  aerea: P_[0], mar: P_[1], lazer: P_[2], chales: P_[3], portaria: P_[4], bairro: P_[5],
};
const POOL = COND.pool;
const pc = POOL.reduce((a, v) => [a[0] + v[0] / POOL.length, a[1] + v[1] / POOL.length], [0, 0]);
const L = COND.laz;
const AREAS = {
  piscina: { nome: 'Piscina com ilha e prainha', ini: L.piscina[0], olhar: L.piscina[1] },
  bar: { nome: 'Bar molhado', ini: L.bar[0], olhar: L.bar[1] },
  jardim: { nome: 'Jardim dos coqueiros', ini: L.chales[0], olhar: L.chales[1] },
  portaria: { nome: 'Portaria', ini: L.portaria[0], olhar: L.portaria[1] },
};

// ---------------------------------------------------------------- sol (NOAA, como o sunpos.py dos renders)
const LAT = -4.8417, LON = -37.2523, TZ = -3;
function sol(ano, mes, dia, minutos) {
  const n = Math.round((Date.UTC(ano, mes - 1, dia) - Date.UTC(ano, 0, 1)) / 864e5) + 1;
  const h = minutos / 60;
  const g = 2 * Math.PI / 365 * (n - 1 + (h - 12) / 24);
  const eqt = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const decl = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const tst = minutos + eqt + 4 * LON - 60 * TZ;
  const ha = (tst / 4 - 180) * Math.PI / 180, la = LAT * Math.PI / 180;
  const cz = Math.sin(la) * Math.sin(decl) + Math.cos(la) * Math.cos(decl) * Math.cos(ha);
  const el = 90 - Math.acos(Math.max(-1, Math.min(1, cz))) * 180 / Math.PI;
  const az = (Math.atan2(Math.sin(ha), Math.cos(ha) * Math.sin(la) - Math.tan(decl) * Math.cos(la)) * 180 / Math.PI + 180 + 360) % 360;
  return { el, az };
}
function direcaoSol(el, az) {
  const a = az * Math.PI / 180, e = el * Math.PI / 180;
  return new THREE.Vector3(Math.sin(a) * Math.cos(e), Math.sin(e), -Math.cos(a) * Math.cos(e)).normalize();
}
function nascerPor(ano, mes, dia) {
  let nas = null, por = null, prev = sol(ano, mes, dia, 240).el;
  for (let m = 241; m <= 1260; m++) { const e = sol(ano, mes, dia, m).el; if (prev < -0.83 && e >= -0.83) nas = m; if (prev >= -0.83 && e < -0.83) por = m; prev = e; }
  return { nas, por };
}
const hhmm = (m) => `${Math.floor(m / 60)}:${String(Math.round(m % 60)).padStart(2, '0')}`;
const RUMOS = ['norte', 'nordeste', 'leste', 'sudeste', 'sul', 'sudoeste', 'oeste', 'noroeste'];

// ---------------------------------------------------------------- renderizador, cena, câmera
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', logarithmicDepthBuffer: true });
} catch (e) { $('.ct-erro').hidden = false; throw e; }
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
renderer.outputColorSpace = THREE.SRGBColorSpace;
// AgX, o mesmo mapeamento de tons dos renders do Blender
THREE.ShaderChunk.tonemapping_pars_fragment = THREE.ShaderChunk.tonemapping_pars_fragment.replace('vec3 CustomToneMapping( vec3 color ) { return color; }', `
vec3 agxCurva( vec3 x ) {
  vec3 x2 = x * x; vec3 x4 = x2 * x2;
  return + 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
}
vec3 CustomToneMapping( vec3 color ) {
  const mat3 S2R = mat3( vec3( 0.6274, 0.0691, 0.0164 ), vec3( 0.3293, 0.9195, 0.0880 ), vec3( 0.0433, 0.0113, 0.8956 ) );
  const mat3 R2S = mat3( vec3( 1.6605, -0.1246, -0.0182 ), vec3( -0.5876, 1.1329, -0.1006 ), vec3( -0.0728, -0.0083, 1.1187 ) );
  const mat3 ins = mat3( vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ), vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ), vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 ) );
  const mat3 outs = mat3( vec3( 1.1271005818144368, -0.1413297634984383, -0.14132976349843826 ), vec3( -0.11060664309660323, 1.157823702216272, -0.11060664309660294 ), vec3( -0.016493938717834573, -0.016493938717834257, 1.2519364065950405 ) );
  color = S2R * color * toneMappingExposure;
  color = ins * color;
  color = max( color, 1e-10 );
  color = log2( color );
  color = ( color + 12.47393 ) / ( 4.026069 + 12.47393 );
  color = clamp( color, 0.0, 1.0 );
  color = agxCurva( color );
  color = outs * color;
  color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
  color = R2S * color;
  return clamp( color, 0.0, 1.0 );
}`);
renderer.toneMapping = THREE.CustomToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.localClippingEnabled = true;
const cena = new THREE.Scene();
cena.fog = new THREE.Fog(0xcfe0ec, 900, 5200);
const camera = new THREE.PerspectiveCamera(34, 1, 0.3, 12000);
camera.rotation.order = 'YXZ';
const controles = new OrbitControls(camera, canvas);
Object.assign(controles, { enableDamping: true, dampingFactor: 0.08, rotateSpeed: 0.55, zoomSpeed: 0.9, panSpeed: 0.7,
  minDistance: 4, maxDistance: 900, maxPolarAngle: Math.PI * 0.49, screenSpacePanning: false });
const ceu = new Sky(); ceu.scale.setScalar(20000); cena.add(ceu);
ceu.material.uniforms.turbidity.value = 5; ceu.material.uniforms.rayleigh.value = 1.3;
ceu.material.uniforms.mieCoefficient.value = 0.005; ceu.material.uniforms.mieDirectionalG.value = 0.8;
const sol3d = new THREE.DirectionalLight(0xfff1dc, 3.2);
sol3d.castShadow = true; sol3d.shadow.mapSize.set(4096, 4096); sol3d.shadow.bias = -0.0004; sol3d.shadow.normalBias = 0.05;
cena.add(sol3d, sol3d.target);
const hemi = new THREE.HemisphereLight(0xdfeaf5, 0x9a8466, 0.7); cena.add(hemi);
const pmrem = new THREE.PMREMGenerator(renderer);
const cenaCeu = new THREE.Scene(); const ceuEnv = new Sky(); ceuEnv.scale.setScalar(1000); cenaCeu.add(ceuEnv);
let envRT = null;

// ---------------------------------------------------------------- estado
const E = {
  modo: 'condominio', chale: 8, piso: 0, area: 'piscina', comodo: 'estar', sujo: true, voo: null, anim: null,
  p: [0, 0], f: 0, yaw: 0, pitch: -0.05, vel: new THREE.Vector2(), teclas: new Set(), joy: null,
  data: [2026, 12, 21], min: 1020, noite: false, vista: 'aerea',
};
window.__tour = E;

// ---------------------------------------------------------------- carregamento
const loader = new GLTFLoader();
const barra = $('.ct-barra i'), pct = $('.ct-pct span');
const prog = { c: 0, i: 0, l: 0 };
function progresso() { const p = prog.c * 0.6 + prog.i * 0.2 + prog.l * 0.2; barra.style.transform = `scaleX(${p})`; pct.textContent = Math.round(p * 100); }
let COND3, CHALE;
const chaleMeshes = {};          // 'chale_08' -> [malhas] (para esconder o chalé aberto)
const coqueiros = [];
const assMats = [], intMats = [], janelaMats = [], satMats = [], folhaMats = [];
const LUZ = { k: null, t: {}, p: {} };
function texLuz(c) {
  if (!LUZ.p[c]) LUZ.p[c] = new THREE.TextureLoader().loadAsync(`/modelos/luz-${c}.webp?v=${V}`).then((t) => {
    t.flipY = false; t.channel = 1; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; LUZ.t[c] = t; return t; });
  return LUZ.p[c];
}
const HORAS = ['08h', '12h', '17h'];
function horaLuz() {
  if (E.noite) return 'noite';
  let melhor = '17h', d = 1e9;
  for (const h of HORAS) { if (!LUZ.k[`ca-${h}`]) continue; const dd = Math.abs((h === '17h' ? 16.5 : parseInt(h, 10)) * 60 - E.min); if (dd < d) { d = dd; melhor = h; } }
  return melhor;
}
async function carregarLuz() {
  LUZ.k = await fetch(`/modelos/luz.json?v=${V}`).then((r) => r.json());
  const ini = Object.keys(LUZ.k).filter((c) => /-(17h|noite)$/.test(c) || /^int-/.test(c));
  let n = 0;
  await Promise.all(ini.map((c) => texLuz(c).then(() => { prog.l = ++n / ini.length; progresso(); })));
}
function aplicarLuz() {
  if (!LUZ.k) return;
  const h = horaLuz();
  const falta = [...new Set(assMats.map((m) => `${m.userData.lmg}-${h}`))].filter((c) => LUZ.k[c] && !LUZ.t[c]);
  if (falta.length) { Promise.all(falta.map(texLuz)).then(() => { aplicarLuz(); E.sujo = true; }); }
  for (const m of assMats) {
    const c = `${m.userData.lmg}-${h}`, t = LUZ.t[c]; if (!t) continue;
    if (m.lightMap !== t) { m.lightMap = t; m.needsUpdate = true; }
    m.lightMapIntensity = Math.PI * LUZ.k[c];
  }
  const ci = E.noite ? 'int-noite' : 'int-dia', ti = LUZ.t[ci];
  for (const m of intMats) {
    if (m.userData.acende) { m.color.copy(m.userData.cor).multiplyScalar(E.noite ? 2.4 : 1.2); continue; }
    if (!m.userData.lm || !ti) continue;
    if (m.lightMap !== ti) { m.lightMap = ti; m.needsUpdate = true; }
    m.lightMapIntensity = Math.PI * LUZ.k[ci];
  }
  for (const m of janelaMats) { if (E.noite) { m.lightMap = null; m.color.setRGB(1.6, 0.95, 0.5); } else { m.color.setRGB(1, 1, 1); } m.needsUpdate = true; }
}
async function carregar() {
  const [c, i] = await Promise.all([
    loader.loadAsync(`/modelos/condominio.glb?v=${V}`, (e) => { if (e.lengthComputable) { prog.c = e.loaded / e.total; progresso(); } }),
    loader.loadAsync(`/modelos/chale.glb?v=${V}`, (e) => { if (e.lengthComputable) { prog.i = e.loaded / e.total; progresso(); } }),
    carregarLuz(),
  ]);
  COND3 = c.scene; CHALE = i.scene;
  prepararCondominio(COND3); cena.add(COND3);
  prepararChale(CHALE); cena.add(CHALE); CHALE.visible = false;
  montarDom();
  ajustaTamanho();
  definirSol();
  definirModo('condominio', { vista: 'aerea', instantaneo: true });
  renderer.compile(cena, camera);
  $('.ct-carga').classList.add('pronto');
  rodando = true; laco();
}

// ---------------------------------------------------------------- materiais
const SEM_LUZ = /^(vidro|agua|aro|farol)/;
function prepararCondominio(r) {
  r.traverse((o) => {
    if (!o.isMesh) return;
    const ud = o.userData, m0 = o.material, n = m0.name || '';
    const g = ud.grupo || (o.parent && o.parent.userData.grupo);
    if (g && /^chale_/.test(g)) (chaleMeshes[g] = chaleMeshes[g] || []).push(o);
    if (/^coqueiros/.test(o.name) || /^coqueiros/.test(o.parent && o.parent.name || '')) coqueiros.push(o);
    const lmg = ud.luz || (o.parent && o.parent.userData.luz);
    let m;
    if (lmg && o.geometry.attributes.uv1 && !SEM_LUZ.test(n)) {
      // luz assada: a cor (texturas procedurais do Blender incluídas) já vem no mapa; material branco sem luz em tempo real
      m = new THREE.MeshBasicMaterial({ name: n, color: 0xffffff });
      m.userData.lmg = lmg; assMats.push(m);
      if (n === 'interior') janelaMats.push(m);
      o.castShadow = true; o.receiveShadow = false;
    } else if (/^satelite/.test(n)) {
      m = new THREE.MeshBasicMaterial({ name: n, map: m0.map, color: 0xffffff }); if (m.map) m.map.anisotropy = 8;
      satMats.push(m); o.castShadow = false; o.receiveShadow = false;
    } else if (/^agua/.test(n)) {
      m = new THREE.MeshStandardMaterial({ name: n, color: 0x2aa7c9, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.88, envMapIntensity: 0.8 });
      o.receiveShadow = true;
    } else if (/^vidro/.test(n)) {
      m = new THREE.MeshStandardMaterial({ name: n, color: 0x1d2a33, roughness: 0.05, metalness: 0.4, envMapIntensity: 1.6 });
    } else if (/folha|tronco|coco/.test(n)) {
      m = new THREE.MeshStandardMaterial({ name: n, color: m0.color, map: m0.map, roughness: 0.8, side: THREE.DoubleSide, alphaTest: m0.alphaTest || 0 });
      folhaMats.push(m); o.castShadow = true; o.receiveShadow = true;
    } else {
      m = m0; o.castShadow = true; o.receiveShadow = true;
    }
    o.material = m;
  });
}
const BRILHO = { espelho: 0.0, cromado: 0.08, dourado: 0.25, inox: 0.25, metal_preto: 0.35 };
function prepararChale(g) {
  g.traverse((o) => {
    if (!o.isMesh) return;
    o.castShadow = false; o.receiveShadow = false;
    const m0 = o.material, n = m0.name || '';
    let m;
    if (n === 'vidro') m = new THREE.MeshStandardMaterial({ name: n, color: 0xd6eef7, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0, depthWrite: false, envMapIntensity: 1 });
    else if (n === 'led' || n === 'led_quente' || n === 'cupula') { m = new THREE.MeshBasicMaterial({ name: n }); m.userData.cor = new THREE.Color(n === 'led' ? 0xfff6ea : n === 'cupula' ? 0xffe0b0 : 0xffd29a); m.userData.acende = true; }
    else if (n in BRILHO) m = new THREE.MeshStandardMaterial({ name: n, color: m0.color, roughness: BRILHO[n], metalness: 1, envMapIntensity: n === 'espelho' ? 1.6 : 1.1 });
    else { m = new THREE.MeshBasicMaterial({ name: n, color: 0xffffff }); m.userData.lm = true; }
    o.material = m; intMats.push(m);
    const t = (o.name || '').split('|')[0];
    o.userData.tag = t;
  });
}

// ---------------------------------------------------------------- o chalé aberto: planta -> lugar do chalé no condomínio
const matUn = new THREE.Matrix4();
function encaixe(i) {
  const u = UN[i - 1], a = u.ang, mm = u.m;
  const n = [Math.cos(a), Math.sin(a)], w = [-Math.sin(a) * mm, Math.cos(a) * mm];
  const bx = (N, Wd) => [u.p[0] + n[0] * N + w[0] * Wd, u.p[1] + n[1] * N + w[1] * Wd];
  const o = bx(FRENTE, -MEIO_W);
  const ex = new THREE.Vector3(-n[0], 0, n[1]), ey = new THREE.Vector3(0, 1, 0), ez = new THREE.Vector3(w[0], 0, -w[1]);
  return new THREE.Matrix4().makeBasis(ex, ey, ez).setPosition(o[0], u.z, -o[1]);
}
function abrirChale(i) {
  for (const [g, L] of Object.entries(chaleMeshes)) { const on = g !== `chale_${nome2(i)}`; for (const o of L) o.visible = on; }
  matUn.copy(encaixe(i));
  CHALE.matrixAutoUpdate = false; CHALE.matrix.copy(matUn); CHALE.matrixWorldNeedsUpdate = true; CHALE.updateMatrixWorld(true);
}
function fecharChale() {
  for (const L of Object.values(chaleMeshes)) for (const o of L) o.visible = true;
  CHALE.visible = false;
}
const pisoY = () => new THREE.Vector3().setFromMatrixPosition(matUn).y;
const planoCorte = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
function aplicarCorte() {
  const m = E.modo, corte = m === 'chale' || m === 'planta', dentro = m === 'dentro';
  if (corte || dentro) { abrirChale(E.chale); CHALE.visible = true; } else fecharChale();
  for (const o of coqueiros) o.visible = !corte;   // no corte, os coqueiros não tapam a vista de cima
  planoCorte.constant = pisoY() + E.piso * FH + CORTE;
  for (const x of intMats) { x.clippingPlanes = corte ? [planoCorte] : []; if (!x.transparent) x.side = corte ? THREE.DoubleSide : THREE.FrontSide; x.needsUpdate = true; }
  // no "Por dentro", sem o telhado só quando é o térreo? não: o forro fica; no corte, o pavimento de cima some pelo plano
  ajustarSombra();
  E.sujo = true;
}
function ajustarSombra() {
  const c = sol3d.shadow.camera;
  let centro, r;
  if (E.modo === 'dentro' || E.modo === 'chale' || E.modo === 'planta') { centro = new THREE.Vector3().setFromMatrixPosition(matUn); r = 22; }
  else if (E.modo === 'lazer') { centro = B(pc[0], pc[1], 0); r = 30; }
  else { centro = new THREE.Vector3(0, 0, 0); r = 70; }
  c.left = -r; c.right = r; c.top = r; c.bottom = -r; c.near = 1; c.far = 900; c.updateProjectionMatrix();
  E.sombra = { centro, r };
  posicionarSol();
}

// ---------------------------------------------------------------- sol, céu e noite
function hoje() {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Fortaleza', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  return f.split('-').map(Number);
}
const EXPO = { '08h': -0.3, '12h': -0.45, '17h': -0.05, noite: 1.1 };
function definirSol() {
  const [a, m, d] = E.data;
  const s = sol(a, m, d, E.min);
  E.sol = s;
  const el = s.el;
  E.noite = el < -3;
  const u = ceu.material.uniforms, ue = ceuEnv.material.uniforms;
  const sp = direcaoSol(el, s.az);
  u.sunPosition.value.copy(sp); ue.sunPosition.value.copy(sp);
  for (const k of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG']) ue[k].value = u[k].value;
  const dia = THREE.MathUtils.smoothstep(el, -4, 8);
  const dourado = 1 - THREE.MathUtils.smoothstep(el, 4, 22);
  sol3d.intensity = el > -1 ? THREE.MathUtils.lerp(0.4, 3.2, THREE.MathUtils.smoothstep(el, -1, 25)) : 0.1;
  sol3d.color.setHSL(0.09, 0.25 + 0.6 * dourado, 0.62 + 0.3 * (1 - dourado));
  hemi.intensity = E.noite ? 0.15 : 0.25 + 0.6 * dia;
  hemi.color.set(E.noite ? 0x4a5a8a : 0xdfeaf5); hemi.groundColor.set(E.noite ? 0x2a2420 : 0x9a8466);
  E.dirSol = direcaoSol(Math.max(el, 4), s.az);
  if (E.noite) { E.dirSol = direcaoSol(55, 40); sol3d.intensity = 0.06; sol3d.color.set(0x9fb4ff); }
  aplicarLuz();
  const hl = horaLuz();
  renderer.toneMappingExposure = Math.pow(2, EXPO[hl] ?? -0.2) * (E.modo === 'dentro' ? 1.35 : 1);
  ceu.visible = !E.noite;
  cena.background = E.noite ? new THREE.Color(0x070d1c) : null;
  cena.fog.color.set(E.noite ? 0x0d1424 : el < 12 ? 0xe9c3a2 : 0xd6e6f0);
  for (const x of satMats) x.color.setScalar(E.noite ? 0.035 : 0.25 + 0.75 * dia);
  for (const x of folhaMats) x.envMapIntensity = E.noite ? 0.1 : 1;
  if (envRT) { envRT.dispose(); envRT = null; }
  if (E.noite) { const sc = new THREE.Scene(); sc.background = new THREE.Color(0x141c30); envRT = pmrem.fromScene(sc, 0.04); }
  else envRT = pmrem.fromScene(cenaCeu, 0.04);
  cena.environment = envRT.texture;
  posicionarSol();
  solHud();
  E.sujo = true;
}
function posicionarSol() {
  if (!E.dirSol || !E.sombra) return;
  const { centro } = E.sombra;
  sol3d.target.position.copy(centro);
  sol3d.position.copy(centro).addScaledVector(E.dirSol, 400);
  sol3d.target.updateMatrixWorld(); sol3d.updateMatrixWorld();
}

// ---------------------------------------------------------------- vistas e voos da câmera de órbita
const suave = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const fovDaLente = (l) => { const a = camera.aspect; const v = 2 * Math.atan(10.125 / l) * 180 / Math.PI; return a < 1 ? Math.min(75, v * 1.5 / Math.max(a, 0.5)) : v; };
function voarOrbita(pos, alvo, fov, instantaneo = false, dur = 1600) {
  E.voo = { t0: performance.now(), dur: (instantaneo || REDUZ) ? 1 : dur, ini: { pos: camera.position.clone(), alvo: controles.target.clone(), fov: camera.fov }, fim: { pos, alvo, fov } };
  E.sujo = true;
}
function passoVoo(agora) {
  const v = E.voo, t = Math.min(1, (agora - v.t0) / v.dur), k = suave(t);
  const sI = new THREE.Spherical().setFromVector3(v.ini.pos.clone().sub(v.ini.alvo));
  const sF = new THREE.Spherical().setFromVector3(v.fim.pos.clone().sub(v.fim.alvo));
  let dT = sF.theta - sI.theta; dT = Math.atan2(Math.sin(dT), Math.cos(dT));
  const alvo = v.ini.alvo.clone().lerp(v.fim.alvo, k);
  const r = THREE.MathUtils.lerp(sI.radius, sF.radius, k) * (1 + 0.1 * Math.sin(Math.PI * k));
  const phi = THREE.MathUtils.lerp(sI.phi, sF.phi, k);
  camera.position.setFromSpherical(new THREE.Spherical(r, Math.max(0.02, phi), sI.theta + dT * k)).add(alvo);
  controles.target.copy(alvo);
  camera.fov = THREE.MathUtils.lerp(v.ini.fov, v.fim.fov, k); camera.updateProjectionMatrix();
  camera.up.set(0, 1, 0); camera.lookAt(alvo);
  if (t >= 1) { E.voo = null; controles.update(); }
}
function irVista(nome, instantaneo = false) {
  const v = VISTAS[nome]; if (!v) return;
  voarOrbita(B(...v[0]), B(...v[1]), fovDaLente(v[2]), instantaneo);
  E.vista = nome; marcar('.ct-vistas', nome);
}
function enquadrarChale(instantaneo = false) {
  const o = new THREE.Vector3(7.15, E.piso * FH, 2.6).applyMatrix4(matUn);
  const fr = new THREE.Vector3(-1, 0, 0).transformDirection(matUn);      // para a frente da garagem
  const ret = camera.aspect < 0.8;
  const lado = new THREE.Vector3(0, 0, 1).transformDirection(matUn);
  // de cima e um pouco de trás (do lado do jardim), para os vizinhos não taparem o corte
  const pos = o.clone().addScaledVector(fr, ret ? -5 : -8).addScaledVector(lado, ret ? 3 : 5).add(new THREE.Vector3(0, ret ? 27 : 19, 0));
  voarOrbita(pos, o.clone().addScaledVector(fr, 0.6).add(new THREE.Vector3(0, -1.2, 0)), ret ? 50 : 40, instantaneo, 1500);
}
function areaLivre() {
  const r = raiz.getBoundingClientRect();
  let topo = 0;
  for (const el of raiz.querySelectorAll('.ct-topo > *, .ct-onde.on')) { const q = el.getBoundingClientRect(); if (q.height) topo = Math.max(topo, q.bottom - r.top); }
  let base = r.height;
  for (const el of raiz.querySelectorAll('.ct-n2 > .on, .ct-barra-dock')) { const q = el.getBoundingClientRect(); if (q.height) base = Math.min(base, q.top - r.top); }
  const lado = Math.min(60, Math.max(14, r.width * 0.04));
  return { x0: lado, x1: r.width - lado, y0: topo + 12, y1: base - 12, w: r.width, h: r.height };
}
const daPlanta = (x, y, z) => new THREE.Vector3(x, y, z).applyMatrix4(matUn);
function enquadrarPlanta(instantaneo = false) {
  // de cima, a planta deitada como no folder (frente da garagem à esquerda); no retrato, em pé
  const y = pisoY() + E.piso * FH;
  const ret = camera.aspect < 0.8;
  const cima = ret ? new THREE.Vector3(-1, 0, 0).transformDirection(matUn) : new THREE.Vector3(0, 0, -1).transformDirection(matUn);
  const fov = 30;
  const alvo = daPlanta(7.15, E.piso * FH, 2.6), pos = alvo.clone().add(new THREE.Vector3(0, 30, 0));
  const a = areaLivre();
  const cantos = [[0, 0], [14.3, 0], [0, 5.2], [14.3, 5.2]].map(([x, z]) => daPlanta(x, E.piso * FH, z));
  const cam = new THREE.PerspectiveCamera(fov, a.w / a.h, 0.2, 4000);
  if (a.y1 - a.y0 > 80) for (let i = 0; i < 3; i++) {
    cam.position.copy(pos); cam.up.copy(cima); cam.lookAt(alvo); cam.updateMatrixWorld(); cam.updateProjectionMatrix();
    const px = cantos.map((c) => { const v = c.clone().project(cam); return [(v.x + 1) / 2 * a.w, (1 - v.y) / 2 * a.h]; });
    const bx0 = Math.min(...px.map((q) => q[0])), bx1 = Math.max(...px.map((q) => q[0])), by0 = Math.min(...px.map((q) => q[1])), by1 = Math.max(...px.map((q) => q[1]));
    const esc = Math.min((a.x1 - a.x0) / (bx1 - bx0), (a.y1 - a.y0) / (by1 - by0)) * 0.94;
    const d = pos.distanceTo(alvo), mpp = 2 * d * Math.tan(fov * Math.PI / 360) / a.h;
    const dx = ((a.x0 + a.x1) / 2 - (bx0 + bx1) / 2) * mpp, dy = ((a.y0 + a.y1) / 2 - (by0 + by1) / 2) * mpp;
    const vx = new THREE.Vector3(), vy = new THREE.Vector3(), vz = new THREE.Vector3(); cam.matrixWorld.extractBasis(vx, vy, vz);
    const anda = vx.multiplyScalar(-dx).add(vy.multiplyScalar(dy)); pos.add(anda); alvo.add(anda);
    const off = pos.clone().sub(alvo).multiplyScalar(1 / esc); pos.copy(alvo).add(off);
  }
  E.voo = null;
  const tmp = new THREE.PerspectiveCamera(); tmp.position.copy(pos); tmp.up.copy(cima); tmp.lookAt(alvo);
  E.anim = { tipo: 'cam', t0: performance.now(), dur: (instantaneo || REDUZ) ? 1 : 1400, p0: camera.position.clone(), q0: camera.quaternion.clone(), fov0: camera.fov, p1: pos, q1: tmp.quaternion.clone(), fov1: fov };
  void y;
}

// ---------------------------------------------------------------- navegação a pé (grade de 5 cm, colisão de círculo)
function criarNav(x0, z0, x1, z1, livre, raio = 0.24, cel = 0.05) {
  const nx = Math.ceil((x1 - x0) / cel), nz = Math.ceil((z1 - z0) / cel);
  const g = new Uint8Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) g[j * nx + i] = livre(x0 + (i + 0.5) * cel, z0 + (j + 0.5) * cel, raio) ? 1 : 0;
  const idx = (x, z) => { const i = Math.floor((x - x0) / cel), j = Math.floor((z - z0) / cel); return (i < 0 || j < 0 || i >= nx || j >= nz) ? -1 : j * nx + i; };
  const ok = (x, z) => { const k = idx(x, z); return k >= 0 && g[k] === 1; };
  function mover(p, dx, dz) {
    if (ok(p[0] + dx, p[1] + dz)) return [p[0] + dx, p[1] + dz];
    const Ld = Math.hypot(dx, dz); if (Ld < 1e-6) return p;
    for (const a of [0.35, 0.7, 1.05, 1.4]) for (const sg of [1, -1]) {
      const c = Math.cos(a * sg), s_ = Math.sin(a * sg), f = Math.cos(a);
      const ex = (dx * c - dz * s_) * f, ez = (dx * s_ + dz * c) * f;
      if (ok(p[0] + ex, p[1] + ez)) return [p[0] + ex, p[1] + ez];
    }
    if (ok(p[0] + dx, p[1])) return [p[0] + dx, p[1]];
    if (ok(p[0], p[1] + dz)) return [p[0], p[1] + dz];
    if (!ok(p[0], p[1])) { const q = maisPerto(p[0], p[1]); if (q) return q; }
    return p;
  }
  function maisPerto(x, z) {
    if (ok(x, z)) return [x, z];
    for (let r = 1; r < 120; r++) for (let a = 0; a < 16; a++) { const t = a / 16 * Math.PI * 2, px = x + Math.cos(t) * r * cel, pz = z + Math.sin(t) * r * cel; if (ok(px, pz)) return [px, pz]; }
    return null;
  }
  function visivel(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / (cel * 0.7)); for (let k = 1; k <= n; k++) { const t = k / n; if (!ok(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) return false; } return true; }
  function caminho(a, b) {
    const fim = maisPerto(b[0], b[1]); if (!fim) return null;
    if (visivel(a, fim)) return [a, fim];
    const s = idx(a[0], a[1]), t = idx(fim[0], fim[1]); if (s < 0 || t < 0) return null;
    const ant = new Int32Array(nx * nz).fill(-1); ant[s] = s; const fila = [s];
    const viz = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
    for (let q = 0; q < fila.length; q++) {
      const k = fila[q]; if (k === t) break;
      const i = k % nx, j = (k / nx) | 0;
      for (const [di, dj] of viz) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= nx || jj >= nz) continue; const kk = jj * nx + ii; if (g[kk] && ant[kk] < 0) { ant[kk] = k; fila.push(kk); } }
    }
    if (ant[t] < 0) return null;
    const pts = []; for (let k = t; k !== s; k = ant[k]) pts.push([x0 + (k % nx + 0.5) * cel, z0 + (((k / nx) | 0) + 0.5) * cel]);
    pts.push(a); pts.reverse(); pts[pts.length - 1] = fim;
    const liso = [pts[0]]; let i = 0;
    while (i < pts.length - 1) { let j = pts.length - 1; while (j > i + 1 && !visivel(pts[i], pts[j])) j--; liso.push(pts[j]); i = j; }
    return liso;
  }
  return { mover, maisPerto, caminho, ok };
}
const distSeg = (x, z, s) => { const [a, b, c, d] = s, dx = c - a, dz = d - b, L2 = dx * dx + dz * dz || 1e-9; const t = Math.max(0, Math.min(1, ((x - a) * dx + (z - b) * dz) / L2)); return Math.hypot(x - a - t * dx, z - b - t * dz); };
const distRet = (x, z, r) => Math.hypot(Math.max(r[0] - x, 0, x - r[2]), Math.max(r[1] - z, 0, z - r[3]));
const NAVS = {};
function navChale(f) {
  if (NAVS[f]) return NAVS[f];
  const pisos = PLANO.ROOMS.filter((r) => r.f === f).flatMap((r) => r.rs);
  const paredes = PLANO.WALLS[f];
  const moveis = PLANO.FURN[f].filter((q) => q[4] > 0.1).map((q) => [q[0], q[1], q[2], q[3]]);
  NAVS[f] = criarNav(-0.1, -0.1, 14.4, 5.3, (x, z, r) => {
    if (!pisos.some((q) => x > q[0] && x < q[2] && z > q[1] && z < q[3])) return false;
    if (paredes.some((s) => distSeg(x, z, s) < r * 0.75 + 0.07)) return false;
    return !moveis.some((q) => distRet(x, z, q) < r * 0.8);
  }, 0.2);
  return NAVS[f];
}
// lazer: no lote, fora da piscina e dos chalés
function dentroPoli(x, y, P) { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
const CASAS = UN.map((u) => {
  const a = u.ang, mm = u.m, n = [Math.cos(a), Math.sin(a)], w = [-Math.sin(a) * mm, Math.cos(a) * mm];
  const bx = (N, Wd) => [u.p[0] + n[0] * N + w[0] * Wd, u.p[1] + n[1] * N + w[1] * Wd];
  return [bx(-6.1, -2.0), bx(6.9, -2.0), bx(6.9, 2.95), bx(-6.1, 2.95)];
});
let NAV_LAZER = null;
function navLazer() {
  if (NAV_LAZER) return NAV_LAZER;
  const lote = COND.lot, xs = lote.map((v) => v[0]), ys = lote.map((v) => v[1]);
  const guar = COND.polys.guarita[0];
  NAV_LAZER = criarNav(Math.min(...xs), -Math.max(...ys), Math.max(...xs), -Math.min(...ys), (x, z, r) => {
    const X = x, Y = -z;
    if (!dentroPoli(X, Y, lote)) return false;
    if (dentroPoli(X, Y, POOL) && !dentroPoli(X, Y, COND.polys.beachpool[0])) return false;
    if (dentroPoli(X, Y, guar)) return false;
    return !CASAS.some((P) => dentroPoli(X, Y, P));
  }, 0.3, 0.12);
  return NAV_LAZER;
}
// altura do chão do lote (grade de 2 m do terreno, interpolada)
function chao(X, Y) {
  const h = (i, j) => COND.hz[`${i},${j}`];
  const x0 = Math.floor(X / 2) * 2, y0 = Math.floor(Y / 2) * 2;
  const a = h(x0, y0), b = h(x0 + 2, y0), c = h(x0, y0 + 2), d = h(x0 + 2, y0 + 2);
  if ([a, b, c, d].some((v) => v == null)) return COND.pz;
  const tx = (X - x0) / 2, ty = (Y - y0) / 2;
  return (a * (1 - tx) + b * tx) * (1 - ty) + (c * (1 - tx) + d * tx) * ty;
}

// ---------------------------------------------------------------- primeira pessoa
// por dentro, a posição fica na planta (x, z) e vai para a cena pela matriz do chalé; no lazer, é o plano do Blender (x, -y)
function paraCena(p, olho = OLHO) {
  if (E.modo === 'lazer') { const X = p[0], Y = -p[1]; let h = chao(X, Y); if (dentroPoli(X, Y, POOL)) h = COND.zw - 0.25; return new THREE.Vector3(X, h + olho, -Y); }
  return daPlanta(p[0], E.f * FH + olho, p[1]);
}
function daCena(v) {
  if (E.modo === 'lazer') return [v.x, v.z];
  const l = v.clone().applyMatrix4(matUn.clone().invert()); return [l.x, l.z];
}
const navAtual = () => (E.modo === 'lazer' ? navLazer() : navChale(E.f));
const yawPara = (de, para) => Math.atan2(-(para.x - de.x), -(para.z - de.z));
function posicionarCameraPe() {
  camera.position.copy(paraCena(E.p));
  camera.rotation.set(E.pitch, E.yaw, 0, 'YXZ');
}
function fovPe() { return camera.aspect < 0.8 ? 78 : 68; }
function entrarPe(ponto, olhar, pitch = -0.04, alturaOlhar = null) {
  const nav = navAtual();
  const p = nav.maisPerto(ponto[0], ponto[1]) || ponto;
  E.p = p;
  const de = paraCena(p), para = alturaOlhar != null ? new THREE.Vector3(...alturaOlhar) : paraCena(olhar);
  E.yaw = yawPara(de, para); E.pitch = pitch;
  const tmp = new THREE.PerspectiveCamera(); tmp.rotation.order = 'YXZ'; tmp.rotation.set(pitch, E.yaw, 0);
  E.anim = { tipo: 'cam', t0: performance.now(), dur: REDUZ ? 1 : 1500, p0: camera.position.clone(), q0: camera.quaternion.clone(), fov0: camera.fov, p1: de, q1: tmp.quaternion.clone(), fov1: fovPe(), pe: true };
  controles.enabled = false;
  E.sujo = true;
}
function andarAte(alvo) {
  const pts = navAtual().caminho(E.p, alvo);
  if (!pts) { avisar('Não dá para chegar aí.'); return; }
  let total = 0; for (let k = 1; k < pts.length; k++) total += Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]);
  if (REDUZ || total < 0.05) { E.p = pts[pts.length - 1]; posicionarCameraPe(); E.sujo = true; return; }
  E.anim = { tipo: 'andar', t0: performance.now(), dur: Math.min(9000, Math.max(600, total / 1.5 * 1000)), pts, total };
}
function passoAnim(agora) {
  const a = E.anim, t = Math.min(1, (agora - a.t0) / a.dur), k = suave(t);
  if (a.tipo === 'cam') {
    camera.position.lerpVectors(a.p0, a.p1, k);
    camera.quaternion.slerpQuaternions(a.q0, a.q1, k);
    camera.fov = THREE.MathUtils.lerp(a.fov0, a.fov1, k); camera.updateProjectionMatrix();
    if (t >= 1) { E.anim = null; if (a.pe) posicionarCameraPe(); E.mais = 2; }
    return;
  }
  const d = a.total * k; let acc = 0, p = a.pts[0], dir = null;
  for (let i = 1; i < a.pts.length; i++) {
    const s = Math.hypot(a.pts[i][0] - a.pts[i - 1][0], a.pts[i][1] - a.pts[i - 1][1]);
    if (acc + s >= d || i === a.pts.length - 1) {
      const f = s ? Math.min(1, (d - acc) / s) : 1;
      p = [a.pts[i - 1][0] + (a.pts[i][0] - a.pts[i - 1][0]) * f, a.pts[i - 1][1] + (a.pts[i][1] - a.pts[i - 1][1]) * f];
      dir = [a.pts[i - 1], a.pts[i]]; break;
    }
    acc += s;
  }
  E.p = p;
  if (dir && t < 0.92) {
    const w0 = paraCena(dir[0], 0), w1 = paraCena(dir[1], 0);
    if (w0.distanceTo(w1) > 1e-3) { const alvoYaw = yawPara(w0, w1); E.yaw += Math.atan2(Math.sin(alvoYaw - E.yaw), Math.cos(alvoYaw - E.yaw)) * 0.08; }
  }
  posicionarCameraPe();
  if (t >= 1) { E.anim = null; if (E.modo === 'dentro') marcarComodo(comodoEm(E.p)); }
}
function passoTeclado(dt) {
  let frente = 0, lado = 0, giro = 0; const k = E.teclas;
  if (k.has('w') || k.has('arrowup')) frente += 1;
  if (k.has('s') || k.has('arrowdown')) frente -= 1;
  if (k.has('d')) lado += 1;
  if (k.has('a')) lado -= 1;
  if (k.has('arrowleft') || k.has('q')) giro += 1;
  if (k.has('arrowright') || k.has('e')) giro -= 1;
  if (E.joy) { frente += -E.joy.y; lado += E.joy.x; }
  const mg = Math.hypot(frente, lado); if (mg > 1) { frente /= mg; lado /= mg; }
  if (!frente && !lado && !giro && E.vel.lengthSq() < 1e-4) { E.vel.set(0, 0); return false; }
  if (E.anim && E.anim.tipo === 'cam') return false;
  E.anim = null;
  E.yaw += giro * 1.6 * dt;
  const Vv = E.modo === 'lazer' ? 2.2 : 1.5, fx = -Math.sin(E.yaw), fz = -Math.cos(E.yaw), rx = Math.cos(E.yaw), rz = -Math.sin(E.yaw);
  const ax = (fx * frente + rx * lado) * Vv, az = (fz * frente + rz * lado) * Vv;
  const ka = 1 - Math.exp(-dt * 12);
  E.vel.x += (ax - E.vel.x) * ka; E.vel.y += (az - E.vel.y) * ka;
  const aqui = paraCena(E.p);
  const ali = daCena(aqui.clone().add(new THREE.Vector3(E.vel.x * dt, 0, E.vel.y * dt)));
  E.p = navAtual().mover(E.p, ali[0] - E.p[0], ali[1] - E.p[1]);
  posicionarCameraPe();
  if (E.modo === 'dentro') { const c = comodoEm(E.p); if (c && c !== E.comodo) marcarComodo(c); }
  return true;
}
function comodoEm(p) {
  const r = PLANO.ROOMS.find((q) => q.f === E.f && q.rs.some((s) => p[0] >= s[0] && p[0] <= s[2] && p[1] >= s[1] && p[1] <= s[3]));
  return r ? r.k : E.comodo;
}

// ---------------------------------------------------------------- modos
function definirModo(m, opts = {}) {
  const de = E.modo;
  E.modo = m; raiz.dataset.modo = m;
  E.anim = null; E.voo = null; E.teclas.clear(); E.joy = null;
  const pe = m === 'dentro' || m === 'lazer';
  controles.enabled = !pe && m !== 'planta';
  camera.up.set(0, 1, 0);
  marcar('.ct-modos', m);
  mostrarN2(m);
  aplicarCorte();
  rotulos(m === 'planta');
  seleciona(null);
  if (m === 'condominio') { camera.near = 0.3; irVista(opts.vista || (de === 'condominio' ? E.vista : 'aerea'), opts.instantaneo); }
  else if (m === 'chale') { camera.near = 0.2; enquadrarChale(); avisar(`Chalé ${nome2(E.chale)} · Bloco ${bloco(E.chale)} · ${E.piso ? 'pavimento superior' : 'térreo'}`); }
  else if (m === 'planta') { camera.near = 0.2; enquadrarPlanta(); }
  else if (m === 'dentro') {
    camera.near = 0.05;
    const c = COMODOS.find((x) => x.id === (opts.comodo || E.comodo)) || COMODOS.find((x) => x.id === 'estar');
    E.f = c.f; E.piso = c.f; marcar('.ct-pisos', String(E.piso));
    entrarPe(c.ponto, c.olhar, -0.06);
    marcarComodo(c.id);
    avisar(`Chalé ${nome2(E.chale)} · Bloco ${bloco(E.chale)} · ${c.nome}`);
  } else if (m === 'lazer') {
    camera.near = 0.05;
    E.area = opts.area || E.area; const a = AREAS[E.area];
    const ini = [a.ini[0], -a.ini[1]], ol = [a.olhar[0], -a.olhar[1]];
    E.p = ini;
    entrarPe(ini, ol, -0.08);
    marcar('.ct-areas', E.area);
    avisar(a.nome);
  }
  camera.updateProjectionMatrix();
  atualizarHud();
  if ((de === 'dentro') !== (m === 'dentro')) definirSol();
  E.sujo = true;
}
function trocarChale(n) {
  n = Math.max(1, Math.min(22, n));
  if (n === E.chale) return;
  E.chale = n;
  $$('.ct-torres button[data-t]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === bloco(n))));
  if (E.modo === 'condominio') { atualizarHud(); return; }
  aplicarCorte();
  if (E.modo === 'chale') enquadrarChale();
  else if (E.modo === 'planta') enquadrarPlanta(true);
  else if (E.modo === 'dentro') { posicionarCameraPe(); avisar(`Chalé ${nome2(n)} · Bloco ${bloco(n)}`); }
  atualizarHud(); E.sujo = true;
}
function trocarPiso(f) {
  if (f === E.piso) return;
  E.piso = f; marcar('.ct-pisos', String(f));
  if (E.modo === 'dentro') { definirModo('dentro', { comodo: f ? 'suite' : 'estar' }); return; }
  aplicarCorte();
  if (E.modo === 'chale') enquadrarChale(); else if (E.modo === 'planta') { rotulos(true); enquadrarPlanta(); }
  atualizarHud();
}
function trocarBloco(t) {
  if (bloco(E.chale) === t) return;
  trocarChale(t === 'A' ? 8 : 17);
  if (E.modo === 'condominio') irVista('chales');
}

// ---------------------------------------------------------------- rótulos da planta
let rots = [];
function rotulos(liga) {
  const cx = $('.ct-rotulos'); cx.innerHTML = ''; rots = [];
  if (!liga) return;
  for (const c of COMODOS.filter((q) => q.f === E.piso)) {
    const el = document.createElement('button');
    el.type = 'button'; el.className = 'ct-rot';
    el.innerHTML = `<b>${c.curto}</b><span>${c.area}</span>`;
    el.title = `${c.nome}: ${c.area}`;
    el.addEventListener('click', () => definirModo('dentro', { comodo: c.id }));
    cx.appendChild(el); rots.push({ el, c });
  }
}
function posicionarRotulos() {
  if (!rots.length) return;
  camera.updateMatrixWorld();
  const w = canvas.clientWidth, h = canvas.clientHeight;
  for (const r of rots) {
    const v = daPlanta(r.c.c[0], E.piso * FH + 0.3, r.c.c[1]).project(camera);
    const vis = v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05;
    r.el.style.transform = `translate(${((v.x + 1) / 2 * w).toFixed(1)}px, ${((1 - v.y) / 2 * h).toFixed(1)}px) translate(-50%, -50%)`;
    r.el.style.opacity = vis && !E.anim ? '' : '0';
  }
}

// ---------------------------------------------------------------- hover e clique nos chalés (o chalé acende)
const raio = new THREE.Raycaster();
const brilhoMat = new THREE.MeshBasicMaterial({ color: 0xffd27a, transparent: true, opacity: 0.3, depthWrite: false });
const brilho = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), brilhoMat); brilho.renderOrder = 3; brilho.visible = false; cena.add(brilho);
const tag = $('.ct-tag');
let alvoHover = null;
function alvoEm(x, y) {
  const r = canvas.getBoundingClientRect();
  raio.setFromCamera(new THREE.Vector2((x - r.left) / r.width * 2 - 1, -((y - r.top) / r.height) * 2 + 1), camera);
  const hits = raio.intersectObject(COND3, true);
  for (const h of hits) {
    const o = h.object, g = o.userData.grupo || '';
    if (/^chale_/.test(g)) return { tipo: 'chale', i: parseInt(g.slice(6), 10) };
    const X = h.point.x, Y = -h.point.z;
    if (Math.hypot(X - pc[0], Y - pc[1]) < 14) return { tipo: 'lazer', area: 'piscina' };
    if (/^satelite|entorno/.test(o.material.name || '') || /entorno/.test(o.name)) return null;
  }
  return null;
}
function seleciona(a, x, y) {
  alvoHover = a;
  const liga = !!a;
  canvas.classList.toggle('mao', liga);
  if (!a) { brilho.visible = false; tag.classList.remove('on'); E.sujo = true; return; }
  let tit = '', sub = '';
  if (a.tipo === 'chale') {
    const bb = new THREE.Box3(); for (const o of chaleMeshes[`chale_${nome2(a.i)}`] || []) bb.expandByObject(o);
    bb.getCenter(brilho.position); bb.getSize(brilho.scale).addScalar(0.4); brilho.visible = true;
    tit = `Chalé ${nome2(a.i)} · Bloco ${bloco(a.i)}`; sub = `Duplex 111 m² · entrega ${ETAPA(a.i)} · ${TOQUE ? 'toque de novo' : 'clique'} para abrir`;
  } else { brilho.visible = false; tit = 'Piscina com ilha e prainha'; sub = `${TOQUE ? 'Toque de novo' : 'Clique'} para caminhar por ali`; }
  tag.querySelector('b').textContent = tit; tag.querySelector('span').textContent = sub;
  tag.classList.add('on');
  if (x != null) { const r = raiz.getBoundingClientRect(), w = tag.offsetWidth; tag.style.transform = `translate(${Math.max(8, Math.min(x - r.left + 16, r.width - w - 8))}px, ${y - r.top + 14}px)`; }
  E.sujo = true;
}
function abrirAlvo(a) {
  if (!a) return;
  if (a.tipo === 'chale') { E.chale = a.i; $$('.ct-torres button[data-t]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.t === bloco(a.i)))); definirModo('chale'); }
  else if (a.tipo === 'lazer') definirModo('lazer', { area: a.area });
}

// ---------------------------------------------------------------- interface
function marcar(sel, v) { $$(sel + ' button').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.v === v))); }
function marcarComodo(id) { E.comodo = id; $$('.ct-chip').forEach((b) => b.setAttribute('aria-current', String(b.dataset.v === id))); }
// ---------------------------------------------------------------- painel do comprador
// fachadas dos chalés: azimute da normal da frente (garagem) e dos fundos (varandas), por bloco
const azDe = (u, sinal) => ((Math.atan2(Math.cos(u.ang) * sinal, Math.sin(u.ang) * sinal) * 180 / Math.PI) + 360) % 360;
const DATAS = [['21 dez', 12, 21], ['20 mar', 3, 20], ['21 jun', 6, 21]];
const rumoDe = (az) => RUMOS[Math.round(((az % 360) + 360) % 360 / 45) % 8];
function solNaFace(az, ano, mes, dia) {
  let n = 0, ini = null, fim = null;
  for (let m = 300; m <= 1260; m += 5) {
    const s = sol(ano, mes, dia, m);
    const d = Math.abs(((s.az - az) % 360 + 540) % 360 - 180);
    if (s.el > 2 && d < 85) { n += 5; if (ini === null) ini = m; fim = m; }
  }
  return { n, ini, fim };
}
const durTxt = (n) => `${Math.floor(n / 60)}h${n % 60 ? String(n % 60).padStart(2, '0') : ''}`;
const faixa = (r) => r.n < 5 ? 'sem sol direto' : `${hhmm(r.ini)} às ${hhmm(r.fim + 5)} · ${durTxt(r.n)}`;
function abaSol() {
  const ano = 2026;
  const grupos = [
    { t: 'Bloco A · varandas dos fundos', az: azDe(UN[7], -1) }, { t: 'Bloco A · frente e garagem', az: azDe(UN[7], 1) },
    { t: 'Bloco B · varandas dos fundos', az: azDe(UN[16], -1) }, { t: 'Bloco B · frente e garagem', az: azDe(UN[16], 1) },
  ];
  return `<p class="cx-lead">Quanto sol direto bate em cada lado dos chalés, com a posição real do sol em Tibau (4°50′ S). Perto do Equador, o sol passa quase a pino: o que conta é o lado leste (manhã) ou oeste (tarde).</p>
  ${grupos.map((g) => {
    const rs = DATAS.map(([, m, d]) => solNaFace(g.az, ano, m, d));
    return `<article class="cx-card">
    <header><b>${g.t}</b><span>voltada para ${rumoDe(g.az)} · ${Math.round(g.az)}°</span></header>
    <ul class="cx-linhas">${DATAS.map(([r], i) => `<li><span>${r}</span><b>${faixa(rs[i])}</b></li>`).join('')}</ul></article>`;
  }).join('')}
  <button type="button" class="cx-acao" data-acao="sol">Ver a rota do sol no 3D</button>`;
}
function abaChale() {
  const lazer = ['Piscina com ilha e prainha', 'Bar molhado', 'Deck', 'Área gourmet coberta', 'Jardim de coqueiros', 'Portaria'];
  const lista = (f) => COMODOS.filter((c) => c.f === f).map((c) => `<li><span>${c.nome}</span><b>${c.area}</b></li>`).join('');
  return `<div class="cx-destaques"><p><b>111 m²</b><span>duplex</span></p><p><b>3 quartos</b><span>sendo 1 suíte</span></p><p><b>2 varandas</b><span>no superior</span></p></div>
  <article class="cx-card"><header><b>Térreo</b><span>áreas da planta</span></header><ul class="cx-linhas">${lista(0)}</ul>
    <button type="button" class="cx-link" data-acao="dentro" data-v="estar">Entrar pela sala</button></article>
  <article class="cx-card"><header><b>Pavimento superior</b><span>áreas da planta</span></header><ul class="cx-linhas">${lista(1)}</ul>
    <button type="button" class="cx-link" data-acao="dentro" data-v="suite">Entrar na suíte</button></article>
  <article class="cx-card"><header><b>Lazer</b></header><p class="cx-tags">${lazer.map((x) => `<span>${x}</span>`).join('')}</p></article>
  <div class="cx-cta"><a class="cx-acao" href="https://wa.me/558421425316?text=${encodeURIComponent(`Olá! Vi o tour 3D do Tibau Paradise (chalé ${nome2(E.chale)}) e quero saber mais.`)}" target="_blank" rel="noopener">Falar no WhatsApp</a><a class="cx-link" href="tel:+558499379821">Vendas (84) 9937-9821</a></div>
  <p class="cx-fonte">Imagens e medidas ilustrativas, a partir da planta do chalé decorado. Áreas somadas dos cômodos.</p>`;
}
function abaEtapas() {
  const et = [['1ª etapa', 'Chalés 01 a 11 (Bloco A)', 'julho de 2026'], ['2ª etapa', 'Chalés 19 a 22 (Bloco B)', 'janeiro de 2027'], ['3ª etapa', 'Chalés 12 a 18 (Bloco B)', 'dezembro de 2027']];
  return `<p class="cx-lead">Os 22 chalés ficam em dois blocos, de frente para a rua interna, com os fundos para o jardim de coqueiros e o lazer.</p>
  ${et.map(([a, b, c]) => `<article class="cx-card"><header><b>${a}</b><span>entrega ${c}</span></header><p class="cx-quem">${b}</p></article>`).join('')}
  <p class="cx-fonte">Previsões de entrega informadas pelos realizadores (Primos, CEB e Tomé). Podem mudar.</p>`;
}
const ABAS = { sol: abaSol, chale: abaChale, etapas: abaEtapas };
function abaPainel(v) {
  $$('.cx-abas [role=tab]').forEach((b) => { const on = b.dataset.v === v; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
  const c = $('.cx-corpo'); c.innerHTML = ABAS[v](); c.scrollTop = 0;
}
function painel(abrir) {
  const f = $('.cx-folha'), veu = $('.cx-veu'), bt = $('.cx-abrir');
  bt.setAttribute('aria-expanded', String(abrir));
  if (abrir) {
    f.hidden = false; veu.hidden = false;
    requestAnimationFrame(() => { f.classList.add('on'); veu.classList.add('on'); });
    f.querySelector('[aria-selected=true]').focus();
  } else { f.classList.remove('on'); veu.classList.remove('on'); setTimeout(() => { f.hidden = true; veu.hidden = true; }, 250); }
}
function montarPainel() {
  abaPainel('sol');
  $('.cx-abrir').addEventListener('click', () => painel($('.cx-folha').hidden));
  $('.cx-fechar').addEventListener('click', () => painel(false));
  $('.cx-veu').addEventListener('click', () => painel(false));
  const abas = $$('.cx-abas [role=tab]');
  abas.forEach((b, i) => {
    b.addEventListener('click', () => abaPainel(b.dataset.v));
    b.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return;
      const n = abas[(i + d + abas.length) % abas.length]; n.focus(); abaPainel(n.dataset.v);
    });
  });
  $('.cx-corpo').addEventListener('click', (e) => {
    const b = e.target.closest('[data-acao]'); if (!b || b.tagName === 'A') return;
    painel(false);
    if (b.dataset.acao === 'sol') { if ($('#ct-sol').hidden) $('.ct-bt-sol').click(); }
    else if (b.dataset.acao === 'dentro') definirModo('dentro', { comodo: b.dataset.v });
  });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('.cx-folha').hidden) { painel(false); e.stopImmediatePropagation(); } }, true);
}
function mostrarN2(m) {
  $$('.ct-n2 > *').forEach((el) => el.classList.toggle('on', (el.dataset.para || '').split(' ').includes(m)));
}
let tAviso = 0;
function avisar(txt) { const a = $('.ct-aviso'); a.textContent = txt; a.classList.add('on'); clearTimeout(tAviso); tAviso = setTimeout(() => a.classList.remove('on'), 3200); }
function atualizarHud() {
  $('.ct-andar-n').textContent = `Chalé ${nome2(E.chale)}`;
  $('.ct-andar-alt').textContent = `Bloco ${bloco(E.chale)} · entrega ${ETAPA(E.chale)}`;
  const r = $('.ct-andar-range'); r.value = E.chale; r.style.setProperty('--pct', `${(E.chale - 1) / 21 * 100}%`);
  const onde = $('.ct-onde');
  const txt = { chale: `Chalé ${nome2(E.chale)} · Bloco ${bloco(E.chale)} · ${E.piso ? 'pavimento superior' : 'térreo'}`, planta: `Chalé ${nome2(E.chale)} · ${E.piso ? 'superior: 3 quartos, sendo 1 suíte' : 'térreo: garagem, sala, cozinha e varanda'}` }[E.modo];
  onde.textContent = txt || ''; onde.classList.toggle('on', !!txt);
}
function solHud() {
  const [, m, d] = E.data, s = E.sol;
  const h = Math.floor(E.min / 60), mi = Math.round(E.min % 60);
  $('.ct-bt-sol-h').textContent = `${h}h${mi ? String(mi).padStart(2, '0') : ''} · ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}`;
  const card = $('#ct-sol');
  card.querySelector('.cs-tit').textContent = `${hhmm(E.min)} · ${d} de ${['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'][m - 1]}`;
  card.querySelector('output').textContent = hhmm(E.min);
  card.querySelector('input').value = E.min;
  const { nas, por } = nascerPor(...E.data);
  const rumo = RUMOS[Math.round(s.az / 45) % 8];
  card.querySelector('.cs-info').textContent = (s.el > 0
    ? `Sol a ${Math.round(s.el)}° de altura, vindo do ${rumo}. Nasce às ${hhmm(nas)} e se põe às ${hhmm(por)}.`
    : `Sol abaixo do horizonte. Nasce às ${hhmm(nas)} e se põe às ${hhmm(por)}.`) + ` Luz do render: ${horaLuz() === 'noite' ? 'noite' : horaLuz()}.`;
  const X = (mn) => 10 + (mn - 300) / 960 * 300, Y = (el) => 104 - Math.max(-8, el) / 90 * 96;
  let dP = ''; for (let mn = 300; mn <= 1260; mn += 15) { const e = sol(E.data[0], m, d, mn).el; dP += (dP ? 'L' : 'M') + X(mn).toFixed(1) + ' ' + Y(e).toFixed(1); }
  card.querySelector('.cs-traj').setAttribute('d', dP);
  const c = card.querySelector('.cs-sol'); c.setAttribute('cx', X(E.min).toFixed(1)); c.setAttribute('cy', Y(s.el).toFixed(1));
}
function montarDom() {
  $$('.ct-modos button').forEach((b) => b.addEventListener('click', () => definirModo(b.dataset.v)));
  $$('.ct-vistas button').forEach((b) => b.addEventListener('click', () => { if (E.modo !== 'condominio') definirModo('condominio', { vista: b.dataset.v }); else irVista(b.dataset.v); }));
  $$('.ct-areas button[data-v]').forEach((b) => b.addEventListener('click', () => definirModo('lazer', { area: b.dataset.v })));
  $$('.ct-pisos button[data-v]').forEach((b) => b.addEventListener('click', () => trocarPiso(+b.dataset.v)));
  montarPainel();
  $$('.ct-torres button[data-t]').forEach((b) => b.addEventListener('click', () => trocarBloco(b.dataset.t)));
  $('.ct-menos').addEventListener('click', () => trocarChale(E.chale - 1));
  $('.ct-mais').addEventListener('click', () => trocarChale(E.chale + 1));
  $('.ct-andar-range').addEventListener('input', (e) => trocarChale(+e.target.value));
  const cm = $('.ct-comodos');
  cm.innerHTML = CHIPS.map((id) => COMODOS.find((c) => c.id === id)).map((c) => `<button type="button" class="ct-chip" data-v="${c.id}" aria-current="false">${c.curto}</button>`).join('');
  $$('.ct-chip').forEach((b) => b.addEventListener('click', () => definirModo('dentro', { comodo: b.dataset.v })));
  // rota do sol
  const card = $('#ct-sol'), bt = $('.ct-bt-sol');
  const abrir = (v) => { card.hidden = !v; bt.setAttribute('aria-expanded', String(v)); if (!v) parar(); };
  bt.addEventListener('click', () => abrir(card.hidden));
  card.querySelector('.cs-fechar').addEventListener('click', () => abrir(false));
  const [ha, hm, hd] = hoje();
  card.querySelector('[data-d=hoje] small').textContent = `${String(hd).padStart(2, '0')}/${String(hm).padStart(2, '0')}`;
  card.querySelectorAll('.cs-epocas button').forEach((b) => b.addEventListener('click', () => {
    card.querySelectorAll('.cs-epocas button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    E.data = b.dataset.d === 'hoje' ? hoje() : [ha, ...b.dataset.d.split('-').map(Number)];
    definirSol();
  }));
  let tSol = 0;
  card.querySelector('input').addEventListener('input', (e) => { E.min = +e.target.value; parar(); cancelAnimationFrame(tSol); tSol = requestAnimationFrame(definirSol); });
  let play = null;
  const parar = () => { if (play) { cancelAnimationFrame(play.r); play = null; card.querySelector('.cs-play').classList.remove('on'); } };
  card.querySelector('.cs-play').addEventListener('click', () => {
    if (play) return parar();
    const { nas, por } = nascerPor(...E.data);
    if (E.min >= por || E.min < nas - 30) E.min = nas - 20;
    card.querySelector('.cs-play').classList.add('on');
    play = { t: performance.now() };
    const passo = (agora) => { if (!play) return; const dt = agora - play.t; play.t = agora; E.min = Math.min(por + 40, E.min + dt / 1000 * 55); definirSol(); if (E.min >= por + 40) return parar(); play.r = requestAnimationFrame(passo); };
    play.r = requestAnimationFrame(passo);
  });
  // ponteiro
  let baixo = null;
  const aPe = () => E.modo === 'dentro' || E.modo === 'lazer';
  canvas.addEventListener('pointerdown', (e) => { baixo = { x: e.clientX, y: e.clientY, yaw: E.yaw, pitch: E.pitch, mov: false, id: e.pointerId }; if (aPe()) canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (baixo && baixo.id === e.pointerId) {
      const dx = e.clientX - baixo.x, dy = e.clientY - baixo.y;
      if (Math.hypot(dx, dy) > 5) baixo.mov = true;
      if (aPe() && baixo.mov && !E.joyAtivo) {
        const k = (TOQUE ? 0.006 : 0.0042) * (camera.fov / 70);
        E.yaw = baixo.yaw + dx * k; E.pitch = Math.max(-1.2, Math.min(1.2, baixo.pitch + dy * k));
        if (!E.anim) posicionarCameraPe(); E.sujo = true;
      }
      if (baixo.mov && E.modo === 'condominio') seleciona(null);
      return;
    }
    if (E.modo === 'condominio' && !TOQUE && !E.voo) { const a = alvoEm(e.clientX, e.clientY); seleciona(a, e.clientX, e.clientY); }
  });
  canvas.addEventListener('pointerleave', () => { if (E.modo === 'condominio' && !TOQUE) seleciona(null); });
  canvas.addEventListener('pointerup', (e) => {
    const b = baixo; baixo = null;
    if (!b || b.mov) return;
    if (E.modo === 'condominio') {
      const a = alvoEm(e.clientX, e.clientY);
      if (TOQUE) { if (a && alvoHover && JSON.stringify(a) === JSON.stringify(alvoHover)) abrirAlvo(a); else seleciona(a, e.clientX, e.clientY); }
      else abrirAlvo(a);
    } else if (aPe()) {
      const r = canvas.getBoundingClientRect();
      raio.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      const yChao = E.modo === 'lazer' ? camera.position.y - OLHO : pisoY() + E.f * FH;
      const pt = raio.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 1, 0), -yChao), new THREE.Vector3());
      if (pt && pt.distanceTo(camera.position) < 60) andarAte(daCena(pt));
    } else if (E.modo === 'chale') {
      const r = canvas.getBoundingClientRect();
      raio.setFromCamera(new THREE.Vector2((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1), camera);
      if (raio.intersectObject(CHALE, true).length) definirModo('planta');
    }
  });
  addEventListener('keydown', (e) => {
    if (e.target.closest && e.target.closest('input')) return;
    const k = e.key.toLowerCase();
    if (aPe() && ['w', 'a', 's', 'd', 'q', 'e', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) { E.teclas.add(k); e.preventDefault(); }
    if (k === 'escape') { $('#ct-sol').hidden = true; $('.ct-bt-sol').setAttribute('aria-expanded', 'false'); }
  });
  addEventListener('keyup', (e) => E.teclas.delete(e.key.toLowerCase()));
  addEventListener('blur', () => E.teclas.clear());
  const joy = $('.ct-joy'), bola = joy.querySelector('i');
  joy.addEventListener('pointerdown', (e) => { E.joyAtivo = true; joy.setPointerCapture(e.pointerId); mexe(e); });
  const mexe = (e) => { const r = joy.getBoundingClientRect(); let x = (e.clientX - r.left - r.width / 2) / (r.width / 2), y = (e.clientY - r.top - r.height / 2) / (r.height / 2); const mg = Math.hypot(x, y); if (mg > 1) { x /= mg; y /= mg; } E.joy = { x, y }; bola.style.transform = `translate(${x * 32}px, ${y * 32}px)`; };
  joy.addEventListener('pointermove', (e) => { if (E.joyAtivo) mexe(e); });
  const solta = () => { E.joyAtivo = false; E.joy = null; bola.style.transform = ''; };
  joy.addEventListener('pointerup', solta); joy.addEventListener('pointercancel', solta);
  controles.addEventListener('change', () => { E.sujo = true; });
  controles.addEventListener('start', () => { E.voo = null; });
  const rec = $('.ct-recolher');
  const recolher = (on) => { raiz.classList.toggle('limpo', on); rec.setAttribute('aria-pressed', on); rec.setAttribute('aria-label', on ? 'Mostrar os menus' : 'Recolher os menus'); rec.querySelector('span').textContent = on ? 'Mostrar menus' : 'Recolher menus'; E.sujo = true; };
  rec.addEventListener('click', () => recolher(!raiz.classList.contains('limpo')));
  window.addEventListener('keydown', (e) => { if (e.key.toLowerCase() === 'h' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) recolher(!raiz.classList.contains('limpo')); });
  mostrarN2('condominio');
  atualizarHud();
  const dock = $('.ct-dock');
  new ResizeObserver(() => raiz.style.setProperty('--dock-h', `${Math.round(dock.getBoundingClientRect().height)}px`)).observe(dock);
}

// ---------------------------------------------------------------- tamanho e laço
function ajustaTamanho() {
  const w = raiz.clientWidth, h = raiz.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix();
  E.sujo = true;
}
addEventListener('resize', ajustaTamanho);
let rodando = false, ultimo = performance.now();
function laco() {
  if (!rodando) return;
  requestAnimationFrame(laco);
  const agora = performance.now(), dt = Math.min(0.1, (agora - ultimo) / 1000); ultimo = agora;
  if (document.hidden) return;
  let mexeu = false;
  if (E.voo) { passoVoo(agora); mexeu = true; }
  if (E.anim) { passoAnim(agora); mexeu = true; }
  if ((E.modo === 'dentro' || E.modo === 'lazer') && passoTeclado(dt)) mexeu = true;
  if (controles.enabled && !E.voo) { if (controles.update()) mexeu = true; }
  if (mexeu) E.sujo = true;
  if (E.mais > 0) { E.mais--; E.sujo = true; }
  if (!E.sujo) return;
  E.sujo = false;
  posicionarRotulos();
  renderer.render(cena, camera);
}

window.__tourApi = { THREE, cena, sol3d, renderer, definirModo, trocarChale, trocarPiso, irVista, E, camera, definirSol: (d, m) => { if (d) E.data = d; if (m != null) E.min = m; definirSol(); } };
carregar().catch((e) => { console.error(e); $('.ct-erro').hidden = false; $('.ct-carga').classList.add('pronto'); });
