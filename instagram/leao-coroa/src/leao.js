// Bless Multimarcas — Leão 3D com coroa dourada (post Instagram 1080x1350)
// Three.js para a cena 3D, Motion (window.Motion) para toda a coreografia.
import * as THREE from 'three';
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { BODY, CROWN } from './lion-paths.js';

const { animate, stagger } = window.Motion;
const W = 1080, H = 1350;
const RECORD = new URLSearchParams(location.search).has('record');

// Paleta da marca (site/styles.css)
const C = {
  night: 0x0a0816, roxo: 0x3b3167, violeta: 0x8b5cf6, lima: 0xd4ff3a,
  menta: 0x3ee6b5, lavanda: 0xf5f3ff, ouro: 0xffc23d,
};

// RNG determinístico: o vídeo sai igual a cada gravação
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------------- Renderer / cena ---------------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: RECORD });
renderer.setPixelRatio(RECORD ? 1 : Math.min(devicePixelRatio, 2));
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const HORIZON = 0x1b1340;
scene.fog = new THREE.Fog(HORIZON, 12, 26);

const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 100);
const camBase = new THREE.Vector3(0, 2.3, 11.2);
const camTarget = new THREE.Vector3(0, 1.38, 0);

// Fundo: gradiente vertical roxo → noite
scene.background = canvasTexture(64, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#05040c');
  gr.addColorStop(0.3, '#140e2e');
  gr.addColorStop(0.55, '#1b1340');
  gr.addColorStop(1, '#1b1340');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

/* ---------------- Ambiente de reflexo (estúdio com softboxes na cor da marca) ---------------- */
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x07060e);
  const panel = (w, h, color, k, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(14, 3, 0xffffff, 4.5, [0, 9, 2], [0, 0, 0]);        // softbox de cima
  panel(3, 10, C.violeta, 6, [-9, 2, 2], [0, 1, 0]);       // lateral violeta
  panel(2, 10, C.violeta, 4, [9, 3, -4], [0, 1, 0]);
  panel(1.2, 9, C.lima, 5, [8, 1, 5], [0, 1, 0]);          // filete lima
  panel(6, 2, 0xffd28a, 3.5, [4, 4, 9], [0, 1, 0]);        // quente frontal
  panel(10, 1, C.menta, 1.6, [0, -2, -9], [0, 1, 0]);
  // faixas atrás da câmera: é o que as faces frontais espelham quando o leão balança
  const strip = [0xffffff, C.violeta, 0xe9e2ff, C.lima, 0xffffff, C.violeta, 0xffe2a8];
  strip.forEach((col, i) => {
    const a = -0.9 + i * 0.3, k = col === C.lima ? 1.3 : (col === C.violeta ? 2 : 1.25);
    panel(0.9, 7, col, k, [Math.sin(a) * 10, 1.5, Math.cos(a) * 10], [0, 1.5, 0]);
  });
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(22, 4), new THREE.MeshBasicMaterial({ color: new THREE.Color(0x6b4fd8).multiplyScalar(0.9), side: THREE.DoubleSide }));
  glow.position.set(0, -1.5, 9); glow.lookAt(0, 1, 0); env.add(glow);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
}

// Luzes (dão o brilho de borda além do env)
scene.add(new THREE.HemisphereLight(0x9c85ff, 0x0a0816, 0.6));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 8, 6); scene.add(key);
const rimV = new THREE.PointLight(C.violeta, 60, 14); rimV.position.set(-3.5, 3, -2.5); scene.add(rimV);
const rimL = new THREE.PointLight(C.lima, 25, 10); rimL.position.set(3.5, 1.2, -2); scene.add(rimL);
const crownLight = new THREE.PointLight(0xffb52e, 0, 6); scene.add(crownLight);

/* ---------------- Chão espelhado + HUD tecnológico ---------------- */
const mirror = new Reflector(new THREE.CircleGeometry(30, 64), {
  textureWidth: W * 0.5, textureHeight: H * 0.5, color: 0x3a3456,
});
mirror.rotation.x = -Math.PI / 2; scene.add(mirror);

// Véu radial por cima do espelho: escurece as bordas e desenha a grade
const floorVeil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false,
  map: canvasTexture(1024, 1024, (g, w, h) => {
    g.strokeStyle = 'rgba(139,92,246,0.55)'; g.lineWidth = 1.2;
    for (let i = 0; i <= 80; i++) { const p = (i / 80) * w; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(10,8,22,0.15)'); r.addColorStop(0.18, 'rgba(10,8,22,0.45)');
    r.addColorStop(0.3, 'rgba(14,10,32,0.92)'); r.addColorStop(0.6, 'rgba(27,19,64,1)'); r.addColorStop(1, 'rgba(27,19,64,1)');
    g.globalCompositeOperation = 'source-over'; g.fillStyle = r; g.fillRect(0, 0, w, h);
  }),
}));
floorVeil.rotation.x = -Math.PI / 2; floorVeil.position.y = 0.004; scene.add(floorVeil);

// Anel HUD no chão (gira)
const hud = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 7.4), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  map: canvasTexture(1024, 1024, drawHud),
}));
hud.rotation.x = -Math.PI / 2; hud.position.y = 0.01; scene.add(hud);

// Onda de choque quando a coroa pousa
const shock = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 96), new THREE.MeshBasicMaterial({
  color: new THREE.Color(C.ouro).multiplyScalar(3), transparent: true, opacity: 0, toneMapped: false,
  blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
}));
shock.rotation.x = -Math.PI / 2; shock.position.y = 0.02; scene.add(shock);

// Parede de circuito ao fundo
const wall = new THREE.Mesh(new THREE.PlaneGeometry(26, 13), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, map: canvasTexture(1024, 512, drawCircuit),
}));
wall.position.set(0, 5, -9); scene.add(wall);

// Halo atrás do leão
const halo = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
  map: canvasTexture(512, 512, (g, w, h) => {
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(160,120,255,0.55)'); r.addColorStop(0.35, 'rgba(139,92,246,0.22)'); r.addColorStop(1, 'rgba(139,92,246,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(212,255,58,0.35)'; g.lineWidth = 2;
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.33, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(245,243,255,0.25)'; g.setLineDash([4, 10]);
    g.beginPath(); g.arc(w / 2, h / 2, w * 0.37, 0, Math.PI * 2); g.stroke();
  }),
}));
halo.position.set(0, 1.5, -2.2); scene.add(halo);

/* ---------------- O leão ---------------- */
const lionRig = new THREE.Group(); scene.add(lionRig);   // entrada + balanço
const lion = new THREE.Group(); lionRig.add(lion);

const LION_W = 3.2;
const S = LION_W / 1720;          // largura útil do traçado em px → unidades
const ORIGIN = { x: 880, y: 1555 }; // centro-x e pés do leão no viewBox

function extrude(paths, depth, bevel) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg">${paths.map(d => `<path fill-rule="evenodd" d="${d}"/>`).join('')}</svg>`;
  const shapes = new SVGLoader().parse(svg).paths.flatMap(p => SVGLoader.createShapes(p));
  const geo = new THREE.ExtrudeGeometry(shapes, {
    depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel * 0.8, bevelSegments: 5, curveSegments: 18,
  });
  // SVG (y para baixo) → mundo (y para cima), pés no chão, centrado em x e z
  const m = new THREE.Matrix4().makeScale(S, -S, S).multiply(new THREE.Matrix4().makeTranslation(-ORIGIN.x, -ORIGIN.y, -depth / 2));
  geo.applyMatrix4(m);
  // escala negativa inverte a ordem dos triângulos: desfaz
  const idx = geo.index;
  if (idx) { for (let i = 0; i < idx.count; i += 3) { const a = idx.getX(i + 1); idx.setX(i + 1, idx.getX(i + 2)); idx.setX(i + 2, a); } }
  else { const pos = geo.attributes; for (const k in pos) { const at = pos[k], n = at.itemSize; for (let i = 0; i < at.count; i += 3) for (let c = 0; c < n; c++) { const t = at.array[(i + 1) * n + c]; at.array[(i + 1) * n + c] = at.array[(i + 2) * n + c]; at.array[(i + 2) * n + c] = t; } } }
  geo.computeVertexNormals();
  return geo;
}

const chrome = new THREE.MeshPhysicalMaterial({
  color: 0xe9e4ff, metalness: 1, roughness: 0.1, envMapIntensity: 1.5,
  clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.35, iridescenceIOR: 1.6,
});
const violetEdge = new THREE.MeshPhysicalMaterial({
  color: 0xa78bfa, metalness: 0.6, roughness: 0.18, envMapIntensity: 1.2,
  emissive: new THREE.Color(C.violeta), emissiveIntensity: 0.55, clearcoat: 1,
});
const gold = new THREE.MeshPhysicalMaterial({
  color: 0xffc94a, metalness: 1, roughness: 0.14, envMapIntensity: 1.7, clearcoat: 1, clearcoatRoughness: 0.08,
  emissive: new THREE.Color(0x5a3500), emissiveIntensity: 0.35,
});
const goldEdge = gold.clone(); goldEdge.color.set(0xffb020); goldEdge.emissive.set(0xff8a00); goldEdge.emissiveIntensity = 0.5;

const bodyMesh = new THREE.Mesh(extrude(BODY, 95, 22), [chrome, violetEdge]);
lion.add(bodyMesh);

// Coroa (grupo próprio: cai do céu, gira e pousa na cabeça)
const crown = new THREE.Group(); lion.add(crown);
const crownGeo = extrude(CROWN, 150, 26);
crownGeo.computeBoundingBox();
const crownTop = crownGeo.boundingBox.max.y;
const crownMesh = new THREE.Mesh(crownGeo, [gold, goldEdge]);
crown.add(crownMesh);

// Joias nas 3 pontas da coroa
const gemMat = new THREE.MeshPhysicalMaterial({
  color: 0xff3b8a, metalness: 0, roughness: 0, transmission: 0.6, thickness: 0.3, ior: 2.2,
  emissive: 0xff2d7a, emissiveIntensity: 0.9, envMapIntensity: 2,
});
const tips = [[1178, 228], [1366, 222], [1555, 228]].map(([x, y], i) => {
  const gem = new THREE.Mesh(new THREE.OctahedronGeometry(i === 1 ? 0.085 : 0.065, 0), i === 1 ? gemMat : gemMat.clone());
  if (i !== 1) { gem.material.color.set(C.menta); gem.material.emissive.set(0x19c995); }
  gem.position.set((x - ORIGIN.x) * S, (ORIGIN.y - y) * S + 0.1, 0);
  crown.add(gem); return gem;
});

// Brilhos (estrelas) que piscam na coroa
const starTex = canvasTexture(128, 128, (g, w) => {
  const c = w / 2, r = g.createRadialGradient(c, c, 0, c, c, c);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.15, 'rgba(255,230,160,0.9)'); r.addColorStop(1, 'rgba(255,200,80,0)');
  g.fillStyle = r; g.beginPath(); g.arc(c, c, c * 0.35, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,245,210,0.95)';
  g.beginPath(); g.moveTo(c, 0); g.lineTo(c + 4, c); g.lineTo(c, w); g.lineTo(c - 4, c); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, c); g.lineTo(c, c - 4); g.lineTo(w, c); g.lineTo(c, c + 4); g.closePath(); g.fill();
});
const sparkles = [[1178, 210], [1366, 200], [1555, 212], [1290, 330], [1480, 330]].map(([x, y], i) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, opacity: 0 }));
  s.position.set((x - ORIGIN.x) * S, (ORIGIN.y - y) * S + 0.12, 0.28);
  s.userData.phase = i * 1.37; crown.add(s); return s;
});

/* ---------------- iPhones ---------------- */
const FINISH = {
  roxo:   { frame: 0x6d5a9e, back: 0x3d2f66 },
  ouro:   { frame: 0xe8c98a, back: 0xf3e3c3 },
  prata:  { frame: 0xd7d9de, back: 0xeceef2 },
  grafite:{ frame: 0x4a4a52, back: 0x1d1d22 },
  menta:  { frame: 0xa6d8c6, back: 0xcfeee2 },
};

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function planeFromShape(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}

const PW = 0.74, PH = 1.56, PD = 0.07, PR = 0.13;
const phoneBodyGeo = new THREE.ExtrudeGeometry(roundedRect(PW - 0.02, PH - 0.02, PR), {
  depth: PD, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 10,
}).translate(0, 0, -PD / 2);
const screenGeo = planeFromShape(roundedRect(PW - 0.05, PH - 0.05, PR - 0.02), PW - 0.05, PH - 0.05);
const backGeo = planeFromShape(roundedRect(PW - 0.03, PH - 0.03, PR - 0.01), PW - 0.03, PH - 0.03);
const bumpGeo = new THREE.ExtrudeGeometry(roundedRect(0.34, 0.34, 0.08), { depth: 0.02, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 });
const lensGeo = new THREE.CylinderGeometry(0.062, 0.066, 0.035, 32).rotateX(Math.PI / 2);
const glassGeo = new THREE.CircleGeometry(0.046, 32);
const lensRingMat = new THREE.MeshPhysicalMaterial({ color: 0x9a9aa6, metalness: 1, roughness: 0.2 });
const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x050510, metalness: 0.2, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, envMapIntensity: 2 });

function makePhone(finishName, screenTex) {
  const f = FINISH[finishName], g = new THREE.Group();
  g.add(new THREE.Mesh(phoneBodyGeo, new THREE.MeshPhysicalMaterial({ color: f.frame, metalness: 1, roughness: 0.22, envMapIntensity: 1.3 })));
  const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0xd6d6d6 }));
  screen.position.z = PD / 2 + 0.0135; g.add(screen);
  const back = new THREE.Mesh(backGeo, new THREE.MeshPhysicalMaterial({ color: f.back, metalness: 0.1, roughness: 0.35, clearcoat: 1, envMapIntensity: 1 }));
  back.rotation.y = Math.PI; back.position.z = -PD / 2 - 0.0135; g.add(back);
  const cam = new THREE.Group(); cam.rotation.y = Math.PI; cam.position.set(0.16, 0.5, -PD / 2 - 0.014); g.add(cam);
  const bump = new THREE.Mesh(bumpGeo, new THREE.MeshPhysicalMaterial({ color: f.back, metalness: 0.4, roughness: 0.15, clearcoat: 1 }));
  cam.add(bump);
  [[-0.075, 0.075], [-0.075, -0.075], [0.075, 0]].forEach(([x, y]) => {
    const ring = new THREE.Mesh(lensGeo, lensRingMat); ring.position.set(x, y, 0.035); cam.add(ring);
    const gl = new THREE.Mesh(glassGeo, lensGlassMat); gl.position.set(x, y, 0.054); cam.add(gl);
  });
  return g;
}

/* ---------------- Partículas ---------------- */
const PCOUNT = 260;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(PCOUNT * 3), pCol = new Float32Array(PCOUNT * 3), pSpd = new Float32Array(PCOUNT);
const pal = [new THREE.Color(C.violeta), new THREE.Color(C.lima), new THREE.Color(C.ouro), new THREE.Color(C.lavanda)];
for (let i = 0; i < PCOUNT; i++) {
  pPos.set([(rnd() - 0.5) * 16, rnd() * 9, (rnd() - 0.7) * 10], i * 3);
  const c = pal[(rnd() * pal.length) | 0]; pCol.set([c.r * 2, c.g * 2, c.b * 2], i * 3);
  pSpd[i] = 0.15 + rnd() * 0.45;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const dotTex = canvasTexture(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.06, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
scene.add(particles);

// Explosão dourada do pouso
const BURST = 90;
const bGeo = new THREE.BufferGeometry(), bPos = new Float32Array(BURST * 3), bVel = [];
for (let i = 0; i < BURST; i++) { const a = rnd() * Math.PI * 2, e = rnd() * 1.2; bVel.push(new THREE.Vector3(Math.cos(a) * Math.cos(e), Math.sin(e) + 0.2, Math.sin(a) * Math.cos(e)).multiplyScalar(1.2 + rnd() * 2.2)); }
bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
const burst = new THREE.Points(bGeo, new THREE.PointsMaterial({ size: 0.09, map: dotTex, color: new THREE.Color(C.ouro).multiplyScalar(3), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
scene.add(burst);

/* ---------------- Pós-processamento ---------------- */
const composer = new EffectComposer(renderer);
composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.5, 0.5, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------------- Estado animado (Motion escreve aqui) ---------------- */
const st = {
  intro: 0,      // 0→1 leão surge
  crown: 0,      // 0→1 coroa desce
  spin: 0,       // giros da coroa
  shock: 0,      // 0→1 onda de choque
  flash: 0,      // pulso de luz no pouso
  phones: 0,     // 0→1 iPhones entram
  hud: 0,        // anel HUD acende
};

let phones = [];
let t0 = 0;

async function init() {
  await document.fonts.ready;
  const lionImg = await loadImage('img/leao-linha.webp');
  const screens = [screenLock, screenLion, screenApps, screenCrown].map(fn => canvasTexture(600, 1300, (g, w, h) => fn(g, w, h, lionImg)));
  screens.forEach(t => { t.anisotropy = 8; });

  // posição final, finish, tela, fase
  const layout = [
    { p: [-2.45, 3.0, -2.2], r: [0.12, 0.5, 0.14], f: 'roxo', s: 0 },
    { p: [-2.0, 0.85, 0.4], r: [-0.05, 0.55, -0.12], f: 'prata', s: 2 },
    { p: [2.35, 3.05, -2.0], r: [0.12, -0.55, -0.14], f: 'ouro', s: 1 },
    { p: [2.05, 0.85, 0.3], r: [-0.05, -0.6, 0.12], f: 'grafite', s: 3 },
    { p: [-1.25, 4.15, -6], r: [0.2, 0.3, 0.2], f: 'menta', s: 2 },
    { p: [1.5, 4.3, -6.5], r: [0.2, -0.35, -0.18], f: 'roxo', s: 0 },
  ];
  phones = layout.map((L, i) => {
    const ph = makePhone(L.f, screens[L.s]);
    ph.userData = { ...L, phase: i * 1.7, from: new THREE.Vector3(L.p[0] * 2.4, L.p[1] + 4, L.p[2] - 3) };
    scene.add(ph); return ph;
  });

  const go = () => { t0 = performance.now(); choreograph(); };
  if (RECORD) { window.__go = go; window.__started = true; }
  else { go(); loop(); }
}

/* ---------------- Coreografia (Motion) ---------------- */
function choreograph() {
  const set = k => v => { st[k] = v; };
  const ease = [0.2, 0.8, 0.2, 1];

  animate('#fade', { opacity: [1, 0] }, { duration: 0.9, ease: 'easeOut' });
  animate(0, 1, { duration: 1.6, ease, onUpdate: set('intro') });
  animate(0, 1, { duration: 1.6, delay: 0.25, ease, onUpdate: set('phones') });

  // Coroa: queda girando → pouso com pequeno quique
  animate(0, 1, { duration: 1.25, delay: 1.35, ease: [0.55, 0, 0.9, 0.45], onUpdate: set('crown') })
    .then(() => {
      animate(1, [1, 0.965, 1], { duration: 0.45, ease: 'easeOut', onUpdate: set('crown') });
      animate(0, 1, { duration: 1.4, ease: 'easeOut', onUpdate: set('shock') });
      animate(1, 0, { duration: 1.1, ease: 'easeOut', onUpdate: set('flash') });
      animate(0, 1, { duration: 1.2, ease, onUpdate: set('hud') });
    });
  animate(0, 1, { duration: 1.5, delay: 1.35, ease: 'easeOut', onUpdate: set('spin') });

  // Textos
  animate('.eyebrow > *', { opacity: [0, 1], y: [-18, 0] }, { delay: stagger(0.08, { startDelay: 0.5 }), duration: 0.7, ease });
  animate('.word', { opacity: [0, 1], y: [70, 0], filter: ['blur(12px)', 'blur(0px)'] },
    { delay: stagger(0.09, { startDelay: 2.55 }), duration: 0.9, ease });
  animate('.sub', { opacity: [0, 1], y: [24, 0] }, { delay: 3.25, duration: 0.8, ease });
  animate('.cta', { opacity: [0, 1], scale: [0.85, 1] }, { delay: 3.5, type: 'spring', stiffness: 260, damping: 16 });
  // reflexo correndo no "Bless" dourado (loop)
  animate('.gold', { backgroundPosition: ['160% 0', '-60% 0'] }, { delay: 3.2, duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' });
  animate('.chip', { opacity: [0, 1], x: [30, 0] }, { delay: stagger(0.1, { startDelay: 0.8 }), duration: 0.7, ease });
}

/* ---------------- Render de cada quadro ---------------- */
const v3 = new THREE.Vector3();
function render() {
  const t = (performance.now() - t0) / 1000;

  // câmera: leve respiração
  camera.position.set(camBase.x + Math.sin(t * 0.35) * 0.35, camBase.y + Math.sin(t * 0.5) * 0.08, camBase.z - st.intro * 0.4);
  camera.lookAt(camTarget);

  // leão: sobe do chão e balança mostrando o volume 3D
  lionRig.position.y = (1 - st.intro) * -0.7;
  lionRig.scale.setScalar(0.88 + st.intro * 0.12);
  lion.rotation.y = (1 - st.intro) * -1.1 + Math.sin(t * 0.55) * 0.38 - 0.08;
  lion.position.y = Math.sin(t * 1.1) * 0.035;
  bodyMesh.material[1].emissiveIntensity = 0.5 + Math.sin(t * 2) * 0.12 + st.flash * 0.6;

  // coroa
  const c = st.crown;
  crown.position.y = (1 - c) * 3.6;
  crown.rotation.y = (1 - st.spin) * Math.PI * 4;
  crown.scale.setScalar(1 + (1 - Math.min(c, 1)) * 0.25);
  gold.emissiveIntensity = 0.35 + st.flash * 1.2;
  crown.getWorldPosition(v3); crownLight.position.set(v3.x + 0.95, v3.y + crownTop + 0.25, v3.z + 0.6);
  crownLight.intensity = 6 + st.flash * 40;
  sparkles.forEach(s => {
    const k = Math.max(0, Math.sin(t * 2.4 + s.userData.phase)) ** 6;
    s.material.opacity = c >= 0.99 ? k + st.flash : 0; s.scale.setScalar(0.25 + k * 0.4 + st.flash * 0.5);
    s.material.rotation = t * 0.6;
  });
  tips.forEach((g, i) => { g.rotation.y = t * 1.5 + i; });

  // onda de choque + burst
  shock.scale.setScalar(0.2 + st.shock * 5.5);
  shock.material.opacity = st.shock > 0 ? (1 - st.shock) * 0.9 : 0;
  burst.material.opacity = st.shock > 0 ? (1 - st.shock) : 0;
  if (st.shock > 0) {
    crown.getWorldPosition(v3); const yb = v3.y + crownTop * 0.7, k = st.shock;
    for (let i = 0; i < BURST; i++) {
      const v = bVel[i];
      bPos.set([v3.x + 0.95 + v.x * k, yb + v.y * k - 2.2 * k * k, v.z * k], i * 3);
    }
    bGeo.attributes.position.needsUpdate = true;
  }
  bloom.strength = 0.5 + st.flash * 0.6;

  // HUD e halo
  hud.rotation.z = t * 0.18;
  hud.material.opacity = 0.35 + st.hud * 0.65;
  halo.material.opacity = 0.45 + st.hud * 0.4 + Math.sin(t * 1.3) * 0.08;
  halo.rotation.z = -t * 0.1;

  // iPhones flutuando
  phones.forEach((ph, i) => {
    const d = ph.userData, k = Math.min(1, Math.max(0, st.phones * 1.35 - i * 0.07));
    const e = 1 - (1 - k) ** 3;
    ph.position.set(
      THREE.MathUtils.lerp(d.from.x, d.p[0], e),
      THREE.MathUtils.lerp(d.from.y, d.p[1], e) + Math.sin(t * 0.9 + d.phase) * 0.12,
      THREE.MathUtils.lerp(d.from.z, d.p[2], e));
    ph.rotation.set(d.r[0] + Math.sin(t * 0.7 + d.phase) * 0.08, d.r[1] + (1 - e) * 3 + Math.sin(t * 0.45 + d.phase) * 0.35, d.r[2]);
  });

  // partículas subindo
  for (let i = 0; i < PCOUNT; i++) { const y = (pPos[i * 3 + 1] + pSpd[i] / 60) % 9; pPos[i * 3 + 1] = y; }
  pGeo.attributes.position.needsUpdate = true;

  composer.render();
}
function loop() { render(); requestAnimationFrame(loop); }
window.__render = render;

/* ---------------- Telas dos iPhones (canvas 2D) ---------------- */
function island(g, w) { g.fillStyle = '#000'; rr(g, w / 2 - 78, 30, 156, 44, 22); g.fill(); }
function statusBar(g, w, color = '#fff') {
  g.fillStyle = color; g.font = '600 26px Inter'; g.textBaseline = 'middle'; g.fillText('10:08', 58, 52);
  [0, 1, 2, 3].forEach(i => { g.fillRect(w - 150 + i * 9, 62 - i * 5, 6, 6 + i * 5); });
  g.strokeStyle = color; g.lineWidth = 2; rr(g, w - 104, 40, 46, 24, 7); g.stroke(); g.fillRect(w - 100, 44, 32, 16);
}
function aurora(g, w, h, a, b, base) {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  [[w * 0.2, h * 0.25, a], [w * 0.85, h * 0.55, b], [w * 0.3, h * 0.85, a]].forEach(([x, y, c]) => {
    const r = g.createRadialGradient(x, y, 0, x, y, w * 0.8); r.addColorStop(0, c); r.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  });
}
function screenLock(g, w, h) {
  aurora(g, w, h, 'rgba(139,92,246,0.95)', 'rgba(62,230,181,0.6)', '#120e24');
  island(g, w); statusBar(g, w);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.textAlign = 'center'; g.font = '500 30px Inter'; g.fillText('terça-feira, 8 de dezembro', w / 2, 190);
  g.fillStyle = '#fff'; g.font = '700 210px "Bricolage Grotesque"'; g.fillText('10:08', w / 2, 330);
  // notificação
  g.fillStyle = 'rgba(255,255,255,0.18)'; rr(g, 34, 900, w - 68, 150, 36); g.fill();
  g.fillStyle = '#0a0816'; rr(g, 60, 928, 92, 92, 22); g.fill(); drawCrownGlyph(g, 106, 980, 30, '#ffc23d');
  g.textAlign = 'left'; g.fillStyle = '#fff'; g.font = '600 30px Inter'; g.fillText('Bless Multimarcas', 172, 950);
  g.font = '500 27px Inter'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('Seu novo iPhone chegou.', 172, 995);
  g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, w / 2 - 70, h - 34, 140, 8, 4); g.fill();
}
function screenLion(g, w, h, img) {
  const r = g.createLinearGradient(0, 0, 0, h); r.addColorStop(0, '#3b3167'); r.addColorStop(0.55, '#8b5cf6'); r.addColorStop(1, '#1a1238');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  island(g, w); statusBar(g, w);
  g.drawImage(img, 40, 330, w - 80, w - 80);
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 92px "Bricolage Grotesque"'; g.fillText('BLESS', w / 2, 980);
  g.font = '600 28px Inter'; g.fillStyle = '#d4ff3a'; g.fillText('M U L T I M A R C A S', w / 2, 1045);
  g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, w / 2 - 70, h - 34, 140, 8, 4); g.fill();
}
function screenApps(g, w, h) {
  aurora(g, w, h, 'rgba(212,255,58,0.75)', 'rgba(139,92,246,0.95)', '#1a1238');
  island(g, w); statusBar(g, w);
  const cols = ['#8b5cf6', '#d4ff3a', '#3ee6b5', '#ffc23d', '#f5f3ff', '#ff5d8f', '#3b3167', '#5ac8fa'];
  let n = 0;
  for (let row = 0; row < 5; row++) for (let col = 0; col < 4; col++) {
    const x = 52 + col * 128, y = 140 + row * 150;
    g.fillStyle = cols[(n++ * 3) % cols.length]; rr(g, x, y, 100, 100, 26); g.fill();
    g.fillStyle = 'rgba(10,8,22,.55)'; g.beginPath();
    if ((row + col) % 3 === 0) g.arc(x + 50, y + 50, 22, 0, 7); else if ((row + col) % 3 === 1) rr(g, x + 28, y + 28, 44, 44, 10); else { g.moveTo(x + 50, y + 26); g.lineTo(x + 76, y + 72); g.lineTo(x + 24, y + 72); }
    g.fill();
  }
  g.fillStyle = 'rgba(255,255,255,.22)'; rr(g, 30, h - 190, w - 60, 140, 46); g.fill();
  for (let i = 0; i < 4; i++) { g.fillStyle = cols[i * 2]; rr(g, 64 + i * 128, h - 170, 100, 100, 26); g.fill(); }
}
function screenCrown(g, w, h) {
  const r = g.createRadialGradient(w / 2, h * 0.4, 0, w / 2, h * 0.4, h * 0.7); r.addColorStop(0, '#3a2a10'); r.addColorStop(1, '#07060e');
  g.fillStyle = r; g.fillRect(0, 0, w, h); island(g, w); statusBar(g, w);
  drawCrownGlyph(g, w / 2, 470, 170, '#ffc23d');
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = 'italic 400 84px "Instrument Serif"'; g.fillText('O rei da', w / 2, 760);
  g.font = '800 80px "Bricolage Grotesque"'; g.fillStyle = '#ffc23d'; g.fillText('tecnologia', w / 2, 850);
  g.fillStyle = 'rgba(255,255,255,.8)'; rr(g, w / 2 - 70, h - 34, 140, 8, 4); g.fill();
}
function drawCrownGlyph(g, cx, cy, s, color) {
  g.fillStyle = color; g.beginPath();
  g.moveTo(cx - s, cy + s * 0.6); g.lineTo(cx - s, cy - s * 0.6); g.lineTo(cx - s * 0.45, cy - s * 0.05);
  g.lineTo(cx, cy - s * 0.75); g.lineTo(cx + s * 0.45, cy - s * 0.05); g.lineTo(cx + s, cy - s * 0.6); g.lineTo(cx + s, cy + s * 0.6); g.closePath(); g.fill();
}

/* ---------------- Texturas procedurais ---------------- */
function drawHud(g, w, h) {
  const c = w / 2; g.translate(c, c);
  const ring = (r, lw, col, dash = []) => { g.setLineDash(dash); g.strokeStyle = col; g.lineWidth = lw; g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.stroke(); };
  ring(c * 0.62, 3, 'rgba(139,92,246,0.9)');
  ring(c * 0.68, 2, 'rgba(212,255,58,0.7)', [30, 14]);
  ring(c * 0.8, 1.5, 'rgba(245,243,255,0.45)', [2, 9]);
  ring(c * 0.93, 4, 'rgba(139,92,246,0.5)', [120, 40, 20, 40]);
  g.setLineDash([]);
  for (let i = 0; i < 120; i++) { const a = (i / 120) * Math.PI * 2, r1 = c * 0.84, r2 = r1 + (i % 10 === 0 ? 26 : 10); g.strokeStyle = i % 10 === 0 ? 'rgba(212,255,58,.8)' : 'rgba(245,243,255,.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2); g.stroke(); }
  g.fillStyle = 'rgba(245,243,255,0.75)'; g.font = '600 26px Inter'; g.textAlign = 'center';
  const txt = 'BLESS MULTIMARCAS  •  TECNOLOGIA  •  IPHONE  •  ';
  const full = (txt + txt).split('');
  full.forEach((ch, i) => { const a = (i / full.length) * Math.PI * 2; g.save(); g.rotate(a); g.translate(0, -c * 0.74); g.fillText(ch, 0, 0); g.restore(); });
}
function drawCircuit(g, w, h) {
  seed = 99;
  for (let i = 0; i < 70; i++) {
    let x = rnd() * w, y = rnd() * h; g.strokeStyle = rnd() > 0.75 ? 'rgba(212,255,58,0.35)' : 'rgba(139,92,246,0.45)'; g.lineWidth = 1.5;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 4; s++) { if (s % 2) x += (rnd() - 0.5) * 220; else y += (rnd() - 0.5) * 140; g.lineTo(x, y); }
    g.stroke(); g.fillStyle = g.strokeStyle; g.beginPath(); g.arc(x, y, 3.5, 0, 7); g.fill();
  }
  const fade = g.createLinearGradient(0, 0, 0, h); fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.5, 'rgba(0,0,0,0)'); fade.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = fade; g.fillRect(0, 0, w, h);
  const side = g.createLinearGradient(0, 0, w, 0); side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.3, 'rgba(0,0,0,0)'); side.addColorStop(0.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)');
  g.fillStyle = side; g.fillRect(0, 0, w, h);
}

/* ---------------- utilitários ---------------- */
function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

init();
