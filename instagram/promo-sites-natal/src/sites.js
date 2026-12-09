// Bless Tecnologia — reel "Oferta de Natal": sites a partir de R$ 497 com hospedagem e domínio por 1 ano.
// Three.js renderiza dois iPhones com os sites Vivamariscal e BSI Serviços rolando nas telas;
// Motion (window.Motion) faz toda a coreografia. Formato: reel 1080x1920 (?story) ou feed 1080x1350.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const { animate, stagger } = window.Motion;
const params = new URLSearchParams(location.search);
const RECORD = params.has('record');
const STORY = params.has('story');
const W = 1080, H = STORY ? 1920 : 1350;

// paleta Bless Tecnologia (site/styles.css)
const C = { bordo: 0x3b3167, bordo2: 0x8b5cf6, vinho: 0x120e24, ouro: 0xffc23d, lima: 0xd4ff3a, branco: 0xf5f3ff };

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
scene.fog = new THREE.Fog(0x0e0a20, 10, 22);

// enquadramento: aparelhos na metade direita (feed) ou no centro-direita (story)
const FRAME = STORY
  ? { fov: 30, cam: [0, 2.0, 10.2], target: [0, 1.75, 0] }
  : { fov: 28, cam: [0, 2.0, 9.4], target: [0, 1.55, 0] };
const camera = new THREE.PerspectiveCamera(FRAME.fov, W / H, 0.1, 100);
const camBase = new THREE.Vector3(...FRAME.cam);
const camTarget = new THREE.Vector3(...FRAME.target);

// céu natalino pintado: estrelas, aurora, lua e vila com neve no horizonte (y≈870 no story)
const HZ = STORY ? 0.455 : 0.47; // altura do horizonte (fração da tela)
scene.background = canvasTexture(W, H, (g, w, h) => {
  const hz = h * HZ;
  const gr = g.createLinearGradient(0, 0, 0, hz + 60);
  gr.addColorStop(0, '#04021a'); gr.addColorStop(0.45, '#140b3c'); gr.addColorStop(0.8, '#2d1d68'); gr.addColorStop(1, '#4a3592');
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  // aurora
  g.save(); g.filter = 'blur(38px)'; g.lineCap = 'round';
  [['rgba(139,92,246,0.55)', 90, 0.16], ['rgba(212,255,58,0.22)', 50, 0.2], ['rgba(167,139,250,0.35)', 70, 0.27]].forEach(([c, lw, y]) => {
    g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.moveTo(-50, h * (y + 0.06));
    g.bezierCurveTo(w * 0.3, h * (y - 0.07), w * 0.6, h * (y + 0.1), w + 50, h * (y - 0.02)); g.stroke();
  });
  g.restore();
  // estrelas
  for (let i = 0; i < 420; i++) {
    const x = rnd() * w, y = rnd() ** 1.3 * hz * 0.95, r = 0.5 + rnd() ** 3 * 2.2;
    g.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.65})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  // lua
  const mx = w * 0.8, my = h * (STORY ? 0.245 : 0.27), mr = w * 0.105;
  let rg = g.createRadialGradient(mx, my, mr * 0.8, mx, my, mr * 3.4);
  rg.addColorStop(0, 'rgba(255,246,214,0.45)'); rg.addColorStop(0.35, 'rgba(200,180,255,0.14)'); rg.addColorStop(1, 'rgba(200,180,255,0)');
  g.fillStyle = rg; g.fillRect(0, 0, w, h);
  rg = g.createRadialGradient(mx - mr * 0.3, my - mr * 0.3, mr * 0.1, mx, my, mr);
  rg.addColorStop(0, '#fffdf2'); rg.addColorStop(0.7, '#f3ead0'); rg.addColorStop(1, '#ddd0ad');
  g.fillStyle = rg; g.beginPath(); g.arc(mx, my, mr, 0, 7); g.fill();
  g.fillStyle = 'rgba(170,150,120,0.22)';
  [[0.3, -0.2, 0.18], [-0.35, 0.25, 0.12], [0.1, 0.4, 0.09], [-0.2, -0.4, 0.07]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(mx + dx * mr, my + dy * mr, r * mr, 0, 7); g.fill(); });
  // morros com neve + pinheiros e casinhas iluminadas
  const hill = (base, amp, col, edge, k) => {
    g.fillStyle = col; g.beginPath(); g.moveTo(0, h);
    for (let x = 0; x <= w; x += 8) g.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(x / w * 5.3 + k) * Math.sin(x / w * 2.1 + k * 2)));
    g.lineTo(w, h); g.fill();
    g.strokeStyle = edge; g.lineWidth = 3; g.beginPath();
    for (let x = 0; x <= w; x += 8) g.lineTo(x, base - amp * (0.55 + 0.45 * Math.sin(x / w * 5.3 + k) * Math.sin(x / w * 2.1 + k * 2)));
    g.stroke();
    return x => base - amp * (0.55 + 0.45 * Math.sin(x / w * 5.3 + k) * Math.sin(x / w * 2.1 + k * 2));
  };
  const pine = (x, y, s, col) => { g.fillStyle = col; for (let i = 0; i < 3; i++) { g.beginPath(); g.moveTo(x, y - s * (1 - i * 0.28)); g.lineTo(x - s * (0.22 + i * 0.07), y - s * (0.45 - i * 0.22)); g.lineTo(x + s * (0.22 + i * 0.07), y - s * (0.45 - i * 0.22)); g.fill(); } };
  const house = (x, y, s) => {
    g.fillStyle = '#20174a'; g.fillRect(x - s / 2, y - s * 0.7, s, s * 0.7);
    g.fillStyle = '#e9e6ff'; g.beginPath(); g.moveTo(x - s * 0.62, y - s * 0.66); g.lineTo(x, y - s * 1.15); g.lineTo(x + s * 0.62, y - s * 0.66); g.fill();
    g.fillStyle = '#ffc95e'; g.shadowColor = '#ffb347'; g.shadowBlur = s * 0.6;
    g.fillRect(x - s * 0.3, y - s * 0.5, s * 0.18, s * 0.2); g.fillRect(x + s * 0.1, y - s * 0.5, s * 0.18, s * 0.2); g.shadowBlur = 0;
  };
  const hz0 = hz + 10;
  const h1 = hill(hz0 - 40, 120, '#24195a', 'rgba(200,190,255,0.5)', 1.2);
  for (let i = 0; i < 26; i++) { const x = rnd() * w; pine(x, h1(x) + 6, 26 + rnd() * 30, '#150e38'); }
  const h2 = hill(hz0 + 6, 70, '#3a2c7c', 'rgba(235,230,255,0.8)', 3.1);
  [0.12, 0.2, 0.33, 0.58, 0.69, 0.83, 0.92].forEach((u, i) => { const x = u * w; house(x, h2(x) + 12, 34 + (i % 3) * 8); });
  for (let i = 0; i < 18; i++) { const x = rnd() * w; pine(x, h2(x) + 10, 34 + rnd() * 34, '#1a1244'); }
  g.fillStyle = '#5a4aa0'; g.fillRect(0, hz0 + 6, w, h - hz0);
  // escurece o cenário para os aparelhos serem o destaque
  g.fillStyle = 'rgba(4,2,16,0.5)'; g.fillRect(0, 0, w, h);
  const vg = g.createRadialGradient(w / 2, h * 0.45, w * 0.3, w / 2, h * 0.45, h * 0.75); vg.addColorStop(0, 'rgba(4,2,16,0)'); vg.addColorStop(1, 'rgba(4,2,16,0.6)');
  g.fillStyle = vg; g.fillRect(0, 0, w, h);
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
  panel(6, 2, 0xe9e2ff, 3, [3, 4, 9], [0, 1, 0]);           // quente frontal
  [0xffffff, C.bordo2, 0xe9e2ff, C.lima, C.bordo2].forEach((col, i) => {
    const a = -0.7 + i * 0.35;
    panel(0.8, 7, col, col === C.bordo2 ? 2.6 : 1.4, [Math.sin(a) * 10, 1.5, Math.cos(a) * 10], [0, 1.5, 0]);
  });
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.02).texture;
}

const hemi = new THREE.HemisphereLight(0x9c85ff, 0x0a0816, 0.5); scene.add(hemi);
const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(-3, 7, 6); scene.add(key);
const rimR = new THREE.PointLight(0xa78bfa, 30, 9); rimR.position.set(3.4, 3.0, -0.6); scene.add(rimR);
const rimW = new THREE.PointLight(0xffffff, 34, 8); rimW.position.set(-2.8, 3.2, -2); scene.add(rimW);
const sweepLight = new THREE.PointLight(0xffffff, 0, 5); scene.add(sweepLight);
const fillL = new THREE.SpotLight(0xffffff, 30, 12, 0.45, 0.7); fillL.position.set(-3.5, 3.5, 3); scene.add(fillL); scene.add(fillL.target);

/* ---------------- Chão de neve + pinheiros decorados ---------------- */
scene.fog = new THREE.Fog(0x181236, 9, 26);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshStandardMaterial({ color: 0x55547e, roughness: 0.95 }));
ground.rotation.x = -Math.PI / 2; scene.add(ground);
// montinhos de neve
for (let i = 0; i < 14; i++) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), ground.material);
  const side = i % 2 ? 1 : -1; m.position.set(side * (1.2 + rnd() * 2.5), -0.05, -1 - rnd() * 8); m.scale.set(0.8 + rnd() * 1.4, 0.15 + rnd() * 0.25, 0.6 + rnd()); scene.add(m);
}
const treeLights = [];
function xmasTree(x, z, hgt) {
  const g = new THREE.Group(), green = new THREE.MeshStandardMaterial({ color: 0x0c3826, roughness: 0.8 });
  const snowM = new THREE.MeshStandardMaterial({ color: 0x8d90b0, roughness: 0.9 });
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.07 * hgt / 3, 0.1 * hgt / 3, 0.35, 12), new THREE.MeshStandardMaterial({ color: 0x3a2416 }));
  trunk.position.y = 0.17; g.add(trunk);
  const tiers = 5;
  for (let i = 0; i < tiers; i++) {
    const u = i / tiers, r = hgt * 0.3 * (1 - u * 0.78), th = hgt * 0.32, y = 0.3 + u * hgt * 0.72 + th / 2;
    const c = new THREE.Mesh(new THREE.ConeGeometry(r, th, 28, 1, true), green); c.position.y = y; g.add(c);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(r * 0.3, th * 0.28, 28), snowM); cap.position.y = y + th * 0.36; g.add(cap);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(r * 0.97, 0.014 * hgt / 3, 6, 40).rotateX(Math.PI / 2), snowM); rim.position.y = y - th / 2 + 0.01; g.add(rim);
  }
  // luzinhas em espiral
  const cols = [0xffc23d, 0xffe6a8, 0xff3048, 0xffc23d, 0xd4ff3a, 0x8b5cf6];
  const n = Math.round(hgt * 16);
  for (let i = 0; i < n; i++) {
    const u = i / n, y = 0.4 + u * hgt * 0.92, r = hgt * 0.3 * (1 - (y - 0.3) / (hgt * 1.05)) * 0.92 + 0.02, a = u * Math.PI * 2 * 5.5;
    const c = new THREE.Color(cols[i % cols.length]);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.028 * Math.max(1, hgt / 3.5), 8, 6), new THREE.MeshBasicMaterial({ color: c, toneMapped: false }));
    b.position.set(Math.cos(a) * r, y, Math.sin(a) * r); b.userData = { c, ph: rnd() * 6.28 }; g.add(b); treeLights.push(b);
  }
  // estrela no topo
  const sh = new THREE.Shape();
  for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 0.07 : 0.17; i ? sh.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : sh.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  const star = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffd36a).multiplyScalar(2.2), toneMapped: false }));
  star.scale.setScalar(hgt / 3.2); star.position.y = 0.3 + hgt * 1.02; g.add(star); g.userData.star = star;
  g.position.set(x, 0, z); scene.add(g); return g;
}
const trees = STORY
  ? [[-1.72, -2.4, 3.3], [1.85, -2.9, 3.6], [-2.95, -6, 4.6], [3.1, -6.5, 4.8], [-1.0, -9, 2.6], [0.9, -10.5, 3.0], [-4.5, -10, 4.2]].map(a => xmasTree(...a))
  : [[-2.4, -2.4, 3.3], [2.5, -3.2, 3.6], [-3.6, -6, 4.6], [3.8, -6.5, 4.8], [0.9, -10.5, 3.0]].map(a => xmasTree(...a));

// Papai Noel no trenó puxado por renas, em silhueta, cruzando a lua
const sleighTex = canvasTexture(1600, 420, (g, w, h) => {
  // rastro de brilho dourado atrás do trenó
  for (let i = 0; i < 260; i++) {
    const u = rnd(), x = 1060 + u * 520, y = 250 + Math.sin(u * 5) * 30 + (rnd() - 0.5) * (20 + u * 70), r = (1 - u) * 4 + 0.6;
    g.fillStyle = `rgba(255,${200 + rnd() * 50 | 0},${110 + rnd() * 80 | 0},${(1 - u) * 0.9})`; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  const ink = '#0a0720';
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // trenó
  g.lineWidth = 7; g.beginPath(); g.moveTo(1080, 300); g.lineTo(880, 300); g.quadraticCurveTo(840, 300, 845, 272); g.quadraticCurveTo(850, 255, 868, 262); g.stroke();
  g.lineWidth = 5; [[910, 300, 920, 270], [1040, 300, 1030, 270]].forEach(([a, b, c, d]) => { g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); });
  g.beginPath(); g.moveTo(890, 272); g.lineTo(1065, 272); g.quadraticCurveTo(1100, 260, 1095, 200); g.quadraticCurveTo(1090, 170, 1060, 175);
  g.lineTo(1050, 215); g.lineTo(930, 222); g.quadraticCurveTo(895, 225, 890, 250); g.closePath(); g.fill();
  // saco de presentes
  g.beginPath(); g.ellipse(1040, 175, 42, 50, -0.2, 0, 7); g.fill(); g.beginPath(); g.moveTo(1030, 128); g.lineTo(1045, 112); g.lineTo(1058, 130); g.fill();
  // Papai Noel
  g.beginPath(); g.ellipse(975, 192, 40, 42, 0, 0, 7); g.fill();
  g.beginPath(); g.arc(962, 140, 21, 0, 7); g.fill();
  g.beginPath(); g.moveTo(944, 132); g.quadraticCurveTo(965, 85, 1000, 98); g.lineTo(986, 124); g.closePath(); g.fill(); g.beginPath(); g.arc(1003, 100, 8, 0, 7); g.fill();
  g.lineWidth = 12; g.beginPath(); g.moveTo(950, 180); g.quadraticCurveTo(915, 190, 890, 200); g.stroke(); // braço com as rédeas
  // renas (4, em diagonal subindo para a esquerda)
  const deer = (x, y, s, p) => {
    g.save(); g.translate(x, y); g.scale(s, s);
    g.beginPath(); g.ellipse(0, 0, 50, 17, -0.08, 0, 7); g.fill();               // corpo
    g.beginPath(); g.moveTo(-38, -6); g.quadraticCurveTo(-58, -30, -62, -48); g.lineTo(-48, -52); g.quadraticCurveTo(-40, -28, -22, -10); g.fill(); // pescoço
    g.beginPath(); g.ellipse(-66, -52, 17, 9, -0.35, 0, 7); g.fill();           // cabeça
    g.beginPath(); g.moveTo(-50, -58); g.lineTo(-44, -66); g.lineTo(-54, -60); g.fill(); // orelha
    g.lineWidth = 3.5;                                                           // galhada
    [[-56, -60, -50, -92, [[-52, -76, -38, -84], [-51, -86, -60, -98]]], [-62, -60, -66, -92, [[-64, -76, -76, -82], [-65, -86, -56, -100]]]].forEach(([a, b, c, d, br]) => {
      g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(a - 2, (b + d) / 2, c, d); g.stroke();
      br.forEach(([e, f, k, l]) => { g.beginPath(); g.moveTo(e, f); g.lineTo(k, l); g.stroke(); });
    });
    g.lineWidth = 7;                                                             // pernas em galope
    const sw = Math.sin(p) * 0.25;
    [[-32, 6, -72, 10 + sw * 40, -88, 26], [-24, 8, -62, 24 - sw * 30, -66, 44], [34, 6, 70, 20 + sw * 30, 92, 26], [26, 8, 56, 30 - sw * 30, 70, 46]].forEach(([a, b, c, d, e, f]) => {
      g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.lineTo(e, f); g.stroke();
    });
    g.beginPath(); g.moveTo(48, -6); g.lineTo(62, -16); g.lineTo(54, 0); g.fill(); // rabo
    g.restore();
  };
  const D = [[720, 250], [530, 205], [340, 160], [150, 115]];
  g.lineWidth = 2.5; g.beginPath(); g.moveTo(890, 200); D.forEach(([x, y]) => g.lineTo(x - 30, y - 10)); g.stroke(); // rédeas
  D.forEach(([x, y], i) => deer(x, y, 0.95, i * 1.3));
  // nariz luminoso na rena da frente
  const nx = 150 - 0.95 * 82, ny = 115 - 0.95 * 48;
  const ng = g.createRadialGradient(nx, ny, 0, nx, ny, 26); ng.addColorStop(0, 'rgba(255,80,80,1)'); ng.addColorStop(0.3, 'rgba(255,60,60,0.6)'); ng.addColorStop(1, 'rgba(255,60,60,0)');
  g.fillStyle = ng; g.fillRect(nx - 30, ny - 30, 60, 60);
});
const sleigh = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 2.52), new THREE.MeshBasicMaterial({ map: sleighTex, transparent: true, depthWrite: false, fog: false }));
sleigh.position.set(12, 4.8, -14); scene.add(sleigh);

/* ---------------- Efeitos: halo, anéis de luz, feixes, faíscas ---------------- */
const PH_X = 0; // centro do grupo de aparelhos
const glowTex = canvasTexture(512, 512, (g, w, h) => {
  const r = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  r.addColorStop(0, 'rgba(160,120,255,0.7)'); r.addColorStop(0.3, 'rgba(139,92,246,0.28)'); r.addColorStop(1, 'rgba(139,92,246,0)');
  g.fillStyle = r; g.fillRect(0, 0, w, h);
});
const halo = new THREE.Mesh(new THREE.PlaneGeometry(8, 8), new THREE.MeshBasicMaterial({ map: glowTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0 }));
halo.position.set(PH_X, 1.9, -2.5); scene.add(halo);

// anéis de luz girando atrás dos aparelhos
const ringTex = canvasTexture(1024, 1024, (g, w) => {
  const c = w / 2;
  g.lineCap = 'round';
  g.strokeStyle = 'rgba(245,243,255,0.9)'; g.lineWidth = 5;
  g.beginPath(); g.arc(c, c, c * 0.9, -0.4, 1.9); g.stroke();
  g.strokeStyle = 'rgba(212,255,58,0.9)'; g.lineWidth = 8;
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
  r.addColorStop(0, 'rgba(160,120,255,0)'); r.addColorStop(0.5, 'rgba(245,243,255,1)'); r.addColorStop(1, 'rgba(160,120,255,0)');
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
  color: new THREE.Color(C.lima).multiplyScalar(2), transparent: true, opacity: 0, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
}));
shock.rotation.x = -Math.PI / 2; shock.position.set(PH_X, 0.02, 0); scene.add(shock);

// faíscas e brasas subindo
const dotTex = canvasTexture(64, 64, (g, w) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.3, 'rgba(255,255,255,.6)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
const PCOUNT = 220;
const pGeo = new THREE.BufferGeometry(), pPos = new Float32Array(PCOUNT * 3), pCol = new Float32Array(PCOUNT * 3), pSpd = new Float32Array(PCOUNT);
const pal = [new THREE.Color(C.bordo2), new THREE.Color(C.lima), new THREE.Color(C.ouro), new THREE.Color(0xffffff)];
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
const burst = new THREE.Points(bGeo, new THREE.PointsMaterial({ size: 0.06, map: dotTex, color: new THREE.Color(0xe6ff8a).multiplyScalar(2.2), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false }));
scene.add(burst);

/* ---------------- iPhone 18 Pro Max ---------------- */
// Unibody de alumínio, platô de câmera de ponta a ponta, 3 câmeras + flash/LiDAR, janela de vidro fosco.
const FINISH = {
  bordo: { body: 0x5c1626, glass: 0x5a1828, edge: 0x7a2236, ring: 0x9a3a50, logo: 0xc06078 },
  prata: { body: 0xd6d8dd, glass: 0xe4e6ea, edge: 0xc9ccd2, ring: 0xb0b3ba, logo: 0xf2f2f5 },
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
  const screen = new THREE.Mesh(planeFromShape(roundedRect(w - 0.04, h - 0.04, r - 0.02), w - 0.04, h - 0.04), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0xd8d8d8 }));
  screen.position.z = d / 2 + 0.013; g.add(screen);
  const isl = new THREE.Mesh(planeFromShape(roundedRect(0.2, 0.055, 0.0275), 0.2, 0.055), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  isl.position.set(0, h / 2 - 0.075, d / 2 + 0.0135); g.add(isl);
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
function santaHat(front = false) {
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
  if (front) { hat.scale.setScalar(0.8); hat.position.set(-0.22, M.h / 2 - 0.02, 0); hat.rotation.set(0.15, -0.3, 0.42); }
  else { hat.position.set(0.17, M.h / 2 + 0.02, 0); hat.rotation.set(0.1, Math.PI * 0.85, -0.42); }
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
const balls = [[0x8b5cf6, [1.75, 0.8, 0.9], 0.2], [0xd9a336, [-1.7, 0.6, 1.1], 0.16], [0xb8d832, [1.9, 3.5, -1.2], 0.13], [0xc0263a, [-1.95, 3.3, -0.9], 0.14]].map(([c, p, r]) => {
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


/* ---------------- MacBook Pro ---------------- */
// Origem na dobradiça: a base vai para a frente (+z), a tampa gira em torno do eixo x (st.lid abre).
const MB = { w: 2.3, d: 1.58, t: 0.045, lh: 1.5, lt: 0.022 };
const keysTex = canvasTexture(1024, 420, (g, w, h) => {
  g.fillStyle = '#0d0d10'; g.fillRect(0, 0, w, h);
  const rows = [14, 14, 14, 13, 12, 10], kh = h / 6.6;
  rows.forEach((n, r) => {
    const y = 8 + r * (kh + 4), kw = (w - 16 - (n - 1) * 6) / n;
    for (let i = 0; i < n; i++) {
      let x = 8 + i * (kw + 6), ww = kw;
      if (r === 5 && i === 4) { ww = kw * 4; }
      if (r === 5 && i > 4) { x += kw * 3 + 0; ww = kw * 0.62; x = 8 + 4 * (kw + 6) + kw * 4 + 6 + (i - 5) * (kw * 0.62 + 6); }
      g.fillStyle = '#1c1c22'; g.beginPath(); g.roundRect(x, y, ww, kh, 6); g.fill();
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(x + 3, y + 2, ww - 6, 2);
    }
  });
});
function makeMacbook(screenTex) {
  const { w, d, t, lh, lt } = MB, g = new THREE.Group(), silver = alu(0xc8cbd1, 0.3);
  const base = new THREE.Mesh(extrudeRR(w, d, 0.09, t, 0.01).rotateX(-Math.PI / 2), silver);
  base.position.set(0, -t / 2 - 0.01, d / 2); g.add(base);
  const kb = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.84, d * 0.42).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: keysTex, roughness: 0.6 }));
  kb.position.set(0, 0.002, d * 0.33); g.add(kb);
  const pad = new THREE.Mesh(planeFromShape(roundedRect(w * 0.4, d * 0.3, 0.04), w * 0.4, d * 0.3).rotateX(-Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: 0xb8bbc2, metalness: 0.6, roughness: 0.35, envMapIntensity: 0.8 }));
  pad.position.set(0, 0.002, d * 0.76); g.add(pad);
  // tampa
  const lid = new THREE.Group(); g.add(lid); g.userData.lid = lid;
  const shell = new THREE.Mesh(extrudeRR(w, lh, 0.09, lt, 0.008), silver); shell.position.set(0, lh / 2, -lt / 2 - 0.008); lid.add(shell);
  const bez = new THREE.Mesh(planeFromShape(roundedRect(w - 0.02, lh - 0.02, 0.085), w - 0.02, lh - 0.02), new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.1, clearcoat: 1, envMapIntensity: 1.2 }));
  bez.position.set(0, lh / 2, 0.003); lid.add(bez);
  const sw = w - 0.12, sh = lh - 0.15;
  const disp = new THREE.Mesh(new THREE.PlaneGeometry(sw, sh), new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false, color: 0xe2e2e2 }));
  disp.position.set(0, lh / 2 + 0.035, 0.005); lid.add(disp);
  const notch = new THREE.Mesh(planeFromShape(roundedRect(0.2, 0.05, 0.02), 0.2, 0.05), new THREE.MeshBasicMaterial({ color: 0x000000 }));
  notch.position.set(0, lh / 2 + 0.035 + sh / 2 - 0.02, 0.006); lid.add(notch);
  const logo = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshPhysicalMaterial({ color: 0xeeeeF2, metalness: 1, roughness: 0.1, alphaMap: appleTex, transparent: true, envMapIntensity: 1.5 }));
  logo.rotation.y = Math.PI; logo.position.set(0, lh / 2, -lt - 0.02); lid.add(logo);
  g.userData.screenAspect = sw / sh;
  return g;
}

/* ---------------- Estado animado (Motion escreve aqui) ---------------- */
const st = { lid: 0, enter: 0, impact: 0, flash: 0, fx: 0, sweep: -1, xmas: 0, scroll: 0 };
let phones = [], screens = [];
const tags = [...document.querySelectorAll('.site-tag')], v3 = new THREE.Vector3();
let t0 = 0;

async function init() {
  await document.fonts.ready;
  // telas: print da página inteira do site, rolando (repeat/offset no eixo v)
  const [viva, bsi] = await Promise.all([loadImage('img/site-vivamariscal-desktop.webp'), loadImage('img/site-bsi.webp')]);
  const siteTex = (img, aspect) => { const t = new THREE.Texture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.needsUpdate = true;
    const vis = (img.width / aspect) / img.height; t.repeat.set(1, vis); t.offset.set(0, 1 - vis); t.userData.vis = vis; return t; };
  const mbAspect = (MB.w - 0.12) / (MB.lh - 0.15);
  screens = [siteTex(viva, mbAspect), siteTex(bsi, (M.w - 0.04) / (M.h - 0.04))];
  // posição final [x,y,z], rotação final, de onde vem; tag = ponto (local) onde fica a etiqueta
  const layout = STORY ? [
    { kind: 'mac', tex: screens[0], s: 0.84, p: [-0.3, 1.5, -0.7], r: [0.17, 0.3, 0], from: [-4.5, -1.5, 1], spin: 1.1, tag: [0, -0.12, MB.d + 0.05] },
    { kind: 'phone', f: 'preto', tex: screens[1], s: 0.82, p: [0.86, 2.0, 0.7], r: [-0.03, -0.32, -0.04], from: [5, 5, -1], spin: 2 * Math.PI, hat: true, tag: [0, -M.h / 2 - 0.06, 0] },
  ] : [
    { kind: 'mac', tex: screens[0], s: 0.95, p: [0.2, 1.05, -0.75], r: [0.2, 0.3, 0], from: [-4.5, -1.5, 1], spin: 1.1, tag: [0, -0.12, MB.d + 0.05] },
    { kind: 'phone', f: 'preto', tex: screens[1], s: 0.8, p: [1.55, 1.6, 0.6], r: [-0.03, -0.34, -0.04], from: [5, 5, -1], spin: 2 * Math.PI, hat: true, tag: [0, -M.h / 2 - 0.06, 0] },
  ];
  fillL.target.position.set(0, 1.8, 0);
  phones = layout.map((L, i) => {
    const ph = L.kind === 'mac' ? makeMacbook(L.tex) : makePhone(L.f, L.tex); ph.scale.setScalar(L.s);
    ph.userData = { ...ph.userData, ...L, phase: i * 2.1 };
    if (L.hat) ph.add(santaHat(true));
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
  animate(0, 1, { duration: 1.4, delay: 0.5, ease, onUpdate: set('xmas') });
  animate(0, 1, { duration: 1.3, delay: 1.0, ease: [0.3, 0, 0.2, 1], onUpdate: set('lid') });                    // tampa do MacBook abre
  animate(0, 1, { duration: 5.6, delay: 2.3, ease: 'easeInOut', onUpdate: set('scroll') });                // sites rolando nas telas                           // pisca-pisca e neve
  animate(-1, 2, { duration: 1.8, delay: 1.6, repeat: Infinity, repeatDelay: 1.4, ease: 'easeInOut', onUpdate: set('sweep') }); // luz varrendo o metal

  animate('.brand', { opacity: [0, 1], y: [-20, 0] }, { delay: 0.3, duration: 0.7, ease });
  animate('.site-tag', { opacity: [0, 1], scale: [0.7, 1] }, { delay: stagger(0.15, { startDelay: 1.7 }), type: 'spring', stiffness: 300, damping: 16 });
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
    ph.rotation.set(d.r[0] + Math.sin(t * 0.6 + d.phase) * 0.02, d.r[1] + (1 - e) * d.spin + Math.sin(t * 0.4 + d.phase) * (d.kind === 'mac' ? 0.04 : 0.08), d.r[2] + (1 - e) * 0.6);
    if (d.lid) d.lid.rotation.x = THREE.MathUtils.lerp(Math.PI / 2, -0.22, st.lid);
  });

  camera.updateMatrixWorld();
  // rolagem dos sites (cada um percorre ~70% da página)
  screens.forEach(tx => { const vis = tx.userData.vis, max = (1 - vis) * 0.72; tx.offset.y = (1 - vis) - st.scroll * max; });
  // etiquetas HTML com o endereço, presas abaixo de cada aparelho
  phones.forEach((ph, i) => {
    if (!tags[i]) return;
    ph.updateMatrixWorld(); ph.localToWorld(v3.set(...ph.userData.tag)).project(camera);
    tags[i].style.transform = `translate(${(v3.x * 0.5 + 0.5) * W}px, ${(0.5 - v3.y * 0.5) * H}px) translate(-50%, 0)`;
  });
  // luz varrendo os aparelhos da esquerda para a direita
  sweepLight.position.set(PH_X + st.sweep * 1.6, 2.4 + st.sweep * 0.3, 1.6);
  sweepLight.intensity = (st.sweep > -1 && st.sweep < 2 ? Math.sin(((st.sweep + 1) / 3) * Math.PI) : 0) * 18;

  const fx = st.fx;
  halo.material.opacity = fx * (0.25 + Math.sin(t * 1.3) * 0.05) + st.flash * 0.4;
  rings.forEach((m, i) => { m.material.opacity = fx * (0.12 - i * 0.05) + st.flash * 0.3; m.rotation.z = t * (i ? -0.35 : 0.22); m.scale.setScalar(0.85 + fx * 0.15); });
  streaks.forEach((m, i) => { m.material.opacity = st.flash * (1 - i * 0.4) + Math.max(0, Math.sin(t * 0.9 + i * 2)) ** 8 * 0.06 * fx; m.scale.x = 0.6 + st.flash * 0.6; });
  particles.material.opacity = fx * 0.85;

  shock.scale.setScalar(0.3 + st.impact * 5);
  shock.material.opacity = st.impact > 0 && st.impact < 1 ? (1 - st.impact) * 0.7 : 0;
  burst.material.opacity = st.impact > 0 && st.impact < 1 ? (1 - st.impact) * 0.9 : 0;
  if (st.impact > 0) {
    const k = st.impact;
    for (let i = 0; i < BURST; i++) { const v = bVel[i]; bPos.set([PH_X + v.x * k * 1.3, 0.2 + v.y * k * 1.4 - 2.2 * k * k, v.z * k], i * 3); }
    bGeo.attributes.position.needsUpdate = true;
  }
  bloom.strength = 0.38 + st.flash * 0.5;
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
  // trenó cruzando o céu da direita para a esquerda (laço de 8 s), passando pela lua
  { const u = ((t - 1.11) % 8 + 8) % 8 / 8; sleigh.position.set(13 - u * 28, (STORY ? 3.85 : 3.45) + Math.sin(u * Math.PI) * 0.7 - u * 0.3 + Math.sin(t * 3) * 0.06, -14); sleigh.rotation.z = 0.06 + Math.cos(u * Math.PI) * 0.08; }
  treeLights.forEach(b => { const k = 0.45 + 0.55 * Math.max(0, Math.sin(t * 2.2 + b.userData.ph)) ** 2; b.material.color.copy(b.userData.c).multiplyScalar(0.35 + k * 1.5); });
  trees.forEach((tr, i) => { tr.userData.star.rotation.y = Math.sin(t * 0.8 + i) * 0.5; });

  composer.render();
}
function loop() { render(); requestAnimationFrame(loop); }
window.__render = render;

/* ---------------- Tela (só aparece de relance no giro) ---------------- */
function loadImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }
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
