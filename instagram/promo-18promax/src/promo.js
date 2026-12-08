// Bless Multimarcas — arte promocional iPhone 18 Pro Max 256GB (bordô e preto)
// Three.js renderiza os aparelhos em 3D; Motion (window.Motion) faz toda a coreografia.
// Formatos: feed 1080x1350 (padrão) ou story/reel 1080x1920 (?story).
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const { animate, stagger } = window.Motion;
const params = new URLSearchParams(location.search);
const RECORD = params.has('record');
const STORY = params.has('story');
const W = 1080, H = STORY ? 1920 : 1350;

const C = { bordo: 0x7a1f35, bordo2: 0xb8324f, vinho: 0x3a0d18, ouro: 0xffc23d, lima: 0xd4ff3a, branco: 0xf7f3f4 };

let seed = 11;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;

/* ---------------- Renderer / cena ---------------- */
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: RECORD });
renderer.setPixelRatio(RECORD ? 1 : Math.min(devicePixelRatio, 2));
renderer.setSize(W, H, false);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x12060b, 10, 22);

// enquadramento: aparelhos na metade direita (feed) ou no centro-direita (story)
const FRAME = STORY
  ? { fov: 30, cam: [0, 2.0, 10.2], target: [0.2, 1.1, 0] }
  : { fov: 28, cam: [0, 2.0, 9.4], target: [0, 1.55, 0] };
const camera = new THREE.PerspectiveCamera(FRAME.fov, W / H, 0.1, 100);
const camBase = new THREE.Vector3(...FRAME.cam);
const camTarget = new THREE.Vector3(...FRAME.target);

scene.background = canvasTexture(64, 512, (g, w, h) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#050307'); gr.addColorStop(0.45, '#14070d'); gr.addColorStop(0.62, '#1f0a13'); gr.addColorStop(1, '#12060b');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
});

/* ---------------- Estúdio de reflexo (softboxes) ---------------- */
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x050305);
  const panel = (w, h, color, k, pos, look) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(...pos); m.lookAt(...look); env.add(m);
  };
  panel(12, 3, 0xffffff, 5, [0, 9, 3], [0, 0, 0]);          // softbox de cima
  panel(2.2, 10, 0xffffff, 5.5, [-8, 2, 4], [0, 1, 0]);     // tira branca lateral
  panel(3, 10, C.bordo2, 5, [9, 2, 1], [0, 1, 0]);          // lateral bordô
  panel(3, 10, C.bordo2, 3, [-9, 2, -5], [0, 1, 0]);
  panel(6, 2, 0xffd9a0, 3, [3, 4, 9], [0, 1, 0]);           // quente frontal
  [0xffffff, C.bordo2, 0xffe6ee, 0xffffff, C.bordo2].forEach((col, i) => {
    const a = -0.7 + i * 0.35;
    panel(0.8, 7, col, col === C.bordo2 ? 2.6 : 1.4, [Math.sin(a) * 10, 1.5, Math.cos(a) * 10], [0, 1.5, 0]);
  });
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
}

scene.add(new THREE.HemisphereLight(0xffd6e0, 0x0a0406, 0.5));
const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(-3, 7, 6); scene.add(key);
const rimR = new THREE.PointLight(0xff8aa0, 30, 9); rimR.position.set(3.4, 3.0, -0.6); scene.add(rimR);
const rimW = new THREE.PointLight(0xffffff, 34, 8); rimW.position.set(-2.8, 3.2, -2); scene.add(rimW);
const sweepLight = new THREE.PointLight(0xffffff, 0, 5); scene.add(sweepLight);
const fillL = new THREE.SpotLight(0xffffff, 30, 12, 0.45, 0.7); fillL.position.set(-3.5, 3.5, 3); scene.add(fillL); scene.add(fillL.target);

/* ---------------- Chão espelhado ---------------- */
const mirror = new Reflector(new THREE.CircleGeometry(30, 64), { textureWidth: W * 0.5, textureHeight: H * 0.5, color: 0x3a2a30 });
mirror.rotation.x = -Math.PI / 2; scene.add(mirror);
const veil = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshBasicMaterial({
  transparent: true, depthWrite: false,
  map: canvasTexture(1024, 1024, (g, w, h) => {
    g.strokeStyle = 'rgba(184,50,79,0.35)'; g.lineWidth = 1.1;
    for (let i = 0; i <= 80; i++) { const p = (i / 80) * w; g.beginPath(); g.moveTo(p, 0); g.lineTo(p, h); g.stroke(); g.beginPath(); g.moveTo(0, p); g.lineTo(w, p); g.stroke(); }
    const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    r.addColorStop(0, 'rgba(10,4,6,0.1)'); r.addColorStop(0.15, 'rgba(10,4,6,0.45)'); r.addColorStop(0.3, 'rgba(14,5,9,0.93)'); r.addColorStop(1, 'rgba(18,6,11,1)');
    g.fillStyle = r; g.fillRect(0, 0, w, h);
  }),
}));
veil.rotation.x = -Math.PI / 2; veil.position.y = 0.004; scene.add(veil);

/* ---------------- Efeitos: halo, anéis de luz, feixes, faíscas ---------------- */
const PH_X = STORY ? 0.7 : 0.75; // centro do grupo de aparelhos
const glowTex = canvasTexture(512, 512, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(220,70,100,0.75)'); r.addColorStop(0.3, 'rgba(150,30,60,0.3)'); r.addColorStop(1, 'rgba(120,20,45,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const halo = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
halo.position.set(PH_X, 1.9, -2.5); scene.add(halo);

// anéis de luz girando atrás dos aparelhos
const ringTex = canvasTexture(1024, 1024, (g, w) => {
  const c = w / 2;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,214,224,0.9)'; g.lineWidth = 5;
  g.beginPath(); g.arc(c, c, c * 0.9, -0.4, 1.9); g.stroke();
  g.strokeStyle = 'rgba(184,50,79,0.95)'; g.lineWidth = 9;
  g.beginPath(); g.arc(c, c, c * 0.9, 2.3, 3.9); g.stroke();
  g.strokeStyle = 'rgba(255,194,61,0.8)'; g.lineWidth = 3;
  g.beginPath(); g.arc(c, c, c * 0.8, 4.1, 5.6); g.stroke();
  g.setLineDash([6, 18]); g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2;
  g.beginPath(); g.arc(c, c, c * 0.97, 0, 7); g.stroke();
});
const rings = [0, 1].map(i => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.2 - i * 1.1, 5.2 - i * 1.1), new THREE.MeshBasicMaterial({ map: ringTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
  m.position.set(PH_X, 1.85, -1.6 - i * 0.3); scene.add(m); return m;
});

// feixe anamórfico (flare horizontal) no momento do impacto
const streakTex = canvasTexture(1024, 64, (g, w, h) => {
  const r = g.createLinearGradient(0, 0, w, 0);
  r.addColorStop(0, 'rgba(255,120,150,0)'); r.addColorStop(0.5, 'rgba(255,240,245,1)'); r.addColorStop(1, 'rgba(255,120,150,0)');
  g.fillStyle = r; g.fillRect(0, h / 2 - 3, w, 6);
  const v = g.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(0.5, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,1)');
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = v; g.fillRect(0, 0, w, h);
});
const streaks = [0, 1].map(i => {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(9, 0.35), new THREE.MeshBasicMaterial({ map: streakTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
  m.position.set(PH_X, 1.6 + i * 0.9, 1.2); m.rotation.z = i ? 0.04 : -0.03; scene.add(m); return m;
});

// onda de choque no chão
const shock = new THREE.Mesh(new THREE.RingGeometry(0.97, 1, 96), new THREE.MeshBasicMaterial({
  color: new THREE.Color(C.bordo2).multiplyScalar(3), transparent: true, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
}));
shock.rotation.x = -Math.PI / 2; shock.position.set(PH_X, 0.02, 0); scene.add(shock);

// faíscas e brasas subindo
const dotTex = canvasTexture(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const PCOUNT = 220;
const pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(PCOUNT * 3), pCol = new Float32Array(PCOUNT * 3), pSpd = new Float32Array(PCOUNT);
const pal = [new THREE.Color(C.bordo2), new THREE.Color(0xff8aa2), new THREE.Color(C.ouro), new THREE.Color(0xffffff)];
for (let i = 0; i < PCOUNT; i++) {
  pPos.set([(rnd() - 0.5) * 9, rnd() * 7, -4 + rnd() * 5.5], i * 3);
  const c = pal[Math.floor(rnd() * pal.length)].clone().multiplyScalar(0.8 + rnd() * 1.4); pCol.set([c.r, c.g, c.b], i * 3);
  pSpd[i] = 0.15 + rnd() * 0.5;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3)); pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.045, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
scene.add(particles);

// explosão de faíscas no impacto
const BURST = 120, bGeo = new THREE.BufferGeometry(), bPos = new Float32Array(BURST * 3), bVel = [];
for (let i = 0; i < BURST; i++) { const a = rnd() * Math.PI * 2, s = 1 + rnd() * 2.6; bVel.push(new THREE.Vector3(Math.cos(a) * s, 0.6 + rnd() * 2.6, Math.sin(a) * s * 0.5)); }
bGeo.setAttribute('position', new THREE.BufferAttribute(bPos, 3));
const burst = new THREE.Points(bGeo, new THREE.PointsMaterial({ size: 0.06, map: dotTex, color: new THREE.Color(0xff9ab0).multiplyScalar(2.4), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
scene.add(burst);

/* ---------------- iPhone 18 Pro Max ---------------- */
// Unibody de alumínio, platô de câmera de ponta a ponta, 3 câmeras + flash/LiDAR, janela de vidro fosco.
const FINISH = {
  bordo: { body: 0x5c1626, glass: 0x5a1828, edge: 0x7a2236, ring: 0x9a3a50, logo: 0xc06078 },
  preto: { body: 0x2c2c31, glass: 0x34343a, edge: 0x3e3e45, ring: 0x6a6a72, logo: 0x8a8a92 },
};
const M = { w: 0.79, h: 1.62, r: 0.15, d: 0.068 };

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function planeFromShape(shape, w, h) {
  const g = new THREE.ShapeGeometry(shape, 16), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
  return g;
}
const extrudeRR = (w, h, r, d, bevel = 0.012) => new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r), {
  depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 5, curveSegments: 16,
}).translate(0, 0, -d / 2);

const ringDark = new THREE.MeshPhysicalMaterial({ color: 0x111114, metalness: 0.6, roughness: 0.3 });
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x020205, metalness: 0.3, roughness: 0.02, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.9, envMapIntensity: 2 });
const glintMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55, toneMapped: false });
const flashMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.3, emissive: 0x2a2210 });
const alu = (c, rough = 0.32) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.8, roughness: rough, clearcoat: 0.25, clearcoatRoughness: 0.4, envMapIntensity: 0.9 });

function lens(parent, x, y, z, rm, r = 0.078) {
  const outer = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.04, 0.034, 48).rotateX(Math.PI / 2), rm); outer.position.set(x, y, z); parent.add(outer);
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.036, 48).rotateX(Math.PI / 2), ringDark); inner.position.set(x, y, z + 0.001); parent.add(inner);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.62, 48), glassMat); gl.position.set(x, y, z + 0.0185); parent.add(gl);
  const glint = new THREE.Mesh(new THREE.CircleGeometry(r * 0.14, 20), glintMat); glint.position.set(x - r * 0.22, y + r * 0.22, z + 0.019); parent.add(glint);
}
function makePhone(finish, screenTex) {
  const { w, h, r, d } = M, f = FINISH[finish], g = new THREE.Group();
  g.add(new THREE.Mesh(extrudeRR(w, h, r, d), alu(f.edge, 0.26)));
  const screen = new THREE.Mesh(planeFromShape(roundedRect(w - 0.04, h - 0.04, r - 0.02), w - 0.04, h - 0.04), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0xc8c8c8 }));
  screen.position.z = d / 2 + 0.013; g.add(screen);
  // botões laterais: ação + volume (esq.), lateral + Controle da Câmera (dir.)
  const btn = (x, y, len) => { const b = new THREE.Mesh(new THREE.BoxGeometry(0.014, len, 0.026), alu(f.edge, 0.22)); b.position.set(x, y, 0); g.add(b); };
  btn(-w / 2 - 0.004, h * 0.3, 0.07); btn(-w / 2 - 0.004, h * 0.17, 0.13); btn(-w / 2 - 0.004, h * 0.06, 0.13);
  btn(w / 2 + 0.004, h * 0.13, 0.2); btn(w / 2 + 0.003, -h * 0.12, 0.12);
  // traseira
  const back = new THREE.Group(); back.rotation.y = Math.PI; back.position.z = -d / 2 - 0.012; g.add(back);
  const glassH = h * 0.64;
  const glass = new THREE.Mesh(planeFromShape(roundedRect(w - 0.11, glassH, r - 0.06), w - 0.11, glassH),
    new THREE.MeshPhysicalMaterial({ color: f.glass, metalness: 0.15, roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.5, envMapIntensity: 0.65 }));
  glass.position.set(0, -h / 2 + glassH / 2 + 0.065, 0.001); back.add(glass);
  // platô de câmera de ponta a ponta
  const plH = h * 0.27, plY = h / 2 - plH / 2 - 0.02;
  const plateau = new THREE.Mesh(extrudeRR(w - 0.03, plH, 0.11, 0.03, 0.01), alu(f.body, 0.3));
  plateau.position.set(0, plY, 0.015); back.add(plateau);
  const z = 0.034, lx = -w / 2 + 0.16, rm = new THREE.MeshPhysicalMaterial({ color: f.ring, metalness: 1, roughness: 0.18 });
  lens(back, lx, plY + 0.095, z, rm); lens(back, lx, plY - 0.095, z, rm); lens(back, lx + 0.165, plY, z, rm);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.032, 28), flashMat); fl.position.set(w / 2 - 0.13, plY + 0.07, z); back.add(fl);
  const lidar = new THREE.Mesh(new THREE.CircleGeometry(0.028, 28), glassMat); lidar.position.set(w / 2 - 0.13, plY - 0.07, z); back.add(lidar);
  const mic = new THREE.Mesh(new THREE.CircleGeometry(0.008, 12), ringDark); mic.position.set(w / 2 - 0.13, plY, z); back.add(mic);
  // logo da Apple espelhado no centro do vidro
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshPhysicalMaterial({
    color: f.logo, metalness: 1, roughness: 0.12, alphaMap: appleTex, transparent: true, envMapIntensity: 1.4,
  }));
  logo.position.set(0, -0.07, 0.004); back.add(logo);
  return g;
}


/* ---------------- Natal: logo da maçã, gorro, pisca-pisca, neve e bolas ---------------- */
// silhueta da maçã desenhada em canvas (vira alphaMap do adesivo metálico)
const appleTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 512; const g = cv.getContext('2d');
  g.fillStyle = '#000'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff';
  g.beginPath(); g.moveTo(256, 168);
  g.bezierCurveTo(300, 138, 382, 128, 420, 180); g.bezierCurveTo(462, 238, 452, 336, 424, 392);
  g.bezierCurveTo(400, 440, 372, 470, 338, 470); g.bezierCurveTo(304, 470, 290, 456, 256, 456);
  g.bezierCurveTo(222, 456, 208, 470, 174, 470); g.bezierCurveTo(140, 470, 112, 440, 88, 392);
  g.bezierCurveTo(60, 336, 50, 238, 92, 180); g.bezierCurveTo(130, 128, 212, 138, 256, 168); g.fill();
  g.fillStyle = '#000'; g.beginPath(); g.arc(478, 262, 74, 0, 7); g.fill();          // mordida
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(252, 150);
  g.bezierCurveTo(250, 98, 288, 56, 338, 46); g.bezierCurveTo(340, 98, 302, 144, 252, 150); g.fill(); // folha
  const t = new THREE.CanvasTexture(cv); return t;
})();

// gorro de Papai Noel (filho do aparelho: acompanha o giro)
function santaHat() {
  const hat = new THREE.Group();
  const red = new THREE.MeshPhysicalMaterial({ color: 0xb3122a, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xff6a7a), sheenRoughness: 0.5 });
  const fur = new THREE.MeshPhysicalMaterial({ color: 0xc9c3bd, roughness: 1, sheen: 0.6, sheenColor: new THREE.Color(0xd8d4d0), sheenRoughness: 0.9, envMapIntensity: 0.5 });
  // cone com a ponta caída (vértices curvados)
  const pts = []; for (let i = 0; i <= 24; i++) { const y = i / 24; pts.push(new THREE.Vector2(0.2 * (1 - y) ** 0.9 + 0.004, y * 0.5)); }
  const cone = new THREE.LatheGeometry(pts, 40), p = cone.attributes.position;
  for (let i = 0; i < p.count; i++) { const y = p.getY(i) / 0.5; p.setX(i, p.getX(i) + y ** 2.2 * 0.26); p.setY(i, p.getY(i) * (1 - y ** 3 * 0.35)); }
  cone.computeVertexNormals();
  hat.add(new THREE.Mesh(cone, red));
  const brim = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.055, 20, 48).rotateX(Math.PI / 2), fur); hat.add(brim);
  const pom = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 3), fur); pom.position.set(0.26, 0.33, 0); hat.add(pom);
  // encaixado no canto de cima, inclinado
  hat.position.set(0.17, M.h / 2 + 0.02, 0); hat.rotation.set(0.1, Math.PI * 0.85, -0.42);
  return hat;
}

// pisca-pisca preso à câmera (fica sempre no topo do quadro)
const bulbs = [], lights = [];
{
  const D = 3, hh = D * Math.tan(THREE.MathUtils.degToRad(FRAME.fov / 2)), hw = hh * W / H;
  const cols = [0xff2a3d, 0xffc23d, 0x2bd86a, 0xfff4e0, 0x3aa0ff, 0xff7a2a];
  const glowT = canvasTexture(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, 'rgba(255,255,255,.9)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
  [[-1.05, 1.05, 0.045, hh * 1.0, 0], [-1.05, 0.05, 0.03, hh * 0.965, 1], [-0.05, 1.05, 0.03, hh * 0.965, 2]].forEach(([a, b, sag, y0, k]) => {
    const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40, x = THREE.MathUtils.lerp(a, b, u) * hw; pts.push(new THREE.Vector3(x, y0 - Math.sin(u * Math.PI) * sag * hh * 2.2, -D)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 80, 0.0022, 6), new THREE.MeshStandardMaterial({ color: 0x0f2a18, roughness: 0.6 }));
    camera.add(wire); lights.push(wire);
    const n = 9 + (k === 0 ? 5 : 0);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, q = curve.getPoint(u);
      const c = new THREE.Color(cols[(i + k * 2) % cols.length]);
      const bulb = new THREE.Mesh(new THREE.CapsuleGeometry(0.006, 0.012, 4, 10), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
      bulb.position.set(q.x, q.y - 0.012, q.z); bulb.rotation.z = (i % 2 ? 0.25 : -0.25);
      const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowT, color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
      glow.scale.setScalar(0.06); bulb.add(glow);
      bulb.userData = { c, glow }; camera.add(bulb); bulbs.push(bulb); lights.push(bulb);
    }
  });
  scene.add(camera);
}

// neve
const SNOW = 260, sGeo = new THREE.BufferGeometry(), sPos = new Float32Array(SNOW * 3), sSpd = new Float32Array(SNOW);
for (let i = 0; i < SNOW; i++) { sPos.set([(rnd() - 0.5) * 10, rnd() * 7, -3 + rnd() * 6], i * 3); sSpd[i] = 0.25 + rnd() * 0.45; }
sGeo.setAttribute('position', new THREE.BufferAttribute(sPos, 3));
const snow = new THREE.Points(sGeo, new THREE.PointsMaterial({ size: 0.05, map: dotTex, color: 0xffffff, transparent: true, depthWrite: false, opacity: 0 }));
scene.add(snow);

// bolas de Natal (bordô e dourada) flutuando
const balls = [[0x7a1f35, [PH_X + 1.35, 0.75, 0.9], 0.2], [0xd9a336, [PH_X - 1.15, 0.55, 1.1], 0.15], [0x1c1c20, [PH_X + 1.55, 3.4, -1.2], 0.13]].map(([c, p, r]) => {
  const g = new THREE.Group();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 48, 32), new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.9, roughness: 0.12, clearcoat: 1, envMapIntensity: 1.6 })));
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.22, r * 0.25, r * 0.22, 20), new THREE.MeshPhysicalMaterial({ color: 0xd9b25a, metalness: 1, roughness: 0.25 }));
  cap.position.y = r * 1.02; g.add(cap);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(r * 0.1, r * 0.025, 8, 20), cap.material); loop.position.y = r * 1.2; g.add(loop);
  g.userData.p = p; scene.add(g); return g;
});

/* ---------------- Pós-processamento ---------------- */
const composer = new EffectComposer(renderer);
composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.45, 0.5, 0.86);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------------- Estado animado (Motion escreve aqui) ---------------- */
const st = { enter: 0, impact: 0, flash: 0, fx: 0, sweep: -1, xmas: 0 };
let phones = [];
let t0 = 0;

async function init() {
  await document.fonts.ready;
  const scr = canvasTexture(600, 1300, screenWall);
  const S = 1.42;
  // posição final [x,y,z], rotação final, de onde vem
  const layout = [
    { f: 'bordo', p: [PH_X + 0.52, 1.62 * S / 2 + 0.62, -0.8], r: [0.04, Math.PI - 0.5, -0.1], from: [PH_X + 5, 5, -2] },
    { f: 'preto', p: [PH_X - 0.38, 1.62 * S / 2 + 0.4, 0.3], r: [-0.02, Math.PI + 0.42, 0.13], from: [PH_X - 5, 5.5, 1] },
  ];
  fillL.target.position.set(PH_X - 0.38, 1.6, 0.3);
  phones = layout.map((L, i) => {
    const ph = makePhone(L.f, scr); ph.scale.setScalar(S);
    ph.userData = { ...L, phase: i * 2.1 };
    if (L.f === 'preto') ph.add(santaHat());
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
  animate('#fade', { opacity: [1, 0] }, { duration: 0.6, ease: 'easeOut' });
  animate(0, 1, { duration: 1.5, delay: 0.1, ease: [0.16, 1, 0.3, 1], onUpdate: set('enter') });       // aparelhos entram girando
  animate(0, 1, { duration: 1.3, delay: 1.25, ease: 'easeOut', onUpdate: set('impact') });             // onda de choque + faíscas
  animate(0, [0, 1, 0], { duration: 1.1, delay: 1.15, times: [0, 0.12, 1], ease: 'easeOut', onUpdate: set('flash') });
  animate(0, 1, { duration: 1.2, delay: 0.3, ease, onUpdate: set('fx') });
  animate(0, 1, { duration: 1.4, delay: 0.5, ease, onUpdate: set('xmas') });                           // pisca-pisca e neve
  animate(-1, 2, { duration: 1.8, delay: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut', onUpdate: set('sweep') }); // luz varrendo o metal

  animate('.logo', { opacity: [0, 1], y: [-20, 0] }, { delay: 0.3, duration: 0.7, ease });
  animate('.stamp > *', { opacity: [0, 1], scale: [0.6, 1] }, { delay: stagger(0.12, { startDelay: 1.3 }), type: 'spring', stiffness: 320, damping: 14 });
  animate('.title > *', { opacity: [0, 1], x: [-50, 0], filter: ['blur(10px)', 'blur(0px)'] }, { delay: stagger(0.1, { startDelay: 0.6 }), duration: 0.8, ease });
  animate('.por', { opacity: [0, 1], y: [20, 0] }, { delay: 1.6, duration: 0.6, ease });
  animate('.price', { opacity: [0, 1], scale: [0.7, 1], y: [30, 0] }, { delay: 1.75, type: 'spring', stiffness: 220, damping: 13 });
  animate('.parc', { opacity: [0, 1], y: [20, 0] }, { delay: 2.1, duration: 0.6, ease });
  animate('.badge', { opacity: [0, 1], y: [24, 0] }, { delay: stagger(0.1, { startDelay: 2.3 }), duration: 0.6, ease });
  animate('.foot > *', { opacity: [0, 1] }, { delay: stagger(0.15, { startDelay: 2.7 }), duration: 0.6 });
  animate('.cta', { scale: [0.85, 1] }, { delay: 2.85, type: 'spring', stiffness: 260, damping: 14 });
  animate('.price', { backgroundPosition: ['130% 0', '-30% 0'] }, { delay: 2.6, duration: 1.8, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut' });
  animate('.seal', { scale: [1, 1.06, 1] }, { delay: 3.2, duration: 1.2, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' });
}

/* ---------------- Render de cada quadro ---------------- */
function render() {
  const t = (performance.now() - t0) / 1000;
  camera.position.set(camBase.x + Math.sin(t * 0.3) * 0.25, camBase.y + Math.sin(t * 0.45) * 0.06, camBase.z - st.enter * 0.35);
  camera.lookAt(camTarget);

  phones.forEach((ph, i) => {
    const d = ph.userData, k = Math.min(1, Math.max(0, st.enter * 1.15 - i * 0.12)), e = 1 - (1 - k) ** 3;
    ph.position.set(
      THREE.MathUtils.lerp(d.from[0], d.p[0], e),
      THREE.MathUtils.lerp(d.from[1], d.p[1], e) + Math.sin(t * 0.8 + d.phase) * 0.05 * e,
      THREE.MathUtils.lerp(d.from[2], d.p[2], e));
    ph.rotation.set(d.r[0] + Math.sin(t * 0.6 + d.phase) * 0.03, d.r[1] + (1 - e) * 5 + Math.sin(t * 0.4 + d.phase) * 0.12, d.r[2] + (1 - e) * 0.6);
  });

  // luz varrendo os aparelhos da esquerda para a direita
  sweepLight.position.set(PH_X + st.sweep * 1.6, 2.4 + st.sweep * 0.3, 1.6);
  sweepLight.intensity = (st.sweep > -1 && st.sweep < 2 ? Math.sin(((st.sweep + 1) / 3) * Math.PI) : 0) * 18;

  const fx = st.fx;
  halo.material.opacity = fx * (0.65 + Math.sin(t * 1.3) * 0.1) + st.flash * 0.4;
  rings.forEach((m, i) => { m.material.opacity = fx * (0.5 - i * 0.15) + st.flash * 0.3; m.rotation.z = t * (i ? -0.35 : 0.22); m.scale.setScalar(0.85 + fx * 0.15); });
  streaks.forEach((m, i) => { m.material.opacity = st.flash * (1 - i * 0.4) + Math.max(0, Math.sin(t * 0.9 + i * 2)) ** 8 * 0.25 * fx; m.scale.x = 0.6 + st.flash * 0.6; });
  particles.material.opacity = fx * 0.85;

  shock.scale.setScalar(0.3 + st.impact * 5);
  shock.material.opacity = st.impact > 0 && st.impact < 1 ? (1 - st.impact) * 0.7 : 0;
  burst.material.opacity = st.impact > 0 && st.impact < 1 ? (1 - st.impact) * 0.9 : 0;
  if (st.impact > 0) {
    const k = st.impact;
    for (let i = 0; i < BURST; i++) { const v = bVel[i]; bPos.set([PH_X + v.x * k * 1.3, 0.2 + v.y * k * 1.4 - 2.2 * k * k, v.z * k], i * 3); }
    bGeo.attributes.position.needsUpdate = true;
  }
  bloom.strength = 0.45 + st.flash * 0.5;
  rimR.intensity = 30 + st.flash * 40;

  for (let i = 0; i < PCOUNT; i++) pPos[i * 3 + 1] = (pPos[i * 3 + 1] + pSpd[i] / 60) % 7;
  // Natal: neve caindo, pisca-pisca, bolas flutuando
  for (let i = 0; i < SNOW; i++) { let y = sPos[i * 3 + 1] - sSpd[i] / 60; if (y < 0) y += 7; sPos[i * 3 + 1] = y; sPos[i * 3] += Math.sin(t * 1.3 + i) * 0.0015; }
  sGeo.attributes.position.needsUpdate = true;
  snow.material.opacity = st.xmas * 0.9;
  bulbs.forEach((b, i) => { const k = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2.6 + i * 1.9)) ** 2; b.material.color.copy(b.userData.c).multiplyScalar((0.4 + k * 2.4) * st.xmas); b.userData.glow.material.opacity = k * 0.55 * st.xmas; });
  lights.forEach(l => { l.visible = st.xmas > 0.01; });
  balls.forEach((b, i) => { const d = b.userData; b.position.set(d.p[0], d.p[1] + Math.sin(t * 0.9 + i) * 0.06 + (1 - st.xmas) * 3, d.p[2]); b.rotation.y = t * 0.4 + i; });
  pGeo.attributes.position.needsUpdate = true;

  composer.render();
}
function loop() { render(); requestAnimationFrame(loop); }
window.__render = render;

/* ---------------- Tela (só aparece de relance no giro) ---------------- */
function screenWall(g, w, h) {
  const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, '#2a0a14'); r.addColorStop(0.5, '#8a2440'); r.addColorStop(1, '#14060a');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  g.fillStyle = '#000'; g.beginPath(); g.roundRect(w / 2 - 56, 30, 112, 38, 19); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '700 200px "Bricolage Grotesque"'; g.fillText('9:41', w / 2, 360);
}

/* ---------------- utilitários ---------------- */
function canvasTexture(w, h, draw) {
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}

init();
