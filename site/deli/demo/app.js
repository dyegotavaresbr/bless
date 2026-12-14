(() => {
'use strict';
const WA = '5584996555447';
const MIN = 20;
const DEMO = location.pathname.startsWith('/deli/');
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CATS = [
  { id: 'vulcao', n: 'Bolos Vulcão 1kg', d: 'Para comemorar: massa fofinha, recheio cremoso e cobertura escorrendo pelas bordas.' },
  { id: 'mini', n: 'Mini bolos', d: 'O vulcão em versão individual, do jeitinho certo para uma pessoa.' },
  { id: 'brownie', n: 'Brownies', d: 'Casquinha crocante por fora, molhadinho por dentro.' },
  { id: 'copo', n: 'Copo da Felicidade', d: 'Camadas de brigadeiro, mousse, brownie e frutas num copo só.' },
  { id: 'afogadinho', n: 'Afogadinhos', d: 'Potinhos recheados até a borda, para comer de colher.' },
  { id: 'pote', n: 'Bolos no pote e pavês', d: 'Bolo esfarelado, brigadeiro cremoso e caldinha em camadas.' },
  { id: 'bebidas', n: 'Bebidas', d: 'Para acompanhar o doce.' }
];

const ITEMS = [
  { id: 'vulcao-ninho-morango', c: 'vulcao', n: 'Bolo Vulcão Ninho com Morango e Nutella', p: 49.99, img: 'vulcao-ninho-morango', d: 'Bolo de chocolate de 1kg coberto com brigadeiro de Ninho e Nutella escorrendo, finalizado com morangos frescos.', tag: 'Mais pedido', flavor: 'ninho-morango' },
  { id: 'vulcao-dois-amores', c: 'vulcao', n: 'Bolo Vulcão Dois Amores', p: 49.99, img: 'vulcao-dois-amores', d: 'Bolo de chocolate de 1kg com brigadeiro de chocolate e brigadeiro de Ninho escorrendo juntos.', flavor: 'dois-amores' },
  { id: 'vulcao-ferrero', c: 'vulcao', n: 'Bolo Vulcão Ferrero Rocher', p: 49.99, img: 'vulcao-ferrero', d: 'Bolo de chocolate de 1kg com cobertura de chocolate, amendoim triturado e bombons Ferrero Rocher.', flavor: 'ferrero' },
  { id: 'vulcao-choco-morango', c: 'vulcao', n: 'Bolo Vulcão Chocolate com Morangos', p: 49.99, img: 'vulcao-choco-morango', d: 'Bolo de chocolate de 1kg com brigadeiro de chocolate escorrendo e morangos frescos por cima.', flavor: 'choco-morango' },

  { id: 'mini-ferrero', c: 'mini', n: 'Mini bolo Ferrero Rocher', p: 16, img: 'mini-ferrero', d: 'Mini vulcão de chocolate com cobertura de chocolate e amendoim triturado.', tag: 'Queridinho' },
  { id: 'mini-chocolatudo', c: 'mini', n: 'Mini bolo Chocolatudo', p: 15, img: 'mini-chocolatudo', d: 'Massa de chocolate fofinha, recheada com brigadeiro cremoso de chocolate e granulado.' },
  { id: 'mini-ninho', c: 'mini', n: 'Mini Vulcão Ninho', p: 17.5, img: 'mini-ninho', d: 'Mini vulcão coberto com brigadeiro cremoso de leite Ninho.' },
  { id: 'mini-ninho-morango', c: 'mini', n: 'Mini Vulcão Ninho com Morango', p: 17.5, img: 'mini-ninho-morango', d: 'Massa de chocolate recheada com morangos in natura e brigadeiro cremoso de Ninho, finalizado com morangos.' },
  { id: 'mini-cenoura', c: 'mini', n: 'Mini Vulcão Cenoura com Chocolate', p: 16, img: 'mini-cenoura', d: 'Massa de cenoura fofinha recheada com brigadeiro cremoso de chocolate e granulado ao leite.' },

  { id: 'supreme-morango', c: 'brownie', n: 'Brownie Supreme Morango', p: 27, img: 'supreme-morango', d: 'Brownie com brigadeiro de Ninho, Nutella e morangos frescos colocados na hora do pedido. O mais pedido da casa!', tag: 'Mais pedido' },
  { id: 'supreme', c: 'brownie', n: 'Brownie Supreme', p: 24, img: 'supreme', d: 'Brownie generoso com brigadeiro de Ninho e cobertura de Nutella.' },
  { id: 'brownie-ninho-nutella', c: 'brownie', n: 'Brownie Ninho com Nutella', p: 10, img: 'brownie-ninho-nutella', d: 'Sanduíche de brownie recheado com brigadeiro de Ninho e Nutella.' },
  { id: 'brownie-ninho', c: 'brownie', n: 'Brownie Ninho', p: 9, img: 'brownie-ninho', d: 'Sanduíche de brownie recheado com brigadeiro cremoso de Ninho.' },
  { id: 'brownie-chocolate', c: 'brownie', n: 'Brownie Chocolate', p: 9, img: 'brownie-chocolate', d: 'Sanduíche de brownie recheado com brigadeiro de chocolate 50%.' },
  { id: 'fondue', c: 'brownie', n: 'Fondue de Brownie', p: 18, img: 'fondue', d: 'Pedacinhos de brownie para mergulhar no brigadeiro de Ninho com Nutella.' },
  { id: 'esc-ninho', c: 'brownie', n: 'Escondidinho de Brownie Ninho', p: 16, img: 'esc-ninho', d: 'Camadas de brownie, brigadeiro de Ninho, Nutella e morangos.' },
  { id: 'esc-chocolate', c: 'brownie', n: 'Escondidinho de Brownie Chocolate', p: 16, img: 'esc-chocolate', d: 'Camadas de brownie e brigadeiro de chocolate com granulado e morangos.' },

  { id: 'copo-ferrero', c: 'copo', n: 'Copo da Felicidade Ferrero Rocher', p: 18, img: 'copo-ferrero', d: 'Brigadeiro de chocolate, mousse de chocolate, brownie, amendoim triturado, Nutella e chantininho.', tag: 'Mais pedido' },
  { id: 'copo-kinder', c: 'copo', n: 'Copo da Felicidade Kinder', p: 18, img: 'copo-kinder', d: 'Camadas cremosas de chocolate e Ninho com brownie e Kinder.' },
  { id: 'copo-morango', c: 'copo', n: 'Copo da Felicidade Morango', p: 18, img: 'copo-morango', d: 'Creme de Ninho, brigadeiro, brownie e morangos frescos em camadas.' },
  { id: 'copo-brownie-morango', c: 'copo', n: 'Copo da Felicidade Brownie com Morango', p: 18, img: 'copo-brownie-morango', d: 'Brownie, morangos, creme de Ninho e chantininho com raspas de chocolate.' },
  { id: 'copo-chocolatudo', c: 'copo', n: 'Copo da Felicidade Chocolatudo', p: 18, img: 'copo-chocolatudo', d: 'Para quem ama chocolate: brigadeiro, mousse, brownie e chantininho.' },
  { id: 'copo-oreo', c: 'copo', n: 'Copo da Felicidade Oreo', p: 20, img: 'copo-oreo', d: 'Camadas de creme e biscoito Oreo triturado.' },
  { id: 'copo-morango-duplo', c: 'copo', n: 'Copo da Felicidade Morango Duplo', p: 20, img: 'copo-morango-duplo', d: 'Dose dupla de morangos com creme de Ninho e chantininho.' },

  { id: 'afog-kinder', c: 'afogadinho', n: 'Afogadinho Kinder 150ml', p: 10, img: 'afog-kinder', d: 'Brigadeiro cremoso, brownie, Nutella, brigadeiro de Ninho e um pedaço de Kinder Bueno.' },
  { id: 'afog-morango', c: 'afogadinho', n: 'Afogadinho Morango 150ml', p: 10, img: 'afog-morango', d: 'Brigadeiro de Ninho, brownie, morangos selecionados e brigadeiro de chocolate.' },
  { id: 'afog-ninho-nutella', c: 'afogadinho', n: 'Afogadinho Ninho com Nutella 150ml', p: 10, img: 'afog-ninho-nutella', d: 'Brigadeiro de Ninho, brownie e Nutella por cima.' },
  { id: 'afog-duo', c: 'afogadinho', n: 'Afogadinho Duo Morango 220ml', p: 14.5, img: 'afog-duo', d: 'Potinho de 220ml com brigadeiro de Ninho, brownie, morangos e brigadeiro de chocolate.' },

  { id: 'pote-ninho-nutella', c: 'pote', n: 'Bolo no pote Ninho com Nutella', p: 13, img: 'pote-ninho-nutella', d: 'Brigadeiro cremoso de Ninho, bolo de chocolate esfarelado e creme de avelã.' },
  { id: 'pote-dois-amores', c: 'pote', n: 'Bolo no pote Dois Amores', p: 13, img: 'pote-dois-amores', d: 'Massa amanteigada de chocolate com brigadeiro de chocolate e brigadeiro de Ninho.' },
  { id: 'pote-ninho-trufado', c: 'pote', n: 'Bolo no pote Ninho Trufado', p: 13, img: 'pote-ninho-trufado', d: 'Brigadeiro de Ninho, massa branca molhada com calda de leite condensado e leite Ninho por cima.' },
  { id: 'pote-chocolate', c: 'pote', n: 'Bolo no pote Chocolate', p: 13, img: 'pote-chocolate', d: 'Brigadeiro cremoso de chocolate, bolo de chocolate esfarelado e granulado.' },
  { id: 'pave-nutella', c: 'pote', n: 'Pavê Ninho com Nutella 250g', p: 15, img: 'pave-nutella', d: 'Nutella, mousse de Ninho, brigadeiro de Ninho e bolacha maisena.' },
  { id: 'pave-morango', c: 'pote', n: 'Pavê Ninho com Morango 250g', p: 15, img: 'pave-morango', d: 'Chantininho, bolachas e creme de Ninho, finalizado com morangos in natura.' },

  { id: 'coca-lata', c: 'bebidas', n: 'Coca-Cola lata 350ml', p: 6, img: 'coca-lata', d: 'Gelada.' },
  { id: 'coca-zero', c: 'bebidas', n: 'Coca-Cola Zero lata 350ml', p: 6, img: 'coca-zero', d: 'Gelada, sem açúcar.' },
  { id: 'coca-1l', c: 'bebidas', n: 'Coca-Cola 1 litro', p: 10, img: 'coca-1l', d: 'Garrafa de 1 litro.' },
  { id: 'agua', c: 'bebidas', n: 'Água mineral', p: 2.5, d: 'Garrafinha sem gás.' }
];
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const src = i => i.img ? `/deli/demo/img/${i.img}.webp` : '/deli/demo/img/logo.png';

/* ---------- aberto / fechado (horário de Mossoró) ---------- */
function status() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Fortaleza' }));
  const h = now.getHours() + now.getMinutes() / 60;
  const open = h >= 10 && h < 18;
  $$('[data-status]').forEach(el => {
    el.classList.toggle('closed', !open);
    el.textContent = open ? 'Aberto agora · até 18h' : 'Fechado · abre às 10h';
  });
  return open;
}
status();
setInterval(status, 60000);

/* ---------- cardápio ---------- */
const card = (i, k) => `<article class="card rv" style="--d:${(k % 4) * 60}ms" data-id="${i.id}">
  <button class="card-hit" data-open="${i.id}" aria-label="Ver ${esc(i.n)}"></button>
  <div class="card-ph"><img src="${src(i)}" alt="" loading="lazy" decoding="async" width="320" height="320" style="view-transition-name:none"></div>
  <div class="card-bd">${i.tag ? `<span class="pill">${i.tag}</span>` : ''}<h3>${esc(i.n)}</h3><p>${esc(i.d)}</p>
  <div class="card-ft"><b>${brl(i.p)}</b><button class="add" data-add="${i.id}" aria-label="Adicionar ${esc(i.n)}">+</button></div></div>
</article>`;

$('#menu').innerHTML = CATS.map(c => {
  const list = ITEMS.filter(i => i.c === c.id);
  return `<section class="cat" id="c-${c.id}" data-cat="${c.id}"><header class="cat-hd rv"><h2>${c.n}</h2><p>${c.d}</p><span>${list.length} ${list.length > 1 ? 'opções' : 'opção'}</span></header>
  <div class="grid">${list.map(card).join('')}</div></section>`;
}).join('');

$('#tabs').innerHTML = CATS.map(c => `<a href="#c-${c.id}" data-tab="${c.id}">${c.n}</a>`).join('') + '<i class="ind" aria-hidden="true"></i>';

/* ---------- busca ---------- */
const norm = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
$('#q').addEventListener('input', e => {
  const q = norm(e.target.value.trim());
  $$('.card', $('#menu')).forEach(c => {
    const i = byId[c.dataset.id];
    c.hidden = q && !norm(i.n + ' ' + i.d).includes(q);
  });
  $$('.cat').forEach(s => s.hidden = !$$('.card:not([hidden])', s).length);
  $('#empty').hidden = !!$$('.cat:not([hidden])').length;
});

/* ---------- abas com indicador e scroll-spy ---------- */
const tabs = $('#tabs'), ind = $('.ind', tabs);
function setTab(id) {
  const a = $(`[data-tab="${id}"]`, tabs);
  if (!a || a.classList.contains('on')) return;
  $$('a', tabs).forEach(x => x.classList.toggle('on', x === a));
  ind.style.width = a.offsetWidth + 'px';
  ind.style.transform = `translateX(${a.offsetLeft}px)`;
  tabs.scrollTo({ left: a.offsetLeft - tabs.clientWidth / 2 + a.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
}
const spy = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && setTab(e.target.dataset.cat)), { rootMargin: '-45% 0px -50% 0px' });
$$('.cat').forEach(s => spy.observe(s));
setTab('vulcao');

/* ---------- revelar ao rolar ---------- */
const rv = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rv.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
$$('.rv').forEach(el => rv.observe(el));

/* ---------- carrossel 3D "mais pedidos" ---------- */
const FEAT = ['supreme-morango', 'vulcao-ninho-morango', 'copo-ferrero', 'mini-ferrero', 'afog-kinder', 'esc-ninho', 'vulcao-ferrero', 'copo-morango'];
const ring = $('#ring');
ring.innerHTML = FEAT.map((id, k) => { const i = byId[id]; return `<figure class="slide" data-k="${k}"><button data-open="${id}" aria-label="Ver ${esc(i.n)}"><img src="${src(i)}" alt="" width="360" height="360" draggable="false"></button><figcaption><b>${esc(i.n)}</b><span>${brl(i.p)}</span></figcaption></figure>`; }).join('');
const slides = $$('.slide', ring);
let pos = 0, target = 0, dragX = null, moved = 0, timer;
const N = slides.length;
const wrap = v => ((v % N) + N) % N;
function layout() {
  const w = ring.clientWidth, step = Math.min(260, w * 0.36);
  slides.forEach((s, k) => {
    let d = k - pos; d = ((d + N / 2) % N + N) % N - N / 2;
    const a = Math.abs(d);
    s.style.transform = `translateX(${d * step}px) translateZ(${-a * 140}px) rotateY(${-d * 28}deg) scale(${1 - Math.min(a, 2) * 0.06})`;
    s.style.zIndex = 100 - Math.round(a * 10);
    s.style.opacity = a > 2.6 ? 0 : 1 - a * 0.18;
    s.classList.toggle('cur', a < 0.5);
    s.setAttribute('aria-hidden', a >= 0.5);
    $('button', s).tabIndex = a < 0.5 ? 0 : -1;
  });
  const cur = byId[FEAT[wrap(Math.round(pos))]];
  $('#feat-name').textContent = cur.n;
  $('#feat-price').textContent = brl(cur.p);
  $('#feat-add').dataset.add = cur.id;
  $$('#dots i').forEach((d, k) => d.classList.toggle('on', k === wrap(Math.round(pos))));
}
$('#dots').innerHTML = FEAT.map(() => '<i></i>').join('');
function tick() {
  if (dragX === null) {
    const diff = target - pos;
    pos += diff * (reduce ? 1 : 0.12);
    if (Math.abs(diff) < 0.001) pos = target;
  }
  layout();
  if (pos !== target || dragX !== null) requestAnimationFrame(tick); else running = false;
}
let running = false;
const go = t => { target = t; if (!running) { running = true; requestAnimationFrame(tick); } };
const autoplay = () => { clearInterval(timer); if (!reduce) timer = setInterval(() => go(Math.round(target) + 1), 4200); };
$('#prev').onclick = () => { go(Math.round(target) - 1); autoplay(); };
$('#next').onclick = () => { go(Math.round(target) + 1); autoplay(); };
ring.addEventListener('pointerdown', e => { dragX = e.clientX; moved = 0; ring.setPointerCapture(e.pointerId); clearInterval(timer); go(target); });
ring.addEventListener('pointermove', e => {
  if (dragX === null) return;
  const dx = e.clientX - dragX; dragX = e.clientX; moved += Math.abs(dx);
  pos -= dx / Math.min(260, ring.clientWidth * 0.36);
});
const release = () => { if (dragX === null) return; dragX = null; target = Math.round(pos); go(target); autoplay(); };
ring.addEventListener('pointerup', release);
ring.addEventListener('pointercancel', release);
ring.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); } }, true);
ring.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') $('#prev').click(); if (e.key === 'ArrowRight') $('#next').click(); });
ring.addEventListener('mouseenter', () => clearInterval(timer));
ring.addEventListener('mouseleave', autoplay);
new ResizeObserver(layout).observe(ring);
autoplay();

/* ---------- bolo 3D: sabor escolhido ---------- */
let flavor = 'vulcao-ninho-morango';
document.addEventListener('pn:flavor', e => {
  const i = ITEMS.find(x => x.flavor === e.detail);
  if (!i) return;
  flavor = i.id;
  const t = $('#hero-pick');
  t.classList.remove('swap'); void t.offsetWidth; t.classList.add('swap');
  $('#hero-name').textContent = i.n.replace('Bolo Vulcão ', '');
  $('#hero-add').dataset.add = i.id;
});

/* ---------- carrinho ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('pn-cart') || '[]').filter(l => byId[l.id]); } catch {}
const save = () => { try { localStorage.setItem('pn-cart', JSON.stringify(cart)); } catch {} };
const total = () => cart.reduce((s, l) => s + byId[l.id].p * l.q, 0);
const count = () => cart.reduce((s, l) => s + l.q, 0);

function add(id, q = 1, obs = '', fromEl) {
  const l = cart.find(x => x.id === id && x.obs === obs);
  if (l) l.q += q; else cart.push({ id, q, obs });
  save(); renderCart();
  fly(fromEl, id);
  toast(`${byId[id].n} no carrinho`);
}
window.PN = { add };

function fly(fromEl, id) {
  const btn = $('#cart-btn');
  btn.classList.remove('bump'); void btn.offsetWidth; btn.classList.add('bump');
  if (reduce || !fromEl) return;
  const img = fromEl.closest('.card,.slide,.sheet,.hero')?.querySelector('img');
  const a = (img || fromEl).getBoundingClientRect(), b = btn.getBoundingClientRect();
  const ghost = document.createElement('img');
  ghost.src = src(byId[id]); ghost.className = 'ghost'; ghost.alt = '';
  Object.assign(ghost.style, { left: a.left + a.width / 2 - 40 + 'px', top: a.top + a.height / 2 - 40 + 'px' });
  document.body.appendChild(ghost);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
  ghost.animate([
    { transform: 'translate(0,0) scale(1) rotate(0)', opacity: 1 },
    { transform: `translate(${dx * 0.5}px,${dy * 0.5 - 120}px) scale(.8) rotate(-12deg)`, opacity: 1, offset: 0.5 },
    { transform: `translate(${dx}px,${dy}px) scale(.2) rotate(8deg)`, opacity: 0.4 }
  ], { duration: 750, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = () => ghost.remove();
}

let toastT;
function toast(msg) {
  const t = $('#toast');
  t.textContent = msg; t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2000);
}

function renderCart() {
  const n = count(), t = total();
  $('#cart-n').textContent = n;
  $('#cart-n').hidden = !n;
  $('#bar').classList.toggle('on', n > 0);
  $('#bar-n').textContent = `${n} ${n > 1 ? 'itens' : 'item'}`;
  $('#bar-t').textContent = brl(t);
  $('#lines').innerHTML = cart.length ? cart.map((l, k) => { const i = byId[l.id]; return `<li><img src="${src(i)}" alt="" width="64" height="64"><div><b>${esc(i.n)}</b>${l.obs ? `<small>Obs.: ${esc(l.obs)}</small>` : ''}<span>${brl(i.p * l.q)}</span></div>
    <div class="qty"><button data-dec="${k}" aria-label="Diminuir">−</button><output>${l.q}</output><button data-inc="${k}" aria-label="Aumentar">+</button></div></li>`; }).join('')
    : '<li class="none">Seu carrinho está vazio. Que tal um Brownie Supreme Morango?</li>';
  $('#sub').textContent = brl(t);
  const falta = MIN - t;
  $('#min').hidden = !(t > 0 && falta > 0);
  $('#min-t').innerHTML = `Faltam <b>${brl(falta)}</b> para o pedido mínimo de ${brl(MIN)}.`;
  $('#min-bar').style.setProperty('--p', Math.min(1, t / MIN));
  $('#checkout').disabled = !cart.length || falta > 0;
  $('#form').hidden = !cart.length;
}

/* ---------- detalhe do produto (com View Transition) ---------- */
const sheetDlg = $('#sheet');
let sheetItem = null, sheetQ = 1;
function openItem(id, fromImg) {
  const i = byId[id]; sheetItem = i; sheetQ = 1;
  const fill = () => {
    $('#s-img').src = src(i);
    $('#s-name').textContent = i.n;
    $('#s-desc').textContent = i.d;
    $('#s-price').textContent = brl(i.p);
    $('#s-obs').value = '';
    $('#s-q').textContent = 1;
    $('#s-add').innerHTML = `Adicionar · ${brl(i.p)}`;
    $('#s-tag').hidden = !i.tag; $('#s-tag').textContent = i.tag || '';
    $('#s-more').innerHTML = ITEMS.filter(x => x.c === i.c && x.id !== i.id).slice(0, 6).map(x => `<button data-open="${x.id}"><img src="${src(x)}" alt="" width="96" height="96" loading="lazy"><span>${esc(x.n)}</span><b>${brl(x.p)}</b></button>`).join('');
    if (!sheetDlg.open) sheetDlg.showModal();
    $('.sheet-bd', sheetDlg).scrollTop = 0;
  };
  if (document.startViewTransition && fromImg && !reduce && !sheetDlg.open) {
    fromImg.style.viewTransitionName = 'pn-photo';
    const vt = document.startViewTransition(() => { fromImg.style.viewTransitionName = 'none'; $('#s-img').style.viewTransitionName = 'pn-photo'; fill(); });
    vt.finished.finally(() => { $('#s-img').style.viewTransitionName = 'none'; });
  } else fill();
}
const setQ = q => { sheetQ = Math.max(1, Math.min(30, q)); $('#s-q').textContent = sheetQ; $('#s-add').innerHTML = `Adicionar · ${brl(sheetItem.p * sheetQ)}`; };
$('#s-dec').onclick = () => setQ(sheetQ - 1);
$('#s-inc').onclick = () => setQ(sheetQ + 1);
$('#s-add').onclick = e => { add(sheetItem.id, sheetQ, $('#s-obs').value.trim().slice(0, 140), e.currentTarget); sheetDlg.close(); };

/* ---------- gaveta do carrinho ---------- */
const drawer = $('#drawer');
const openCart = () => { renderCart(); drawer.showModal(); };
$('#cart-btn').onclick = openCart;
$('#bar').onclick = openCart;
$$('dialog').forEach(d => d.addEventListener('click', e => { if (e.target === d || e.target.closest('[data-close]')) d.close(); }));

document.addEventListener('click', e => {
  const a = e.target.closest('[data-add]');
  if (a) { e.stopPropagation(); add(a.dataset.add, 1, '', a); return; }
  const o = e.target.closest('[data-open]');
  if (o) { openItem(o.dataset.open, o.closest('.card,.slide')?.querySelector('img') || o.querySelector('img')); return; }
  const inc = e.target.closest('[data-inc]'), dec = e.target.closest('[data-dec]');
  if (inc) { cart[+inc.dataset.inc].q++; save(); renderCart(); }
  if (dec) { const k = +dec.dataset.dec; if (--cart[k].q <= 0) cart.splice(k, 1); save(); renderCart(); }
});

/* ---------- checkout: entrega, pagamento e pedido no WhatsApp ---------- */
const form = $('#form');
const sync = () => {
  const mode = form.modo.value, pay = form.pag.value;
  $('#addr').hidden = mode !== 'entrega';
  $$('#addr input').forEach(i => i.required = mode === 'entrega' && i.name !== 'ref');
  $('#troco').hidden = pay !== 'Dinheiro';
  $('#pix-note').hidden = pay !== 'Pix';
  $('#fee').textContent = mode === 'entrega' ? 'a confirmar pelo bairro' : 'grátis (retirada)';
};
form.addEventListener('change', sync);
try { const saved = JSON.parse(localStorage.getItem('pn-cli') || '{}'); ['nome', 'rua', 'num', 'bairro', 'ref'].forEach(k => saved[k] && (form[k].value = saved[k])); } catch {}
sync();

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!cart.length || total() < MIN) return;
  const f = Object.fromEntries(new FormData(form));
  try { localStorage.setItem('pn-cli', JSON.stringify({ nome: f.nome, rua: f.rua, num: f.num, bairro: f.bairro, ref: f.ref })); } catch {}
  const L = [];
  L.push('*Novo pedido · PN Doceria* 🍫', '');
  cart.forEach(l => { const i = byId[l.id]; L.push(`${l.q}x ${i.n} — ${brl(i.p * l.q)}`); if (l.obs) L.push(`   _Obs.: ${l.obs}_`); });
  L.push('', `*Subtotal:* ${brl(total())}`);
  if (f.modo === 'entrega') {
    L.push('*Entrega:* taxa conforme o bairro', `*Endereço:* ${f.rua}, ${f.num} — ${f.bairro}${f.ref ? ` (${f.ref})` : ''}`);
  } else L.push('*Retirada* na loja: Rua Francisco Hipólito, 946 — Abolição');
  L.push(`*Pagamento:* ${f.pag}${f.pag === 'Dinheiro' && f.troco ? ` (troco para R$ ${f.troco})` : ''}`);
  if (f.quando) L.push(`*Para:* ${f.quando}`);
  L.push(`*Nome:* ${f.nome}`);
  const url = `https://wa.me/${WA}?text=${encodeURIComponent(L.join('\n'))}`;
  $('#done').hidden = false;
  if (DEMO) {
    $('#done-p').innerHTML = 'Na loja de verdade, esta mensagem abre pronta no WhatsApp do estabelecimento. Nesta demonstração, ela não é enviada. <a href="/deli">Quero um cardápio assim</a>.';
    $('#done-msg').textContent = L.join('\n');
    $('#done-msg').hidden = false;
    return;
  }
  $('#done a').href = url;
  window.open(url, '_blank', 'noopener');
});
$('#done-new').onclick = () => { cart = []; save(); renderCart(); $('#done').hidden = true; drawer.close(); };

renderCart();

/* ---------- ano no rodapé ---------- */
$('#y').textContent = new Date().getFullYear();
})();
