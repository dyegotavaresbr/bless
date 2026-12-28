'use strict';
(() => {
const SB_URL = 'https://zqxzkueswtpirmddwfdw.supabase.co';
const SB_KEY = 'sb_publishable_uqlvGCJwFBoeDCSDatje0g_nxe1hzHS';
const CAT = { preenchedor: ['Preenchedores', 'Ácido hialurônico'], bioestimulador: ['Bioestimuladores', 'Estímulo de colágeno'], toxina: ['Toxina botulínica', 'Relaxamento muscular'], outro: ['Outros', 'Insumos e acessórios'] };
const ORDEM = ['preenchedor', 'bioestimulador', 'toxina', 'outro'];
const KEY = 'fh-catalogo-carrinho';
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
let D = { produtos: [], whats: '', empresa: 'Face Harmony' }, cat = 'todos', q = '';
let cart = {}; try { cart = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { }
const P = id => D.produtos.find(p => p.id === id);
const saveCart = () => { try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { } };
const itens = () => Object.entries(cart).filter(([id, n]) => n > 0 && P(id)).map(([id, n]) => ({ p: P(id), n }));
const waUrl = txt => 'https://wa.me/' + String(D.whats || '').replace(/\D/g, '') + (txt ? '?text=' + encodeURIComponent(txt) : '');

const qtyHTML = (id, n, nome) => `<span class="qty"><button type="button" data-q="${id}" data-d="-1" aria-label="Menos ${esc(nome)}">−</button><output aria-live="polite">${n}</output><button type="button" data-q="${id}" data-d="1" aria-label="Mais ${esc(nome)}">+</button></span>`;
const card = p => { const n = cart[p.id] || 0; return `<article class="pc" data-on="${n > 0}" data-id="${p.id}">
  <div class="pc__img">${p.img ? `<img src="/img/${esc(p.img)}.webp" alt="Embalagem ${esc(p.nome)}" loading="lazy" width="300" height="300">` : `<span>${esc(p.nome)}</span>`}${n > 0 ? `<em class="pc__badge">${n} no pedido</em>` : ''}</div>
  <div class="pc__body"><small class="pc__brand">${esc(p.linha)}</small><h3>${esc(p.nome)}</h3><small>${esc(p.apres)}</small></div>
  <div class="pc__foot"><span class="price">${brl(p.preco)}</span>${n > 0 ? qtyHTML(p.id, n, p.nome) : `<button type="button" class="add" data-q="${p.id}" data-d="1" aria-label="Adicionar ${esc(p.nome)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg><span>Adicionar</span></button>`}</div></article>`; };

function renderCats() {
  const cs = ORDEM.filter(c => D.produtos.some(p => p.cat === c));
  const cnt = c => D.produtos.filter(p => c === 'todos' || p.cat === c).length;
  $('#cats').innerHTML = [['todos', 'Todos'], ...cs.map(c => [c, CAT[c][0]])].map(([v, l]) => `<button type="button" data-cat="${v}" aria-pressed="${cat === v}">${l}<i>${cnt(v)}</i></button>`).join('');
}
function renderList() {
  const t = q.trim().toLowerCase();
  const ps = D.produtos.filter(p => (cat === 'todos' || p.cat === cat) && (!t || (p.nome + ' ' + p.linha).toLowerCase().includes(t)));
  if (!ps.length) { $('#list').innerHTML = `<p class="state">${D.produtos.length ? 'Nenhum produto encontrado.' : 'Catálogo indisponível no momento.'}</p>`; return; }
  $('#list').innerHTML = ORDEM.filter(c => ps.some(p => p.cat === c)).map((c, i) => `<div class="cat"><b>${String(ORDEM.indexOf(c) + 1).padStart(2, '0')}</b><div><h2>${CAT[c][0]}</h2><span>${CAT[c][1]} · ${ps.filter(p => p.cat === c).length} ${ps.filter(p => p.cat === c).length === 1 ? 'produto' : 'produtos'}</span></div></div><div class="grid">${ps.filter(p => p.cat === c).map(card).join('')}</div>`).join('');
}
function renderBar() {
  const it = itens(), n = it.reduce((a, x) => a + x.n, 0), tot = it.reduce((a, x) => a + x.n * x.p.preco, 0);
  $('#cartbar').hidden = !n; document.body.classList.toggle('has-cart', !!n);
  $('#cartInfo').textContent = n + (n === 1 ? ' item · ' : ' itens · ') + brl(tot);
  if (!$('#sheet').hidden) renderSheet();
}
function renderSheet() {
  const it = itens();
  if (!it.length) { closeSheet(); return; }
  $('#items').innerHTML = it.map(x => `<li><span>${esc(x.p.nome)}</span>${qtyHTML(x.p.id, x.n, x.p.nome)}<small>${esc(x.p.apres)} · ${brl(x.p.preco)} cada · ${brl(x.n * x.p.preco)}</small></li>`).join('');
  $('#total').textContent = brl(it.reduce((a, x) => a + x.n * x.p.preco, 0));
}
function setQty(id, d) {
  cart[id] = Math.max(0, Math.min(99, (cart[id] || 0) + d)); if (!cart[id]) delete cart[id];
  saveCart();
  const el = document.querySelector(`.pc[data-id="${CSS.escape(id)}"]`);
  if (el) { const p = P(id); el.outerHTML = card(p); }
  renderBar();
}
let lastFocus;
function openSheet() { lastFocus = document.activeElement; $('#sheet').hidden = false; document.body.style.overflow = 'hidden'; renderSheet(); $('#sheet .x').focus(); }
function closeSheet() { $('#sheet').hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus(); }

document.addEventListener('click', e => {
  const b = e.target.closest('[data-q]'); if (b) return setQty(b.dataset.q, +b.dataset.d);
  const c = e.target.closest('[data-cat]'); if (c) { cat = c.dataset.cat; renderCats(); renderList(); return; }
  if (e.target.closest('#openCart')) return openSheet();
  if (e.target.closest('[data-close]')) return closeSheet();
});
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !$('#sheet').hidden) closeSheet(); });
$('#q').addEventListener('input', e => { q = e.target.value; renderList(); });
$('#form').addEventListener('submit', e => {
  e.preventDefault();
  const f = e.target, nome = f.nome.value.trim(), reg = f.reg.value.trim();
  if (!nome || !reg) { $('#err').textContent = 'Informe seu nome e o registro profissional.'; (nome ? f.reg : f.nome).focus(); return; }
  $('#err').textContent = '';
  const it = itens(), tot = it.reduce((a, x) => a + x.n * x.p.preco, 0);
  const txt = `*Pedido · ${D.empresa}*\n\n` + it.map(x => `• ${x.n}× ${x.p.nome} (${x.p.apres}): ${brl(x.n * x.p.preco)}`).join('\n') +
    `\n\n*Total estimado: ${brl(tot)}*\n\nNome: ${nome}\nRegistro: ${reg}` + (f.cidade.value.trim() ? `\nCidade: ${f.cidade.value.trim()}` : '') + (f.obs.value.trim() ? `\nObs.: ${f.obs.value.trim()}` : '');
  window.open(waUrl(txt), '_blank', 'noopener');
});

(async () => {
  try {
    const r = await fetch(SB_URL + '/rest/v1/rpc/catalogo_publico', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: '{}' });
    if (!r.ok) throw new Error(r.status);
    D = await r.json(); D.produtos = D.produtos || [];
  } catch (e) { console.error(e); }
  const oi = waUrl('Olá! Vim pelo catálogo da Face Harmony.');
  ['#waFoot', '#waTop', '#waFab'].forEach(s => { $(s).href = oi; });
  renderCats(); renderList(); renderBar();
})();
})();
