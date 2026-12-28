'use strict';
(() => {
const SB_URL = 'https://zqxzkueswtpirmddwfdw.supabase.co';
const SB_KEY = 'sb_publishable_uqlvGCJwFBoeDCSDatje0g_nxe1hzHS';
const FORMA = { pix: 'Pix', dinheiro: 'Dinheiro', debito: 'Cartão de débito', credito: 'Cartão de crédito', boleto: 'Boleto', transferencia: 'Transferência' };
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const brl = v => (+v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const fd = d => d ? new Date(d + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' }) : '';
const slug = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '')).toLowerCase();
const wa = (num, txt) => 'https://wa.me/' + String(num || '').replace(/\D/g, '') + '?text=' + encodeURIComponent(txt);

function nada() {
  document.title = 'Orçamento não encontrado · Face Harmony';
  $('#who').textContent = 'Orçamento não encontrado';
  $('#meta').textContent = 'Confira o link recebido ou fale com a equipe.';
  $('#paper').innerHTML = '<p class="state">Não encontramos este orçamento.<br><a href="/">Ver o catálogo</a></p>';
}

(async () => {
  let o = null;
  try {
    if (/^orcamento-[a-z0-9-]+$/.test(slug)) {
      const r = await fetch(SB_URL + '/rest/v1/rpc/orcamento_publico', { method: 'POST', headers: { apikey: SB_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_slug: slug }) });
      if (r.ok) o = await r.json();
    }
  } catch (e) { console.error(e); }
  $('#waTop').href = wa(o && o.whats || '5585984253135', 'Olá! Vim pelo catálogo da Face Harmony.');
  if (!o || !o.itens) return nada();

  const pedido = o.tipo === 'pedido', kind = pedido ? 'Pedido' : 'Orçamento';
  const venc = !pedido && o.validade && new Date(o.validade + 'T23:59:59') < new Date();
  document.title = kind + ' de ' + o.cliente + ' · ' + o.empresa;
  $('#kind').textContent = kind;
  $('#who').textContent = o.cliente;
  $('#meta').innerHTML = [o.registro && esc(o.registro), 'Emitido em ' + fd(o.data), o.vendedor && 'por ' + esc(o.vendedor)].filter(Boolean).join(' · ');

  const sub = o.itens.reduce((a, i) => a + i.qtd * i.preco, 0), n = o.itens.reduce((a, i) => a + i.qtd, 0);
  const pag = o.forma ? (FORMA[o.forma] || o.forma) + (o.forma === 'credito' && o.parc > 1 ? ' em ' + o.parc + 'x de ' + brl(o.total / o.parc) : '') : '';
  const msg = pedido ? `Olá! Tenho uma dúvida sobre o meu pedido:\n${location.origin}/${o.slug}` : `Olá! Quero aprovar o meu orçamento de ${brl(o.total)}:\n${location.origin}/${o.slug}`;
  $('#paper').innerHTML = `
    ${pedido ? '' : `<p class="orc__val ${venc ? 'is-off' : ''}">${venc ? 'Orçamento vencido em ' + fd(o.validade) + '. Fale com a equipe para atualizar os valores.' : 'Válido até ' + fd(o.validade)}</p>`}
    <ul class="orc__items">${o.itens.map(i => `<li>
      <div class="orc__img">${i.img ? `<img src="/img/${esc(i.img)}.webp" alt="" width="120" height="120">` : ''}</div>
      <div><small>${esc(i.linha)}</small><h3>${esc(i.nome)}</h3><span>${esc(i.apres)} · ${i.qtd} × ${brl(i.preco)}</span></div>
      <b>${brl(i.qtd * i.preco)}</b></li>`).join('')}</ul>
    <dl class="orc__sum">
      <div><dt>Subtotal · ${n} ${n === 1 ? 'item' : 'itens'}</dt><dd>${brl(sub)}</dd></div>
      ${+o.desconto ? `<div><dt>Desconto</dt><dd>− ${brl(o.desconto)}</dd></div>` : ''}
      ${pag ? `<div><dt>Pagamento</dt><dd>${esc(pag)}</dd></div>` : ''}
      <div class="orc__total"><dt>Total</dt><dd>${brl(o.total)}</dd></div>
    </dl>
    <a class="wa" href="${wa(o.whats, msg)}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.3-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.5c0 3 2.5 5.5 5.5 5.5l1-1.5-2-1-1 1c-1-.4-1.6-1-2-2l1-1-1-2z"/></svg>${pedido ? 'Falar sobre o pedido' : 'Aprovar pelo WhatsApp'}</a>
    <a class="orc__more" href="/">Ver catálogo completo</a>`;
})();
})();
