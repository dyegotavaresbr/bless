// Número do WhatsApp da Bless (só dígitos, com DDI 55 e DDD). Troque aqui se mudar.
const WHATSAPP = '5584988840328';
const waLink = (msg) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(msg)}`;

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = matchMedia('(pointer: fine)').matches;
if (reduce) document.documentElement.classList.add('reduce');

/* ---------- Básico (funciona sem animações) ---------- */
$$('[data-wa]').forEach((el) => { el.href = waLink(el.dataset.wa); el.target = '_blank'; el.rel = 'noopener'; });
$('#ano').textContent = new Date().getFullYear();

const nav = $('.nav'), toggle = $('.nav__toggle');
const setMenu = (open) => {
  nav.classList.toggle('open', open);
  toggle.setAttribute('aria-expanded', String(open));
  document.documentElement.classList.toggle('nav-open', open);
  document.body.style.overflow = open ? 'hidden' : '';
  if (window.__lenis) open ? window.__lenis.stop() : window.__lenis.start();
  (window.__heroAnims || []).forEach((a) => (open ? a.pause() : a.play()));
};
toggle.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
$$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); toggle.focus(); } });

// Pulso e brilho dos botões só enquanto estão na tela
if ('IntersectionObserver' in window && !reduce) {
  const io = new IntersectionObserver((es) => es.forEach((en) => en.target.classList.toggle('is-live', en.isIntersecting)), { rootMargin: '60px' });
  $$('.btn').forEach((b) => io.observe(b));
}

// Faixa de clientes (duplicada para rolar sem emenda)
const logos = ['thermas_logo.webp', 'logo_sopudim.webp', 'tricks.webp', 'mgo.webp', 'solidariedade.webp', 'poupe.webp', 'fixe.png', 'engefixe.png', 'decora.png', 'f5.png', 'rnemd.png', 'ccom.png', 'meubox.png', 'bqmil.webp', 'logo_balcao.webp', 'logo_ellephant.webp', 'logo_hcm.webp', 'valeveneto.webp', 'milmares.webp', 'jpatricio.webp', 'blogdosaulo.webp', 'logo-3-1.webp'];
const track = $('#clientes');
[...logos, ...logos].forEach((f, i) => {
  const img = document.createElement('img');
  img.src = `img/clientes/${f}`; img.loading = 'lazy'; img.height = 40;
  img.alt = i < logos.length ? 'Logo de cliente da Bless' : '';
  if (i >= logos.length) img.setAttribute('aria-hidden', 'true');
  track.appendChild(img);
});

// Manifesto: cada palavra vira um span para acender ao rolar
const manifesto = $('[data-words]');
const splitWords = (el, make) => {
  const words = el.textContent.trim().split(/\s+/);
  el.textContent = '';
  words.forEach((w, i) => { if (i) el.append(' '); el.append(make(w)); });
};
splitWords(manifesto, (w) => Object.assign(document.createElement('span'), { className: 'w', textContent: w }));

// Cartões de segmento: índice para o empilhamento
$$('.scard').forEach((c, i) => c.style.setProperty('--i', i));

/* ---------- Orçamento em 4 etapas, enviado pelo WhatsApp ---------- */
const form = $('#form-orcamento');
const steps = $$('.step', form);
const bars = $$('.form__progress li', form);
const btnBack = $('#voltar'), btnNext = $('#avancar'), btnSend = $('#enviar');
let current = 0;
const val = (name) => (form.elements[name] && form.elements[name].value || '').trim();
const checked = (name) => $$(`input[name="${name}"]:checked`, form).map((i) => i.value);

function valid(i) {
  if (i === 0) return checked('servico').length > 0;
  if (i === 1) return val('segmento') !== '';
  if (i === 2) return checked('prazo').length > 0 && checked('investimento').length > 0;
  if (i === 3) return val('nome') !== '';
  return true;
}
function show(i, focus = true) {
  steps.forEach((s, k) => { s.hidden = k !== i; s.classList.toggle('enter', k === i && focus); $('.error', s).hidden = true; });
  bars.forEach((b, k) => b.classList.toggle('on', k <= i));
  btnBack.hidden = i === 0;
  btnNext.hidden = i === steps.length - 1;
  btnSend.hidden = i !== steps.length - 1;
  current = i;
  const first = $('input, select, textarea', steps[i]);
  if (first && focus) first.focus({ preventScroll: true });
}
function showError() {
  const err = $('.error', steps[current]);
  err.hidden = false;
  if (window.gsap && !reduce) gsap.fromTo(form, { x: -8 }, { x: 0, duration: .5, ease: 'elastic.out(1, .3)' });
}
btnNext.addEventListener('click', () => { if (!valid(current)) return showError(); show(current + 1); });
btnBack.addEventListener('click', () => show(current - 1));
form.addEventListener('submit', (e) => {
  e.preventDefault();
  if (!valid(current)) return showError();
  const linhas = [
    'Olá, Dyego! Quero um orçamento pelo site da Bless.',
    ' ',
    `*Nome:* ${val('nome')}`,
    val('empresa') && `*Empresa:* ${val('empresa')}`,
    val('cidade') && `*Cidade:* ${val('cidade')}`,
    `*Preciso de:* ${checked('servico').join(', ')}`,
    `*Segmento:* ${val('segmento')}`,
    val('tem_site') && `*Site atual:* ${val('tem_site')}`,
    `*Prazo:* ${checked('prazo')[0]}`,
    `*Investimento:* ${checked('investimento')[0]}`,
    val('mensagem') && `*Objetivo:* ${val('mensagem')}`,
  ].filter(Boolean);
  const url = waLink(linhas.join('\n'));
  const go = $('#abrir-wa');
  go.href = url;
  $('.form__done').hidden = false;
  try { window.open(url, '_blank', 'noopener'); } catch (err) { /* o botão acima resolve */ }
});
show(0, false);

/* ---------- Projetos sob medida: abas ---------- */
const ctabs = $$('.ctab');
if (ctabs.length) {
  const panels = ctabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));
  const ind = $('.ctabs__ind');
  const M = !reduce && window.Motion;
  const moveInd = (tab, instant) => {
    const box = { top: `${tab.offsetTop}px`, height: `${tab.offsetHeight}px` };
    if (M && !instant) M.animate(ind, box, { type: 'spring', bounce: .25, duration: .6 });
    else Object.assign(ind.style, box);
  };
  const select = (i, focus) => {
    const prevIdx = ctabs.findIndex((t) => t.classList.contains('is-on'));
    if (i === prevIdx) return;
    ctabs.forEach((t, k) => {
      const on = k === i;
      t.classList.toggle('is-on', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[k].hidden = !on;
    });
    if (focus) ctabs[i].focus();
    ctabs[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
    moveInd(ctabs[i]);
    if (M) {
      const p = panels[i], dir = i > prevIdx ? 1 : -1;
      M.animate($('img', p), { x: [60 * dir, 0], rotate: [4 * dir, 0], scale: [.9, 1], opacity: [0, 1] }, { type: 'spring', bounce: .3, duration: .8 });
      M.animate($$('.cpanel__body > *, .cpanel__list li', p), { y: [24, 0], opacity: [0, 1] }, { duration: .6, ease: [.16, 1, .3, 1], delay: M.stagger(.04) });
    }
  };
  ctabs.forEach((t, i) => {
    t.addEventListener('click', () => select(i));
    t.addEventListener('keydown', (e) => {
      const keys = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };
      if (e.key in keys) { e.preventDefault(); select((i + keys[e.key] + ctabs.length) % ctabs.length, true); }
      if (e.key === 'Home') { e.preventDefault(); select(0, true); }
      if (e.key === 'End') { e.preventDefault(); select(ctabs.length - 1, true); }
    });
  });
  const sync = () => moveInd(ctabs.find((t) => t.classList.contains('is-on')), true);
  sync();
  addEventListener('resize', sync);
  document.fonts && document.fonts.ready.then(sync);
}

/* ---------- Projetos no ar: galeria horizontal ---------- */
const rail = $('.work__rail');
if (rail) {
  const [prev, next] = $$('.work__btn');
  const barFill = $('.work__bar span');
  const step = () => (rail.querySelector('li')?.offsetWidth || 300) + (parseFloat(getComputedStyle(rail).columnGap) || 24);
  const update = () => {
    const max = rail.scrollWidth - rail.clientWidth;
    const p = max > 0 ? rail.scrollLeft / max : 1;
    barFill.style.setProperty('--p', Math.max(.08, p).toFixed(3));
    prev.disabled = rail.scrollLeft <= 4;
    next.disabled = rail.scrollLeft >= max - 4;
  };
  [prev, next].forEach((b) => b.addEventListener('click', () => {
    rail.scrollBy({ left: step() * +b.dataset.dir, behavior: reduce ? 'auto' : 'smooth' });
  }));
  rail.addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  rail.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    rail.scrollBy({ left: step() * (e.key === 'ArrowRight' ? 1 : -1), behavior: reduce ? 'auto' : 'smooth' });
  });
  // Arrastar com o mouse
  if (finePointer) {
    let down = false, moved = false, sx = 0, sl = 0;
    rail.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse') return;
      down = true; moved = false; sx = e.clientX; sl = rail.scrollLeft;
    });
    addEventListener('pointermove', (e) => {
      if (!down) return;
      const dx = e.clientX - sx;
      if (!moved && Math.abs(dx) > 6) { moved = true; rail.classList.add('is-drag'); }
      if (moved) rail.scrollLeft = sl - dx;
    });
    addEventListener('pointerup', () => {
      if (!down) return;
      down = false;
      if (!moved) return;
      rail.classList.toggle('is-drag', false);
      rail.scrollTo({ left: Math.round(rail.scrollLeft / step()) * step(), behavior: 'smooth' });
    });
    rail.addEventListener('click', (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
  }
  update();
}

/* ---------- Como trabalhamos: a linha se preenche ao rolar ---------- */
const stepsList = $('.steps__list');
if (stepsList) {
  const items = $$('li', stepsList);
  if (reduce) items.forEach((li) => li.classList.add('is-on'));
  else {
    let ticking = false;
    const paint = () => {
      ticking = false;
      const r = stepsList.getBoundingClientRect();
      const mark = innerHeight * .6;
      const fill = Math.min(1, Math.max(0, (mark - r.top - 22) / (r.height - 44)));
      stepsList.style.setProperty('--fill', fill.toFixed(3));
      items.forEach((li) => li.classList.toggle('is-on', li.getBoundingClientRect().top + 22 <= mark));
    };
    addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paint); } }, { passive: true });
    addEventListener('resize', paint);
    paint();
  }
}

// Brilho dos cartões de produto
$$('.pcard').forEach((c) => c.addEventListener('pointermove', (e) => {
  const r = c.getBoundingClientRect();
  c.style.setProperty('--px', `${e.clientX - r.left}px`);
  c.style.setProperty('--py', `${e.clientY - r.top}px`);
}));

/* ---------- Voltar ao topo ---------- */
const toTop = $('.to-top');
if (toTop) {
  let ticking = false;
  const paintTop = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    toTop.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    toTop.classList.toggle('is-on', scrollY > innerHeight * .8);
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(paintTop); } }, { passive: true });
  addEventListener('resize', paintTop);
  paintTop();
  toTop.addEventListener('click', () => {
    if (window.__lenis) window.__lenis.scrollTo(0, { duration: 1.6 });
    else scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    $('.brand').focus({ preventScroll: true });
  });
}

/* ---------- Menu vertical com pontos ---------- */
const dotLinks = $$('.dots a');
if (dotLinks.length) {
  const targets = dotLinks.map((a) => document.getElementById(a.dataset.dot)).filter(Boolean);
  const dotsNav = $('.dots');
  let tick = false, quiet = 0, lastId = '';
  // No celular, o nome da seção ativa aparece enquanto a pessoa rola e some logo depois
  const talk = () => {
    dotsNav.classList.add('is-talking');
    clearTimeout(quiet);
    quiet = setTimeout(() => dotsNav.classList.remove('is-talking'), 1600);
  };
  addEventListener('scroll', talk, { passive: true });
  const paintDots = () => {
    tick = false;
    const mid = innerHeight * .45;
    let cur = targets[0];
    targets.forEach((t) => { if (t.getBoundingClientRect().top <= mid) cur = t; });
    dotLinks.forEach((a) => {
      const on = a.dataset.dot === cur.id;
      if (on && cur.id !== lastId) { lastId = cur.id; talk(); }
      a.classList.toggle('is-on', on);
      if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(paintDots); } }, { passive: true });
  addEventListener('resize', paintDots);
  paintDots();
}

/* ---------- Primeira dobra com Motion ---------- */
const loader = $('.loader');
if (reduce || !window.Motion) loader && loader.remove();
else initHero(window.Motion);

function initHero({ animate, stagger, scroll, inView }) {
  const out = [.16, 1, .3, 1];
  const small = matchMedia('(max-width: 860px)').matches;
  const hero = $('.hero');
  const stage = $('.hero__stage');
  const line = $('.hero__line');
  splitWords(line, (w) => {
    const outer = Object.assign(document.createElement('span'), { className: 'hw' });
    outer.append(Object.assign(document.createElement('span'), { className: 'hw__in', textContent: w }));
    return outer;
  });
  const words = [...$$('.hw__in', line), $('.rotator')];
  const cards = $$('.hero__stage .card');

  // Estado inicial (o loader cobre a tela enquanto isso)
  const hide = (els) => els.forEach((el) => (el.style.opacity = 0));
  hide([...words, ...$$('.hero__stage .layer'), $('.hero__lead'), $('.hero__cta'), $('.hero__scroll')]);

  // Abertura: contador, leão some e a cortina sobe
  const counter = $('.loader__count span');
  loader.style.animation = 'none';
  let started = false;
  const start = async () => {
    if (started) return;
    started = true;
    await animate(0, 100, { duration: 1.2, ease: [.65, 0, .35, 1], onUpdate: (v) => (counter.textContent = Math.round(v)) });
    animate('.loader__lion', { scale: .8, opacity: 0 }, { duration: .35, ease: 'easeIn' });
    animate('.loader__count', { opacity: 0 }, { duration: .25 });
    animate(loader, { clipPath: ['inset(0 0 0% 0)', 'inset(0 0 100% 0)'] }, { duration: .9, ease: [.87, 0, .13, 1], delay: .15 })
      .then(() => loader.remove());
    setTimeout(reveal, 420);
  };
  const heroImgs = $$('.hero__stage img').map((im) => (im.decode ? im.decode().catch(() => {}) : Promise.resolve()));
  Promise.all(heroImgs).then(start);
  setTimeout(start, 1600); // não espera imagens lentas para sempre

  function reveal() {
    // Título: palavra por palavra, saindo do desfoque
    animate(words, { y: ['110%', '0%'], rotate: [7, 0], opacity: [0, 1], filter: ['blur(14px)', 'blur(0px)'] },
      { duration: 1.1, ease: out, delay: stagger(.065) });
    animate('.hero__lead, .hero__cta', { y: [34, 0], opacity: [0, 1] }, { duration: 1, ease: out, delay: stagger(.12, { startDelay: .45 }) });

    // Cena: leão abre, Dyego sobe, cartões saltam com mola
    animate('.lion', { scale: [1.3, 1], opacity: [0, .9] }, { duration: 1.8, ease: out });
    animate('.dyego', { y: ['22%', '0%'], opacity: [0, 1] }, { duration: 1.3, ease: out, delay: .15 });
    animate(cards, { scale: [.4, 1], y: [50, 0], opacity: [0, 1] }, { type: 'spring', bounce: .45, duration: 1, delay: stagger(.12, { startDelay: .55 }) });
    animate('.sign', { x: [24, 0], opacity: [0, 1] }, { duration: .9, ease: out, delay: 1.1 });
    animate('.hero__scroll', { opacity: [0, 1] }, { duration: .6, delay: 1.5 });

    setTimeout(() => {
      cards.forEach((c) => c.classList.add('float'));
      enableParallax();
      startRotator();
    }, 1800);
  }

  // Cursor: camadas seguem com física de mola, brilho acompanha
  function enableParallax() {
    if (!finePointer) return;
    const glow = $('.hero__glow');
    const layers = $$('[data-depth]', stage).map((el) => ({ el, d: parseFloat(el.dataset.depth) }));
    let raf = 0, nx = 0, ny = 0;
    hero.addEventListener('pointermove', (e) => {
      nx = e.clientX / innerWidth - .5; ny = e.clientY / innerHeight - .5;
      glow.style.setProperty('--mx', `${e.clientX}px`);
      glow.style.setProperty('--my', `${e.clientY}px`);
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        layers.forEach(({ el, d }) => animate(el, { x: -nx * 44 * d, y: -ny * 32 * d, rotate: nx * 2 * d }, { type: 'spring', stiffness: 90, damping: 18, mass: .9 }));
      });
    });
    hero.addEventListener('pointerleave', () => layers.forEach(({ el }) => animate(el, { x: 0, y: 0, rotate: 0 }, { type: 'spring', stiffness: 60, damping: 14 })));
  }

  // Frase do título alterna entre os resultados
  function startRotator() {
    const items = $$('.rotator__word');
    let i = 0, visible = true;
    inView(hero, () => { visible = true; return () => { visible = false; }; });
    setInterval(() => {
      if (!visible || document.hidden) return;
      const cur = items[i], next = items[(i = (i + 1) % items.length)];
      animate(cur, { y: ['0%', '-90%'], opacity: [1, 0], filter: ['blur(0px)', 'blur(10px)'] }, { duration: .45, ease: [.7, 0, .84, 0] })
        .then(() => cur.classList.remove('is-on'));
      next.classList.add('is-on');
      animate(next, { y: ['90%', '0%'], opacity: [0, 1], filter: ['blur(10px)', 'blur(0px)'] }, { duration: .8, ease: out, delay: .2 });
    }, 2800);
  }

  // Fundo: manchas de luz flutuando, grade em movimento e faíscas subindo
  const heroAnims = window.__heroAnims = [];
  const keep = (a) => (heroAnims.push(a), a);
  keep(animate('.blob--a', { x: [0, 120, -40, 0], y: [0, 60, 120, 0], scale: [1, 1.15, .95, 1] }, { duration: 22, repeat: Infinity, ease: 'easeInOut' }));
  keep(animate('.blob--b', { x: [0, -140, -60, 0], y: [0, 90, -30, 0], scale: [1, .9, 1.2, 1] }, { duration: 26, repeat: Infinity, ease: 'easeInOut' }));
  if (!small) keep(animate('.blob--c', { x: [0, 90, -110, 0], y: [0, -70, -20, 0], scale: [1, 1.2, 1, 1] }, { duration: 30, repeat: Infinity, ease: 'easeInOut' }));
  if (!small) keep(animate('.hero__grid i', { y: [0, 64] }, { duration: 3, repeat: Infinity, ease: 'linear' }));
  const sparks = $('.hero__sparks');
  for (let k = 0; k < (small ? 8 : 18); k++) {
    const s = document.createElement('i');
    s.style.left = `${Math.random() * 100}%`;
    sparks.appendChild(s);
    keep(animate(s, { y: [0, -(innerHeight * (.5 + Math.random() * .6))], x: [0, (Math.random() - .5) * 80], opacity: [0, 1, 0] },
      { duration: 6 + Math.random() * 7, delay: Math.random() * 8, repeat: Infinity, ease: 'linear' }));
  }

  inView(hero, () => { heroAnims.forEach((a) => a.play()); return () => heroAnims.forEach((a) => a.pause()); });

  // Ao rolar, o texto sobe e apaga e a cena recua
  scroll(animate('.hero__copy', { y: [0, -160], opacity: [1, .1] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
  scroll(animate(stage, { y: [0, 90], scale: [1, .92] }, { ease: 'linear' }), { target: hero, offset: ['start start', 'end start'] });
}

/* ---------- Demais seções (GSAP) ---------- */
if (reduce || !window.gsap) {
  $$('.manifesto__text .w').forEach((w) => (w.style.opacity = 1));
} else {
  initMotion();
}

function initMotion() {
  gsap.registerPlugin(ScrollTrigger);
  if (window.SplitText) gsap.registerPlugin(SplitText);

  // Rolagem suave
  let lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ lerp: .1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
    $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href');
      if (id.length < 2 || !$(id)) return;
      e.preventDefault(); lenis.scrollTo(id, { offset: -70, duration: 1.4 });
    }));
  }

  // Topo: fica sólido ao rolar e se esconde ao descer
  const bar = $('.topbar');
  let last = 0;
  ScrollTrigger.create({
    onUpdate: (self) => {
      const y = self.scroll();
      bar.classList.toggle('is-solid', y > 40);
      bar.classList.toggle('is-hidden', y > 600 && y > last && !nav.classList.contains('open'));
      last = y;
    },
  });

  // Títulos: linhas sobem de trás de uma máscara
  const splits = $$('[data-split]').map((el) => {
    if (window.SplitText) {
      const s = SplitText.create(el, { type: 'lines', mask: 'lines', linesClass: 'split-line-inner' });
      return { el, targets: s.lines };
    }
    return { el, targets: [el] };
  });

  // Demais títulos revelam ao entrar na tela
  splits.forEach(({ el, targets }) => {
    gsap.from(targets, { yPercent: 110, duration: 1.1, stagger: .08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } });
  });
  $$('[data-reveal]').filter((el) => !el.closest('.hero')).forEach((el) => {
    gsap.from(el, { autoAlpha: 0, y: 40, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' } });
  });

  // Manifesto: palavras acendem conforme a rolagem
  gsap.to('.manifesto__text .w', {
    opacity: 1, stagger: .1, ease: 'none',
    scrollTrigger: { trigger: '.manifesto', start: 'top 70%', end: 'bottom 60%', scrub: true },
  });

  // Leão: a moldura pequena abre até a tela cheia enquanto o texto se separa
  gsap.timeline({ scrollTrigger: { trigger: '.lionshow', pin: '.lionshow__pin', start: 'top top', end: '+=140%', scrub: 1 } })
    .fromTo('.lionshow__frame', { clipPath: 'inset(28% 34% 28% 34% round 40px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', ease: 'power2.inOut' })
    .fromTo('.lionshow__frame img', { scale: 1.5 }, { scale: 1, ease: 'power2.inOut' }, 0)
    .fromTo('.lionshow__text .l', { xPercent: 0 }, { xPercent: -60, ease: 'none' }, 0)
    .fromTo('.lionshow__text .r', { xPercent: 0 }, { xPercent: 40, ease: 'none' }, 0)
    .to('.lionshow__text', { autoAlpha: 0, ease: 'none', duration: .3 }, .7);

  // Marquee gigante: anda sozinho e acelera com a velocidade da rolagem
  $$('.bigmarquee__row').forEach((row) => {
    const dir = parseFloat(row.dataset.velocity);
    const half = () => row.scrollWidth / 2;
    let x = dir > 0 ? 0 : -half(), boost = 0;
    let onScreen = false;
    ScrollTrigger.create({ trigger: '.bigmarquee', start: 'top bottom', end: 'bottom top', onToggle: (s) => (onScreen = s.isActive), onUpdate: (s) => { boost = gsap.utils.clamp(-30, 30, s.getVelocity() / 120); } });
    gsap.ticker.add(() => {
      if (!onScreen || document.documentElement.classList.contains('nav-open')) return;
      boost *= .92;
      x -= (1 + Math.abs(boost)) * dir;
      const h = half();
      if (x <= -h) x += h; if (x > 0) x -= h;
      row.style.transform = `translate3d(${x}px,0,0) skewX(${-boost * .6 * dir}deg)`;
    });
  });

  const mm = gsap.matchMedia();

  // Produtos: rolagem horizontal fixada (só em telas largas)
  mm.add('(min-width: 861px)', () => {
    const trackEl = $('.products__track');
    const dist = () => trackEl.scrollWidth - innerWidth;
    const tween = gsap.to(trackEl, {
      x: () => -dist(), ease: 'none',
      scrollTrigger: { trigger: '.products', pin: '.products__pin', start: 'top top', end: () => `+=${dist()}`, scrub: 1, invalidateOnRefresh: true },
    });
    gsap.to('.products__bar span', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.products', start: 'top top', end: () => `+=${dist()}`, scrub: true } });
    $$('.pcard').forEach((c) => {
      gsap.from(c, { y: 80, rotate: 3, autoAlpha: .3, ease: 'power2.out', scrollTrigger: { trigger: c, containerAnimation: tween, start: 'left 100%', end: 'left 60%', scrub: true } });
    });
  });

  // Segmentos: o cartão de trás encolhe e escurece quando o próximo chega
  const cards = $$('.scard');
  cards.forEach((c, i) => {
    const next = cards[i + 1];
    if (!next) return;
    gsap.to(c, { scale: .92, filter: 'brightness(.55)', ease: 'none', scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 20%', scrub: true } });
  });
  cards.forEach((c) => gsap.from($('img', c), { scale: 1.25, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'top top', scrub: true } }));

  // Linhas de preço entram em sequência
  gsap.from('.ctab', { autoAlpha: 0, x: -30, stagger: .07, duration: .8, ease: 'power3.out', scrollTrigger: { trigger: '.configurator', start: 'top 85%' } });
  gsap.from('.cpanels', { autoAlpha: 0, y: 60, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: '.configurator', start: 'top 85%' } });

  // Portfólio e processo
  gsap.from('.work__rail li', { autoAlpha: 0, x: 120, stagger: .08, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.work__rail', start: 'top 85%' } });

  // Orçamento: formulário sobe e o leão gira devagar ao fundo
  gsap.from('.form', { y: 100, rotate: -2, autoAlpha: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.quote', start: 'top 70%' } });
  gsap.fromTo('.quote__bg img', { scale: 1.2, rotate: -6 }, { scale: 1, rotate: 0, ease: 'none', scrollTrigger: { trigger: '.quote', start: 'top bottom', end: 'bottom top', scrub: true } });

  // Rodapé: BLESS gigante sobe
  gsap.from('.foot__giant', { yPercent: 40, autoAlpha: 0, ease: 'none', scrollTrigger: { trigger: '.foot__giant', start: 'top bottom', end: 'bottom bottom', scrub: true } });

  // Botões magnéticos
  if (finePointer) {
    $$('.magnetic').forEach((b) => {
      const qx = gsap.quickTo(b, 'x', { duration: .6, ease: 'elastic.out(1, .4)' });
      const qy = gsap.quickTo(b, 'y', { duration: .6, ease: 'elastic.out(1, .4)' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        qx((e.clientX - r.left - r.width / 2) * .3); qy((e.clientY - r.top - r.height / 2) * .4);
      });
      b.addEventListener('pointerleave', () => { qx(0); qy(0); });
    });

    // Cursor personalizado
    const cur = $('.cursor');
    const cx = gsap.quickTo(cur, 'x', { duration: .25, ease: 'power3' });
    const cy = gsap.quickTo(cur, 'y', { duration: .25, ease: 'power3' });
    addEventListener('pointermove', (e) => { cx(e.clientX); cy(e.clientY); });
    document.addEventListener('pointerover', (e) => {
      const view = e.target.closest('.wcard');
      const link = e.target.closest('a, button, label, summary');
      cur.classList.toggle('is-view', !!view);
      cur.classList.toggle('is-link', !view && !!link);
    });
  }

  // Recalcula posições depois que fontes e imagens carregam
  document.fonts && document.fonts.ready.then(() => ScrollTrigger.refresh());
  addEventListener('load', () => ScrollTrigger.refresh());
}
