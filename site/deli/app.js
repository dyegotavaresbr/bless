(() => {
'use strict';
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// WhatsApp com mensagem pronta
const msg = encodeURIComponent('Olá! Vi o Bless Deli e quero um cardápio interativo para a minha loja.');
document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/5584988840328?text=${msg}`; a.target = '_blank'; a.rel = 'noopener'; });

// Calculadora de comissão
const v = $('#v'), c = $('#c'), m = $('#m');
function calc() {
  const venda = +v.value, com = +c.value / 100, mig = +m.value / 100;
  const pago = venda * com, fica = pago * mig;
  $('#v-o').textContent = brl(venda);
  $('#c-o').textContent = c.value + '%';
  $('#m-o').textContent = m.value + '%';
  $('#r-pay').textContent = brl(pago);
  $('#r-month').textContent = brl(fica);
  $('#r-year').textContent = brl(fica * 12);
}
[v, c, m].forEach(i => i.addEventListener('input', calc));
calc();

// Revelar ao rolar
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('.rv').forEach(el => io.observe(el));

// Galeria: setas e arrastar com o mouse
const gal = $('#gal');
const step = () => gal.querySelector('.shot').offsetWidth + 18;
$('#g-prev').onclick = () => gal.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' });
$('#g-next').onclick = () => gal.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' });
let sx = null, sl = 0, moved = 0;
gal.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; sx = e.clientX; sl = gal.scrollLeft; moved = 0; gal.classList.add('drag'); gal.setPointerCapture(e.pointerId); });
gal.addEventListener('pointermove', e => { if (sx === null) return; moved = Math.abs(e.clientX - sx); gal.scrollLeft = sl - (e.clientX - sx); });
const end = () => { if (sx === null) return; sx = null; gal.classList.remove('drag'); };
gal.addEventListener('pointerup', end);
gal.addEventListener('pointercancel', end);
gal.addEventListener('dragstart', e => e.preventDefault());

$('#y').textContent = new Date().getFullYear();
})();
