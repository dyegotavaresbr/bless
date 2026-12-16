/* Fácil Isenções: Pixel da Meta + Google Ads (gtag), só depois do consentimento (LGPD).
   Preencha os IDs abaixo. Com tudo vazio, este arquivo não faz nada. */
(() => {
  'use strict';
  const CFG = {
    metaPixel: '',          // ex.: '1234567890123456'
    googleAds: '',          // ex.: 'AW-123456789'
    googleAnalytics: '',    // opcional, ex.: 'G-XXXXXXXXXX'
    rotulos: {              // rótulos de conversão do Google Ads (parte depois da barra em AW-.../rotulo)
      whatsapp: '',         // clique no WhatsApp
      analise: ''           // concluiu a análise de 1 minuto
    }
  };
  if (!CFG.metaPixel && !CFG.googleAds && !CFG.googleAnalytics) { window.facilTrack = () => {}; return; }

  const CHAVE = 'facil-cookies';
  const fila = [];
  let ativo = false;

  function carrega(src) { const s = document.createElement('script'); s.async = true; s.src = src; document.head.appendChild(s); }

  function inicia() {
    if (ativo) return; ativo = true;
    if (CFG.metaPixel) {
      /* snippet oficial da Meta */
      !function (f, b, e, v, n, t, s) { if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments) }; if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = []; t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s) }(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
      fbq('init', CFG.metaPixel);
      fbq('track', 'PageView');
    }
    const gid = CFG.googleAds || CFG.googleAnalytics;
    if (gid) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { dataLayer.push(arguments); };
      gtag('js', new Date());
      if (CFG.googleAds) gtag('config', CFG.googleAds);
      if (CFG.googleAnalytics) gtag('config', CFG.googleAnalytics);
      carrega('https://www.googletagmanager.com/gtag/js?id=' + gid);
    }
    fila.splice(0).forEach(([n, d]) => envia(n, d));
  }

  /* Eventos do site -> Meta e Google */
  const MAPA = {
    whatsapp:          { meta: ['track', 'Contact'],          ads: 'whatsapp' },
    analise_concluida: { meta: ['track', 'Lead'],             ads: 'analise' },
    analise_inicio:    { meta: ['trackCustom', 'InicioAnalise'] },
    simulador:         { meta: ['trackCustom', 'UsouSimulador'] },
    chat_aberto:       { meta: ['trackCustom', 'AbriuChat'] }
  };
  function envia(nome, dados = {}) {
    const m = MAPA[nome] || {};
    if (CFG.metaPixel && window.fbq && m.meta) fbq(m.meta[0], m.meta[1], dados);
    if (window.gtag) {
      gtag('event', nome, dados);
      const rot = m.ads && CFG.rotulos[m.ads];
      if (CFG.googleAds && rot) gtag('event', 'conversion', Object.assign({ send_to: CFG.googleAds + '/' + rot }, dados));
    }
  }
  window.facilTrack = (nome, dados) => { if (ativo) envia(nome, dados); else if (fila.length < 20) fila.push([nome, dados]); };

  /* Disparos automáticos */
  const umaVez = new Set();
  const uma = (n, d) => { if (umaVez.has(n)) return; umaVez.add(n); facilTrack(n, d); };
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="wa.me"]');
    if (a) facilTrack('whatsapp', { local: (a.closest('section,header,footer') || {}).id || 'site' });
    if (e.target.closest && e.target.closest('#funil .op')) uma('analise_inicio');
    if (e.target.closest && e.target.closest('#fab, #r-chat')) uma('chat_aberto');
    if (e.target.closest && e.target.closest('#simulador .chip, #simulador [role=switch]')) uma('simulador');
  }, true);
  document.addEventListener('input', e => { if (e.target.closest && e.target.closest('#simulador')) uma('simulador'); }, true);

  /* Banner de consentimento */
  const escolha = localStorage.getItem(CHAVE);
  if (escolha === 'sim') { inicia(); return; }
  if (escolha === 'nao') return;
  function banner() {
    const b = document.createElement('div');
    b.className = 'cookies'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Aviso de cookies');
    b.innerHTML = '<p>Usamos cookies para medir visitas e melhorar nossos anúncios. Você escolhe.</p><div><button type="button" class="btn btn-claro" data-c="sim">Aceitar</button><button type="button" class="cookies-nao" data-c="nao">Recusar</button></div>';
    b.addEventListener('click', e => {
      const v = e.target.dataset && e.target.dataset.c; if (!v) return;
      localStorage.setItem(CHAVE, v); b.remove();
      if (v === 'sim') inicia(); else fila.length = 0;
    });
    document.body.appendChild(b);
  }
  if (document.body) banner(); else addEventListener('DOMContentLoaded', banner);
})();
