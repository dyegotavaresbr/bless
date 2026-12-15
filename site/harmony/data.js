'use strict';
/* Dados de exemplo da Face Harmony. Gerados relativos a hoje, com semente fixa. */
window.FH_SEED = function () {
  let s = 20261214;
  const R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rnd = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const wpick = (a, w) => { let t = w.reduce((x, y) => x + y, 0), r = R() * t; for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; } return a[a.length - 1]; };
  const pad = n => String(n).padStart(2, '0');
  const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const addD = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const today = new Date(); today.setHours(12, 0, 0, 0);
  const T = ymd(today);
  let n = 1; const id = p => p + (n++).toString(36);
  const r2 = v => Math.round(v * 100) / 100;

  const cfg = {
    empresa: 'Face Harmony', slogan: 'Produtos injetáveis estéticos', whats: '5585984253135',
    profissional: 'Lorena Gurgel', imposto: 6, meta: 220000,
    taxas: { pix: 0, dinheiro: 0, debito: 1.39, credito1: 3.19, credito6: 4.59, credito12: 5.99 },
    abre: 8, fecha: 19
  };

  const produtos = [
    { id: 'rich', nome: 'Croma Rich', linha: 'Croma Saypha', cat: 'preenchedor', apres: '1 mL', img: 'croma-rich', venda: 230, custo: 158, com: 5, min: 10, uso: { un: 'seringa', por: 1 } },
    { id: 'volume', nome: 'Croma Volume', linha: 'Croma Saypha', cat: 'preenchedor', apres: '1 mL', img: 'croma-volume', venda: 230, custo: 158, com: 5, min: 10, uso: { un: 'seringa', por: 1 } },
    { id: 'vplus', nome: 'Croma Volume Plus', linha: 'Croma Saypha', cat: 'preenchedor', apres: '1 mL', img: 'croma-volume-plus', venda: 250, custo: 172, com: 5, min: 8, uso: { un: 'seringa', por: 1 } },
    { id: 'biogelis', nome: 'Biogelis Volume', linha: 'Pharmaesthetics', cat: 'preenchedor', apres: '2 mL (2 × 1 mL)', img: 'biogelis', venda: 430, custo: 298, com: 5, min: 5, uso: { un: 'seringa', por: 2 } },
    { id: 'belotero', nome: 'Belotero Intense', linha: 'Merz Aesthetics', cat: 'preenchedor', apres: '1 mL', img: 'belotero', venda: 260, custo: 181, com: 5, min: 8, uso: { un: 'seringa', por: 1 } },
    { id: 'subskin', nome: 'Subskin', linha: 'Perfectha', cat: 'preenchedor', apres: '3 mL (3 × 1 mL)', img: 'subskin', venda: 650, custo: 455, com: 5, min: 4, uso: { un: 'seringa', por: 3 } },
    { id: 'radiesse', nome: 'Radiesse', linha: 'Merz Aesthetics', cat: 'bioestimulador', apres: '1,5 mL', img: 'radiesse', venda: 660, custo: 468, com: 4, min: 4, uso: { un: 'seringa', por: 1 } },
    { id: 'sculptra', nome: 'Sculptra', linha: 'Galderma', cat: 'bioestimulador', apres: '150 mg / 5 mL', img: 'sculptra', venda: 850, custo: 612, com: 4, min: 4, uso: { un: 'frasco', por: 1 } },
    { id: 'dysport', nome: 'Dysport', linha: 'Ipsen', cat: 'toxina', apres: '500 UI', img: 'dysport', venda: 1150, custo: 838, com: 3, min: 5, uso: { un: 'UI', por: 500 } },
    { id: 'botox', nome: 'Botox', linha: 'Allergan', cat: 'toxina', apres: '200 UI', img: 'botox', venda: 1050, custo: 762, com: 3, min: 6, uso: { un: 'UI', por: 200 } },
    { id: 'xeomin', nome: 'Xeomin', linha: 'Merz', cat: 'toxina', apres: '100 U', img: 'xeomin', venda: 600, custo: 421, com: 3, min: 5, uso: { un: 'UI', por: 100 } }
  ].map(p => Object.assign({ anvisa: '', ativo: true }, p));
  const P = Object.fromEntries(produtos.map(p => [p.id, p]));

  const fornecedores = [
    { id: 'f1', nome: 'Dermo Distribuidora Nordeste', cnpj: '12.345.678/0001-90', tel: '85 3221-4400', contato: 'Marcos' },
    { id: 'f2', nome: 'AestheticPharma Distribuição', cnpj: '23.456.789/0001-01', tel: '11 4004-2210', contato: 'Bianca' },
    { id: 'f3', nome: 'MedFill Comércio de Produtos Médicos', cnpj: '34.567.890/0001-12', tel: '81 3033-9080', contato: 'Sérgio' }
  ];
  const fornDe = { rich: 'f1', volume: 'f1', vplus: 'f1', biogelis: 'f3', belotero: 'f2', subskin: 'f3', radiesse: 'f2', sculptra: 'f2', dysport: 'f1', botox: 'f2', xeomin: 'f2' };

  const equipe = [
    { id: 'e1', nome: 'Lorena Gurgel', cargo: 'Profissional', tel: '5585984253135', comProc: 0, meta: 0, cor: '#7a1d38' },
    { id: 'e2', nome: 'Camila Rocha', cargo: 'Vendedora', tel: '5585991110001', comProc: 0, meta: 90000 },
    { id: 'e3', nome: 'Rafael Moura', cargo: 'Vendedor', tel: '5585991110002', comProc: 0, meta: 70000 },
    { id: 'e4', nome: 'Juliana Pires', cargo: 'Vendedora', tel: '5585991110003', comProc: 0, meta: 60000 }
  ];

  const profs = [
    ['Dra. Ana Beatriz Holanda', 'Cirurgiã-dentista', 'CRO', 'CE', 'Fortaleza'], ['Dra. Mariana Albuquerque', 'Biomédica esteta', 'CRBM', 'CE', 'Fortaleza'],
    ['Dr. Felipe Saraiva', 'Médico dermatologista', 'CRM', 'CE', 'Fortaleza'], ['Dra. Luana Bezerra', 'Cirurgiã-dentista', 'CRO', 'CE', 'Eusébio'],
    ['Dra. Patrícia Nogueira', 'Enfermeira esteta', 'COREN', 'CE', 'Fortaleza'], ['Dra. Renata Pinheiro', 'Biomédica esteta', 'CRBM', 'CE', 'Sobral'],
    ['Dr. Thiago Cavalcante', 'Cirurgião-dentista', 'CRO', 'CE', 'Fortaleza'], ['Dra. Isabela Montenegro', 'Médica', 'CRM', 'CE', 'Fortaleza'],
    ['Dra. Carla Fontenele', 'Farmacêutica esteta', 'CRF', 'CE', 'Maracanaú'], ['Dra. Bruna Aragão', 'Cirurgiã-dentista', 'CRO', 'RN', 'Mossoró'],
    ['Dra. Helena Viana', 'Biomédica esteta', 'CRBM', 'CE', 'Caucaia'], ['Dr. Gustavo Benevides', 'Médico dermatologista', 'CRM', 'CE', 'Fortaleza'],
    ['Dra. Larissa Feitosa', 'Cirurgiã-dentista', 'CRO', 'CE', 'Juazeiro do Norte'], ['Dra. Sofia Rangel', 'Enfermeira esteta', 'COREN', 'PI', 'Teresina'],
    ['Dra. Vitória Queiroz', 'Biomédica esteta', 'CRBM', 'CE', 'Fortaleza'], ['Dr. Diego Matos', 'Cirurgião-dentista', 'CRO', 'CE', 'Aquiraz']
  ];
  const clientes = profs.map((p, i) => ({
    id: 'c' + (i + 1), tipo: 'prof', nome: p[0], prof: p[1], conselho: p[2], uf: p[3], cidade: p[4],
    reg: String(rnd(4000, 29999)), tel: '5585' + (988000000 + rnd(1000, 999999)), email: '',
    verificado: i < 14, verificadoEm: i < 14 ? ymd(addD(today, -rnd(30, 300))) : '', obs: ''
  }));
  const pacNomes = ['Aline Sampaio', 'Beatriz Lopes', 'Camila Teixeira', 'Daniela Freire', 'Eduarda Maia', 'Fernanda Castro', 'Gabriela Rolim', 'Heloísa Barros', 'Ingrid Lacerda', 'Joana Magalhães', 'Karina Souto', 'Letícia Arruda', 'Manuela Prado', 'Natália Girão', 'Olívia Menezes', 'Priscila Torres', 'Raquel Bastos', 'Sabrina Leitão', 'Tatiana Rios', 'Úrsula Pontes', 'Vanessa Araújo', 'Yasmin Correia', 'Rodrigo Esmeraldo', 'Marcela Studart', 'Clara Diógenes', 'Paula Mendonça', 'Lívia Bonfim', 'Renan Távora'];
  pacNomes.forEach((nm, i) => clientes.push({
    id: 'p' + (i + 1), tipo: 'paciente', nome: nm, tel: '5585' + (996000000 + rnd(1000, 999999)),
    nasc: ymd(new Date(rnd(1972, 2003), rnd(0, 11), rnd(1, 28))), obs: i % 5 === 0 ? 'Alergia a lidocaína: avaliar anestésico.' : ''
  }));
  const profIds = clientes.filter(c => c.tipo === 'prof' && c.verificado).map(c => c.id);
  const pacIds = clientes.filter(c => c.tipo === 'paciente').map(c => c.id);

  const procedimentos = [
    { id: 'pr1', nome: 'Toxina botulínica · 3 regiões', preco: 1200, dur: 45, cor: '#7a1d38', insumos: [{ prodId: 'botox', qtd: 50 }] },
    { id: 'pr2', nome: 'Toxina botulínica · full face', preco: 1800, dur: 60, cor: '#992a4a', insumos: [{ prodId: 'dysport', qtd: 250 }] },
    { id: 'pr3', nome: 'Preenchimento labial', preco: 1300, dur: 60, cor: '#b04a6a', insumos: [{ prodId: 'rich', qtd: 1 }] },
    { id: 'pr4', nome: 'Preenchimento de mandíbula', preco: 2600, dur: 75, cor: '#8a5f26', insumos: [{ prodId: 'vplus', qtd: 2 }] },
    { id: 'pr5', nome: 'Rinomodelação', preco: 1500, dur: 60, cor: '#a8743a', insumos: [{ prodId: 'belotero', qtd: 1 }] },
    { id: 'pr6', nome: 'Preenchimento de olheiras', preco: 1400, dur: 60, cor: '#c08a3e', insumos: [{ prodId: 'volume', qtd: 1 }] },
    { id: 'pr7', nome: 'Bioestimulador Sculptra', preco: 2900, dur: 60, cor: '#5e1029', insumos: [{ prodId: 'sculptra', qtd: 1 }] },
    { id: 'pr8', nome: 'Bioestimulador Radiesse', preco: 2400, dur: 60, cor: '#6b3a52', insumos: [{ prodId: 'radiesse', qtd: 1 }] },
    { id: 'pr9', nome: 'Avaliação facial', preco: 150, dur: 30, cor: '#9c7f86', insumos: [] },
    { id: 'pr10', nome: 'Retorno de toxina', preco: 0, dur: 30, cor: '#b6a0a6', insumos: [{ prodId: 'botox', qtd: 10 }] }
  ];

  const lotes = [], movs = [], lanc = [], comissoes = [], vendas = [], agenda = [];
  const fee = (forma, parc) => forma === 'credito' ? (parc <= 1 ? cfg.taxas.credito1 : parc <= 6 ? cfg.taxas.credito6 : cfg.taxas.credito12) : (cfg.taxas[forma] || 0);

  // Lotes atuais
  const stockPlan = { rich: [[14, 210], [12, 75]], volume: [[18, 260]], vplus: [[11, 300]], biogelis: [[7, 330]], belotero: [[3, 240]], subskin: [[2, 410]], radiesse: [[6, 380]], sculptra: [[5, 520], [3, 150]], dysport: [[8, 400]], botox: [[9, 340], [4, 120]], xeomin: [[3, 38], [6, 290]] };
  Object.entries(stockPlan).forEach(([pid, ls]) => ls.forEach(([q, dias], k) => {
    const ent = ymd(addD(today, -rnd(6, 70)));
    const L = { id: id('l'), prodId: pid, lote: (pid.slice(0, 3).toUpperCase()) + rnd(10000, 99999) + (k ? 'B' : 'A'), validade: ymd(addD(today, dias)), qtd: q, inicial: q + rnd(4, 16), custo: P[pid].custo, entrada: ent, fornId: fornDe[pid] };
    lotes.push(L);
    movs.push({ id: id('m'), data: ent + 'T10:00', prodId: pid, loteId: L.id, tipo: 'entrada', qtd: L.inicial, obs: 'NF de compra · ' + fornecedores.find(f => f.id === L.fornId).nome });
    const valor = r2(L.inicial * L.custo), venc = ymd(addD(new Date(ent + 'T12:00'), 28));
    lanc.push({ id: id('t'), tipo: 'despesa', cat: 'Compra de mercadoria', desc: P[pid].nome + ' · lote ' + L.lote, valor, data: ent, venc, pago: venc < T, dataPag: venc < T ? venc : '', fornId: L.fornId });
  }));

  // Vendas: últimos 150 dias
  const prodW = { rich: 9, volume: 8, vplus: 6, biogelis: 3, belotero: 4, subskin: 2, radiesse: 3, sculptra: 3, dysport: 5, botox: 7, xeomin: 5 };
  const pids = Object.keys(prodW), pw = pids.map(k => prodW[k]);
  let num = 1001;
  const curMonth = T.slice(0, 7);
  for (let i = 149; i >= 0; i--) {
    const d = addD(today, -i), wd = d.getDay();
    if (wd === 0) continue;
    const nV = wd === 6 ? rnd(0, 2) : rnd(2, 5) + (i < 30 && R() < .4 ? 1 : 0);
    for (let k = 0; k < nV; k++) {
      const itens = [], used = new Set(), nI = wpick([1, 2, 3], [5, 3, 2]);
      for (let j = 0; j < nI; j++) {
        let pid = wpick(pids, pw); if (used.has(pid)) continue; used.add(pid);
        const p = P[pid], q = p.cat === 'toxina' ? rnd(1, 3) : rnd(1, 6);
        itens.push({ prodId: pid, qtd: q, preco: p.venda, custo: p.custo, com: p.com, lotes: [] });
      }
      const sub = itens.reduce((a, x) => a + x.qtd * x.preco, 0);
      const desconto = sub > 3000 && R() < .35 ? r2(sub * 0.05) : 0;
      const total = r2(sub - desconto);
      const forma = wpick(['pix', 'credito', 'debito', 'dinheiro'], [46, 32, 14, 8]);
      const parc = forma === 'credito' ? wpick([1, 2, 3, 6, 10], [4, 2, 3, 3, 1]) : 1;
      const taxa = r2(total * fee(forma, parc) / 100);
      const h = rnd(9, 18), mi = rnd(0, 59);
      const v = { id: id('v'), num: num++, data: ymd(d) + 'T' + pad(h) + ':' + pad(mi), clienteId: pick(profIds), vendedorId: wpick(['e2', 'e3', 'e4'], [5, 4, 3]), itens, desconto, total, forma, parc, taxa, status: 'ok' };
      if (i === 0 && h > new Date().getHours()) v.data = ymd(d) + 'T' + pad(Math.max(8, new Date().getHours() - 1)) + ':' + pad(mi);
      vendas.push(v);
      // financeiro
      if (forma === 'credito') {
        const vp = r2((total - taxa) / parc);
        for (let p = 1; p <= parc; p++) { const venc = ymd(addD(d, 30 * p)); lanc.push({ id: id('t'), tipo: 'receita', cat: 'Venda de produtos', desc: 'Venda #' + v.num + ' · crédito ' + p + '/' + parc, valor: vp, data: ymd(d), venc, pago: venc <= T, dataPag: venc <= T ? venc : '', ref: v.id }); }
      } else {
        const venc = forma === 'debito' ? ymd(addD(d, 1)) : ymd(d);
        lanc.push({ id: id('t'), tipo: 'receita', cat: 'Venda de produtos', desc: 'Venda #' + v.num + ' · ' + forma, valor: r2(total - taxa), data: ymd(d), venc, pago: venc <= T, dataPag: venc <= T ? venc : '', ref: v.id });
      }
      const fator = total / sub;
      const base = itens.reduce((a, x) => a + x.qtd * x.preco * fator * x.com / 100, 0);
      comissoes.push({ id: id('k'), ref: v.id, origem: 'venda', pessoaId: v.vendedorId, data: ymd(d), base: total, valor: r2(base), pago: ymd(d).slice(0, 7) < curMonth, dataPag: ymd(d).slice(0, 7) < curMonth ? ymd(d).slice(0, 7) + '-28' : '' });
      if (i < 25) itens.forEach(x => movs.push({ id: id('m'), data: v.data, prodId: x.prodId, loteId: '', tipo: 'venda', qtd: -x.qtd, obs: 'Venda #' + v.num }));
    }
  }

  // Agenda da Lorena: 150 dias para trás, 14 para frente
  const procW = [8, 4, 6, 3, 3, 3, 2, 2, 4, 2];
  for (let i = -150; i <= 14; i++) {
    const d = addD(today, i), wd = d.getDay();
    if (wd === 0) continue;
    let t = 8 * 60 + rnd(0, 2) * 30; const end = (wd === 6 ? 13 : 18) * 60;
    const nA = wd === 6 ? rnd(1, 2) : (i > 7 ? rnd(1, 3) : rnd(2, 5));
    for (let k = 0; k < nA && t < end; k++) {
      const pr = wpick(procedimentos, procW);
      const st = i < 0 ? wpick(['concluido', 'faltou', 'cancelado'], [17, 2, 1]) : i === 0 ? (t + pr.dur < new Date().getHours() * 60 ? 'concluido' : 'confirmado') : i <= 2 ? wpick(['confirmado', 'agendado'], [2, 1]) : 'agendado';
      const a = { id: id('a'), data: ymd(d), hora: pad(Math.floor(t / 60)) + ':' + pad(t % 60), dur: pr.dur, pacienteId: pick(pacIds), procId: pr.id, profId: 'e1', valor: pr.preco, status: st, forma: '', obs: '' };
      if (st === 'concluido') {
        a.forma = wpick(['pix', 'credito', 'debito'], [5, 4, 1]);
        const parc = a.forma === 'credito' ? wpick([1, 3, 6], [3, 2, 2]) : 1; a.parc = parc;
        const taxa = r2(a.valor * fee(a.forma, parc) / 100); a.taxa = taxa;
        a.insumos = pr.insumos.map(x => ({ prodId: x.prodId, qtd: x.qtd, custo: r2(P[x.prodId].custo * x.qtd / P[x.prodId].uso.por) }));
        if (a.valor > 0) {
          const venc = a.forma === 'credito' ? ymd(addD(d, 30)) : a.forma === 'debito' ? ymd(addD(d, 1)) : ymd(d);
          lanc.push({ id: id('t'), tipo: 'receita', cat: 'Procedimentos', desc: pr.nome + ' · ' + pacNomes[pacIds.indexOf(a.pacienteId)], valor: r2(a.valor - taxa), data: ymd(d), venc, pago: venc <= T, dataPag: venc <= T ? venc : '', ref: a.id });
        }
        if (i > -20) a.insumos.forEach(x => movs.push({ id: id('m'), data: a.data + 'T' + a.hora, prodId: x.prodId, loteId: '', tipo: 'procedimento', qtd: -r2(x.qtd / P[x.prodId].uso.por), obs: pr.nome }));
      }
      agenda.push(a);
      t += pr.dur + wpick([0, 15, 30, 60, 90], [3, 2, 2, 2, 1]);
    }
  }

  // Despesas fixas (3 meses para trás + mês atual + próximo)
  const fixas = [['Aluguel da sala', 'Ocupação', 4800, 5], ['Folha e encargos', 'Pessoal', 12400, 5], ['Pró-labore', 'Pessoal', 8000, 5], ['Energia', 'Ocupação', 690, 12], ['Internet e telefone', 'Ocupação', 189, 15], ['Contabilidade', 'Serviços', 950, 10], ['Marketing e anúncios', 'Marketing', 2200, 18], ['Sistema de gestão', 'Serviços', 149, 20], ['Descarte de resíduos (RSS)', 'Serviços', 260, 22], ['Simples Nacional (DAS)', 'Impostos', 0, 20]];
  for (let m = -5; m <= 1; m++) {
    const ref = new Date(today.getFullYear(), today.getMonth() + m, 1);
    fixas.forEach(([desc, cat, val, dia]) => {
      const venc = ymd(new Date(ref.getFullYear(), ref.getMonth(), dia));
      let valor = val;
      if (desc.startsWith('Simples')) { const pm = ymd(new Date(ref.getFullYear(), ref.getMonth() - 1, 1)).slice(0, 7); valor = r2(vendas.filter(v => v.data.slice(0, 7) === pm).reduce((a, v) => a + v.total, 0) * cfg.imposto / 100); if (!valor) return; }
      if (desc.startsWith('Energia')) valor = val + rnd(-60, 80);
      lanc.push({ id: id('t'), tipo: 'despesa', cat, desc, valor, data: venc, venc, pago: venc < T, dataPag: venc < T ? venc : '' });
    });
  }
  // Comissões pagas viram despesa
  const byMonth = {};
  comissoes.filter(c => c.pago).forEach(c => { const k = c.dataPag + '|' + c.pessoaId; byMonth[k] = (byMonth[k] || 0) + c.valor; });
  Object.entries(byMonth).forEach(([k, v]) => { const [dt, pid] = k.split('|'); lanc.push({ id: id('t'), tipo: 'despesa', cat: 'Comissões', desc: 'Comissão · ' + equipe.find(e => e.id === pid).nome, valor: r2(v), data: dt, venc: dt, pago: true, dataPag: dt }); });

  movs.sort((a, b) => a.data < b.data ? 1 : -1);
  return { v: 1, cfg, produtos, fornecedores, equipe, clientes, procedimentos, lotes, movs, lanc, comissoes, vendas, agenda, seq: { venda: num, id: n } };
};
