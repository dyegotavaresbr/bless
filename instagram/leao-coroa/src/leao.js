// Bless Multimarcas — Leão 3D com coroa dourada (Reels Instagram 1080x1920)
// Three.js para a cena 3D, Motion (window.Motion) para toda a coreografia.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { Reflector } from 'three/addons/objects/Reflector.js';

const { animate, stagger } = window.Motion;
const W = 1080, H = 1920;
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

const camera = new THREE.PerspectiveCamera(40, W / H, 0.1, 100);
const camBase = new THREE.Vector3(0, 2.3, 11.2);
const camTarget = new THREE.Vector3(0, 1.0, 0);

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
const rimV = new THREE.PointLight(C.violeta, 35, 12); rimV.position.set(-3.5, 3, -2.5); scene.add(rimV);
const rimL = new THREE.PointLight(C.lima, 7, 8); rimL.position.set(3.5, 1.2, -2); scene.add(rimL);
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
halo.position.set(0, 2.1, -2.2); scene.add(halo);

/* ---------------- O leão (arte frontal com relevo 3D real) ---------------- */
// A arte do leão vira uma malha subdividida deslocada por um mapa de profundidade:
// ao balançar, focinho, coroa e juba têm parallax de verdade.
const lionRig = new THREE.Group(); scene.add(lionRig);
const lion = new THREE.Group(); lionRig.add(lion);
// Duas versões: corpo inteiro (padrão) ou só a cabeça (?cabeca)
const CABECA = location.search.includes('cabeca');
const ART = CABECA ? {
  img: 'img/leao-cabeca.webp', depth: 'img/leao-cabeca-profundidade.png', h: 3.3, y: 2.35, bob: 0.06,
  eyes: [0.389, 0.605, 0.611, 0.605], crown: [512, 170],
  stars: [[512, 40], [512, 180], [258, 195], [766, 195], [358, 245], [665, 245], [268, 140], [757, 130], [512, 1068]], big: [0, 1],
} : {
  img: 'img/leao-corpo.webp', depth: 'img/leao-corpo-profundidade.png', h: 3.65, y: 1.72, bob: 0,
  eyes: [0.4365, 0.756, 0.5635, 0.756], crown: [512, 120],
  stars: [[357, 80], [410, 55], [512, 20], [614, 55], [667, 80], [512, 110], [420, 175], [604, 175], [512, 232]], big: [2, 5],
};
const LH = ART.h, LW = LH * 1024 / 1280;
const LION_Y = ART.y; // corpo: patas no chão · cabeça: flutuando
const lionU = {
  map: { value: null }, depthMap: { value: null }, uRelief: { value: 0 }, uSweep: { value: -1 },
  uFlash: { value: 0 }, uEye: { value: 0 }, uAlpha: { value: 0 }, uRoar: { value: 0 },
};
const lionMat = new THREE.ShaderMaterial({
  uniforms: lionU, transparent: true, toneMapped: false,
  vertexShader: `
    uniform sampler2D depthMap; uniform float uRelief; varying vec2 vUv;
    void main() {
      vUv = uv; vec3 p = position; p.z += texture2D(depthMap, uv).r * uRelief;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
    }`,
  fragmentShader: `
    uniform sampler2D map; uniform float uSweep, uFlash, uEye, uAlpha, uRoar; varying vec2 vUv;
    // Rugido (só na versão cabeça): o queixo desce, o lábio sobe e aparece a boca com presas.
    // Tudo em pixels da arte 1024x1280; a boca fecha em y≈762, centro x=512.
    float tri(float x, float y, float cx, float y0, float len, float wid, float dir) {
      float r = (y - y0) * dir / len;                       // 0 na base → 1 na ponta
      float hw = wid * (1.0 - r);
      return step(0.0, r) * step(r, 1.0) * smoothstep(hw + 0.8, hw - 0.8, abs(x - cx));
    }
    vec4 roarSample(vec2 uv, out float mouth, out vec3 mcol) {
      mouth = 0.0; mcol = vec3(0.0);
      ${CABECA ? '' : 'return texture2D(map, uv);'}
      vec2 P = vec2(uv.x * 1024.0, (1.0 - uv.y) * 1280.0);
      float dx = (P.x - 512.0) / 88.0;
      float w = pow(max(0.0, 1.0 - dx * dx / 1.6), 1.3);    // abertura ao longo da boca
      float lip = 762.0 + 20.0 * min(dx * dx, 1.4);
      float D = uRoar * 105.0, L = uRoar * 18.0;
      float sy = P.y;
      if (P.y >= lip) sy = P.y - D * w * (1.0 - smoothstep(870.0, 1010.0, P.y));
      else sy = P.y + L * w * smoothstep(650.0, lip, P.y);
      bool inMouth = (P.y >= lip && sy < lip) || (P.y < lip && sy >= lip);
      if (inMouth && uRoar > 0.002) {
        float top = lip - L * w, bot = lip + D * w, h = max(bot - top, 1.0);
        float my = clamp((P.y - top) / h, 0.0, 1.0), mx = dx / 1.26;
        float dark = exp(-(mx * mx * 2.5 + (my - 0.4) * (my - 0.4) * 3.0));
        vec3 col = mix(vec3(0.36, 0.07, 0.08), vec3(0.03, 0.0, 0.01), dark);
        float tongue = smoothstep(1.0, 0.75, length(vec2(mx / 0.55, (my - 1.08) / 0.42)));
        col = mix(col, vec3(0.55, 0.2, 0.22) * (0.55 + 0.45 * my), tongue);
        // lábios/gengiva escuros nas bordas da abertura (sombra)
        float rim = smoothstep(9.0, 0.0, P.y - top) + smoothstep(7.0, 0.0, bot - P.y) * 0.8;
        col = mix(col, vec3(0.16, 0.03, 0.04), clamp(rim, 0.0, 1.0) * 0.85);
        col *= 1.0 - smoothstep(0.75, 1.0, abs(mx)) * 0.6;
        vec3 ivory = vec3(0.95, 0.91, 0.82);
        float fu = min(52.0, h * 0.62), fl = min(36.0, h * 0.42);
        float teeth = tri(P.x, P.y, 466.0, top, fu, 11.0, 1.0) + tri(P.x, P.y, 558.0, top, fu, 11.0, 1.0)
                    + tri(P.x, P.y, 476.0, bot, fl, 9.0, -1.0) + tri(P.x, P.y, 548.0, bot, fl, 9.0, -1.0);
        for (int i = 0; i < 4; i++) {                          // incisivos
          float cx = 494.0 + float(i) * 12.0;
          teeth += tri(P.x, P.y, cx, top, min(11.0, h * 0.2), 5.0, 1.0) + tri(P.x, P.y, cx, bot, min(8.0, h * 0.15), 5.0, -1.0);
        }
        teeth = clamp(teeth, 0.0, 1.0);
        col = mix(col, ivory * (0.7 + 0.3 * (1.0 - abs(my - 0.5) * 2.0)), teeth);
        mouth = 1.0; mcol = pow(col, vec3(2.2)) * 0.8;  // cores escritas em sRGB → linear
        return vec4(0.0);
      }
      return texture2D(map, vec2(uv.x, 1.0 - sy / 1280.0));
    }
    float spot(vec2 uv, vec2 c, float k) { vec2 d = (uv - c) * vec2(1.0, 1.25); return exp(-dot(d, d) * k); }
    void main() {
      float mouth; vec3 mcol;
      vec4 c = roarSample(vUv, mouth, mcol);
      if (mouth > 0.5) { gl_FragColor = vec4(mcol, uAlpha); 
#include <colorspace_fragment>
        return; }
      if (c.a < 0.03) discard;
      float l = max(c.r, max(c.g, c.b));
      // faixa de brilho diagonal correndo pelo metal
      float band = exp(-pow((vUv.x * 0.8 + (1.0 - vUv.y) * 0.6 - uSweep) * 6.0, 2.0));
      vec3 col = c.rgb * (0.8 + uFlash * 0.12) + band * pow(l, 2.4) * vec3(1.0, 0.93, 0.78) * 0.55;
      // olhos de ametista acendendo
      float eye = spot(vUv, vec2(${ART.eyes[0]}, ${ART.eyes[1]}), 6000.0) + spot(vUv, vec2(${ART.eyes[2]}, ${ART.eyes[3]}), 6000.0);
      col += eye * uEye * vec3(1.0, 0.62, 0.15) * 0.7; // olhos âmbar
      gl_FragColor = vec4(col, c.a * uAlpha);
      #include <colorspace_fragment>
    }`,
});
const lionMesh = new THREE.Mesh(new THREE.PlaneGeometry(LW, LH, 180, 225), lionMat);
lion.add(lionMesh);
lion.position.y = LION_Y;

// posição (px da arte 1024x1280) → coordenadas locais do leão
const px = (x, y, z = 0.25) => new THREE.Vector3((x / 1024 - 0.5) * LW, (0.5 - y / 1280) * LH, z);
const CROWN = px(ART.crown[0], ART.crown[1], 0.3);

// Brilhos (estrelas) nas joias da coroa
const starTex = canvasTexture(128, 128, (g, w) => {
  const c = w / 2, r = g.createRadialGradient(c, c, 0, c, c, c);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.15, 'rgba(255,236,190,0.9)'); r.addColorStop(1, 'rgba(255,210,120,0)');
  g.fillStyle = r; g.beginPath(); g.arc(c, c, c * 0.35, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,248,225,0.95)';
  g.beginPath(); g.moveTo(c, 0); g.lineTo(c + 4, c); g.lineTo(c, w); g.lineTo(c - 4, c); g.closePath(); g.fill();
  g.beginPath(); g.moveTo(0, c); g.lineTo(c, c - 4); g.lineTo(w, c); g.lineTo(c, c + 4); g.closePath(); g.fill();
});
const sparkles = ART.stars.map(([x, y], i) => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: starTex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, toneMapped: false, opacity: 0 }));
  s.position.copy(px(x, y, 0.35)); s.userData.phase = i * 1.37; s.userData.big = ART.big.includes(i);
  lion.add(s); return s;
});

/* ---------------- iPhones 18 Pro, 18 Pro Max e iPhone Duo ---------------- */
// 18 Pro / Pro Max: unibody de alumínio, platô de câmera de ponta a ponta, 3 câmeras + flash/LiDAR.
// Cores: Black, Silver, Glacier, Burgundy. Duo: dobrável estilo passaporte, titânio polido, Night Sky / Star White.
const FINISH = {
  black:    { body: 0x2b2b30, glass: 0x1f1f24 },
  silver:   { body: 0xd8dadf, glass: 0xe9ebee },
  glacier:  { body: 0xbfd3df, glass: 0xd6e4ec },
  burgundy: { body: 0x5a1a2a, glass: 0x4a1522 },
  nightsky: { body: 0x232a45, glass: 0x161b2e },
  starwhite:{ body: 0xe9e5dc, glass: 0xf2efe8 },
};
const MODEL = { pro: { w: 0.72, h: 1.48, r: 0.13 }, max: { w: 0.79, h: 1.62, r: 0.14 } };

function roundedRect(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); return s;
}
function planeFromShape(shape, w, h, u0 = 0, u1 = 1) {
  const g = new THREE.ShapeGeometry(shape, 12), p = g.attributes.position, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, u0 + (p.getX(i) / w + 0.5) * (u1 - u0), p.getY(i) / h + 0.5);
  return g;
}
const extrudeRR = (w, h, r, d, bevel = 0.01) => new THREE.ExtrudeGeometry(roundedRect(w - bevel * 2, h - bevel * 2, r), {
  depth: d, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 10,
}).translate(0, 0, -d / 2);

const lensRingMat = new THREE.MeshPhysicalMaterial({ color: 0x8d8d96, metalness: 1, roughness: 0.18 });
const lensGlassMat = new THREE.MeshPhysicalMaterial({ color: 0x04040a, metalness: 0.2, roughness: 0, clearcoat: 1, iridescence: 1, iridescenceIOR: 1.8, envMapIntensity: 1.6 });
const flashMat = new THREE.MeshPhysicalMaterial({ color: 0xf3ead2, roughness: 0.25, emissive: 0x332a10 });
const screenMat = tex => new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xbdbdbd });
const alu = c => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.75, roughness: 0.38, envMapIntensity: 0.75 });
function lens(parent, x, y, z, r = 0.068) {
  const ring = new THREE.Mesh(new THREE.CylinderGeometry(r, r * 1.05, 0.03, 40).rotateX(Math.PI / 2), lensRingMat);
  ring.position.set(x, y, z); parent.add(ring);
  const gl = new THREE.Mesh(new THREE.CircleGeometry(r * 0.72, 40), lensGlassMat); gl.position.set(x, y, z + 0.0155); parent.add(gl);
}

// 18 Pro / 18 Pro Max
function makeSlab(kind, finish, screenTex) {
  const { w, h, r } = MODEL[kind], f = FINISH[finish], d = 0.066, g = new THREE.Group();
  g.add(new THREE.Mesh(extrudeRR(w, h, r, d), alu(f.body)));
  const screen = new THREE.Mesh(planeFromShape(roundedRect(w - 0.04, h - 0.04, r - 0.02), w - 0.04, h - 0.04), screenMat(screenTex));
  screen.position.z = d / 2 + 0.011; g.add(screen);
  const back = new THREE.Group(); back.rotation.y = Math.PI; back.position.z = -d / 2 - 0.011; g.add(back);
  // janela de vidro na parte de baixo da traseira
  const glassH = h * 0.62;
  const glass = new THREE.Mesh(planeFromShape(roundedRect(w - 0.1, glassH, r - 0.05), w - 0.1, glassH),
    new THREE.MeshPhysicalMaterial({ color: f.glass, metalness: 0.15, roughness: 0.22, clearcoat: 1, envMapIntensity: 1 }));
  glass.position.set(0, -h / 2 + glassH / 2 + 0.06, 0.001); back.add(glass);
  // platô de câmera de ponta a ponta
  const plH = h * 0.27, plY = h / 2 - plH / 2 - 0.018;
  const plateau = new THREE.Mesh(extrudeRR(w - 0.03, plH, 0.1, 0.026, 0.008), alu(f.body));
  plateau.position.set(0, plY, 0.013); back.add(plateau);
  const z = 0.03, lx = -w / 2 + 0.15;
  lens(back, lx, plY + 0.085, z); lens(back, lx, plY - 0.085, z); lens(back, lx + 0.15, plY, z);
  const fl = new THREE.Mesh(new THREE.CircleGeometry(0.03, 24), flashMat); fl.position.set(w / 2 - 0.12, plY + 0.06, z); back.add(fl);
  const lidar = new THREE.Mesh(new THREE.CircleGeometry(0.026, 24), lensGlassMat); lidar.position.set(w / 2 - 0.12, plY - 0.06, z); back.add(lidar);
  return g;
}

// iPhone Duo: dois painéis passaporte com dobradiça; tela interna contínua
const DUO = { w: 0.7, h: 1.0, r: 0.1, d: 0.036 };
function makeDuo(finish, innerTex, coverTex) {
  const f = FINISH[finish], g = new THREE.Group();
  const frame = new THREE.MeshPhysicalMaterial({ color: f.body, metalness: 1, roughness: 0.07, envMapIntensity: 1.6 }); // titânio espelhado
  const panel = (side) => {
    const p = new THREE.Group();
    const body = new THREE.Mesh(extrudeRR(DUO.w, DUO.h, DUO.r, DUO.d, 0.008), frame);
    body.position.x = side * DUO.w / 2; p.add(body);
    const sw = DUO.w - 0.03, sh = DUO.h - 0.04;
    const inner = new THREE.Mesh(planeFromShape(roundedRect(sw, sh, DUO.r - 0.02), sw, sh, side < 0 ? 0 : 0.5, side < 0 ? 0.5 : 1), screenMat(innerTex));
    inner.position.set(side * DUO.w / 2, 0, DUO.d / 2 + 0.009); p.add(inner);
    const back = new THREE.Group(); back.rotation.y = Math.PI; back.position.set(side * DUO.w / 2, 0, -DUO.d / 2 - 0.009); p.add(back);
    if (side > 0) { // tela externa no painel direito
      const cv = new THREE.Mesh(planeFromShape(roundedRect(sw - 0.04, sh - 0.04, DUO.r - 0.03), sw - 0.04, sh - 0.04), screenMat(coverTex)); back.add(cv);
    } else { // vidro + duas câmeras no painel esquerdo
      back.add(new THREE.Mesh(planeFromShape(roundedRect(sw, sh, DUO.r - 0.02), sw, sh), new THREE.MeshPhysicalMaterial({ color: f.glass, metalness: 0.2, roughness: 0.15, clearcoat: 1 })));
      const pill = new THREE.Mesh(extrudeRR(0.17, 0.33, 0.08, 0.02, 0.006), frame); pill.position.set(-sw / 2 + 0.13, sh / 2 - 0.22, 0.012); back.add(pill);
      lens(back, -sw / 2 + 0.13, sh / 2 - 0.15, 0.03, 0.058); lens(back, -sw / 2 + 0.13, sh / 2 - 0.29, 0.03, 0.058);
    }
    return p;
  };
  const L = panel(-1), R = panel(1); g.add(L, R);
  g.userData.fold = a => { L.rotation.y = a / 2; R.rotation.y = -a / 2; }; // a = 0 aberto plano, π fechado
  return g;
}

/* ---------------- Partículas ---------------- */
const PCOUNT = 260;
const pGeo = new THREE.BufferGeometry();
const pPos = new Float32Array(PCOUNT * 3), pCol = new Float32Array(PCOUNT * 3), pSpd = new Float32Array(PCOUNT);
const pal = [new THREE.Color(C.violeta), new THREE.Color(C.lima), new THREE.Color(C.ouro), new THREE.Color(C.lavanda)];
for (let i = 0; i < PCOUNT; i++) {
  pPos.set([(rnd() - 0.5) * 16, rnd() * 9, (rnd() - 0.7) * 10], i * 3);
  const c = pal[(rnd() * pal.length) | 0]; pCol.set([c.r * 1.3, c.g * 1.3, c.b * 1.3], i * 3);
  pSpd[i] = 0.15 + rnd() * 0.45;
}
pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
const dotTex = canvasTexture(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.05, map: dotTex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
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
const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.3, 0.4, 0.93);
composer.addPass(bloom);
composer.addPass(new OutputPass());

/* ---------------- Estado animado (Motion escreve aqui) ---------------- */
const st = {
  intro: 0,      // 0→1 leão surge e ganha relevo
  shock: 0,      // 0→1 onda de choque da coroa
  flash: 0,      // pulso de luz da coroa
  eye: 0,        // olhos acendem
  sweep: -1,     // brilho correndo no metal
  phones: 0,     // 0→1 iPhones entram
  hud: 0,        // anel HUD acende
  roar0: 0, roar1: 0, // abertura da boca nos dois rugidos
  shock2: 0,     // onda de choque do segundo rugido
};

let phones = [];
let t0 = 0;

async function init() {
  await document.fonts.ready;
  const [lionImg, depthImg] = await Promise.all([loadImage(ART.img), loadImage(ART.depth)]);
  const tex = new THREE.Texture(lionImg); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; tex.needsUpdate = true;
  const dtex = new THREE.Texture(depthImg); dtex.needsUpdate = true;
  lionU.map.value = tex; lionU.depthMap.value = dtex;
  const screens = {
    lock: canvasTexture(600, 1300, screenLock), lion: canvasTexture(600, 1300, (g, w, h) => screenLion(g, w, h, lionImg)),
    apps: canvasTexture(600, 1300, screenApps), crown: canvasTexture(600, 1300, screenCrown),
    duo: canvasTexture(1400, 1000, (g, w, h) => screenDuo(g, w, h, lionImg)), cover: canvasTexture(600, 840, screenCover),
  };
  Object.values(screens).forEach(t => { t.anisotropy = 8; });

  // posição final, rotação, modelo, cor, tela (rotação y ≈ π mostra a traseira com as câmeras)
  const layout = [
    { p: [1.85, 3.2, -1.9], r: [0.08, -0.3, 0.06], mk: () => makeDuo('nightsky', screens.duo, screens.cover), fold: 0.75 },
    { p: [-2.1, 2.55, -1.8], r: [0.1, 0.5, 0.12], mk: () => makeSlab('max', 'burgundy', screens.lion) },
    { p: [-1.72, 1.0, 0.1], r: [-0.05, Math.PI - 0.7, -0.1], mk: () => makeSlab('pro', 'silver', screens.apps) },
    { p: [1.72, 1.0, 0.0], r: [-0.05, Math.PI + 0.7, 0.1], mk: () => makeSlab('max', 'glacier', screens.crown) },
    { p: [-1.25, 4.2, -6], r: [0.2, 0.3, 0.2], mk: () => makeDuo('starwhite', screens.duo, screens.cover), fold: Math.PI },
    { p: [1.5, 4.3, -6.5], r: [0.2, -0.35, -0.18], mk: () => makeSlab('pro', 'black', screens.lock) },
  ];
  phones = layout.map((L, i) => {
    const ph = L.mk();
    ph.userData = { ...ph.userData, ...L, fold: L.fold, foldFn: ph.userData.fold, phase: i * 1.7, from: new THREE.Vector3(L.p[0] * 2.4, L.p[1] + 4, L.p[2] - 3) };
    scene.add(ph); return ph;
  });

  const go = () => { t0 = performance.now(); choreograph(); };
  if (RECORD) { window.__go = go; window.__started = true; window.__st = st; }
  else { go(); loop(); }
}

/* ---------------- Coreografia (Motion) ---------------- */
function choreograph() {
  const set = k => v => { st[k] = v; };
  const ease = [0.2, 0.8, 0.2, 1];

  animate('#fade', { opacity: [1, 0] }, { duration: 0.9, ease: 'easeOut' });
  animate(0, 1, { duration: 1.6, ease, onUpdate: set('intro') });
  animate(0, 1, { duration: 1.6, delay: 0.25, ease, onUpdate: set('phones') });

  // Coroa acende: flash, onda de choque, olhos de ametista
  animate(0, 1, { duration: 1.4, delay: 1.9, ease: 'easeOut', onUpdate: set('shock') });
  animate(0, [0, 1, 0], { duration: 1.3, delay: 1.75, times: [0, 0.15, 1], ease: 'easeOut', onUpdate: set('flash') });
  animate(0, 1, { duration: 1.2, delay: 1.9, ease, onUpdate: set('hud') });
  animate(0, 1, { duration: 0.9, delay: 2.1, ease, onUpdate: set('eye') });
  // Rugidos: a boca abre rápido, segura tremendo e fecha (versão cabeça)
  // (cada animação escreve numa chave própria: animações com delay já escrevem o valor inicial)
  if (CABECA) [1.7, 6.2].forEach((d, i) => animate(0, [0, 1, 0.92, 1, 0], { duration: 1.6, delay: d, times: [0, 0.18, 0.5, 0.7, 1], ease: 'easeInOut', onUpdate: set('roar' + i) }));
  if (CABECA) animate(0, 1, { duration: 1.4, delay: 6.35, ease: 'easeOut', onUpdate: set('shock2') });
  // brilho varrendo o metal (repete)
  animate(-0.4, 1.8, { duration: 1.6, delay: 1.2, repeat: Infinity, repeatDelay: 1.6, ease: 'easeInOut', onUpdate: set('sweep') });

  // Textos
  animate('.eyebrow > *', { opacity: [0, 1], y: [-18, 0] }, { delay: stagger(0.08, { startDelay: 0.5 }), duration: 0.7, ease });
  animate('.word', { opacity: [0, 1], y: [70, 0], filter: ['blur(12px)', 'blur(0px)'] },
    { delay: stagger(0.09, { startDelay: 2.55 }), duration: 0.9, ease });
  animate('.sub', { opacity: [0, 1], y: [24, 0] }, { delay: 3.25, duration: 0.8, ease });
  animate('.cta', { opacity: [0, 1], scale: [0.85, 1] }, { delay: 3.85, type: 'spring', stiffness: 260, damping: 16 });
  // reflexo correndo no "Bless" dourado (loop)
  animate('.gold', { backgroundPosition: ['160% 0', '-60% 0'] }, { delay: 3.2, duration: 2.4, repeat: Infinity, repeatDelay: 1.2, ease: 'easeInOut' });
  animate('.chip', { opacity: [0, 1], x: [-30, 0] }, { delay: stagger(0.12, { startDelay: 3.5 }), duration: 0.7, ease });
}

/* ---------------- Render de cada quadro ---------------- */
const v3 = new THREE.Vector3();
function render() {
  const t = (performance.now() - t0) / 1000;

  // câmera: leve respiração
  camera.position.set(camBase.x + Math.sin(t * 0.35) * 0.35, camBase.y + Math.sin(t * 0.5) * 0.08, camBase.z - st.intro * 0.4);
  camera.lookAt(camTarget);

  // leão: surge de baixo, ganha relevo e balança (parallax real do relevo)
  const e = st.intro;
  lionRig.scale.setScalar(0.9 + e * 0.1);
  lionU.uAlpha.value = Math.min(1, e * 1.6);
  lionU.uRelief.value = 0.15 + e * 0.6;
  lion.rotation.y = (1 - e) * 0.5 + Math.sin(t * 0.6) * 0.16;
  lion.rotation.x = Math.sin(t * 0.45) * 0.025;
  lion.position.y = LION_Y + Math.sin(t * 0.9) * ART.bob;
  // rugido: boca treme, cabeça recua e cresce um pouco, câmera chacoalha
  const r = Math.max(st.roar0, st.roar1);
  lionU.uRoar.value = r * (1 + Math.sin(t * 55) * 0.04 * r);
  lion.rotation.x -= r * 0.07;
  lion.scale.setScalar(1 + r * 0.045);
  camera.position.x += Math.sin(t * 61) * 0.035 * r; camera.position.y += Math.sin(t * 47) * 0.03 * r;
  lionU.uSweep.value = st.sweep;
  lionU.uFlash.value = st.flash;
  lionU.uEye.value = st.eye * (0.75 + Math.sin(t * 2.2) * 0.25);

  // brilhos das joias
  sparkles.forEach(s => {
    const k = Math.max(0, Math.sin(t * 2.4 + s.userData.phase)) ** 6;
    const base = s.userData.big ? 0.4 : 0.22;
    s.material.opacity = Math.min(1, (k + st.flash)) * 0.55 * Math.min(1, e * 2);
    s.scale.setScalar(base * (0.5 + k * 0.8) + st.flash * 0.25);
    s.material.rotation = t * 0.6;
  });
  lion.localToWorld(v3.copy(CROWN));
  crownLight.position.set(v3.x, v3.y + 0.4, v3.z + 1);
  crownLight.intensity = 3 + st.flash * 15;

  // onda de choque no chão + explosão dourada saindo da coroa
  const sk = st.shock2 > 0 ? st.shock2 : st.shock;
  shock.scale.setScalar(0.2 + sk * 5.5);
  shock.material.opacity = sk > 0 ? (1 - sk) * 0.5 : 0;
  burst.material.opacity = sk > 0 ? (1 - sk) * 0.6 : 0;
  if (sk > 0) {
    const k = sk;
    for (let i = 0; i < BURST; i++) {
      const v = bVel[i];
      bPos.set([v3.x + v.x * k * 1.4, v3.y + v.y * k * 1.2 - 2.0 * k * k, v3.z + v.z * k], i * 3);
    }
    bGeo.attributes.position.needsUpdate = true;
  }
  bloom.strength = 0.3 + st.flash * 0.15;

  // HUD e halo
  hud.rotation.z = t * 0.18;
  hud.material.opacity = 0.35 + st.hud * 0.65;
  halo.material.opacity = 0.3 + st.hud * 0.25 + Math.sin(t * 1.3) * 0.05;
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
    if (d.fold !== undefined) d.foldFn(d.fold < 3 ? d.fold + Math.sin(t * 0.8 + d.phase) * 0.25 : d.fold); // Duo abre e fecha de leve
  });

  // partículas subindo
  for (let i = 0; i < PCOUNT; i++) { const y = (pPos[i * 3 + 1] + pSpd[i] / 60) % 9; pPos[i * 3 + 1] = y; }
  pGeo.attributes.position.needsUpdate = true;

  composer.render();
}
function loop() { render(); requestAnimationFrame(loop); }
window.__render = render;

/* ---------------- Telas dos iPhones (canvas 2D) ---------------- */
function island(g, w) { g.fillStyle = '#000'; rr(g, w / 2 - 56, 30, 112, 38, 19); g.fill(); }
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
  g.drawImage(img, 70, 200, w - 140, (w - 140) * 1.25);
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '800 92px "Bricolage Grotesque"'; g.fillText('BLESS', w / 2, 1000);
  g.font = '600 28px Inter'; g.fillStyle = '#d4ff3a'; g.fillText('M U L T I M A R C A S', w / 2, 1065);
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
function screenDuo(g, w, h, img) { // tela interna do iPhone Duo (aberta, paisagem)
  const r = g.createLinearGradient(0, 0, w, h); r.addColorStop(0, '#2a1a5c'); r.addColorStop(0.5, '#3b3167'); r.addColorStop(1, '#0a0816');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w * 0.27, h * 0.55, 0, w * 0.27, h * 0.55, h * 0.6); glow.addColorStop(0, 'rgba(139,92,246,.7)'); glow.addColorStop(1, 'rgba(139,92,246,0)');
  g.fillStyle = glow; g.fillRect(0, 0, w, h);
  g.drawImage(img, w * 0.27 - 330, 70, 660, 825);
  g.textAlign = 'left'; g.fillStyle = '#d4ff3a'; g.font = '600 34px Inter'; g.fillText('B L E S S   M U L T I M A R C A S', 760, 300);
  g.fillStyle = '#fff'; g.font = '800 96px "Bricolage Grotesque"'; g.fillText('iPhone Duo', 760, 420);
  g.font = 'italic 400 70px "Instrument Serif"'; g.fillStyle = '#ffc23d'; g.fillText('dobrável e de rei.', 760, 510);
  g.font = '500 34px Inter'; g.fillStyle = 'rgba(255,255,255,.8)'; g.fillText('18 Pro  ·  18 Pro Max  ·  Duo', 760, 600);
  g.fillStyle = '#d4ff3a'; rr(g, 760, 660, 300, 80, 40); g.fill();
  g.fillStyle = '#0a0816'; g.font = '700 34px "Bricolage Grotesque"'; g.fillText('Garanta o seu', 800, 712);
}
function screenCover(g, w, h) { // tela externa do Duo fechado
  aurora(g, w, h, 'rgba(62,230,181,0.6)', 'rgba(139,92,246,0.9)', '#120e24');
  g.fillStyle = '#000'; rr(g, w / 2 - 50, 24, 100, 32, 16); g.fill();
  g.textAlign = 'center'; g.fillStyle = '#fff'; g.font = '700 170px "Bricolage Grotesque"'; g.fillText('10:08', w / 2, 330);
  g.font = '500 30px Inter'; g.fillStyle = 'rgba(255,255,255,.85)'; g.fillText('terça-feira, 8 de dezembro', w / 2, 400);
  drawCrownGlyph(g, w / 2, 620, 60, '#ffc23d');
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
