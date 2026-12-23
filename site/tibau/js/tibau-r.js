/* Tibau Paradise em 3D realista (Bless Tecnologia, 21/12/2026), no modelo do Village do Conde.
   O voo: um vídeo em loop do drone passando pelas paradas (Q quadros entre uma e outra) e uma cópia de trás para frente.
   Parado, entra por cima a foto em alta da mesma câmera. Sem vídeo (hora sem voo renderizado, economia de dados,
   movimento reduzido), as fotos trocam com um esmaecido. */
(function () {
  'use strict';
  var D = {};
  try { D = JSON.parse(document.getElementById('dados').textContent); } catch (e) {}
  var CALMA = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ECON = !!(navigator.connection && navigator.connection.saveData);
  var HT = { '08h': '8h', '17h': '17h', noite: 'Noite' };
  var NB = '\u00a0';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };

  /* ---------- pílula que desliza entre os botões de um grupo */
  function pilula(g) {
    var p = document.createElement('span'); p.className = 'pil'; p.setAttribute('aria-hidden', 'true'); g.insertBefore(p, g.firstChild);
    function mover() {
      var b = $('[aria-pressed="true"]', g); if (!b) { p.style.opacity = 0; return; }
      p.style.opacity = 1; p.style.width = b.offsetWidth + 'px'; p.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    }
    mover(); addEventListener('resize', mover); g._mover = mover;
    if (document.fonts) document.fonts.ready.then(mover);
  }
  function grupo(nome, cb) {
    var g = $('[data-grupo="' + nome + '"]'); if (!g) return null;
    if (g.classList.contains('chips')) pilula(g);
    g.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.getAttribute('aria-pressed') === 'true') return;
      $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      if (g._mover) g._mover();
      cb(b.getAttribute('data-v'), b);
    });
    return g;
  }
  function marcar(nome, v) {
    var g = $('[data-grupo="' + nome + '"]'); if (!g) return;
    $$('button', g).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-v') === String(v) ? 'true' : 'false'); });
    if (g._mover) g._mover();
  }

  /* ---------- troca de imagem sem quadro vazio: a nova decodifica fora da tela e entra por cima */
  function trocarImg(caixa, src, alt, classe) {
    var velha = $$('img', caixa).pop();
    if (velha && velha.getAttribute('src') === src) return;
    var nova = new Image(); nova.decoding = 'async'; nova.alt = alt || '';
    if (!alt) nova.setAttribute('aria-hidden', 'true');
    if (classe) nova.className = classe;
    nova.onload = function () {
      (nova.decode ? nova.decode().catch(function () {}) : Promise.resolve()).then(function () {
        if (velha) { nova.width = velha.width; nova.height = velha.height; }
        var ref = velha ? velha.nextSibling : caixa.firstChild; caixa.insertBefore(nova, ref);
        requestAnimationFrame(function () { requestAnimationFrame(function () { nova.classList.add('on'); }); });
        setTimeout(function () { $$('img', caixa).forEach(function (x) { if (x !== nova) x.remove(); }); }, CALMA ? 0 : 800);
      });
    };
    nova.src = src;
  }

  /* ---------- títulos: entrada suave palavra a palavra */
  $$('.bi').forEach(function (h) {
    var walk = function (n) {
      [].slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var f = document.createDocumentFragment();
          c.textContent.split(/(\s+)/).forEach(function (w) {
            if (!w) return;
            if (/^\s+$/.test(w)) { f.appendChild(document.createTextNode(w)); return; }
            var s = document.createElement('span'); s.className = 'p'; s.textContent = w; f.appendChild(s);
          });
          n.replaceChild(f, c);
        } else if (c.nodeType === 1 && !c.classList.contains('caixa')) walk(c);
        else if (c.nodeType === 1) c.classList.add('p');
      });
    };
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    walk(h);
    $$('.p', h).forEach(function (s, i) { s.style.transitionDelay = (i * 70) + 'ms'; s.setAttribute('aria-hidden', 'true'); });
  });
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('on'); io.unobserve(e.target); } }); }, { threshold: .3 });
    $$('.bi').forEach(function (h) { io.observe(h); });
  } else $$('.bi').forEach(function (h) { h.classList.add('on'); });

  /* ---------- cabeçalho e barra de progresso */
  var hdr = $('.hdr'), prog = $('#prog');
  function aoRolarGeral() {
    var h = document.documentElement, p = h.scrollTop / Math.max(1, h.scrollHeight - innerHeight);
    prog.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    var sv = document.getElementById('voo'); hdr.classList.toggle('cheio', scrollY > (sv ? sv.offsetHeight - innerHeight * .9 : innerHeight * .6));
  }
  addEventListener('scroll', aoRolarGeral, { passive: true }); aoRolarGeral();

  /* ---------- WhatsApp */
  function zap(txt) { return 'https://wa.me/' + (D.zap || '558421425316') + '?text=' + encodeURIComponent(txt); }
  $$('[data-zap]').forEach(function (a) { a.href = zap(a.getAttribute('data-zap')); });

  /* ================================================================== 1. o voo */
  var MV = D.mv ? '?v=' + D.mv : ''; // versão das imagens e vídeos (o cache do navegador é longo)
  var V = D.voo || {}, VISTAS = D.vistas || [];
  var FPS = V.fps || 24, Q = V.q || 48, N = VISTAS.length || 6, T = N * Q;
  var HORAS_VIDEO = V.horas || [];
  var secVoo = $('#voo'), filme = $('.filme'), ida = $('.ida'), volta = $('.volta');
  var cards = $$('.card'), rumo = $$('.rumo i'), agora = $('.agora');
  var videoOk = !!(ida && volta && ida.canPlayType && ida.canPlayType('video/mp4')) && !CALMA && !ECON;
  var hora = '17h', pos = 0, alvo = 0, dir = 0, ativo = null, rodando = false, pronto = false, carga = 0, vista = 0, restoAnt = Infinity;

  function usaVideo() { return videoOk && HORAS_VIDEO.indexOf(hora) >= 0; }
  function tempo(el, p) { return ((el === ida ? p : T - 1 - p) + .5) / FPS; }
  function posDe(el) { var j = Math.min(T - 1, Math.max(0, Math.floor(el.currentTime * FPS + .001))); return el === ida ? j : T - 1 - j; }
  function resto(p) { return dir > 0 ? (alvo - p + T) % T : (p - alvo + T) % T; }
  function srcStill(i) { return (D.base || '/m') + '/paradas/' + i + '-' + hora + '.webp' + MV; }
  function srcVideo(volta_) { return (D.base || '/m') + '/voo/' + hora + '/voo' + (volta_ ? '-volta' : '') + '.mp4' + MV; }
  function foto() { trocarImgFilme(srcStill(vista)); }
  function trocarImgFilme(src) {
    var velha = $$('img.still', filme).pop();
    if (velha && velha.getAttribute('src') === src && velha.classList.contains('on')) return;
    var nova = new Image(); nova.className = 'still'; nova.alt = ''; nova.setAttribute('aria-hidden', 'true'); nova.decoding = 'async';
    nova.onload = function () {
      (nova.decode ? nova.decode().catch(function () {}) : Promise.resolve()).then(function () {
        if (rodando) return;
        filme.insertBefore(nova, $('.veu', filme));
        requestAnimationFrame(function () { requestAnimationFrame(function () { nova.classList.add('on'); }); });
        setTimeout(function () { $$('img.still', filme).forEach(function (x) { if (x !== nova) x.remove(); }); }, 700);
      });
    };
    nova.src = src;
  }
  function esconderFotos() { $$('img.still', filme).forEach(function (s) { s.classList.remove('on'); }); }
  function marcarVista(i) {
    cards.forEach(function (c, k) { c.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
    rumo.forEach(function (r, k) { r.classList.toggle('on', k === i); });
    var trilho = cards[i] && cards[i].parentNode;
    if (trilho && trilho.scrollWidth > trilho.clientWidth + 2) trilho.scrollTo({ left: cards[i].offsetLeft - 20, behavior: CALMA ? 'auto' : 'smooth' });
    if (agora && VISTAS[i]) {
      agora.textContent = '';
      var b = document.createElement('b'); b.textContent = VISTAS[i].nome;
      var s = document.createElement('span'); s.textContent = VISTAS[i].frase;
      agora.appendChild(b); agora.appendChild(s);
      agora.classList.remove('troca'); void agora.offsetWidth; agora.classList.add('troca');
    }
  }
  function voando(i) { cards.forEach(function (c, k) { c.classList.toggle('voando', rodando && k === i); }); }
  function carregar() {
    [ida, volta].forEach(function (v) { if (v) { v.pause(); v.classList.remove('on'); } });
    pronto = false; rodando = false;
    if (!usaVideo()) { filme.classList.add('sem-video'); foto(); return; }
    filme.classList.remove('sem-video');
    var minha = ++carga;
    volta.preload = 'none'; ida.src = srcVideo(false); volta.src = srcVideo(true);
    ida.addEventListener('loadeddata', function () {
      if (minha !== carga) return;
      ida.addEventListener('seeked', function () {
        if (minha !== carga) return;
        pronto = true; ativo = ida;
        setTimeout(function () { if (minha === carga) { volta.preload = 'auto'; volta.load(); } }, 1200);
        if (alvo !== pos) partir();
      }, { once: true });
      ida.currentTime = tempo(ida, pos);
    }, { once: true });
    ida.load();
  }
  function semVideo() {
    videoOk = false; rodando = false; filme.classList.add('sem-video');
    [ida, volta].forEach(function (v) { v.pause(); v.classList.remove('on'); v.removeAttribute('src'); v.load(); });
    vista = Math.round(alvo / Q) % N; foto();
  }
  function esperarSeek(el, t, cb) {
    if (Math.abs(el.currentTime - t) < .5 / FPS && el.readyState >= 2) { cb(); return; }
    var feito = false; function fim() { if (feito) return; feito = true; el.removeEventListener('seeked', fim); cb(); }
    el.addEventListener('seeked', fim); el.currentTime = t; setTimeout(fim, 1200);
  }
  function partir() {
    if (!pronto) return;
    var f = (alvo - pos + T) % T, b = (pos - alvo + T) % T;
    if (f === 0) { parar(); return; }
    var d = f <= b ? 1 : -1, el = d > 0 ? ida : volta;
    if (d < 0 && volta.readyState < 2) { d = 1; el = ida; }      // a cópia de trás pra frente ainda carrega
    dir = d; restoAnt = Infinity;
    var vel = Math.min(2.4, Math.max(1, Math.min(f, b) / Q / 1.4));   // trecho longo voa mais rápido
    ida.playbackRate = volta.playbackRate = vel;
    if (ativo === el && rodando) return;
    if (ativo && rodando) { ativo.pause(); pos = posDe(ativo); }
    rodando = true; voando(Math.round(alvo / Q) % N);
    esperarSeek(el, tempo(el, pos), function () {
      if (dir !== d) return;
      el.classList.add('on'); if (ativo && ativo !== el) ativo.classList.remove('on');
      ativo = el; esconderFotos();
      var pr = el.play(); if (pr && pr.catch) pr.catch(semVideo);
      requestAnimationFrame(passo);
    });
  }
  function passo() {
    if (!rodando || !ativo) return;
    var el = ativo;
    if (el.ended || el.currentTime >= el.duration - .5 / FPS) {     // emenda do loop: o último quadro encosta no primeiro
      pos = 0;                                   // ida no fim = quadro 0; volta no fim = quadro 0 também
      if (resto(pos) === 0) { parar(); return; }
      el.currentTime = .5 / FPS; var pr = el.play(); if (pr && pr.catch) pr.catch(function () {});
      restoAnt = resto(pos); requestAnimationFrame(passo); return;
    }
    var p = posDe(el), r = resto(p);
    if (r === 0 || r > restoAnt) { pos = alvo; parar(); return; }
    restoAnt = r; pos = p; requestAnimationFrame(passo);
  }
  function parar() {
    rodando = false;
    if (ativo) { ativo.pause(); ativo.currentTime = tempo(ativo, alvo); }
    pos = alvo; vista = Math.round(alvo / Q) % N; voando(-1);
    var outro = ativo === ida ? volta : ida;
    if (outro && outro.readyState >= 1) outro.currentTime = tempo(outro, pos);
    foto();
  }
  function irPara(i) {
    if (i < 0 || i >= N) return;
    marcarVista(i);
    alvo = i * Q;
    if (!usaVideo()) { vista = i; pos = alvo; foto(); return; }
    if (!pronto) return;                       // parte sozinho quando o vídeo ficar pronto
    partir();
  }
  grupo('hora-voo', function (h) {
    if (rodando && ativo) { ativo.pause(); pos = posDe(ativo); rodando = false; }
    hora = h; vista = Math.round(alvo / Q) % N; pos = alvo = vista * Q; voando(-1);
    foto(); carregar();
  });
  var trava = 0, ultIdx = 0;
  function idxRolagem() {
    var r = secVoo.getBoundingClientRect(), curso = secVoo.offsetHeight - innerHeight;
    if (curso <= 0) return 0;
    var p = Math.min(1, Math.max(0, -r.top / curso));
    return Math.min(N - 1, Math.floor(p * N * .999));
  }
  addEventListener('scroll', function () {
    if (Date.now() < trava) return;
    var i = idxRolagem(); if (i === ultIdx) return; ultIdx = i; irPara(i);
  }, { passive: true });
  cards.forEach(function (c) {
    c.addEventListener('click', function () {
      var i = +c.getAttribute('data-i'), curso = secVoo.offsetHeight - innerHeight, topo = secVoo.getBoundingClientRect().top + scrollY;
      trava = Date.now() + 500; ultIdx = i;
      scrollTo({ top: topo + curso * ((i + .5) / N), behavior: 'instant' });
      irPara(i);
    });
  });
  window.__voo = function () { return { pos: pos, alvo: alvo, dir: dir, rodando: rodando, pronto: pronto, vista: vista, ativo: ativo && ativo.className }; };
  if (filme) {
    [ida, volta].forEach(function (v) { v.addEventListener('error', function () { if (v.getAttribute('src') && usaVideo()) semVideo(); }); });
    carregar();
    // fotos das outras horas e das próximas paradas, aquecidas aos poucos
    setTimeout(function () { for (var k = 0; k < N; k++) { (new Image()).src = srcStill(k); } }, 2500);
  }


  /* ================================================================== 2. da sacada */
  var SAC = D.sacadas || [], sc = { id: SAC[0] && SAC[0].id, hora: '17h' }, qS2 = $('#q-sac');
  function arqS(id, h) { return (D.base || '/m') + '/sacada/' + id + '-' + h + '.webp' + MV; }
  function mostrarSacada() {
    var a = null; SAC.forEach(function (x) { if (x.id === sc.id) a = x; }); if (!a || !qS2) return;
    trocarImg(qS2, arqS(a.id, sc.hora), 'Vista da sacada do chalé ' + a.id + ', ' + (sc.hora === 'noite' ? 'à noite' : 'às ' + HT[sc.hora]) + ' (imagem renderizada, ilustrativa)');
    $('.rot', qS2).textContent = 'Chalé ' + a.id + ' · ' + HT[sc.hora];
    $('#sac-tit').textContent = a.nome; $('#sac-txt').textContent = a.frase;
  }
  if (qS2) {
    grupo('chale-sac', function (v) { sc.id = v; mostrarSacada(); });
    grupo('hora-sac', function (h) { sc.hora = h; mostrarSacada(); });
    mostrarSacada();
  }

  /* ================================================================== 3. sol na planta */
  var SOL = D.sol || {}, sEst = { d: 0, h: 15, piso: 'superior' };
  var qS = $('#q-sol'), fH = $('#r-hora'), oH = $('#o-hora'), gSol = $('.bussola .sol');
  var PONTOS = ['norte', 'nor-nordeste', 'nordeste', 'lés-nordeste', 'leste', 'lés-sudeste', 'sudeste', 'su-sudeste', 'sul', 'su-sudoeste', 'sudoeste', 'oés-sudoeste', 'oeste', 'oés-noroeste', 'noroeste', 'nor-noroeste'];
  function rumoTxt(az) { return PONTOS[Math.round(az / 22.5) % 16]; }
  function arqSol(p, d, h) { return (D.base || '/m') + '/sol/' + p + '-' + d + '-' + (h < 10 ? '0' : '') + h + '.webp' + MV; }
  function mostrarSol() {
    var dt = (SOL.datas || [])[sEst.d]; if (!dt || !qS) return;
    var q = null; dt.q.forEach(function (x) { if (x[0] === sEst.h) q = x; });
    trocarImg(qS, arqSol(sEst.piso, dt.id, sEst.h), 'Planta do pavimento ' + (sEst.piso === 'terreo' ? 'térreo' : 'superior') + ' do chalé com a luz do sol de ' + dt.dia + ' às ' + sEst.h + 'h (ilustrativa)');
    oH.textContent = sEst.h + 'h';
    if (q) {
      fH.setAttribute('aria-valuetext', sEst.h + 'h, sol a ' + Math.round(q[1]) + ' graus de altura');
      gSol.style.transform = 'rotate(' + (q[2] - (SOL.cima || 0)).toFixed(1) + 'deg)';
      var fr = $('#sol-frase'); fr.textContent = '';
      fr.appendChild(document.createTextNode(dt.nome + ' (' + dt.dia + '), ' + sEst.h + 'h: sol a ' + Math.round(q[1]) + '° de altura, vindo do ' + rumoTxt(q[2]) + '.'));
      var sm = document.createElement('small'); sm.textContent = dt.desc; fr.appendChild(sm);
    }
    clearTimeout(mostrarSol._t);
    mostrarSol._t = setTimeout(function () { [sEst.h - 1, sEst.h + 1].forEach(function (h) { if (h >= 6 && h <= 17) (new Image()).src = arqSol(sEst.piso, dt.id, h); }); }, 500);
  }
  if (qS) {
    grupo('epoca', function (v) { sEst.d = +v; mostrarSol(); });
    grupo('piso', function (v) { sEst.piso = v; mostrarSol(); });
    fH.addEventListener('input', function () { sEst.h = +fH.value; mostrarSol(); });
    mostrarSol();
  }

  /* ================================================================== 4. lazer */
  var LZ = D.lazer || [], lEst = { a: LZ[0] && LZ[0].id, h: '17h' }, qL = $('#q-laz');
  function mostrarLazer() {
    var a = null; LZ.forEach(function (x) { if (x.id === lEst.a) a = x; }); if (!a || !qL) return;
    trocarImg(qL, (D.base || '/m') + '/lazer/' + a.id + '-' + lEst.h + '.webp' + MV, a.nome + ' ' + (lEst.h === 'noite' ? 'à noite' : 'às ' + HT[lEst.h]) + ' (imagem renderizada, ilustrativa)');
    $('.rot', qL).textContent = a.nome + ' · ' + HT[lEst.h];
    $('#laz-txt').textContent = a.frase;
    $$('#lazer .aba img').forEach(function (im) { im.src = (D.base || '/m') + '/lazer/' + im.parentNode.getAttribute('data-v') + '-' + lEst.h + '-t.webp' + MV; });
  }
  if (qL) {
    grupo('area', function (v) { lEst.a = v; mostrarLazer(); });
    grupo('hora-laz', function (h) { lEst.h = h; mostrarLazer(); });
  }

  /* ================================================================== 5. por dentro */
  var AMB = D.dentro || [], qD = $('#q-den');
  if (qD) grupo('amb', function (v) {
    var a = null; AMB.forEach(function (x) { if (x.id === v) a = x; }); if (!a) return;
    trocarImg(qD, (D.base || '/m') + '/dentro/' + a.id + '.webp' + MV, a.nome + ' do chalé decorado (imagem renderizada, ilustrativa)');
    $('.rot', qD).textContent = a.nome; $('#den-txt').textContent = a.frase;
  });

  /* ================================================================== 6. escolha o chalé */
  var tab = $('#tabela'), ficha = $('#ficha'), uEst = { filtro: 'todos', sel: 1 };
  var NOMES = { disponivel: 'Disponível', reservado: 'Reservado', vendido: 'Vendido' };
  var CORES = { disponivel: ['#d5ecd9', '#1f5a32'], reservado: ['#fbe2b0', '#6b4600'], vendido: ['#e3e6e8', '#5f6f79'] };
  function bloco(u) { return u <= 11 ? 'A' : 'B'; }
  function etapa(u) { return u <= 11 ? 'Julho de 2026' : (u <= 18 ? 'Dezembro de 2027' : 'Janeiro de 2027'); }
  function situacao(u) {                              // fictícia, mas estável: sempre a mesma para o mesmo chalé
    var x = Math.sin(31.7 + u * 12.9898) * 43758.5453; x -= Math.floor(x);
    var lim = u <= 11 ? [.5, .65] : [.25, .38];
    return x < lim[0] ? 'vendido' : (x < lim[1] ? 'reservado' : 'disponivel');
  }
  function pad(u) { return (u < 10 ? '0' : '') + u; }
  function sacadaDe(u) {                             // a sacada renderizada mais perto, no mesmo bloco
    var m = null, dm = 99; SAC.forEach(function (x) { var n = +x.id; if (bloco(n) === bloco(u) && Math.abs(n - u) < dm) { dm = Math.abs(n - u); m = x; } });
    return m;
  }
  function montarTabela() {
    tab.textContent = '';
    ['A', 'B'].forEach(function (bl) {
      var col = document.createElement('div'); col.className = 'bloco';
      var h = document.createElement('p'); h.className = 'h'; h.textContent = 'Bloco ' + bl; col.appendChild(h);
      for (var i = 0; i < 11; i++) {
        var u = bl === 'A' ? i + 1 : i + 12, s = situacao(u), b = document.createElement('button');
        b.type = 'button'; b.className = 'ap'; b.setAttribute('data-s', s); b.setAttribute('data-u', u);
        b.textContent = pad(u);
        b.setAttribute('aria-label', 'Chalé ' + pad(u) + ', Bloco ' + bl + ', ' + NOMES[s].toLowerCase() + ' (fictício)');
        b.setAttribute('aria-pressed', uEst.sel === u ? 'true' : 'false');
        if (uEst.filtro === 'todos' || uEst.filtro === s) b.classList.add('sim');
        col.appendChild(b);
      }
      tab.appendChild(col);
    });
    tab.classList.toggle('filtra', uEst.filtro !== 'todos');
  }
  function mostrarFicha(u) {
    var s = situacao(u);
    ficha.textContent = '';
    var h = document.createElement('h3'); h.textContent = 'Chalé ' + pad(u) + ' · Bloco ' + bloco(u); ficha.appendChild(h);
    var e = document.createElement('span'); e.className = 'est'; e.textContent = NOMES[s] + ' (fictício)'; e.style.background = CORES[s][0]; e.style.color = CORES[s][1]; ficha.appendChild(e);
    var dl = document.createElement('dl');
    [['Área', '111 m², duplex'], ['Quartos', '3, sendo 1 suíte'], ['Varandas', 'Térrea e 2 no superior'], ['Garagem', '1 vaga coberta'], ['Entrega', etapa(u)], ['Valor', 'Sob consulta']].forEach(function (x) {
      var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = x[0]; dd.textContent = x[1]; d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
    });
    ficha.appendChild(dl);
    var sv = sacadaDe(u);
    if (sv) { var im = new Image(); im.src = arqS(sv.id, '17h'); im.alt = 'Vista da sacada de um chalé do Bloco ' + bloco(u) + ' (chalé ' + sv.id + ', ilustrativa)'; im.loading = 'lazy'; ficha.appendChild(im); }
    var z = document.createElement('a'); z.className = 'btn btn--zap'; z.target = '_blank'; z.rel = 'noopener';
    z.href = zap('Olá! Vi o Tibau Paradise em 3D e quero saber se o chalé ' + pad(u) + ' (Bloco ' + bloco(u) + ') está disponível. Pode me passar valores e condições?');
    z.textContent = 'Consultar este chalé'; ficha.appendChild(z);
    var v = document.createElement('a'); v.className = 'btn btn--linha'; v.href = '/3d'; v.textContent = 'Ver o chalé em 3D';
    ficha.appendChild(v);
  }
  if (tab) {
    montarTabela(); mostrarFicha(uEst.sel);
    tab.addEventListener('click', function (e) {
      var b = e.target.closest('.ap'); if (!b) return;
      uEst.sel = +b.getAttribute('data-u');
      $$('.ap', tab).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      mostrarFicha(uEst.sel);
    });
    grupo('filtro', function (v) { uEst.filtro = v; montarTabela(); });
  }

  /* botão voltar ao topo */
  var topo = $('.topo');
  if (topo) {
    addEventListener('scroll', function () { var v = $('#voo'); topo.classList.toggle('on', scrollY > (v ? v.offsetTop + v.offsetHeight - innerHeight * .5 : innerHeight * 1.5)); }, { passive: true });
    topo.addEventListener('click', function () { scrollTo({ top: 0, behavior: CALMA ? 'auto' : 'smooth' }); });
  }

  // recolher os textos do voo, deixando só o render
  (function () {
    var b = document.querySelector('.voo .recolher'), voo = document.querySelector('.voo');
    if (!b || !voo) return;
    b.addEventListener('click', function () {
      var on = !voo.classList.contains('limpo');
      voo.classList.toggle('limpo', on);
      b.setAttribute('aria-pressed', String(on));
      b.setAttribute('aria-label', on ? 'Mostrar os textos' : 'Ocultar os textos');
      b.querySelector('span').textContent = on ? 'Mostrar textos' : 'Ocultar textos';
    });
  })();
})();
