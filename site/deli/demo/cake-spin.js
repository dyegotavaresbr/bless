/* Bolo vulcão: giro 360° renderizado no Blender (Cycles), 48 quadros por sabor. */
(() => {
  const box = document.getElementById('cake3d');
  if (!box) return;
  const N = 48;
  const SRC = (f, i) => `/deli/demo/img/cake/${f}/${String(i).padStart(2, '0')}.webp`;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const cv = document.createElement('canvas');
  const ctx = cv.getContext('2d');
  box.appendChild(cv);

  const cache = {};
  const shadow = new Image();
  shadow.onload = () => { drawn = -1; };
  shadow.src = '/deli/demo/img/cake/shadow.webp';
  let flavor = document.querySelector('[data-flavor][aria-pressed="true"]')?.dataset.flavor || 'ninho-morango';
  let pos = 0, vel = reduce ? 0 : 0.12, drag = null, visible = true, last = 0, drawn = -1, pop = 1;

  function load(f) {
    if (cache[f]) return cache[f];
    const set = cache[f] = { imgs: new Array(N), ready: 0 };
    const order = [];
    for (let s = 0; s < N; s++) order.push(s % 2 ? N - Math.ceil(s / 2) : s / 2); // 0,47,1,46…
    // quadro 0 primeiro, depois de 6 em 6, depois o resto
    const seq = [...new Set([0, ...[...Array(N / 6)].map((_, k) => k * 6), ...order])];
    seq.forEach(i => {
      const im = new Image();
      im.decoding = 'async';
      im.onload = () => { set.imgs[i] = im; set.ready++; if (f === flavor) { box.classList.add('on'); drawn = -1; } };
      im.src = SRC(f, i);
    });
    return set;
  }

  function nearest(set, i) {
    for (let d = 0; d < N; d++) {
      const a = set.imgs[(i + d) % N] || set.imgs[(i - d + N) % N];
      if (a) return a;
    }
    return null;
  }

  const pick = document.querySelector('.pick');
  let area = { y: 0, h: 1 };
  function size() {
    const r = box.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    // área livre: do topo do palco até o painel de sabores, quando ele fica por cima
    const pr = pick && pick.getBoundingClientRect();
    const bottom = pr && pr.top > r.top && pr.top < r.bottom ? pr.top - r.top : r.height;
    area = { y: 0, h: bottom * dpr };
    drawn = -1;
  }

  function draw() {
    const i = ((Math.round(pos) % N) + N) % N;
    const key = i + pop;
    if (key === drawn) return;
    const im = nearest(cache[flavor], i);
    if (!im) return;
    drawn = key;
    // o bolo ocupa ~70% do quadro na altura; deixa espaço para a dica no topo
    const s = Math.min(cv.width * 1.02, area.h * 1.22) * pop;
    const x = (cv.width - s) / 2, y = area.y + (area.h - s) / 2 + area.h * 0.03;
    ctx.clearRect(0, 0, cv.width, cv.height);
    if (shadow.complete && shadow.naturalWidth) ctx.drawImage(shadow, x, y, s, s);
    ctx.drawImage(im, x, y, s, s);
  }

  function tick(t) {
    const dt = Math.min(50, t - (last || t)) / 16.7; last = t;
    if (!drag) {
      const idle = reduce ? 0 : 0.12;
      vel += (idle - vel) * 0.04 * dt;
      pos += vel * dt;
    }
    if (pop < 1) pop = Math.min(1, pop + 0.035 * dt);
    draw();
    if (visible) requestAnimationFrame(tick); else last = 0;
  }

  box.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, p: pos, t: performance.now(), lx: e.clientX };
    box.setPointerCapture(e.pointerId); box.classList.add('grab');
  });
  box.addEventListener('pointermove', e => {
    if (!drag) return;
    const k = N / Math.max(320, box.clientWidth * 1.3);
    const now = performance.now();
    pos = drag.p - (e.clientX - drag.x) * k;
    vel = -(e.clientX - drag.lx) * k / Math.max(1, (now - drag.t) / 16.7);
    drag.lx = e.clientX; drag.t = now;
  });
  const end = () => { if (!drag) return; drag = null; box.classList.remove('grab'); vel = Math.max(-2, Math.min(2, vel)); };
  box.addEventListener('pointerup', end);
  box.addEventListener('pointercancel', end);

  document.querySelectorAll('[data-flavor]').forEach(b => b.addEventListener('click', () => {
    document.querySelectorAll('[data-flavor]').forEach(x => x.setAttribute('aria-pressed', x === b));
    if (b.dataset.flavor !== flavor) {
      flavor = b.dataset.flavor;
      load(flavor);
      if (!reduce) { pop = 0.86; vel = 0.9; }
      drawn = -1;
    }
    document.dispatchEvent(new CustomEvent('pn:flavor', { detail: flavor }));
  }));

  new ResizeObserver(size).observe(box);
  new IntersectionObserver(([e]) => {
    const was = visible; visible = e.isIntersecting;
    if (visible && !was) requestAnimationFrame(tick);
  }).observe(box);

  size();
  load(flavor);
  // os outros sabores só baixam quando a pessoa chega perto dos botões
  document.querySelectorAll('[data-flavor]').forEach(b => ['pointerenter', 'focus', 'touchstart'].forEach(ev =>
    b.addEventListener(ev, () => load(b.dataset.flavor), { once: true, passive: true })));
  requestAnimationFrame(tick);
})();
