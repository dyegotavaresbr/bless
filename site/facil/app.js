/* Fácil Isenções: funil, simulador e atendimento com IA */
(() => {
  'use strict';
  const WA = '5584987483487';
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const brl = v => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
  const waLink = txt => `https://wa.me/${WA}?text=${encodeURIComponent(txt)}`;
  // No domínio próprio a IA roda em PHP na Hostinger; na Vercel, na função Node
  const API_IA = /facilisencoes\.com/.test(location.hostname) ? '/api/facil-ia.php' : '/api/facil-ia';
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- dados ---------- */
  // Alíquota média de IPVA para automóveis por UF (estimativa).
  const UFS = {
    AC:['Acre',2],AL:['Alagoas',3],AP:['Amapá',3],AM:['Amazonas',3],BA:['Bahia',2.5],CE:['Ceará',3],DF:['Distrito Federal',3.5],
    ES:['Espírito Santo',2],GO:['Goiás',3.75],MA:['Maranhão',2.5],MT:['Mato Grosso',3],MS:['Mato Grosso do Sul',3],MG:['Minas Gerais',4],
    PA:['Pará',2.5],PB:['Paraíba',2.5],PR:['Paraná',1.9],PE:['Pernambuco',2.4],PI:['Piauí',2.5],RJ:['Rio de Janeiro',4],
    RN:['Rio Grande do Norte',3],RS:['Rio Grande do Sul',3],RO:['Rondônia',3],RR:['Roraima',3],SC:['Santa Catarina',2],
    SP:['São Paulo',4],SE:['Sergipe',2.5],TO:['Tocantins',2]
  };
  const IPI = { '1.0': .05, flex: .08, hib: .09 };
  const ICMS = .12, IOF = .0338, TETO_IPI = 200000, ICMS_TOTAL = 70000, ICMS_PARC = 120000;

  for (const sel of $$('#f-uf, #s-uf')) {
    sel.innerHTML = Object.entries(UFS).sort((a, b) => a[1][0].localeCompare(b[1][0]))
      .map(([k, [n]]) => `<option value="${k}"${k === 'RN' ? ' selected' : ''}>${n}</option>`).join('');
  }

  // RN é o único estado com isenção de IPVA vitalícia; nas contas, estimamos 10 anos
  const VITALICIO = uf => uf === 'RN';
  const anosPadrao = uf => VITALICIO(uf) ? 10 : 4;
  const rotAnos = (uf, anos) => VITALICIO(uf) ? 'vitalício' : `${anos} ${anos > 1 ? 'anos' : 'ano'}`;

  /* Cálculo central, usado pelo funil, pelo simulador e pela IA local */
  function calcula({ valor, uf = 'RN', perfil = 'pcd', motor = 'flex', anos = anosPadrao(uf), financia = false, entrada = 40, iof = true, icms = true }) {
    const ipi = (perfil === 'taxi' || valor <= TETO_IPI) ? valor * IPI[motor] : 0;
    let icmsV = 0;
    if (icms) {
      if (valor <= ICMS_TOTAL) icmsV = valor * ICMS;
      else if (valor <= ICMS_PARC) icmsV = ICMS_TOTAL * ICMS;
    }
    const aliq = UFS[uf][1] / 100;
    let ipva = 0, base = valor - ipi - icmsV;
    for (let a = 0; a < anos; a++) { ipva += base * aliq; base *= .9; }
    const financiado = financia ? (valor - ipi - icmsV) * (1 - entrada / 100) : 0;
    const iofV = financia && iof ? financiado * IOF : 0;
    const total = ipi + icmsV + ipva + iofV;
    return { ipi, icms: icmsV, ipva, iof: iofV, total, compra: ipi + icmsV + iofV, com: valor - ipi - icmsV, pct: (ipi + icmsV) / valor };
  }

  /* ---------- WhatsApp genérico ---------- */
  const zapPadrao = waLink('Olá, Fácil Isenções! Vim pelo site e quero uma análise gratuita do meu caso.');
  $$('[data-zap]').forEach(a => { a.href = zapPadrao; a.target = '_blank'; });

  /* ---------- topo ---------- */
  const topo = $('#topo');
  addEventListener('scroll', () => topo.classList.toggle('sujo', scrollY > 8), { passive: true });

  /* ---------- reveal + contadores ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('vis'); io.unobserve(e.target);
  }), { threshold: .12 });
  $$('.rv:not(.vis)').forEach(el => io.observe(el));

  $$('[data-conta]').forEach(el => {
    const alvo = +el.dataset.conta, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const fmt = v => pre + Math.round(v).toLocaleString('pt-BR') + suf;
    if (reduz) { el.textContent = fmt(alvo); return; }
    const t0 = performance.now(), d = 1600;
    const passo = t => { const p = Math.min(1, (t - t0) / d); el.textContent = fmt(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(passo); };
    requestAnimationFrame(passo);
  });

  /* ---------- range com preenchimento ---------- */
  const pinta = r => r.style.setProperty('--p', ((r.value - r.min) / (r.max - r.min) * 100) + '%');
  $$('input[type=range]').forEach(r => { pinta(r); r.addEventListener('input', () => pinta(r)); });

  /* ================= FUNIL ================= */
  const funil = $('#funil');
  const resp = JSON.parse(localStorage.getItem('facil-funil') || '{}');
  let passo = 1, hist = [];
  const TOTAL = 6;

  const fValor = $('#f-valor');
  fValor.addEventListener('input', () => { $('#f-valor-txt').textContent = brl(fValor.value); });

  function pula(p) {
    if (resp.quem === 'taxi' && (p === 2 || p === 3)) return true;
    return false;
  }
  function mostra(p, voltando = false) {
    $$('.passo', funil).forEach(el => el.classList.remove('on', 'volta'));
    const alvo = $(`.passo[data-p="${p}"]`, funil);
    alvo.classList.add('on'); if (voltando) alvo.classList.add('volta');
    passo = p;
    $('#pn').textContent = Math.min(p, TOTAL);
    $('#pbar').style.width = (Math.min(p - 1, TOTAL) / TOTAL * 100) + '%';
    $('#f-voltar').style.visibility = (p === 1 || p === 7) ? 'hidden' : 'visible';
    const prox = $('#f-prox');
    prox.hidden = p === 7;
    prox.textContent = p === 6 ? 'Ver minha análise' : 'Continuar';
    const temOpcoes = $('.opcoes', alvo);
    prox.style.display = temOpcoes ? 'none' : '';
    if (p === 7) $('.passo-n', funil).textContent = 'Pronto!';
    const foco = $('input, .op[aria-pressed=true], .op', alvo);
    if (foco && hist.length) foco.focus({ preventScroll: true });
  }

  $$('.opcoes', funil).forEach(g => {
    const campo = g.dataset.campo;
    $$('.op', g).forEach(b => {
      b.setAttribute('aria-pressed', resp[campo] === b.dataset.v ? 'true' : 'false');
      b.addEventListener('click', () => {
        resp[campo] = b.dataset.v;
        $$('.op', g).forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
        salva();
        setTimeout(avanca, 220);
      });
    });
  });

  function avanca() {
    if (passo === 6) {
      const nome = $('#f-nome'), tel = $('#f-tel');
      if (!nome.value.trim()) { nome.focus(); nome.style.borderColor = '#e5484d'; return; }
      if (tel.value.replace(/\D/g, '').length < 10) { tel.focus(); tel.style.borderColor = '#e5484d'; return; }
      resp.nome = nome.value.trim(); resp.tel = tel.value.trim();
    }
    if (passo === 4) { resp.valor = +fValor.value; resp.uf = $('#f-uf').value; resp.pag = $('#f-pag').value; }
    salva();
    let p = passo + 1;
    while (pula(p)) p++;
    hist.push(passo);
    if (p === 7) resultado();
    mostra(p);
  }
  $('#f-prox').addEventListener('click', avanca);
  $('#f-voltar').addEventListener('click', () => { if (hist.length) mostra(hist.pop(), true); });
  funil.addEventListener('submit', e => { e.preventDefault(); avanca(); });
  $$('#f-nome, #f-tel').forEach(i => i.addEventListener('input', () => { i.style.borderColor = ''; }));
  $('#f-tel').addEventListener('input', e => {
    const d = e.target.value.replace(/\D/g, '').slice(0, 11);
    e.target.value = d.length > 6 ? `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}` : d.length > 2 ? `(${d.slice(0, 2)}) ${d.slice(2)}` : d;
  });

  function salva() { localStorage.setItem('facil-funil', JSON.stringify(resp)); }

  const ROT = {
    quem: { eu: 'para mim (PcD)', familiar: 'para um familiar', taxi: 'sou taxista', duvida: 'ainda não sei se tenho direito' },
    condicao: { fisica: 'deficiência física', tea: 'autismo (TEA)', intelectual: 'deficiência intelectual / Down', visual: 'deficiência visual', auditiva: 'deficiência auditiva', doenca: 'doença com sequela' },
    condutor: { condutor: 'a própria pessoa vai dirigir', 'nao-condutor': 'não condutor' },
    fase: { zero: 'começando do zero', laudo: 'já tenho laudo', renovar: 'renovação / troca de carro' }
  };

  function analise() {
    const taxi = resp.quem === 'taxi';
    const condutor = resp.condutor === 'condutor';
    const fisica = ['fisica', 'doenca'].includes(resp.condicao);
    const fin = resp.pag === 'fin';
    const valor = resp.valor || 110000, uf = resp.uf || 'RN';
    const itens = [
      { k: 'IPI', ok: taxi || valor <= TETO_IPI, d: taxi ? 'federal, sem teto' : 'federal, até R$ 200 mil' },
      { k: 'ICMS', ok: valor <= ICMS_PARC && resp.condicao !== 'auditiva', d: resp.condicao === 'auditiva' ? 'depende do estado' : valor <= ICMS_TOTAL ? 'total, até R$ 70 mil' : valor <= ICMS_PARC ? 'parcial, até R$ 120 mil' : 'acima do teto' },
      { k: 'IPVA', ok: true, d: VITALICIO(uf) ? 'vitalício no RN' : 'anual, regra de ' + uf },
      { k: 'IOF', ok: fin && (taxi || (condutor && fisica)), d: !fin ? 'só em financiamento' : (taxi || (condutor && fisica)) ? 'no financiamento' : 'só condutor c/ def. física' }
    ];
    if (uf === 'SP') itens.push({ k: 'Rodízio', ok: true, d: 'dispensa em SP capital' });
    if (!taxi && condutor) itens.push({ k: 'CNH especial', ok: true, d: 'a gente orienta' });
    const c = calcula({ valor, uf, perfil: taxi ? 'taxi' : 'pcd', financia: fin, iof: itens[3].ok, icms: itens[1].ok });
    return { itens, c, valor, uf, taxi };
  }

  function resumoTexto() {
    const { c, valor, uf } = analise();
    const l = [`Olá, Fácil Isenções! Sou ${resp.nome || ''} e fiz a análise no site:`];
    l.push(`• Carro: ${ROT.quem[resp.quem] || '-'}`);
    if (resp.condicao && resp.quem !== 'taxi') l.push(`• Condição: ${ROT.condicao[resp.condicao]}`);
    if (resp.condutor && resp.quem !== 'taxi') l.push(`• Quem dirige: ${ROT.condutor[resp.condutor]}`);
    l.push(`• Valor do carro: ${brl(valor)} (${resp.pag === 'fin' ? 'financiado' : 'à vista'}) · ${UFS[uf][0]}`);
    if (resp.fase) l.push(`• Fase: ${ROT.fase[resp.fase]}`);
    l.push(`• Economia estimada: ${brl(c.total)} ${VITALICIO(uf) ? 'com IPVA vitalício (estimativa de 10 anos)' : 'em 4 anos'}`);
    l.push('Quero seguir com a análise gratuita!');
    return l.join('\n');
  }

  function resultado() {
    const { itens, c, valor } = analise();
    const atencao = resp.quem === 'duvida' && !resp.condicao;
    const box = $('.resultado', funil);
    box.innerHTML = `
      <div class="ok${atencao ? ' atencao' : ''}">${resp.nome ? resp.nome.split(' ')[0] + ', ' : ''}${atencao ? 'vamos confirmar seu caso juntos.' : 'pelo que você contou, você tem direito.'}</div>
      <p style="margin:0;color:var(--muted);font-size:14px;font-weight:700">Economia estimada em 4 anos</p>
      <div class="eco-grande" data-alvo="${Math.round(c.total)}">R$ 0</div>
      <p style="font-size:14px;color:var(--muted)">Só na compra: <b style="color:var(--ink)">${brl(c.compra)}</b> a menos (carro de ${brl(valor)} sai por ~${brl(c.com)})</p>
      <ul class="lista-imp">${itens.map(i => `<li class="${i.ok ? '' : 'nao'}"><b>${i.ok ? '✓' : '–'} ${i.k}</b>${i.d}</li>`).join('')}</ul>
      <div class="acoes-r">
        <a class="btn btn-zap" href="${waLink(resumoTexto())}" target="_blank" rel="noopener"><svg aria-hidden="true"><use href="#i-zap"/></svg>Enviar análise no WhatsApp</a>
        <button type="button" class="btn btn-linha" id="r-chat">Tirar dúvidas agora</button>
      </div>
      <button type="button" class="voltar" id="r-refaz" style="margin-top:6px">↺ Refazer</button>`;
    contaAte($('.eco-grande', box), c.total);
    $('#r-chat').addEventListener('click', () => { abreChat(); conversaPosFunil(); });
    $('#r-refaz').addEventListener('click', () => {
      for (const k of Object.keys(resp)) delete resp[k];
      salva(); hist = []; $$('.op', funil).forEach(b => b.setAttribute('aria-pressed', 'false'));
      $('.passo-n', funil).innerHTML = '<span id="pn">1</span> de 6';
      mostra(1);
    });
    confete();
    if (window.facilTrack) facilTrack('analise_concluida', { perfil: resp.quem === 'taxi' ? 'taxi' : 'pcd', uf: resp.uf || 'RN', value: Math.round(c.total), currency: 'BRL' });
    // mantém simulador em sincronia
    sValor.value = valor; pinta(sValor); $('#s-uf').value = resp.uf || 'RN';
    if (resp.quem === 'taxi') escolheChip('perfil', 'taxi');
    if (resp.pag === 'fin') { sFin.setAttribute('aria-checked', 'true'); $('#s-fin-box').hidden = false; }
    sim();
  }

  function contaAte(el, alvo) {
    if (reduz) { el.textContent = brl(alvo); return; }
    const t0 = performance.now(), d = 1200;
    const f = t => { const p = Math.min(1, (t - t0) / d); el.textContent = brl(alvo * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(f); };
    requestAnimationFrame(f);
  }
  function confete() {
    if (reduz) return;
    const c = $('.confete', funil); c.innerHTML = '';
    const cores = ['#1dd1cd', '#13aab9', '#166c91', '#ee6a53', '#c24c56'];
    for (let i = 0; i < 40; i++) {
      const s = document.createElement('i');
      s.style.left = Math.random() * 100 + '%';
      s.style.background = cores[i % cores.length];
      s.style.animationDelay = Math.random() * .5 + 's';
      s.style.animationDuration = 1.2 + Math.random() * .9 + 's';
      c.appendChild(s);
    }
    setTimeout(() => { c.innerHTML = ''; }, 2800);
  }

  // restaura respostas anteriores
  if (resp.valor) { fValor.value = resp.valor; pinta(fValor); $('#f-valor-txt').textContent = brl(resp.valor); }
  if (resp.uf) $('#f-uf').value = resp.uf;
  if (resp.pag) $('#f-pag').value = resp.pag;
  if (resp.nome) $('#f-nome').value = resp.nome;
  if (resp.tel) $('#f-tel').value = resp.tel;
  mostra(1);

  $$('[data-volta-funil]').forEach(a => a.addEventListener('click', () => setTimeout(() => $('.op, input', $('.passo.on', funil))?.focus({ preventScroll: true }), 600)));

  /* ================= SIMULADOR ================= */
  const sValor = $('#s-valor'), sFin = $('#s-fin'), sEnt = $('#s-ent');
  const estado = { perfil: 'pcd', motor: 'flex' };
  function escolheChip(grupo, v) {
    estado[grupo] = v;
    $$(`[data-chips="${grupo}"] .chip`).forEach(c => c.setAttribute('aria-pressed', c.dataset.v === v ? 'true' : 'false'));
  }
  $$('[data-chips]').forEach(g => $$('.chip', g).forEach(c => c.addEventListener('click', () => { escolheChip(g.dataset.chips, c.dataset.v); sim(); })));
  sFin.addEventListener('click', () => {
    const on = sFin.getAttribute('aria-checked') !== 'true';
    sFin.setAttribute('aria-checked', on); $('#s-fin-box').hidden = !on; sim();
  });
  [sValor, sEnt, $('#s-anos')].forEach(el => el.addEventListener('input', sim));
  // No RN o IPVA é vitalício: trava o campo de anos
  const sAnos = $('#s-anos'), sUf = $('#s-uf');
  let anosAntes = sAnos.value;
  function travaAnos() {
    let vit = sAnos.querySelector('option[value="10"]');
    if (VITALICIO(sUf.value)) {
      if (!vit) { anosAntes = sAnos.value; vit = new Option('Vitalício', '10'); sAnos.add(vit); }
      sAnos.value = '10'; sAnos.disabled = true;
      sAnos.title = 'No Rio Grande do Norte a isenção de IPVA é vitalícia';
    } else if (vit) {
      vit.remove(); sAnos.disabled = false; sAnos.value = anosAntes; sAnos.title = '';
    }
    $('#s-anos-nota').hidden = !VITALICIO(sUf.value);
  }
  sUf.addEventListener('input', () => { travaAnos(); sim(); });

  const CORES = { ipi: '#1dd1cd', icms: '#13aab9', ipva: '#ee6a53', iof: '#c24c56' };
  let anim = null, mostrado = 0;
  function sim() {
    travaAnos();
    const valor = +sValor.value, anos = +$('#s-anos').value, uf = $('#s-uf').value, fin = sFin.getAttribute('aria-checked') === 'true';
    $('#s-valor-txt').textContent = brl(valor);
    $('#s-ent-txt').textContent = sEnt.value + '%';
    const c = calcula({ valor, uf, perfil: estado.perfil, motor: estado.motor, anos, financia: fin, entrada: +sEnt.value });
    const linhas = [
      ['ipi', 'IPI', c.ipi, estado.perfil === 'pcd' && valor > TETO_IPI ? 'acima do teto de R$ 200 mil' : 'na nota da concessionária'],
      ['icms', 'ICMS', c.icms, valor <= ICMS_TOTAL ? 'isenção total' : valor <= ICMS_PARC ? 'isenção parcial' : 'acima de R$ 120 mil'],
      ['ipva', `IPVA (${rotAnos(uf, anos)})`, c.ipva, VITALICIO(uf) ? 'isento por toda a vida · estimativa de 10 anos' : `${UFS[uf][1].toLocaleString('pt-BR')}% em ${uf}`],
      ['iof', 'IOF', c.iof, fin ? 'sobre o financiado' : 'só se financiar']
    ];
    $('#s-linhas').innerHTML = linhas.map(([k, n, v, d]) => `<li class="${v ? '' : 'zero'}"><i style="background:${CORES[k]}"></i><span>${n}<br><small>${d}</small></span><b>${brl(v)}</b></li>`).join('');
    $('#s-pilha').innerHTML = linhas.map(([k, , v]) => `<span style="width:${c.total ? v / c.total * 100 : 0}%;background:${CORES[k]}"></span>`).join('');
    $('#s-pct').textContent = `${Math.round(c.pct * 100)}% de desconto na compra + IPVA`;
    $('#s-sem').textContent = brl(valor);
    $('#s-com').textContent = brl(c.com);
    $('[data-zap-sim]').href = waLink(`Olá, Fácil Isenções! Simulei no site um carro de ${brl(valor)} em ${UFS[uf][0]} (${estado.perfil === 'taxi' ? 'taxista' : 'PcD'}) e a economia estimada foi de ${brl(c.total)}. Quero a análise gratuita!`);
    $('[data-zap-sim]').target = '_blank';
    // contador suave
    cancelAnimationFrame(anim);
    const de = mostrado, para = c.total, t0 = performance.now();
    const f = t => { const p = reduz ? 1 : Math.min(1, (t - t0) / 450); mostrado = de + (para - de) * (1 - Math.pow(1 - p, 3)); $('#s-total').textContent = brl(mostrado); if (p < 1) anim = requestAnimationFrame(f); };
    anim = requestAnimationFrame(f);
  }
  sim();

  /* ================= ATENDIMENTO / IA ================= */
  const chat = $('#chat'), fab = $('#fab'), msgs = $('#msgs'), txt = $('#txt'), sug = $('#sug');
  let iaOn = localStorage.getItem('facil-ia') !== 'off';
  const conversa = []; // {role, content}
  let ocupado = false;

  function aplicaIA() {
    $$('[data-ia-toggle]').forEach(b => b.setAttribute('aria-checked', iaOn));
    $('#chat-nome').textContent = iaOn ? 'Assistente Fácil' : 'Equipe Fácil';
    $('#chat-status').textContent = iaOn ? 'Responde na hora' : 'Atendimento com a equipe';
    $('#chat-rod').textContent = iaOn ? 'Orientação geral. A equipe confirma os detalhes do seu caso.' : 'Sua mensagem segue para a equipe pelo WhatsApp.';
    txt.placeholder = iaOn ? 'Escreva sua dúvida' : 'Escreva sua mensagem';
  }
  $$('[data-ia-toggle]').forEach(b => b.addEventListener('click', () => {
    iaOn = !iaOn; localStorage.setItem('facil-ia', iaOn ? 'on' : 'off'); aplicaIA();
    if (!chat.hidden || msgs.children.length) {
      bolha('sis', iaOn ? 'Respostas automáticas ligadas' : 'Respostas automáticas desligadas. Agora você fala com a equipe.');
      sugestoes();
    }
  }));
  aplicaIA();

  function abreChat() {
    chat.hidden = false; fab.hidden = true; fab.setAttribute('aria-expanded', 'true');
    if (!msgs.children.length) boasVindas();
    setTimeout(() => txt.focus(), 300);
  }
  function fechaChat() { chat.hidden = true; fab.hidden = false; fab.setAttribute('aria-expanded', 'false'); fab.focus(); }
  fab.addEventListener('click', abreChat);
  $('#chat-fechar').addEventListener('click', fechaChat);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !chat.hidden) fechaChat(); });

  function bolha(tipo, texto, opts = {}) {
    const d = document.createElement('div');
    d.className = 'm ' + tipo + (opts.humano ? ' humano' : '');
    if (tipo === 'bot') {
      const t = document.createElement('span'); t.className = 'tag';
      t.textContent = opts.humano ? 'Equipe Fácil' : 'Assistente Fácil';
      d.appendChild(t); d.appendChild(document.createElement('br'));
    }
    d.appendChild(document.createTextNode(texto));
    if (opts.link) {
      const a = document.createElement('a');
      a.href = opts.link.href; a.target = '_blank'; a.rel = 'noopener';
      a.className = 'btn btn-zap'; a.style.cssText = 'margin-top:10px;padding:9px 14px;font-size:14px;display:flex';
      a.innerHTML = '<svg aria-hidden="true"><use href="#i-zap"/></svg>';
      a.appendChild(document.createTextNode(opts.link.txt));
      d.appendChild(a);
    }
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight;
    return d;
  }
  function digitando() {
    const d = document.createElement('div'); d.className = 'm bot digitando'; d.innerHTML = '<i></i><i></i><i></i>';
    msgs.appendChild(d); msgs.scrollTop = msgs.scrollHeight; return d;
  }
  function sugestoes() {
    const lista = iaOn
      ? ['Quem tem direito?', 'Autista tem direito?', 'Quanto economizo num carro de R$ 120 mil?', 'Quanto tempo demora?', 'Falar com atendente']
      : ['Quero uma análise gratuita', 'Já tenho laudo', 'Quero renovar minha isenção'];
    sug.innerHTML = '';
    lista.forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => envia(s)); sug.appendChild(b); });
  }
  function boasVindas() {
    if (iaOn) bolha('bot', 'Oi! Sou a assistente da Fácil. Posso explicar quem tem direito, fazer a conta da sua economia ou chamar alguém da equipe. Por onde começamos?');
    else bolha('bot', 'Oi! Aqui é a equipe da Fácil. Escreva sua mensagem e ela segue para a gente no WhatsApp.', { humano: true });
    sugestoes();
  }
  function conversaPosFunil() {
    const { c, valor, uf } = analise();
    const n = resp.nome ? resp.nome.split(' ')[0] : '';
    const t = `${n ? n + ', vi' : 'Vi'} sua análise: carro de ${brl(valor)} em ${UFS[uf][0]}, com economia estimada de ${brl(c.total)} ${VITALICIO(uf) ? 'com o IPVA vitalício do RN' : 'em 4 anos'}. Quer que eu explique os próximos passos ou os documentos que você vai precisar?`;
    if (iaOn) bolha('bot', t); else bolha('bot', 'Recebemos sua análise! Toque abaixo para enviá-la ao especialista.', { humano: true, link: { href: waLink(resumoTexto()), txt: 'Enviar análise no WhatsApp' } });
    sug.innerHTML = '';
    ['Quais documentos preciso?', 'Quais os próximos passos?', 'Falar com atendente'].forEach(s => { const b = document.createElement('button'); b.type = 'button'; b.textContent = s; b.addEventListener('click', () => envia(s)); sug.appendChild(b); });
  }

  $('#envio').addEventListener('submit', e => { e.preventDefault(); envia(txt.value); });

  async function envia(texto) {
    texto = (texto || '').trim().slice(0, 500);
    if (!texto || ocupado) return;
    txt.value = '';
    bolha('eu', texto);
    conversa.push({ role: 'user', content: texto });

    if (!iaOn) {
      const m = `Olá, Fácil Isenções! ${texto}`;
      bolha('bot', 'Perfeito! Toque no botão para enviar sua mensagem ao especialista. Respondemos em horário comercial.', { humano: true, link: { href: waLink(m), txt: 'Enviar no WhatsApp' } });
      return;
    }

    if (/atendente|humano|pessoa real|especialista|whats|falar com (alg|voc)/i.test(texto)) {
      bolha('bot', 'Claro! Vou te passar para um especialista da equipe. É só tocar abaixo que a conversa abre no WhatsApp com seu resumo.', { link: { href: waLink(resp.nome ? resumoTexto() : 'Olá, Fácil Isenções! Vim pelo site e quero falar com um especialista.'), txt: 'Falar com especialista' } });
      return;
    }

    ocupado = true;
    const dg = digitando();
    let resposta = null;
    try {
      const ctl = new AbortController(); const to = setTimeout(() => ctl.abort(), 20000);
      const r = await fetch(API_IA, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: ctl.signal,
        body: JSON.stringify({ mensagens: conversa.slice(-10), contexto: contextoLead() })
      });
      clearTimeout(to);
      if (r.ok) { const j = await r.json(); resposta = j.resposta || null; }
    } catch (_) { /* sem servidor de IA: usa a base local */ }
    if (!resposta) { await new Promise(r => setTimeout(r, 500 + Math.random() * 500)); resposta = iaLocal(texto); }
    dg.remove();
    conversa.push({ role: 'assistant', content: resposta });
    const querZap = /whatsapp|especialista/i.test(resposta);
    bolha('bot', resposta, querZap ? { link: { href: waLink(resp.nome ? resumoTexto() : `Olá, Fácil Isenções! ${texto}`), txt: 'Continuar no WhatsApp' } } : {});
    ocupado = false;
  }

  function contextoLead() {
    if (!resp.quem) return null;
    const { c, valor, uf } = analise();
    return {
      perfil: ROT.quem[resp.quem], condicao: ROT.condicao[resp.condicao], condutor: ROT.condutor[resp.condutor],
      fase: ROT.fase[resp.fase], valor, uf, economia_estimada: Math.round(c.total), nome: resp.nome ? resp.nome.split(' ')[0] : undefined
    };
  }

  /* Base de conhecimento local: usada quando o servidor de IA não está disponível */
  const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  const KB = [
    [/(autis|tea\b|espectro)/, 'Sim! Pessoas com autismo (TEA), em qualquer nível de suporte, têm direito à isenção de IPI e, na maioria dos estados, de ICMS e IPVA. Se a pessoa não for dirigir, até 3 condutores podem ser indicados. Precisa de laudo médico com o CID. Quer que um especialista analise o caso pelo WhatsApp?'],
    [/(down|intelectual|mental)/, 'Pessoas com deficiência intelectual ou Síndrome de Down têm direito à compra com isenção de IPI, ICMS e IPVA, conforme o estado. Se a pessoa não for dirigir, até 3 condutores podem ser indicados.'],
    [/(nao condutor|nao dirig|nao sabe dirigir|quem vai dirigir|crianca|idoso)/, 'Quem não dirige também tem direito! Pessoas com deficiência de qualquer idade, inclusive crianças, podem comprar o carro com isenção mesmo sem dirigir. São indicados até 3 condutores autorizados.'],
    [/(document|papel|preciso levar|o que precisa)/, 'Em geral: RG e CPF da pessoa com deficiência (e do responsável, se for menor), comprovante de residência, laudo médico com CID, CNH (se for condutor) e comprovante de renda/capacidade de compra de quem paga. A lista exata depende do estado e a gente passa tudo certinho no WhatsApp.'],
    [/(quanto tempo|demora|prazo|dias)/, 'Do laudo até a compra, costuma levar de 60 a 120 dias. O IPI sai primeiro (Receita Federal) e o ICMS na SEFAZ costuma levar de 60 a 90 dias. No RN, o ICMS sai em 1 a 2 semanas. Quem já tem laudo ganha tempo.'],
    [/(usado|seminovo)/, 'IPI e ICMS valem só para carro 0km. A isenção de IPVA pode valer para usado, conforme as regras do seu estado.'],
    [/(renov|trocar de carro|de novo|quantos anos)/, 'Para PcD, a isenção de IPI pode ser usada novamente após 3 anos (antes eram 2 para quem comprou até 2022). Taxistas renovam a cada 2 anos. Ajudamos na renovação e na venda do carro antigo.'],
    [/(taxi|taxista)/, 'Taxistas com permissão ou autorização têm isenção de IPI e IOF na compra do 0km, e de ICMS/IPVA conforme o estado. A renovação pode ser feita a cada 2 anos.'],
    [/(cnh|carteira|habilita)/, 'Se a pessoa com deficiência for dirigir, ela precisa da CNH especial, com as restrições anotadas pelo DETRAN após a junta médica. A gente orienta e acompanha esse passo.'],
    [/(custa|preco da assessoria|honorario|cobra|valor do servico|gratis|gratuit)/, 'A análise inicial é gratuita. Depois dela, você recebe o valor dos honorários de forma clara, antes de começar qualquer coisa. Quer que um especialista faça sua análise agora?'],
    [/(rodizio|vaga|cartao)/, 'Também cuidamos da dispensa de rodízio (São Paulo capital) e do cartão de estacionamento em vagas PcD.'],
    [/(iof|financ)/, 'O IOF é isento no financiamento para condutores com deficiência física e para taxistas. O IPI e o ICMS já saem direto na nota, então você financia um valor menor.'],
    [/(teto|limite|valor maximo|ate quanto)/, 'Tetos atuais: IPI para carros até R$ 200 mil; ICMS total até R$ 70 mil e parcial até R$ 120 mil; IPVA conforme o estado. Use o simulador do site para ver sua economia.'],
    [/(onde|cidade|estado|atende|mossoro|natal|rn\b)/, 'Nossa sede é em Mossoró/RN e atendemos todo o Brasil, de forma online, pelo WhatsApp.'],
    [/(direito|quem pode|tenho direito|elegiv)/, 'Têm direito: pessoas com deficiência física, visual, auditiva, intelectual ou mental, autistas, pessoas com doenças que deixam sequela (AVC, câncer, Parkinson…), conforme o laudo, condutoras ou não, além de taxistas. Faça o teste de 1 minuto no topo do site para ver o seu caso.'],
    [/(ipva)/, 'A isenção de IPVA é estadual e vale todo ano, inclusive para usados em muitos estados. Cada estado tem sua regra e teto.'],
    [/(icms)/, 'O ICMS é isento para carros até R$ 70 mil e parcialmente até R$ 120 mil, pela SEFAZ do seu estado, depois que o IPI é aprovado.'],
    [/(ipi)/, 'O IPI é federal e pedido à Receita Federal. Vale para carros 0km até R$ 200 mil (PcD) e sai em poucos dias após o laudo.'],
    [/(oi|ola|bom dia|boa tarde|boa noite)\b/, 'Oi! Me conta: o carro seria para você, para alguém da família ou você é taxista?']
  ];
  function iaLocal(texto) {
    const t = norm(texto);
    const m = t.match(/(\d{2,3}(?:[.,]\d{3})*)\s*(mil|k)?/);
    if (/(econom|quanto|simul|desconto)/.test(t) && m) {
      let v = +m[1].replace(/[.,]/g, '');
      if (m[2] || v < 1000) v *= 1000;
      if (v >= 30000 && v <= 400000) {
        const uf = resp.uf || $('#s-uf').value || 'RN';
        const c = calcula({ valor: v, uf, perfil: resp.quem === 'taxi' ? 'taxi' : 'pcd' });
        return `Num carro de ${brl(v)} em ${UFS[uf][0]}, a estimativa é:\n• IPI: ${brl(c.ipi)}\n• ICMS: ${brl(c.icms)}\n• IPVA (${VITALICIO(uf) ? 'vitalício, estimativa de 10 anos' : '4 anos'}): ${brl(c.ipva)}\nTotal: ${brl(c.total)} a menos. O carro sairia por cerca de ${brl(c.com)}.\nValores aproximados; o especialista confirma pelo modelo exato.`;
      }
    }
    if (/(econom|simul|quanto (eu )?(vou )?economiz)/.test(t)) return 'Me diz o valor do carro (ex.: "carro de 120 mil") que eu calculo na hora. Ou use o simulador logo abaixo do topo do site.';
    if (/(proximo|passo|como funciona|comecar|processo)/.test(t)) return 'Os passos são: 1) análise gratuita; 2) laudo médico; 3) DETRAN (CNH especial ou laudo de não condutor); 4) IPI na Receita Federal; 5) ICMS na SEFAZ; 6) compra com desconto na nota e pedido do IPVA. A gente cuida de toda a papelada.';
    for (const [re, r] of KB) if (re.test(t)) return r;
    return 'Boa pergunta! Para não te passar nada errado, o ideal é um especialista olhar seu caso. Quer continuar pelo WhatsApp? A análise é gratuita.';
  }
  /* ---------- etapas acompanham a rolagem ---------- */
  const trilha = $('#trilha');
  if (trilha) {
    const itens = $$('.etapas li', trilha);
    const linha = $('.trilha-linha', trilha);
    let pedido = false;
    const atualiza = () => {
      pedido = false;
      const r = trilha.getBoundingClientRect();
      const p = Math.max(0, Math.min(1, (innerHeight * .85 - r.top) / (r.height + innerHeight * .35)));
      linha.style.setProperty('--prog', (p * 100) + '%');
      itens.forEach((li, i) => li.classList.toggle('ativa', p >= i / (itens.length - 1) - .02));
    };
    addEventListener('scroll', () => { if (!pedido) { pedido = true; requestAnimationFrame(atualiza); } }, { passive: true });
    atualiza();
  }

  /* ---------- anéis do topo seguem o mouse ---------- */
  const aneis = $('#aneis svg'), hero = $('.hero');
  if (aneis && !reduz && matchMedia('(pointer:fine)').matches) {
    hero.addEventListener('pointermove', e => {
      const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5;
      aneis.style.transform = `translate(${x * -24}px, ${y * -18}px) rotate(${x * 6}deg)`;
    });
    hero.addEventListener('pointerleave', () => { aneis.style.transform = ''; });
  }

  /* carrinho anda com o scroll */
  const veiculo = $('#veiculo'), estrada = $('.estrada'), balao = $('#balao');
  if (veiculo && estrada && !reduz) {
    const frases = ['Até 30% mais barato', 'IPI, ICMS e IPVA a menos', 'Bora simular? ↓'];
    let atual = 0, alvo = 0, ultimo = 0, vel = 0, giro = 0, fraseI = 0, rodando = false;
    const calcAlvo = () => {
      const r = estrada.getBoundingClientRect();
      const base = Math.min(innerHeight, r.bottom + scrollY);       // onde a estrada termina no início
      const p = Math.min(1, Math.max(0, (base - r.bottom) / base)); // 0 parado, 1 quando a estrada sai da tela
      const pista = estrada.clientWidth - veiculo.offsetWidth - veiculo.offsetLeft * 2;
      return { x: p * Math.max(0, pista), p };
    };
    const passo = () => {
      const { x, p } = calcAlvo();
      alvo = x;
      atual += (alvo - atual) * 0.12;
      const dx = atual - ultimo; ultimo = atual;
      vel = vel * 0.8 + dx * 0.2;
      const raio = veiculo.offsetWidth * 18 / 250;                 // raio da roda em px
      giro += (dx / raio) * 57.3;
      veiculo.style.setProperty('--x', atual.toFixed(1) + 'px');
      veiculo.style.setProperty('--rot', giro.toFixed(1) + 'deg');
      veiculo.style.setProperty('--tilt', Math.max(-3, Math.min(3, -vel * 0.6)).toFixed(2) + 'deg');
      veiculo.style.setProperty('--vel', Math.min(1, Math.abs(vel) / 4).toFixed(2));
      estrada.style.setProperty('--dx', (-atual * 0.35).toFixed(1) + 'px');
      const f = p > 0.66 ? 2 : p > 0.3 ? 1 : 0;
      if (balao) balao.classList.toggle('esq', p > 0.5);
      if (f !== fraseI && balao) { fraseI = f; balao.textContent = frases[f]; balao.classList.add('troca'); }
      if (Math.abs(alvo - atual) > 0.2 || Math.abs(vel) > 0.05) requestAnimationFrame(passo);
      else { rodando = false; veiculo.style.setProperty('--vel', 0); veiculo.style.setProperty('--tilt', '0deg'); }
    };
    const acorda = () => { if (!rodando) { rodando = true; requestAnimationFrame(passo); } };
    addEventListener('scroll', acorda, { passive: true });
    addEventListener('resize', acorda);
  }

  /* menu mobile */
  const burger = $('#burger'), menuMob = $('#menu-mob');
  if (burger && menuMob) {
    const abreMenu = (abrir) => {
      menuMob.classList.toggle('aberto', abrir);
      document.body.classList.toggle('menu-on', abrir);
      burger.setAttribute('aria-expanded', String(abrir));
      burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
      if (abrir) setTimeout(() => $('a', menuMob).focus({ preventScroll: true }), 300);
    };
    burger.addEventListener('click', () => abreMenu(!menuMob.classList.contains('aberto')));
    $$('a', menuMob).forEach(a => a.addEventListener('click', () => abreMenu(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menuMob.classList.contains('aberto')) { abreMenu(false); burger.focus(); }
    });
    matchMedia('(min-width:981px)').addEventListener('change', e => { if (e.matches) abreMenu(false); });
  }

  /* fotos dos posts: se a imagem não existir, o card fica só com o texto */
  /* Voltar ao topo */
  const topoBtn = $('#topo-btn');
  if (topoBtn) {
    const mostra = () => topoBtn.classList.toggle('on', scrollY > 700);
    addEventListener('scroll', mostra, { passive: true }); mostra();
    topoBtn.addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: reduz ? 'auto' : 'smooth' }); });
  }

  $$('.post .foto').forEach((img) => {
    const semFoto = () => { img.closest('.post').classList.add('sem-foto'); img.hidden = true; };
    if (img.complete && !img.naturalWidth) semFoto(); else img.addEventListener('error', semFoto);
  });
})();
