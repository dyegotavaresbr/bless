(() => {
'use strict';
const $ = s => document.querySelector(s);
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const brl = v => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// WhatsApp com mensagem pronta
const msg = encodeURIComponent('Olá! Vi o Bless Estética e quero o sistema de gestão para a minha clínica.');
document.querySelectorAll('[data-wa]').forEach(a => { a.href = `https://wa.me/5584988840328?text=${msg}`; a.target = '_blank'; a.rel = 'noopener'; });

// Simulador do controle manual
const v = $('#v'), c = $('#c'), m = $('#m');
function calc() {
  const estoque = +v.value, perda = estoque * (+c.value / 100), horas = +m.value * 52 / 12;
  $('#v-o').textContent = brl(estoque);
  $('#c-o').textContent = c.value + '%';
  $('#m-o').textContent = m.value + ' h';
  $('#r-pay').textContent = brl(perda);
  $('#r-month').textContent = Math.round(horas) + ' h';
  $('#r-year').textContent = brl(perda + horas * 12 * 40);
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
