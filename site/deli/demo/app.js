(() => {
'use strict';
const WA = '5584988840328';
const MIN = 20;
const DEMO = location.pathname.startsWith('/deli/');
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const CATS = [
  { id: 'vulcao', n: 'Bolos Vulcão 1kg', d: 'Para comemorar: massa fofinha, recheio cremoso e cobertura escorrendo pelas bordas.' },
  { id: 'brownie', n: 'Brownies', d: 'Casquinha crocante por fora, molhadinho por dentro.' },
  { id: 'copo', n: 'Copos da Felicidade', d: 'Camadas de brigadeiro, mousse, bolo e frutas num copo só.' },
  { id: 'pote', n: 'Bolos no pote', d: 'Bolo, brigadeiro cremoso e calda em camadas, para comer de colher.' },
  { id: 'bebidas', n: 'Bebidas', d: 'Para acompanhar o doce.' }
];

const ITEMS = [
  { id: 'vulcao-ninho-morango', c: 'vulcao', n: 'Bolo Vulcão Branco com Morango', p: 54.9, img: 'vulcao-ninho-morango', d: 'Bolo de chocolate de 1kg com brigadeiro branco e creme de avelã escorrendo, finalizado com morangos frescos.', tag: 'Mais pedido', flavor: 'ninho-morango' },
  { id: 'vulcao-dois-amores', c: 'vulcao', n: 'Bolo Vulcão Dois Amores', p: 54.9, img: 'vulcao-dois-amores', d: 'Bolo de chocolate de 1kg com brigadeiro preto e brigadeiro branco escorrendo juntos, com granulado.', flavor: 'dois-amores' },
  { id: 'vulcao-ferrero', c: 'vulcao', n: 'Bolo Vulcão Avelã Crocante', p: 59.9, img: 'vulcao-ferrero', d: 'Bolo de chocolate de 1kg com cobertura de chocolate, castanhas tostadas e bombons de avelã.', flavor: 'ferrero' },
  { id: 'vulcao-choco-morango', c: 'vulcao', n: 'Bolo Vulcão Chocolate com Morangos', p: 54.9, img: 'vulcao-choco-morango', d: 'Bolo de chocolate de 1kg com brigadeiro meio amargo escorrendo, granulado e morangos frescos por cima.', flavor: 'choco-morango' },

  { id: 'brownie-supremo', c: 'brownie', n: 'Brownie Supremo', p: 26.9, img: 'brownie-supremo', d: 'Brownie inteiro com brigadeiro branco, fio de creme de avelã e morangos colocados na hora do pedido.', tag: 'Mais pedido' },
  { id: 'brownie-avela', c: 'brownie', n: 'Brownie de Avelã', p: 18.9, img: 'brownie-avela', d: 'Brownie com rosetas de creme de avelã, castanhas tostadas e um bombom dourado no centro.', tag: 'Novo' },
  { id: 'brownie-recheado', c: 'brownie', n: 'Brownie Recheado', p: 14.9, img: 'brownie-recheado', d: 'Duas camadas de brownie com recheio cremoso de brigadeiro branco e fio de chocolate.' },
  { id: 'brownie-tradicional', c: 'brownie', n: 'Brownie Tradicional', p: 9.9, img: 'brownie-tradicional', d: 'O clássico da casa: chocolate meio amargo, casquinha crocante e castanhas por cima.' },

  { id: 'copo-morango', c: 'copo', n: 'Copo da Felicidade Morango', p: 19.9, img: 'copo-morango', d: 'Mousse de chocolate, creme branco, bolo, creme de morango e chantilly com morango fresco.', tag: 'Mais pedido' },
  { id: 'copo-avela', c: 'copo', n: 'Copo da Felicidade Avelã', p: 21.9, img: 'copo-avela', d: 'Creme de avelã, mousse de chocolate, bolo, castanhas e bombom dourado por cima.' },
  { id: 'copo-chocolate', c: 'copo', n: 'Copo da Felicidade Chocolatudo', p: 19.9, img: 'copo-chocolate', d: 'Para quem ama chocolate: brigadeiro, mousse, bolo e granulado.' },
  { id: 'copo-cookies', c: 'copo', n: 'Copo da Felicidade Cookies', p: 19.9, img: 'copo-cookies', d: 'Creme branco e biscoito de chocolate triturado em camadas, com chantilly.' },

  { id: 'pote-dois-amores', c: 'pote', n: 'Bolo no pote Dois Amores', p: 14.9, img: 'pote-dois-amores', d: 'Bolo de chocolate, brigadeiro preto e brigadeiro branco em camadas.' },
  { id: 'pote-branco', c: 'pote', n: 'Bolo no pote Brigadeiro Branco', p: 14.9, img: 'pote-branco', d: 'Massa molhadinha com calda de leite e camadas de brigadeiro branco.' },
  { id: 'pote-chocolate', c: 'pote', n: 'Bolo no pote Chocolate', p: 14.9, img: 'pote-chocolate', d: 'Bolo de chocolate, brigadeiro cremoso e mousse em camadas.' },

  { id: 'suco-laranja', c: 'bebidas', n: 'Suco de laranja 300ml', p: 9.9, img: 'suco-laranja', d: 'Natural, feito na hora.', tag: 'Feito na hora' },
  { id: 'refri-lata', c: 'bebidas', n: 'Refrigerante lata 350ml', p: 6, img: 'refri-lata', d: 'Gelado. Pergunte os sabores do dia.' },
  { id: 'agua', c: 'bebidas', n: 'Água mineral 500ml', p: 3.5, img: 'agua', d: 'Sem gás, gelada.' }
];
const byId = Object.fromEntries(ITEMS.map(i => [i.id, i]));
const src = i => `/deli/demo/img/${i.img}.webp`;

/* ---------- aberto / fechado (horário de Brasília) ---------- */
function status() {
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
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
const FEAT = ['brownie-supremo', 'vulcao-ninho-morango', 'copo-morango', 'brownie-avela', 'copo-avela', 'vulcao-ferrero', 'pote-dois-amores', 'copo-cookies'];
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
  $('#hero-add').textContent = `Adicionar · ${brl(i.p)}`;
});

/* ---------- carrinho ---------- */
let cart = [];
try { cart = JSON.parse(localStorage.getItem('deli-cart') || '[]').filter(l => byId[l.id]); } catch {}
const save = () => { try { localStorage.setItem('deli-cart', JSON.stringify(cart)); } catch {} };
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
    let done = false;
    const vt = document.startViewTransition(() => { done = true; fromImg.style.viewTransitionName = 'none'; $('#s-img').style.viewTransitionName = 'pn-photo'; fill(); });
    vt.finished.finally(() => { $('#s-img').style.viewTransitionName = 'none'; });
    // se o navegador não chegar a rodar a transição (aba em segundo plano, iframe), abre assim mesmo
    setTimeout(() => { if (!done) { vt.skipTransition(); fromImg.style.viewTransitionName = 'none'; fill(); } }, 400);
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
try { const saved = JSON.parse(localStorage.getItem('deli-cli') || '{}'); ['nome', 'rua', 'num', 'bairro', 'ref'].forEach(k => saved[k] && (form[k].value = saved[k])); } catch {}
sync();

form.addEventListener('submit', e => {
  e.preventDefault();
  if (!cart.length || total() < MIN) return;
  const f = Object.fromEntries(new FormData(form));
  try { localStorage.setItem('deli-cli', JSON.stringify({ nome: f.nome, rua: f.rua, num: f.num, bairro: f.bairro, ref: f.ref })); } catch {}
  const L = [];
  L.push('*Novo pedido · Doce Ateliê* 🍫', '');
  cart.forEach(l => { const i = byId[l.id]; L.push(`${l.q}x ${i.n} — ${brl(i.p * l.q)}`); if (l.obs) L.push(`   _Obs.: ${l.obs}_`); });
  L.push('', `*Subtotal:* ${brl(total())}`);
  if (f.modo === 'entrega') {
    L.push('*Entrega:* taxa conforme o bairro', `*Endereço:* ${f.rua}, ${f.num} — ${f.bairro}${f.ref ? ` (${f.ref})` : ''}`);
  } else L.push('*Retirada* na loja: Rua das Flores, 120 — Centro');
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
