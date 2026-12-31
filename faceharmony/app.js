'use strict';
(() => {
/* ============ nuvem (Supabase) ============ */
const SB_URL = 'https://zqxzkueswtpirmddwfdw.supabase.co';
const SB_KEY = 'sb_publishable_uqlvGCJwFBoeDCSDatje0g_nxe1hzHS';
const DEMO = typeof window.FH_SEED === 'function';
const DEMO_KEY = window.FH_KEY || 'fh-gestao-v1';
const sb = DEMO ? null : window.supabase.createClient(SB_URL, SB_KEY, { auth: { persistSession: true, autoRefreshToken: true } });
let S = null, ROLE = '', ME = null, USER = null;
const ADM = () => ROLE === 'admin';
const TABLES = ['produtos', 'fornecedores', 'equipe', 'clientes', 'procedimentos', 'lotes', 'vendas', 'agenda', 'movs', 'lanc', 'comissoes'];
const COLS = {
  produtos: 'id nome linha cat apres img venda custo com min uso anvisa ativo',
  fornecedores: 'id nome cnpj tel contato',
  equipe: 'id nome cargo tel com_proc meta cor',
  clientes: 'id tipo nome prof conselho uf cidade reg tel email verificado verificado_em nasc obs',
  procedimentos: 'id nome preco dur cor insumos',
  lotes: 'id prod_id lote validade qtd inicial custo entrada forn_id unidade',
  vendas: 'id num data cliente_id vendedor_id itens desconto total forma parc taxa status unidade',
  agenda: 'id data hora dur paciente_id proc_id prof_id valor status forma parc taxa insumos obs unidade',
  movs: 'id data prod_id lote_id tipo qtd obs',
  lanc: 'id tipo cat descricao valor data venc pago data_pag ref forn_id caixa',
  comissoes: 'id ref origem pessoa_id data base valor pago data_pag'
};
const JSONB = { uso: 1, itens: 1, insumos: 1 };
const toCamel = k => k === 'descricao' ? 'desc' : k.replace(/_([a-z])/g, (_, c) => c.toUpperCase());
const toSnake = k => k === 'desc' ? 'descricao' : k.replace(/[A-Z]/g, c => '_' + c.toLowerCase());
const fromDb = r => { const o = {}; for (const k in r) { if (k === 'created_at') continue; const v = r[k]; o[toCamel(k)] = v === null ? (k === 'insumos' ? [] : '') : v; } return o; };
const DEF = { verificado: false, ativo: true, pago: false, com_proc: 0, meta: 0, com: 0, min: 0, valor: 0, desconto: 0, base: 0, qtd: 0, custo: 0, venda: 0, preco: 0 };
const toDb = (t, o) => { const r = {}; COLS[t].split(' ').forEach(c => { let v = o[toCamel(c)]; if (v === undefined || v === '') v = c in DEF ? DEF[c] : c === 'insumos' ? [] : null; r[c] = v; }); return r; };
const SNAP = {};
const snapTake = t => { SNAP[t] = new Map(S[t].map(o => [o.id, JSON.stringify(toDb(t, o))])); };
async function fetchAll(t, order) {
  const out = [];
  for (let i = 0; ; i += 1000) {
    let q = sb.from(t).select(COLS[t].replace(/ /g, ',')).range(i, i + 999);
    q = order ? q.order(order, { ascending: false }).order('id') : q.order('id');
    const { data, error } = await q; if (error) throw error;
    out.push(...data); if (data.length < 1000) break;
  }
  return out.map(fromDb);
}
const DEMO_USERS = DEMO && document.getElementById('loginForm') ? (window.FH_DEMO_USERS || []) : null;
function loadDemo(u) {
  let d = null; try { d = JSON.parse(localStorage.getItem(DEMO_KEY)); } catch (e) { }
  S = d && d.v === 1 ? d : window.FH_SEED();
  if (!u) { ROLE = 'admin'; ME = { nome: 'Demonstração', papel: 'admin', equipeId: '' }; return; }
  const eq = u.papel === 'vendedora' ? (S.equipe.find(e => e.meta > 0) || {}) : {};
  ROLE = u.papel; ME = { nome: eq.nome || u.nome, papel: u.papel, equipeId: eq.id || '' }; USER = { email: u.email };
}
function startDemo(u) {
  loadDemo(u); LG.hidden = true; document.body.classList.remove('auth'); renderFoot();
  UI.pdv.vendedor = ADM() ? ((S.equipe.find(e => /vend/i.test(e.cargo) || e.meta > 0) || {}).id || '') : ME.equipeId;
  setSync('Salvo neste navegador', 'ok');
  if (!ADM() && !['pdv', 'vendas', 'clientes', 'comissoes'].includes(location.hash.slice(1))) location.hash = 'pdv';
  render();
}
async function loadData() {
  if (DEMO) return loadDemo();
  const { data: perf, error: pe } = await sb.from('perfis').select('nome,papel,equipe_id').eq('user_id', USER.id).maybeSingle();
  if (pe) throw pe; if (!perf) throw new Error('Este usuário não tem perfil de acesso. Fale com a administração.');
  ROLE = perf.papel; ME = { nome: perf.nome, papel: perf.papel, equipeId: perf.equipe_id || '' };
  const { data: cf, error: ce } = await sb.from('config').select('dados').eq('id', 1).single(); if (ce) throw ce;
  const N = { cfg: cf.dados };
  if (ADM()) {
    const res = await Promise.all(TABLES.map(t => fetchAll(t, t === 'movs' ? 'data' : null)));
    TABLES.forEach((t, i) => N[t] = res[i]);
  } else {
    const [eq, cli, cat, mv, ks] = await Promise.all([fetchAll('equipe'), fetchAll('clientes'), sb.rpc('catalogo'), sb.rpc('minhas_vendas'), fetchAll('comissoes')]);
    if (cat.error) throw cat.error; if (mv.error) throw mv.error;
    Object.assign(N, { equipe: eq, clientes: cli, comissoes: ks, fornecedores: [], procedimentos: [], agenda: [], movs: [], lanc: [] });
    N.produtos = cat.data.map(r => Object.assign(fromDb(r), { custo: 0 }));
    N.lotes = cat.data.flatMap(r => r.por_unidade ? Object.entries(r.por_unidade).filter(([, q]) => +q > 0).map(([un, q]) => ({ id: 'v' + r.id + '-' + un, prodId: r.id, lote: '', qtd: +q, custo: 0, validade: '9999-12-31', unidade: un }))
      : r.estoque > 0 ? [{ id: 'v' + r.id, prodId: r.id, lote: '', qtd: +r.estoque, custo: 0, validade: '9999-12-31' }] : []);
    N.vendas = mv.data.map(fromDb);
  }
  N.cfg.taxas = N.cfg.taxas || {};
  S = N; TABLES.forEach(snapTake); SNAP.cfg = JSON.stringify(S.cfg);
}
/* sincronização: compara com o último estado salvo e grava só o que mudou */
let syncing = Promise.resolve(), saveT, pend = false;
const setSync = (t, cls) => { const el = $('#sync'); if (el) { el.textContent = t; el.className = 'sync ' + (cls || ''); } };
async function syncNow() {
  pend = false; if (!S) return;
  const tabs = ADM() ? TABLES : ['clientes'];
  const ups = {}, dels = {}; let n = 0;
  tabs.forEach(t => {
    const old = SNAP[t] || new Map(), seen = new Set();
    S[t].forEach(o => { const j = JSON.stringify(toDb(t, o)); seen.add(o.id); if (old.get(o.id) !== j) { (ups[t] = ups[t] || []).push([o.id, j]); n++; } });
    old.forEach((_, id) => { if (!seen.has(id)) { (dels[t] = dels[t] || []).push(id); n++; } });
  });
  const cfgJ = ADM() ? JSON.stringify(S.cfg) : SNAP.cfg;
  if (!n && cfgJ === SNAP.cfg) return;
  setSync('Salvando…', 'busy');
  try {
    if (cfgJ !== SNAP.cfg) { const { error } = await sb.from('config').update({ dados: JSON.parse(cfgJ) }).eq('id', 1); if (error) throw error; SNAP.cfg = cfgJ; }
    for (const t of tabs) if (ups[t]) for (let i = 0; i < ups[t].length; i += 500) {
      const part = ups[t].slice(i, i + 500);
      const { error } = await sb.from(t).upsert(part.map(([, j]) => JSON.parse(j))); if (error) throw error;
      part.forEach(([id, j]) => SNAP[t].set(id, j));
    }
    for (const t of [...tabs].reverse()) if (dels[t]) {
      const { error } = await sb.from(t).delete().in('id', dels[t]); if (error) throw error;
      dels[t].forEach(id => SNAP[t].delete(id));
    }
    setSync('Salvo', 'ok');
  } catch (e) { console.error(e); setSync('Erro ao salvar', 'bad'); toast('Não foi possível salvar: ' + (e.message || e)); }
}
const flush = () => { clearTimeout(saveT); if (DEMO) { if (pend) { pend = false; try { localStorage.setItem(DEMO_KEY, JSON.stringify(S)); setSync('Salvo neste navegador', 'ok'); } catch (e) { toast('Não foi possível salvar neste navegador.'); } } return Promise.resolve(); } if (pend) syncing = syncing.then(syncNow); return syncing; };
const save = () => { pend = true; clearTimeout(saveT); setSync(DEMO ? 'Salvando…' : 'Alterações pendentes', 'busy'); saveT = setTimeout(flush, DEMO ? 150 : 400); };

/* ============ utilidades ============ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const r2 = v => Math.round(v * 100) / 100;
const r4 = v => Math.round(v * 10000) / 10000;
const sum = (a, f = x => x) => a.reduce((t, x) => t + (f(x) || 0), 0);
const brl = v => (v || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
const brlK = v => v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : v >= 1000 ? 'R$ ' + (v / 1000).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mil' : 'R$ ' + Math.round(v);
const nf = (v, d = 0) => (v || 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d });
const pct = (v, d = 1) => (isFinite(v) ? v : 0).toLocaleString('pt-BR', { minimumFractionDigits: d, maximumFractionDigits: d }) + '%';
const num = v => { if (typeof v === 'number') return v; const s = String(v ?? '').trim().replace(/[^\d,.-]/g, ''); return parseFloat(s.includes(',') ? s.replace(/\./g, '').replace(',', '.') : s) || 0; };
const pad = n => String(n).padStart(2, '0');
const ymd = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const today = () => ymd(new Date());
const toD = s => new Date(s.slice(0, 10) + 'T12:00');
const addD = (s, n) => { const d = toD(s); d.setDate(d.getDate() + n); return ymd(d); };
const diffD = (a, b) => Math.round((toD(a) - toD(b)) / 864e5);
const fd = s => s ? s.slice(8, 10) + '/' + s.slice(5, 7) : '';
const fdl = s => s ? fd(s) + '/' + s.slice(0, 4) : '';
const fdt = s => fd(s) + (s && s.length > 10 ? ' ' + s.slice(11, 16) : '');
const MES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
const SEM = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const mesNome = m => MES[+m.slice(5, 7) - 1] + ' de ' + m.slice(0, 4);
const addM = (m, n) => { const d = new Date(+m.slice(0, 4), +m.slice(5, 7) - 1 + n, 1); return ymd(d).slice(0, 7); };
const uid = p => p + crypto.randomUUID().replace(/-/g, '').slice(0, 14);
const nowISO = () => { const d = new Date(); return ymd(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
const onlyDigits = s => String(s || '').replace(/\D/g, '');
const waLink = (tel, txt) => 'https://wa.me/' + (onlyDigits(tel) ? onlyDigits(tel) : '') + '?text=' + encodeURIComponent(txt);
const fone = t => { const d = onlyDigits(t).replace(/^55/, ''); return d.length >= 10 ? '(' + d.slice(0, 2) + ') ' + d.slice(2, -4) + '-' + d.slice(-4) : t || ''; };
const first = n => String(n || '').replace(/^(Dra?\.)\s*/, '').split(' ')[0];

const P = id => S.produtos.find(p => p.id === id) || { nome: '(removido)', uso: { un: 'un', por: 1 }, venda: 0, custo: 0, com: 0 };
const C = id => S.clientes.find(c => c.id === id) || { nome: '(sem cliente)' };
const E = id => S.equipe.find(e => e.id === id) || { nome: '—' };
const PR = id => S.procedimentos.find(p => p.id === id) || { nome: '(removido)', insumos: [], preco: 0, dur: 30 };
const F = id => S.fornecedores.find(f => f.id === id) || { nome: '—' };
const CAT = { preenchedor: ['Preenchedores', 'Ácido hialurônico'], bioestimulador: ['Bioestimuladores', 'Estímulo de colágeno'], toxina: ['Toxina botulínica', 'Relaxamento muscular'], outro: ['Outros', 'Insumos e acessórios'] };
const FORMA = { pix: 'Pix', debito: 'Débito', credito: 'Crédito', dinheiro: 'Dinheiro' };
const UNS = () => (S.cfg.unidades && S.cfg.unidades.length ? S.cfg.unidades : [{ id: '', nome: 'Estoque' }]);
const MULTI = () => UNS().length > 1;
const unDe = l => l.unidade || UNS()[0].id;
const UN = id => (UNS().find(u => u.id === id) || { nome: id || '—' }).nome;
const naUn = (l, un) => !un || unDe(l) === un;
const valKey = l => l.validade || '9999-12-31';
const valChip = (v, t) => { if (!v) return '<span class="chip chip--warn">a informar</span>'; const dv = diffD(v, t); return `<span class="chip ${dv < 0 ? 'chip--bad' : dv <= 90 ? 'chip--warn' : ''}">${fdl(v)}${dv < 0 ? ' · vencido' : dv <= 90 ? ' · ' + dv + ' dias' : ''}</span>`; };
const unSeg = (cur, act, todas = true) => MULTI() ? `<div class="seg" role="group" aria-label="Unidade">${[...(todas ? [['', 'Todas']] : []), ...UNS().map(u => [u.id, u.nome])].map(([v, l]) => `<button type="button" data-act="${act}" data-v="${v}" aria-pressed="${cur === v}">${esc(l)}</button>`).join('')}</div>` : '';
const taxaPct = (forma, parc) => { const t = S.cfg.taxas; return forma === 'credito' ? (parc <= 1 ? t.credito1 : parc <= 6 ? t.credito6 : t.credito12) : (t[forma] || 0); };
const imgTag = (p, cls = 'thumb') => p.img ? `<img class="${cls}" src="img/${esc(p.img)}.webp" alt="" loading="lazy">` : `<span class="${cls}" style="display:grid;place-items:center;font:700 16px Cormorant,serif;color:var(--accent)">${esc((p.nome || '?').slice(0, 2))}</span>`;

/* ============ estoque ============ */
const estoque = (pid, un) => r4(sum(S.lotes.filter(l => l.prodId === pid && naUn(l, un)), l => l.qtd));
const fmtQtd = (p, q) => { const s = nf(q, q % 1 ? 2 : 0) + (q === 1 ? ' un.' : ' un.'); return p.uso && p.uso.un === 'UI' ? s + ' · ' + nf(q * p.uso.por) + ' UI' : (p.uso && p.uso.por > 1 ? s + ' · ' + nf(q * p.uso.por, 0) + ' ' + p.uso.un + 's' : s); };
const proxVenc = (pid, un) => S.lotes.filter(l => l.prodId === pid && l.qtd > 0 && l.validade && naUn(l, un)).map(l => l.validade).sort()[0] || '';
function baixar(pid, qtd, tipo, obs, data, un) {
  let rest = r4(qtd); const used = [];
  const ls = S.lotes.filter(l => l.prodId === pid && l.qtd > 0 && naUn(l, un)).sort((a, b) => valKey(a) < valKey(b) ? -1 : 1);
  for (const l of ls) {
    if (rest <= 0) break;
    const t = r4(Math.min(l.qtd, rest)); l.qtd = r4(l.qtd - t); rest = r4(rest - t);
    used.push({ loteId: l.id, qtd: t });
    S.movs.unshift({ id: uid('m'), data: data || nowISO(), prodId: pid, loteId: l.id, tipo, qtd: -t, obs });
  }
  return used;
}
function devolver(pid, qtd, used, obs, un) {
  if (used && used.length) used.forEach(u => { const l = S.lotes.find(x => x.id === u.loteId); if (l) { l.qtd = r4(l.qtd + u.qtd); S.movs.unshift({ id: uid('m'), data: nowISO(), prodId: pid, loteId: l.id, tipo: 'estorno', qtd: u.qtd, obs }); } });
  else { const l = S.lotes.filter(x => x.prodId === pid && naUn(x, un)).sort((a, b) => valKey(a) < valKey(b) ? 1 : -1)[0]; if (l) { l.qtd = r4(l.qtd + qtd); S.movs.unshift({ id: uid('m'), data: nowISO(), prodId: pid, loteId: l.id, tipo: 'estorno', qtd, obs }); } }
}
const alertasEstoque = () => S.produtos.filter(p => p.ativo !== false && estoque(p.id) < p.min);
const lotesVencendo = (dias = 90, un) => S.lotes.filter(l => l.qtd > 0 && l.validade && naUn(l, un) && diffD(l.validade, today()) <= dias).sort((a, b) => a.validade < b.validade ? -1 : 1);

/* ============ números ============ */
const minha = v => ADM() || !ME || !ME.equipeId || v.vendedorId === ME.equipeId;
const vendasOk = () => S.vendas.filter(v => v.status === 'ok' && minha(v));
const custoVenda = v => sum(v.itens, i => i.qtd * (i.custo || 0));
const inRange = (d, a, b) => d >= a && d <= b;
/* caixas: FaceHarmony recebe a venda de produtos; LE CLINIC, os procedimentos. Despesa: o caixa escolhido. */
const CAIXAS = { leclinic: 'LE CLINIC', faceharmony: 'FaceHarmony' };
const cxOf = l => l.caixa || (['Venda de produtos', 'Compra de mercadoria'].includes(l.cat) ? 'faceharmony' : 'leclinic');
const noCx = (l, cx) => !cx || cxOf(l) === cx;
const cxCom = k => k.origem === 'venda' ? 'faceharmony' : 'leclinic';
function resumo(a, b, cx = '') {
  const vs = cx === 'leclinic' ? [] : vendasOk().filter(v => inRange(v.data.slice(0, 10), a, b));
  const ag = cx === 'faceharmony' ? [] : S.agenda.filter(x => x.status === 'concluido' && inRange(x.data, a, b));
  const prod = sum(vs, v => v.total), proc = sum(ag, x => x.valor);
  const cmv = sum(vs, custoVenda), insumos = sum(ag, x => sum(x.insumos || [], i => i.custo));
  const taxas = sum(vs, v => v.taxa) + sum(ag, x => x.taxa || 0);
  const com = sum(S.comissoes.filter(k => inRange(k.data, a, b) && (!cx || cxCom(k) === cx)), k => k.valor);
  const imp = (prod + proc) * S.cfg.imposto / 100;
  const fixasL = S.lanc.filter(l => l.tipo === 'despesa' && noCx(l, cx) && !['Compra de mercadoria', 'Comissões', 'Impostos'].includes(l.cat) && inRange(l.venc, a, b));
  const fixas = sum(fixasL, l => l.valor);
  const mc = prod + proc - imp - taxas - cmv - insumos - com;
  return { vs, ag, prod, proc, receita: prod + proc, cmv, insumos, taxas, com, imp, fixas, fixasL, mc, lucro: mc - fixas, nV: vs.length, nA: ag.length };
}
const diaTot = d => sum(vendasOk().filter(v => v.data.slice(0, 10) === d), v => v.total) + sum(S.agenda.filter(x => x.status === 'concluido' && x.data === d), x => x.valor);
const mesRange = m => [m + '-01', ymd(new Date(+m.slice(0, 4), +m.slice(5, 7), 0))];
const taxaMedia = () => { const vs = vendasOk().filter(v => diffD(today(), v.data) <= 90); const t = sum(vs, v => v.total); return t ? sum(vs, v => v.taxa) / t * 100 : 2; };
function precos(p, venda = p.venda, custo = p.custo, com = p.com) {
  const imp = venda * S.cfg.imposto / 100, tx = venda * taxaMedia() / 100, cm = venda * com / 100;
  const liq = venda - custo - imp - tx - cm;
  return { bruta: venda ? (venda - custo) / venda * 100 : 0, imp, tx, cm, liq, mliq: venda ? liq / venda * 100 : 0, markup: custo ? venda / custo : 0 };
}
const sugerido = (custo, com, alvo) => { const d = 1 - (S.cfg.imposto + taxaMedia() + com + alvo) / 100; return d > 0 ? custo / d : 0; };

/* ============ ícones ============ */
const I = {
  painel: '<rect x="3" y="3" width="7" height="9" rx="2"/><rect x="14" y="3" width="7" height="5" rx="2"/><rect x="14" y="12" width="7" height="9" rx="2"/><rect x="3" y="16" width="7" height="5" rx="2"/>',
  pdv: '<path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>',
  vendas: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  agenda: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  procedimentos: '<path d="m18 2 4 4M17 7l3-3M19 9 8.7 19.3a1 1 0 0 1-1.4 0l-2.6-2.6a1 1 0 0 1 0-1.4L15 5M9 11l4 4M5 19l-3 3M14 4l6 6"/>',
  clientes: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6 6 0 0 1 3.5 6"/>',
  estoque: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  produtos: '<path d="M20.6 13.4 13.4 20.6a2 2 0 0 1-2.8 0L3 13V3h10l7.6 7.6a2 2 0 0 1 0 2.8z"/><circle cx="7.5" cy="7.5" r="1.5"/>',
  fornecedores: '<path d="M3 6h11v10H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>',
  financeiro: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  comissoes: '<path d="M19 5 5 19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/>',
  equipe: '<circle cx="12" cy="7" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  relatorios: '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 17v-3M12 17v-6M16 17v-2"/>',
  config: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  wa: '<path d="M21 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20.5l1.6-5.2A8.5 8.5 0 1 1 21 11.5z"/><path d="M9 9.5c.3 2.2 2.3 4.2 4.5 4.6"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  alert: '<path d="M12 3 2 20h20z"/><path d="M12 10v4M12 17h.01"/>',
  left: '<path d="m15 18-6-6 6-6"/>', right: '<path d="m9 18 6-6-6-6"/>',
  down: '<path d="M12 4v12M6 10l6 6 6-6M4 20h16"/>', mais: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>', check: '<path d="m5 12 5 5 9-10"/>'
};
const ic = (n, cls = '') => `<svg viewBox="0 0 24 24" aria-hidden="true" class="${cls}">${I[n]}</svg>`;

/* ============ navegação ============ */
const NAV = [['Visão geral'], ['painel', 'Painel'], ['Vendas'], ['pdv', 'Vender (PDV)'], ['vendas', 'Histórico de vendas'], ['Clínica'], ['agenda', 'Agenda · Lorena'], ['procedimentos', 'Procedimentos'], ['clientes', 'Clientes'], ['Estoque'], ['estoque', 'Estoque e lotes'], ['produtos', 'Produtos e preços'], ['fornecedores', 'Fornecedores'], ['Gestão'], ['financeiro', 'Financeiro'], ['comissoes', 'Comissões'], ['equipe', 'Equipe'], ['relatorios', 'Relatórios'], ['config', 'Configurações']];
const NAV_V = [['Vendas'], ['pdv', 'Vender (PDV)'], ['vendas', 'Minhas vendas'], ['clientes', 'Profissionais'], ['comissoes', 'Minhas comissões']];
const navList = () => ADM() ? NAV : NAV_V;
const MINI = () => document.documentElement.classList.contains('side-mini') && matchMedia('(min-width:981px)').matches;
function setMini(on) {
  document.documentElement.classList.toggle('side-mini', on); localStorage.setItem('fh-side', on ? 'mini' : 'full');
  const b = $('.side__toggle'); b.setAttribute('aria-pressed', on); b.setAttribute('aria-label', on ? 'Mostrar o menu completo' : 'Deixar só os ícones');
  $$('[data-tipmini]').forEach(x => { if (on) x.dataset.tip = x.dataset.tipmini; else x.removeAttribute('data-tip'); });
  if (S) renderNav((location.hash.slice(1) || '').split('/')[0] || (ADM() ? 'painel' : 'pdv'));
  setTimeout(drawCharts, 420);
}
const TAB_A = [['painel', 'Painel'], ['pdv', 'Vender'], ['agenda', 'Agenda'], ['estoque', 'Estoque']];
const TAB_V = [['pdv', 'Vender'], ['vendas', 'Vendas'], ['clientes', 'Clientes'], ['comissoes', 'Comissões']];
function renderNav(cur) {
  const NAV = navList();
  const badges = { estoque: alertasEstoque().length + lotesVencendo(60).length, agenda: S.agenda.filter(a => a.data === today() && ['agendado', 'confirmado'].includes(a.status)).length };
  $('#nav').innerHTML = NAV.map(n => n.length === 1 ? `<div class="nav__group">${n[0]}</div>` :
    `<a href="#${n[0]}"${n[0] === cur ? ' aria-current="page"' : ''}${MINI() ? ` data-tip="${esc(n[1].replace('Lorena', first(S.cfg.profissional)))}"` : ''}>${ic(n[0])}<span>${n[1].replace('Lorena', esc(first(S.cfg.profissional)))}</span>${badges[n[0]] ? `<span class="badge">${badges[n[0]]}</span>` : ''}</a>`).join('');
  const tabs = ADM() ? TAB_A : TAB_V, inTabs = tabs.some(t => t[0] === cur);
  $('#tabbar').innerHTML = tabs.map(([id, l]) => `<a href="#${id}"${id === cur ? ' aria-current="page"' : ''}><span class="tabbar__ic">${ic(id)}${badges[id] ? `<span class="badge">${badges[id]}</span>` : ''}</span><span>${l}</span></a>`).join('') +
    `<button type="button" class="tabbar__menu" data-act="menu-toggle"${inTabs ? '' : ' aria-current="page"'} aria-expanded="false" aria-label="Abrir o menu completo"><span class="tabbar__ic"><svg class="burger" viewBox="0 0 24 24" aria-hidden="true"><path class="b1" d="M4 7h16"/><path class="b2" d="M4 12h11"/><path class="b3" d="M4 17h14"/></svg></span><span class="tabbar__lbl">Menu</span></button>`;
}

/* ============ UI state ============ */
const UI = {
  pdv: { cart: {}, cliente: '', vendedor: 'e2', forma: 'pix', parc: 1, desc: 0, cat: 'todos', q: '', un: localStorage.getItem('fh-pdv-un') || '' },
  vendas: { dias: '30', vend: '', forma: '', q: '' },
  ag: { week: 0 },
  est: { tab: 'produtos', q: '', un: localStorage.getItem('fh-est-un') || '' },
  fin: { tab: 'geral', mes: today().slice(0, 7), cx: '' },
  com: { mes: today().slice(0, 7) },
  cli: { tab: 'prof', q: '' },
  rel: { dias: 90 }
};

/* ============ gráficos ============ */
let CHARTS = [];
const chart = spec => `<div class="chart" data-chart="${CHARTS.push(spec) - 1}" style="height:${spec.h || 240}px"></div>`;
function niceMax(v) { if (v <= 0) return 1000; const e = Math.pow(10, Math.floor(Math.log10(v))); const m = v / e; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * e; }
function topRound(x, y, w, h, r) { r = Math.min(r, w / 2, h); return `M${x},${y + h}V${y + r}Q${x},${y} ${x + r},${y}H${x + w - r}Q${x + w},${y} ${x + w},${y + r}V${y + h}Z`; }
function drawBars(el, sp) {
  const W = Math.max(260, el.clientWidth), H = sp.h || 240, L = 62, B = 24, T = 10, iw = W - L - 6, ih = H - B - T;
  const rows = sp.rows, n = rows.length;
  const fmtA = sp.fmt || brlK, top = Math.max(...rows.map(r => sum(r.v.filter(x => x > 0))));
  let max = top > 0 ? niceMax(top) : (sp.zero || 1000); if (sp.fmt === fmtN) max = Math.max(4, Math.ceil(top / 4) * 4);
  let s = `<svg width="${W}" height="${H}" role="img" aria-label="${esc(sp.label || '')}">`;
  for (let i = 0; i <= 4; i++) { const y = T + ih - ih * i / 4; s += `<line class="grid-l" x1="${L}" x2="${W - 6}" y1="${y}" y2="${y}"/><text class="ax" x="${L - 8}" y="${y + 4}" text-anchor="end">${fmtA(max * i / 4)}</text>`; }
  const bw = iw / n, w = Math.max(3, Math.min(30, bw * .64)), every = sp.every || Math.ceil(n / 7);
  rows.forEach((r, i) => {
    const x = L + i * bw + (bw - w) / 2; let y0 = T + ih;
    const last = r.v.reduce((a, v, j) => v > 0 ? j : a, -1);
    s += '<g class="bar">';
    r.v.forEach((v, j) => {
      if (!(v > 0)) return; const h = Math.max(1, ih * v / max); const y = y0 - h;
      const col = r.hl && sp.series.length === 1 ? 'var(--s2)' : sp.series[j].color;
      s += `<path class="m" d="${j === last ? topRound(x, y, w, h, 4) : `M${x},${y0}V${y}H${x + w}V${y0}Z`}" style="fill:${col}"/>`;
      y0 = y - 2;
    });
    s += `<rect class="hit" x="${L + i * bw}" y="${T}" width="${bw}" height="${ih}" data-tip="${esc(r.tip)}"/></g>`;
    if (i % every === 0 || i === n - 1) s += `<text class="ax" x="${x + w / 2}" y="${H - 6}" text-anchor="middle">${esc(r.l)}</text>`;
  });
  el.innerHTML = s + '</svg>';
}
const fmtN = v => nf(Math.round(v));
const mesesAte = (n, m = today().slice(0, 7)) => Array.from({ length: n }, (_, i) => addM(m, i - n + 1));
const mesCurto = mm => MES[+mm.slice(5, 7) - 1].slice(0, 3);
const hb = (rows, series, fmt, vazio = 'Sem dados no período.') => rows.length ? hbars(rows, series, fmt) : `<p class="empty muted">${vazio}</p>`;
const cardChart = (titulo, html, extra = '') => `<div class="card chart-card"><div class="card__head"><h2>${titulo}</h2>${extra}</div>${html}</div>`;
function drawCharts() { $$('[data-chart]').forEach(el => { const sp = CHARTS[+el.dataset.chart]; if (sp) drawBars(el, sp); }); }
const legend = series => `<div class="legend">${series.map(s => `<span><i style="background:${s.color}"></i>${esc(s.name)}</span>`).join('')}</div>`;
function hbars(rows, series, fmt = brl) {
  const max = Math.max(1, ...rows.flatMap(r => r.v));
  return `<div class="hbars">${rows.map(r => `<div class="hbar" data-tip="${esc(r.tip || r.l)}"><span>${esc(r.l)}</span><div class="hbar__bars">${r.v.map((v, j) => `<i style="width:${Math.max(.5, v / max * 100)}%;background:${series[j].color}"></i>`).join('')}</div><div class="hbar__v">${r.v.map(v => fmt(v)).join('<br>')}</div></div>`).join('')}</div>`;
}

/* ============ modal / toast ============ */
const M = $('#modal'), MB = $('#modalBody'); let lastFocus;
function modal(title, html, opt = {}) {
  $('#modalTitle').textContent = title; MB.innerHTML = html;
  $('.modal__box').classList.toggle('wide', !!opt.wide);
  if (M.hidden) lastFocus = document.activeElement;
  M.hidden = false; document.body.style.overflow = 'hidden';
  opt.mount && opt.mount(MB);
  const f = MB.querySelector('input:not([type=hidden]):not([type=checkbox]),select,textarea'); (f || $('.modal__head .iconbtn')).focus({ preventScroll: true });
}
function closeModal() { M.hidden = true; document.body.style.overflow = ''; lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
let toastT;
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove('on'), 2800); }
const opts = (arr, sel) => arr.map(([v, l]) => `<option value="${esc(v)}"${String(v) === String(sel) ? ' selected' : ''}>${esc(l)}</option>`).join('');
const field = (label, inner, cls = '') => `<label class="${cls}">${label}${inner}</label>`;
const inp = (name, val = '', attrs = '') => `<input class="inp" name="${name}" value="${esc(val)}" ${attrs}>`;
const money = (name, val, attrs = '') => inp(name, val === '' ? '' : nf(val, 2), `inputmode="decimal" ${attrs}`);

/* ============ páginas ============ */
const PAGES = {};

/* ---------- Painel ---------- */
PAGES.painel = () => {
  const t = today(), r30 = resumo(addD(t, -29), t), r30a = resumo(addD(t, -59), addD(t, -30));
  const mes = mesRange(t.slice(0, 7)), rm = resumo(mes[0], t);
  const vh = vendasOk().filter(v => v.data.slice(0, 10) === t), agH = S.agenda.filter(a => a.data === t).sort((a, b) => a.hora < b.hora ? -1 : 1);
  const hoje = diaTot(t);
  const d14 = Array.from({ length: 14 }, (_, i) => diaTot(addD(t, i - 13)));
  const media = sum(d14.slice(0, 13)) / 13;
  const estCusto = sum(S.lotes, l => l.qtd * l.custo);
  const baixo = alertasEstoque(), venc = lotesVencendo(90);
  const ticket = r30.nV ? r30.prod / r30.nV : 0;
  const marg = r30.prod ? (r30.prod - r30.cmv) / r30.prod * 100 : 0;
  const var30 = r30a.receita ? (r30.receita / r30a.receita - 1) * 100 : 0;
  const pagar = S.lanc.filter(l => l.tipo === 'despesa' && !l.pago && diffD(l.venc, t) <= 7).sort((a, b) => a.venc < b.venc ? -1 : 1);
  const pend = S.clientes.filter(c => c.tipo === 'prof' && !c.verificado);
  const comPend = sum(S.comissoes.filter(k => !k.pago), k => k.valor);
  const rows = Array.from({ length: 30 }, (_, i) => { const d = addD(t, i - 29); const p = sum(vendasOk().filter(v => v.data.slice(0, 10) === d), v => v.total), q = sum(S.agenda.filter(a => a.status === 'concluido' && a.data === d), a => a.valor); return { l: fd(d), v: [p, q], tip: `${SEM[toD(d).getDay()]} ${fd(d)}\nProdutos: ${brl(p)}\nProcedimentos: ${brl(q)}\nTotal: ${brl(p + q)}` }; });
  const series = [{ name: 'Venda de produtos', color: 'var(--s1)' }, { name: 'Procedimentos', color: 'var(--s2)' }];
  const top30 = topProdutos(addD(t, -29), t), top = top30.slice(0, 6);
  const vend = S.equipe.filter(e => e.meta > 0).map(e => { const vs = rm.vs.filter(v => v.vendedorId === e.id); return { e, tot: sum(vs, v => v.total), n: vs.length, com: sum(S.comissoes.filter(k => k.pessoaId === e.id && inRange(k.data, mes[0], t)), k => k.valor) }; }).sort((a, b) => b.tot - a.tot);
  return `
  <section class="phead"><div><span class="eyebrow">Painel · ${esc(S.cfg.empresa)}</span>
    <h1>${brl(r30.receita)} faturados em 30 dias</h1>
    <p>Produtos ${brl(r30.prod)} e procedimentos ${brl(r30.proc)} (<span class="${var30 >= 0 ? 'up' : 'down'}">${var30 >= 0 ? '+' : ''}${pct(var30)}</span> sobre os 30 dias anteriores). Lucro líquido estimado de <b>${brl(r30.lucro)}</b> (${pct(r30.receita ? r30.lucro / r30.receita * 100 : 0)}), já descontados mercadoria, insumos, taxas, imposto, comissões e despesas fixas.</p></div>
    <div class="phead__act"><a class="btn" href="#agenda">${ic('agenda')}Agenda de hoje</a><a class="btn btn--primary" href="#pdv">${ic('plus')}Nova venda</a></div>
  </section>
  <section class="kpis">
    <div class="kpi kpi--hero"><span>Faturamento de hoje</span><b>${brl(hoje)}</b><small>${vh.length} vendas · ${agH.filter(a => a.status === 'concluido').length} procedimentos · <span class="${hoje >= media ? 'up' : 'down'}">${media ? (hoje >= media ? '+' : '') + pct((hoje / media - 1) * 100) : ''}</span> sobre a média</small><div class="spark" data-tip="Últimos 14 dias; hoje em dourado">${d14.map(v => `<i style="height:${Math.max(4, v / Math.max(1, ...d14) * 100)}%"></i>`).join('')}</div></div>
    <div class="kpi"><span>Meta de ${MES[+t.slice(5, 7) - 1]}</span><b>${brl(rm.receita)}</b><small>${pct(rm.receita / S.cfg.meta * 100, 0)} de ${brlK(S.cfg.meta)}</small><div class="meter"><i style="width:${Math.min(100, rm.receita / S.cfg.meta * 100)}%"></i></div></div>
    <div class="kpi"><span>Ticket médio (produtos)</span><b>${brl(ticket)}</b><small>${r30.nV} vendas em 30 dias</small></div>
    <div class="kpi"><span>Margem bruta (produtos)</span><b>${pct(marg)}</b><small>Taxas de cartão: ${brl(r30.taxas)}</small></div>
    <div class="kpi"><span>Estoque a custo</span><b>${brl(estCusto)}</b><small>${baixo.length ? `<span class="down">${baixo.length} abaixo do mínimo</span>` : 'Tudo acima do mínimo'} · ${venc.length} lotes vencem em 90 dias</small></div>
  </section>
  <section class="grid g-main">
    <div class="card"><div class="card__head"><h2>Faturamento diário · últimos 30 dias</h2></div>${legend(series)}${chart({ rows, series, h: 260, label: 'Faturamento diário dos últimos 30 dias, produtos e procedimentos' })}</div>
    <div class="card"><div class="card__head"><h2>O que pede atenção</h2></div><ul class="alerts">
      ${baixo.map(p => `<li><i class="dot dot--bad"></i><span><b>${esc(p.nome)}</b> está com ${nf(estoque(p.id), 1)} un. (mínimo ${p.min}). <button class="link" data-act="entrada" data-id="${p.id}">Dar entrada</button></span></li>`).join('')}
      ${venc.slice(0, 4).map(l => { const d = diffD(l.validade, t); return `<li><i class="dot ${d < 0 ? 'dot--bad' : 'dot--warn'}"></i><span><b>${esc(P(l.prodId).nome)}</b> · lote ${esc(l.lote)} ${d < 0 ? 'venceu' : 'vence'} em ${fdl(l.validade)} (${nf(l.qtd, 1)} un.). <a href="#estoque">Ver lotes</a></span></li>`; }).join('')}
      ${pagar.slice(0, 4).map(l => { const d = diffD(l.venc, t); return `<li><i class="dot ${d < 0 ? 'dot--bad' : 'dot--warn'}"></i><span><b>${esc(l.desc)}</b> ${d < 0 ? 'venceu há ' + (-d) + ' dia(s)' : d === 0 ? 'vence hoje' : 'vence em ' + d + ' dia(s)'}: ${brl(l.valor)}. <button class="link" data-act="pay" data-id="${l.id}">Pagar</button></span></li>`; }).join('')}
      ${pend.slice(0, 3).map(c => `<li><i class="dot dot--wine"></i><span><b>${esc(c.nome)}</b> ainda sem registro profissional comprovado. <button class="link" data-act="cliente" data-id="${c.id}">Verificar</button></span></li>`).join('')}
      ${comPend ? `<li><i class="dot dot--wine"></i><span>Comissões pendentes de pagamento: <b>${brl(comPend)}</b>. <a href="#comissoes">Ver comissões</a></span></li>` : ''}
    </ul></div>
  </section>
  <section class="grid g2">
    ${(() => { const ms = mesesAte(6), rows = ms.map(mm => { const [x, y] = mesRange(mm), rr = resumo(x, y > t ? t : y); return { l: mesCurto(mm), v: [rr.prod, rr.proc], tip: `${mesNome(mm)}\nProdutos: ${brl(rr.prod)}\nProcedimentos: ${brl(rr.proc)}\nTotal: ${brl(rr.receita)}\nMeta: ${brl(S.cfg.meta)}` }; }); return cardChart('Faturamento por mês', legend(series) + chart({ rows, series, h: 230, every: 1, label: 'Faturamento mensal dos últimos 6 meses' }), `<span class="note">meta ${brlK(S.cfg.meta)}/mês</span>`); })()}
    ${(() => { const rows = Object.keys(CAT).map(c => { const xs = top30.filter(x => x.p.cat === c); return { l: CAT[c][0], v: [sum(xs, x => x.rec)], tip: `${CAT[c][0]}: ${brl(sum(xs, x => x.rec))} em ${sum(xs, x => x.q)} un.` }; }).filter(x => x.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]); return cardChart('Vendas por categoria · 30 dias', hb(rows, [{ color: 'var(--s1)' }], brl, 'Nenhuma venda nos últimos 30 dias.')); })()}
  </section>
  <section class="grid g3">
    <div class="card"><div class="card__head"><h2>Agenda de hoje · ${esc(first(S.cfg.profissional))}</h2><a class="btn btn--sm" href="#agenda">Abrir agenda</a></div>
      <ul class="alerts">${agH.length ? agH.map(a => `<li data-act="ag" data-id="${a.id}" style="cursor:pointer"><b class="num" style="width:44px">${a.hora}</b><span style="flex:1">${esc(C(a.pacienteId).nome)}<br><small class="muted">${esc(PR(a.procId).nome)}</small></span><span class="st st--${a.status}">${a.status}</span></li>`).join('') : '<li class="muted">Nenhum atendimento hoje.</li>'}</ul></div>
    <div class="card"><div class="card__head"><h2>Produtos que mais geram lucro</h2></div><div class="tbl-wrap"><table><thead><tr><th>Produto</th><th class="r">Un.</th><th class="r">Lucro bruto</th></tr></thead><tbody>
      ${top.map(x => `<tr><td><div class="pcell">${imgTag(x.p)}<b>${esc(x.p.nome)}</b></div></td><td class="r">${x.q}</td><td class="r">${brl(x.lucro)}</td></tr>`).join('')}</tbody></table></div></div>
    <div class="card"><div class="card__head"><h2>Vendedores no mês</h2><a class="btn btn--sm" href="#comissoes">Comissões</a></div>
      ${vend.map(x => `<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;gap:8px"><b>${esc(x.e.nome)}</b><span class="num">${brl(x.tot)}</span></div><div class="meter"><i style="width:${Math.min(100, x.tot / x.e.meta * 100)}%"></i></div><small class="muted">${x.n} vendas · ${pct(x.tot / x.e.meta * 100, 0)} da meta de ${brlK(x.e.meta)} · comissão ${brl(x.com)}</small></div>`).join('')}</div>
  </section>`;
};
function topProdutos(a, b) {
  const m = {};
  vendasOk().filter(v => inRange(v.data.slice(0, 10), a, b)).forEach(v => { const f = v.total / sum(v.itens, i => i.qtd * i.preco); v.itens.forEach(i => { const x = m[i.prodId] || (m[i.prodId] = { p: P(i.prodId), q: 0, rec: 0, lucro: 0 }); x.q += i.qtd; x.rec += i.qtd * i.preco * f; x.lucro += i.qtd * (i.preco * f - i.custo); }); });
  return Object.values(m).sort((x, y) => y.lucro - x.lucro);
}

/* ---------- PDV ---------- */
const cartItems = () => Object.entries(UI.pdv.cart).filter(([, q]) => q > 0).map(([id, q]) => ({ p: P(id), q }));
function cartCalc() {
  const it = cartItems(), sub = sum(it, x => x.q * x.p.venda), desc = Math.min(UI.pdv.desc || 0, sub), total = r2(sub - desc);
  const f = sub ? total / sub : 1, taxa = r2(total * taxaPct(UI.pdv.forma, UI.pdv.parc) / 100);
  const custo = sum(it, x => x.q * x.p.custo), com = sum(it, x => x.q * x.p.venda * f * x.p.com / 100), imp = total * S.cfg.imposto / 100;
  return { it, sub, desc, total, taxa, custo, com, imp, lucro: total - taxa - custo - com - imp };
}
const pdvUn = () => { const u = UI.pdv; if (!MULTI()) return ''; if (!UNS().some(x => x.id === u.un)) u.un = UNS()[0].id; return u.un; };
PAGES.pdv = () => {
  const u = UI.pdv, q = u.q.toLowerCase(); pdvUn();
  const prods = S.produtos.filter(p => p.ativo !== false && (u.cat === 'todos' || p.cat === u.cat) && (!q || (p.nome + ' ' + p.linha).toLowerCase().includes(q)));
  const cats = [...new Set(prods.map(p => p.cat))];
  return `
  <section class="phead"><div><span class="eyebrow">Catálogo profissional</span><h1>Vender${u.un ? ' · ' + esc(UN(u.un)) : ''}</h1><p>Marque os produtos, ajuste as quantidades e feche a venda. O estoque baixa pelo lote que vence primeiro${MULTI() ? ' na unidade escolhida' : ''}, o valor entra no financeiro e a comissão vai para o vendedor.</p></div>${MULTI() ? `<div class="phead__act">${unSeg(u.un, 'pdv-un', false)}</div>` : ''}</section>
  <div class="pdv">
    <div>
      <div class="toolbar" style="margin-bottom:8px">
        <label class="search">${ic('search')}<span class="sr">Buscar produto</span><input class="inp" type="search" placeholder="Buscar produto ou marca" value="${esc(u.q)}" data-in="pdv-q"></label>
        <div class="seg" role="group" aria-label="Categoria">${[['todos', 'Todos'], ['preenchedor', 'Preenchedores'], ['bioestimulador', 'Bioestimuladores'], ['toxina', 'Toxinas'], ...(S.produtos.some(p => p.cat === 'outro' && p.ativo !== false) ? [['outro', 'Outros']] : [])].map(([v, l]) => `<button type="button" data-act="pdv-cat" data-v="${v}" aria-pressed="${u.cat === v}">${l}</button>`).join('')}</div>
      </div>
      ${cats.map(c => `<div class="cat-head"><h2>${CAT[c][0]}</h2><span>${CAT[c][1]}</span></div><div class="pgrid">${prods.filter(p => p.cat === c).map(pcard).join('')}</div>`).join('') || '<div class="card empty">Nenhum produto encontrado.</div>'}
    </div>
    <aside class="card cart" id="cart" aria-label="Venda atual">${cartHTML()}</aside>
  </div>`;
};
function pcard(p) {
  const q = UI.pdv.cart[p.id] || 0, e = estoque(p.id, pdvUn());
  return `<article class="pc" data-on="${q > 0}" data-pc="${p.id}">
    <div class="pc__img">${p.img ? `<img src="img/${esc(p.img)}.webp" alt="Embalagem ${esc(p.nome)}" loading="lazy">` : `<span class="serif" style="font-size:30px;color:var(--accent)">${esc(p.nome)}</span>`}</div>
    <div><h3>${esc(p.nome)}</h3><small>${esc(p.apres)} · ${esc(p.linha)}</small></div>
    <div class="pc__row"><span class="price">${brl(p.venda)}</span><span class="chip ${e < p.min ? (e < 1 ? 'chip--bad' : 'chip--warn') : ''}">${nf(e, e % 1 ? 1 : 0)} em estoque</span></div>
    <div class="pc__row"><span class="small muted">Quantidade</span><span class="qty"><button type="button" data-act="qty" data-id="${p.id}" data-d="-1" aria-label="Menos ${esc(p.nome)}">−</button><output aria-live="polite">${q}</output><button type="button" data-act="qty" data-id="${p.id}" data-d="1" aria-label="Mais ${esc(p.nome)}">+</button></span></div>
  </article>`;
}
function cartHTML() {
  const u = UI.pdv, k = cartCalc(), cli = u.cliente ? C(u.cliente) : null;
  const profs = S.clientes.filter(c => c.tipo === 'prof').sort((a, b) => a.nome.localeCompare(b.nome));
  const vends = S.equipe.filter(e => e.meta > 0 || /vend/i.test(e.cargo));
  const bloqueio = !k.it.length ? 'Adicione produtos' : !cli ? 'Escolha o cliente' : !cli.verificado ? 'Registro profissional não comprovado' : '';
  return `<div class="card__head"><h2>Venda atual</h2>${k.it.length ? `<button class="btn btn--sm btn--ghost" type="button" data-act="pdv-clear">Limpar</button>` : ''}</div>
    <div class="form" style="grid-template-columns:1fr">
      ${field('Cliente (profissional)', `<select class="inp" data-in="pdv-cli"><option value="">Selecione…</option>${opts(profs.map(c => [c.id, c.nome + (c.verificado ? '' : ' (pendente)')]), u.cliente)}</select>`)}
      ${cli ? (cli.verificado ? `<span class="chip chip--good" style="justify-self:start">${ic('shield')}${esc(cli.conselho)}-${esc(cli.uf)} ${esc(cli.reg)} · verificado ${fdl(cli.verificadoEm)}</span>` : `<div class="callout callout--warn">${ic('alert')}<span>Registro ${esc(cli.conselho || '')} não comprovado. <button class="link" data-act="cliente" data-id="${cli.id}">Verificar agora</button></span></div>`) : `<button class="link" type="button" data-act="cliente-novo" style="justify-self:start">+ Cadastrar profissional</button>`}
      ${ADM() ? field('Vendedor', `<select class="inp" data-in="pdv-vend">${opts(vends.map(e => [e.id, e.nome]), u.vendedor)}</select>`) : `<span class="small muted">Vendedora: <b>${esc(E(ME.equipeId).nome)}</b></span>`}
    </div>
    <ul class="cart__items">${k.it.map(x => `<li><span>${x.q}× ${esc(x.p.nome)} <small>(${esc(x.p.apres)})</small></span><b class="num">${brl(x.q * x.p.venda)}</b><small>${brl(x.p.venda)} cada</small></li>`).join('') || '<li class="muted">Nenhum produto marcado.</li>'}</ul>
    <div class="pays" role="group" aria-label="Forma de pagamento">${Object.entries(FORMA).map(([v, l]) => `<button type="button" data-act="pdv-forma" data-v="${v}" aria-pressed="${u.forma === v}">${l}</button>`).join('')}</div>
    <div class="form" style="grid-template-columns:1fr 1fr">
      ${field('Desconto (R$)', money('', u.desc || '', 'data-in="pdv-desc" placeholder="0,00"'))}
      ${u.forma === 'credito' ? field('Parcelas', `<select class="inp" data-in="pdv-parc">${opts(Array.from({ length: 12 }, (_, i) => [i + 1, (i + 1) + 'x de ' + brl(k.total / (i + 1))]), u.parc)}</select>`) : '<span></span>'}
    </div>
    <div class="sum" id="cartSum">${cartSum(k)}</div>
    <button class="btn btn--primary" type="button" data-act="pdv-fechar" ${bloqueio ? 'disabled' : ''}>${bloqueio || 'Finalizar venda · ' + brl(k.total)}</button>
    <button class="btn btn--wa" type="button" data-act="pdv-orc" ${k.it.length ? '' : 'disabled'}>${ic('wa')}Enviar link do orçamento</button>
    <div class="notice">${ic('shield')}<span>Venda exclusiva para profissionais legalmente habilitados, mediante comprovação de registro profissional.</span></div>`;
}
const cartSum = k => `<div><span class="muted">Subtotal</span><span class="num">${brl(k.sub)}</span></div>${k.desc ? `<div><span class="muted">Desconto</span><span class="num">− ${brl(k.desc)}</span></div>` : ''}
  <div class="total"><span>Total</span><span class="num">${brl(k.total)}</span></div>
  <div class="small"><span class="muted">Taxa ${FORMA[UI.pdv.forma]} ${pct(taxaPct(UI.pdv.forma, UI.pdv.parc), 2)}</span><span class="num muted">${brl(k.taxa)}</span></div>
  <div class="small"><span class="muted">${ADM() ? 'Comissão do vendedor' : 'Sua comissão'}</span><span class="num muted">${brl(k.com)}</span></div>
  ${ADM() ? `<div class="small"><span class="muted">Lucro líquido estimado</span><b class="num ${k.lucro >= 0 ? 'up' : 'down'}">${brl(k.lucro)}${k.total ? ' · ' + pct(k.lucro / k.total * 100) : ''}</b></div>` : ''}`;
function refreshCart() { const el = $('#cart'); if (el) { const f = document.activeElement && document.activeElement.dataset.in; el.innerHTML = cartHTML(); if (f) { const n = el.querySelector(`[data-in="${f}"]`); n && n.focus(); } } }
let vendendo = false;
function fecharVendaLocal(u, k) {
  S.seq = S.seq || { venda: 1001 };
  const v = { id: uid('v'), num: S.seq.venda++, data: nowISO(), clienteId: u.cliente, vendedorId: u.vendedor, itens: [], desconto: k.desc, total: k.total, forma: u.forma, parc: u.forma === 'credito' ? +u.parc : 1, taxa: k.taxa, status: 'ok', unidade: pdvUn() };
  k.it.forEach(x => v.itens.push({ prodId: x.p.id, qtd: x.q, preco: x.p.venda, custo: x.p.custo, com: x.p.com, lotes: baixar(x.p.id, x.q, 'venda', 'Venda #' + v.num, v.data, v.unidade) }));
  S.vendas.push(v);
  lancarReceita(v.total, v.taxa, v.forma, v.parc, 'Venda de produtos', 'Venda #' + v.num, v.id, v.data.slice(0, 10));
  S.comissoes.push({ id: uid('k'), ref: v.id, origem: 'venda', pessoaId: v.vendedorId, data: v.data.slice(0, 10), base: v.total, valor: r2(k.com), pago: false, dataPag: '' });
  UI.pdv = Object.assign(UI.pdv, { cart: {}, desc: 0, parc: 1 });
  save(); render(); reciboModal(v);
}
async function fecharVenda() {
  const u = UI.pdv, k = cartCalc();
  const un = pdvUn();
  for (const x of k.it) if (estoque(x.p.id, un) < x.q) return toast(`Estoque insuficiente de ${x.p.nome}${un ? ' em ' + UN(un) : ''}: ${nf(estoque(x.p.id, un), 1)} un.`);
  if (DEMO) return fecharVendaLocal(u, k);
  if (vendendo) return; vendendo = true;
  const btn = $('[data-act=pdv-fechar]'); if (btn) { btn.disabled = true; btn.textContent = 'Registrando venda…'; }
  try {
    await flush();
    const { data, error } = await sb.rpc('registrar_venda', { p_cliente: u.cliente, p_vendedor: ADM() ? u.vendedor : ME.equipeId, p_itens: k.it.map(x => ({ prodId: x.p.id, qtd: x.q })), p_desconto: k.desc, p_forma: u.forma, p_parc: u.forma === 'credito' ? +u.parc : 1, p_unidade: un || null });
    if (error) throw error;
    UI.pdv = Object.assign(UI.pdv, { cart: {}, desc: 0, parc: 1 });
    await loadData(); render();
    reciboModal(findBy(S.vendas, data.id) || fromDb(data));
  } catch (e) { toast('Venda não registrada: ' + (e.message || e)); refreshCart(); }
  finally { vendendo = false; }
}
function lancarReceita(total, taxa, forma, parc, cat, desc, ref, data) {
  const t = today();
  if (forma === 'credito') { const vp = r2((total - taxa) / parc); for (let p = 1; p <= parc; p++) { const venc = addD(data, 30 * p); S.lanc.push({ id: uid('t'), tipo: 'receita', caixa: cat === 'Venda de produtos' ? 'faceharmony' : 'leclinic', cat, desc: desc + ' · crédito ' + p + '/' + parc, valor: vp, data, venc, pago: venc <= t, dataPag: venc <= t ? venc : '', ref }); } }
  else { const venc = forma === 'debito' ? addD(data, 1) : data; S.lanc.push({ id: uid('t'), tipo: 'receita', caixa: cat === 'Venda de produtos' ? 'faceharmony' : 'leclinic', cat, desc: desc + ' · ' + FORMA[forma], valor: r2(total - taxa), data, venc, pago: venc <= t, dataPag: venc <= t ? venc : '', ref }); }
}
function msgVenda(v, titulo) {
  const cli = C(v.clienteId);
  return `*${S.cfg.empresa} · ${titulo}*\n${titulo === 'Recibo' ? 'Venda #' + v.num + ' · ' + fdl(v.data) + '\n' : ''}Cliente: ${cli.nome}${cli.reg ? ' (' + cli.conselho + '-' + cli.uf + ' ' + cli.reg + ')' : ''}\n\n` +
    v.itens.map(i => `• ${i.qtd}× ${P(i.prodId).nome} (${P(i.prodId).apres}): ${brl(i.qtd * i.preco)}`).join('\n') +
    (v.desconto ? `\nDesconto: − ${brl(v.desconto)}` : '') + `\n*Total: ${brl(v.total)}*\nPagamento: ${FORMA[v.forma]}${v.forma === 'credito' ? ' em ' + v.parc + 'x' : ''}\n\nVenda exclusiva para profissionais legalmente habilitados.`;
}
function reciboModal(v) {
  const cli = C(v.clienteId);
  modal('Venda #' + v.num + (v.status === 'cancelada' ? ' · cancelada' : ''), `
    <div class="receipt"><h3>${esc(S.cfg.empresa)}</h3><p class="small muted">${fdt(v.data)} · vendedor ${esc(E(v.vendedorId).nome)}${MULTI() && v.unidade ? ' · ' + esc(UN(v.unidade)) : ''}</p>
    <p style="margin:8px 0"><b>${esc(cli.nome)}</b>${cli.reg ? ` · ${esc(cli.conselho)}-${esc(cli.uf)} ${esc(cli.reg)}` : ''}</p>
    <div class="tbl-wrap"><table><thead><tr><th>Produto</th><th class="r">Qtd</th><th class="r">Preço</th><th class="r">Subtotal</th></tr></thead><tbody>
    ${v.itens.map(i => `<tr><td>${esc(P(i.prodId).nome)}<br><small class="muted">${(i.lotes || []).map(u => (S.lotes.find(l => l.id === u.loteId) || {}).lote).filter(Boolean).map(x => 'lote ' + esc(x)).join(', ')}</small></td><td class="r">${i.qtd}</td><td class="r">${brl(i.preco)}</td><td class="r">${brl(i.qtd * i.preco)}</td></tr>`).join('')}
    </tbody></table></div>
    <div class="sum" style="margin-top:10px">${v.desconto ? `<div><span>Desconto</span><span>− ${brl(v.desconto)}</span></div>` : ''}<div class="total"><span>Total</span><span>${brl(v.total)}</span></div>
    <div class="small"><span class="muted">${FORMA[v.forma]}${v.forma === 'credito' ? ' em ' + v.parc + 'x' : ''} · taxa</span><span class="muted">${brl(v.taxa)}</span></div>
    ${ADM() ? `<div class="small"><span class="muted">Custo da mercadoria</span><span class="muted">${brl(custoVenda(v))}</span></div>
    <div class="small"><span class="muted">Lucro bruto</span><b>${brl(v.total - custoVenda(v))}</b></div>` : ''}</div></div>
    <div class="form__foot">${v.status === 'ok' && ADM() ? `<button class="btn btn--danger btn--ghost grow" type="button" data-act="venda-cancelar" data-id="${v.id}">Cancelar venda</button>` : ''}
    <button class="btn btn--wa" type="button" data-act="venda-link" data-id="${v.id}">${ic('wa')}Enviar pedido</button><button class="btn btn--primary" type="button" data-act="modal-close">Concluir</button></div>`);
}
/* Link público do orçamento ou pedido: faceharmony.com.br/orcamento-<cliente>-<dd-mm-aaaa> */
const LINK_BASE = 'https://faceharmony.com.br/';
async function enviarLink(v, pedido) {
  const cli = v.clienteId ? C(v.clienteId) : { nome: '', tel: '' };
  if (DEMO) { window.open(waLink(cli.tel || '', msgVenda(v, pedido ? 'Recibo' : 'Orçamento')), '_blank', 'noopener'); return; }
  const w = window.open('', '_blank');
  try {
    const { data, error } = await sb.rpc('criar_orcamento', { p_cliente: v.clienteId || null, p_itens: v.itens.map(i => ({ prodId: i.prodId, qtd: i.qtd, preco: i.preco })), p_desconto: v.desconto || 0, p_forma: v.forma || null, p_parc: v.parc || 1, p_venda: pedido ? v.id : null });
    if (error) throw error;
    const url = LINK_BASE + data, nome = (cli.nome || '').trim().split(/\s+/)[0];
    const txt = `*${S.cfg.empresa} · ${pedido ? 'Pedido #' + v.num : 'Orçamento'}*\n\nOlá${nome ? ', ' + nome : ''}! ${pedido ? 'Aqui está o resumo do seu pedido' : 'Preparamos o seu orçamento'}:\n${url}\n\n*Total: ${brl(v.total)}*${pedido ? '' : '\nVálido por 7 dias.'}`;
    const wa = waLink(cli.tel || '', txt);
    if (w) { w.opener = null; w.location.href = wa; } else window.open(wa, '_blank', 'noopener');
    try { await navigator.clipboard.writeText(url); toast('Link copiado: ' + url.replace('https://', '')); } catch (e) { toast('Link criado: ' + url.replace('https://', '')); }
  } catch (e) { if (w) w.close(); toast('Não foi possível criar o link. ' + (e.message || '')); }
}

/* ---------- Vendas ---------- */
PAGES.vendas = () => {
  const u = UI.vendas, t = today();
  const de = u.dias === 'mes' ? t.slice(0, 8) + '01' : addD(t, -(+u.dias - 1));
  const q = u.q.toLowerCase();
  const vs = S.vendas.filter(v => minha(v) && v.data.slice(0, 10) >= de && (!u.vend || v.vendedorId === u.vend) && (!u.forma || v.forma === u.forma) && (!q || (String(v.num) + ' ' + C(v.clienteId).nome).toLowerCase().includes(q))).sort((a, b) => a.data < b.data ? 1 : -1);
  const ok = vs.filter(v => v.status === 'ok'), tot = sum(ok, v => v.total), lb = tot - sum(ok, custoVenda);
  const adm = ADM();
  return `<section class="phead"><div><span class="eyebrow">Vendas</span><h1>${adm ? 'Histórico de vendas' : 'Minhas vendas'}</h1><p>${adm ? 'Toque numa venda para ver os lotes que saíram, reenviar o recibo ou cancelar com estorno do estoque.' : 'Toque numa venda para ver os itens e reenviar o recibo.'}</p></div>
    <div class="phead__act">${adm ? `<button class="btn" data-act="csv-vendas">${ic('down')}Exportar CSV</button>` : ''}<a class="btn btn--primary" href="#pdv">${ic('plus')}Nova venda</a></div></section>
  <section class="kpis"><div class="kpi"><span>Vendido</span><b>${brl(tot)}</b><small>${ok.length} vendas</small></div><div class="kpi"><span>Ticket médio</span><b>${brl(ok.length ? tot / ok.length : 0)}</b></div>${adm ? `<div class="kpi"><span>Lucro bruto</span><b>${brl(lb)}</b><small>${pct(tot ? lb / tot * 100 : 0)} de margem</small></div>` : `<div class="kpi"><span>Minha comissão</span><b>${brl(sum(S.comissoes.filter(k => ok.some(v => v.id === k.ref)), k => k.valor))}</b></div>`}<div class="kpi"><span>Taxas de cartão</span><b>${brl(sum(ok, v => v.taxa))}</b></div></section>
  ${(() => { const nd = Math.max(1, diffD(t, de) + 1); if (nd < 2) return ''; const rows = Array.from({ length: nd }, (_, i) => { const d = addD(de, i), vv = ok.filter(v => v.data.slice(0, 10) === d); return { l: fd(d), v: [sum(vv, v => v.total)], hl: d === t, tip: `${SEM[toD(d).getDay()]} ${fd(d)}\n${vv.length} vendas · ${brl(sum(vv, v => v.total))}` }; });
    const fr = Object.entries(FORMA).map(([f, l]) => { const vv = ok.filter(v => v.forma === f); return { l, v: [sum(vv, v => v.total)], tip: `${l}: ${vv.length} vendas · ${brl(sum(vv, v => v.total))}` }; }).filter(x => x.v[0] > 0);
    return `<section class="grid g-main">${cardChart('Vendido por dia', chart({ rows, series: [{ name: 'Vendido', color: 'var(--s1)' }], h: 210, label: 'Valor vendido por dia no período' }), '<span class="note">hoje em dourado</span>')}${cardChart('Por forma de pagamento', hb(fr, [{ color: 'var(--s1)' }], brl, 'Nenhuma venda no período.'))}</section>`; })()}
  <div class="card"><div class="toolbar" style="margin-bottom:10px">
    <label class="search">${ic('search')}<span class="sr">Buscar</span><input class="inp" type="search" placeholder="Nº da venda ou cliente" value="${esc(u.q)}" data-in="v-q"></label>
    <select class="inp" style="width:auto" data-in="v-dias" aria-label="Período">${opts([['1', 'Hoje'], ['7', '7 dias'], ['30', '30 dias'], ['mes', 'Este mês'], ['90', '90 dias']], u.dias)}</select>
    ${adm ? `<select class="inp" style="width:auto" data-in="v-vend" aria-label="Vendedor">${opts([['', 'Todos os vendedores'], ...S.equipe.filter(e => e.meta > 0).map(e => [e.id, e.nome])], u.vend)}</select>` : ''}
    <select class="inp" style="width:auto" data-in="v-forma" aria-label="Forma de pagamento">${opts([['', 'Todas as formas'], ...Object.entries(FORMA)], u.forma)}</select></div>
  <div class="tbl-wrap"><table><thead><tr><th>Nº</th><th>Data</th><th>Cliente</th><th>Vendedor</th><th>Itens</th><th>Pagamento</th><th class="r">Total</th>${adm ? '<th class="r">Lucro bruto</th>' : ''}</tr></thead><tbody>
  ${vs.slice(0, 300).map(v => `<tr data-act="venda" data-id="${v.id}"${v.status !== 'ok' ? ' style="opacity:.5;text-decoration:line-through"' : ''}><td class="num">#${v.num}</td><td class="num">${fdt(v.data)}</td><td>${esc(C(v.clienteId).nome)}</td><td>${esc(first(E(v.vendedorId).nome))}${MULTI() && v.unidade ? `<br><small class="muted">${esc(UN(v.unidade))}</small>` : ''}</td><td>${v.itens.map(i => i.qtd + '× ' + esc(P(i.prodId).nome)).join(', ')}</td><td>${FORMA[v.forma]}${v.forma === 'credito' ? ' ' + v.parc + 'x' : ''}</td><td class="r">${brl(v.total)}</td>${adm ? `<td class="r">${brl(v.total - custoVenda(v))}</td>` : ''}</tr>`).join('') || '<tr><td colspan="8" class="empty">Nenhuma venda no filtro.</td></tr>'}
  </tbody></table></div></div>`;
};
function cancelarVenda(v) {
  v.itens.forEach(i => devolver(i.prodId, i.qtd, i.lotes, 'Cancelamento venda #' + v.num, v.unidade));
  v.status = 'cancelada';
  S.lanc = S.lanc.filter(l => l.ref !== v.id);
  S.comissoes = S.comissoes.filter(k => k.ref !== v.id || k.pago);
  save(); closeModal(); render(); toast('Venda #' + v.num + ' cancelada e estoque devolvido.');
}

/* ---------- Agenda ---------- */
const weekStart = off => { const d = toD(today()); const wd = d.getDay() || 7; d.setDate(d.getDate() - wd + 1 + off * 7); return ymd(d); };
PAGES.agenda = () => {
  const ws = weekStart(UI.ag.week), days = Array.from({ length: 6 }, (_, i) => addD(ws, i)), t = today();
  const ab = S.cfg.abre, fe = S.cfg.fecha, H = (fe - ab) * 60;
  const evs = S.agenda.filter(a => a.data >= days[0] && a.data <= days[5]);
  const ativos = evs.filter(a => !['cancelado', 'faltou'].includes(a.status));
  const hoje = S.agenda.filter(a => a.data === t && !['cancelado', 'faltou'].includes(a.status));
  const passado = S.agenda.filter(a => a.data < t && a.data >= addD(t, -30));
  const comp = passado.length ? passado.filter(a => a.status === 'concluido').length / passado.length * 100 : 0;
  const rm = resumo(t.slice(0, 8) + '01', t);
  const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes() - ab * 60;
  const evHTML = a => { const pr = PR(a.procId), [h, m] = a.hora.split(':').map(Number), top = h * 60 + m - ab * 60; return `<button type="button" class="ev" data-act="ag" data-id="${a.id}" data-st="${a.status}" style="top:${top}px;height:${Math.max(26, a.dur - 2)}px;--c:${pr.cor || '#7a1d38'}"><b>${a.hora} · ${esc(first(C(a.pacienteId).nome))} ${esc((C(a.pacienteId).nome || '').split(' ').slice(-1)[0])}</b><small>${esc(pr.nome)}</small></button>`; };
  return `<section class="phead"><div><span class="eyebrow">Agenda da profissional</span><h1>${esc(S.cfg.profissional)}</h1><p>Toque num horário livre para agendar. Ao concluir um atendimento, o pagamento entra no financeiro e os insumos usados saem do estoque.</p></div>
    <div class="phead__act"><button class="btn btn--primary" data-act="ag-novo">${ic('plus')}Novo agendamento</button></div></section>
  <section class="kpis"><div class="kpi kpi--hero"><span>Hoje</span><b>${hoje.length} atendimentos</b><small>Previsto ${brl(sum(hoje, a => a.valor))}</small></div>
    <div class="kpi"><span>Nesta semana</span><b>${ativos.length} atendimentos</b><small>Previsto ${brl(sum(ativos, a => a.valor))}</small></div>
    <div class="kpi"><span>Comparecimento (30 dias)</span><b>${pct(comp, 0)}</b><small>${passado.filter(a => a.status === 'faltou').length} faltas · confirme pelo WhatsApp</small></div>
    <div class="kpi"><span>Procedimentos no mês</span><b>${brl(rm.proc)}</b><small>${rm.nA} atendimentos · insumos ${brl(rm.insumos)}</small></div></section>
  <div class="card"><div class="toolbar" style="margin-bottom:12px"><button class="iconbtn" data-act="ag-week" data-d="-1" aria-label="Semana anterior">${ic('left')}</button><button class="btn btn--sm" data-act="ag-week" data-d="0">Hoje</button><button class="iconbtn" data-act="ag-week" data-d="1" aria-label="Próxima semana">${ic('right')}</button>
    <h2 class="grow" style="white-space:nowrap">${fd(days[0])} a ${fd(days[5])} de ${MES[+days[5].slice(5, 7) - 1]}</h2><span class="note">Cor do bloco = procedimento · toque para ver detalhes</span></div>
  <div class="cal" style="grid-template-rows:auto ${H}px">
    <div class="cal__h"></div>${days.map(d => `<div class="cal__h${d === t ? ' is-today' : ''}">${SEM[toD(d).getDay()]}<small>${fd(d)}</small></div>`).join('')}
    <div class="cal__times">${Array.from({ length: fe - ab }, (_, i) => `<span style="top:${i * 60}px">${pad(ab + i)}h</span>`).join('')}</div>
    ${days.map(d => `<div class="cal__col" data-act="cal-slot" data-d="${d}" aria-label="Agendar em ${fd(d)}">${evs.filter(a => a.data === d).map(evHTML).join('')}${d === t && nowMin > 0 && nowMin < H ? `<div class="nowline" style="top:${nowMin}px"></div>` : ''}</div>`).join('')}
  </div>
  <div class="daylist">${days.map(d => { const l = evs.filter(a => a.data === d).sort((a, b) => a.hora < b.hora ? -1 : 1); return `<div><h3 style="margin-bottom:6px">${SEM[toD(d).getDay()]} · ${fd(d)}${d === t ? ' <span class="chip chip--gold">hoje</span>' : ''}</h3><ul class="alerts">${l.map(a => `<li data-act="ag" data-id="${a.id}"><b class="num">${a.hora}</b><span style="flex:1">${esc(C(a.pacienteId).nome)}<br><small class="muted">${esc(PR(a.procId).nome)}</small></span><span class="st st--${a.status}">${a.status}</span></li>`).join('') || '<li class="muted">Livre</li>'}</ul></div>`; }).join('')}</div>
  </div>
  ${(() => { const de8 = addD(weekStart(0), -56), ok8 = S.agenda.filter(a => a.status === 'concluido' && a.data >= de8 && a.data < weekStart(0));
    const rows = [1, 2, 3, 4, 5, 6].map(w => { const xs = ok8.filter(a => toD(a.data).getDay() === w); return { l: SEM[w], v: [xs.length], tip: `${SEM[w]}: ${xs.length} atendimentos em 8 semanas · ${brl(sum(xs, a => a.valor))}` }; });
    const ms = mesesAte(6), rows2 = ms.map(mm => { const [x, y] = mesRange(mm), xs = S.agenda.filter(a => a.status === 'concluido' && inRange(a.data, x, y)); return { l: mesCurto(mm), v: [sum(xs, a => a.valor)], hl: mm === t.slice(0, 7), tip: `${mesNome(mm)}\n${xs.length} atendimentos · ${brl(sum(xs, a => a.valor))}` }; });
    return `<section class="grid g2">${cardChart('Atendimentos por dia da semana', chart({ rows, series: [{ name: 'Atendimentos', color: 'var(--s1)' }], h: 200, every: 1, fmt: fmtN, zero: 4, label: 'Atendimentos concluídos por dia da semana nas últimas 8 semanas' }), '<span class="note">últimas 8 semanas</span>')}${cardChart('Faturamento de procedimentos', chart({ rows: rows2, series: [{ name: 'Procedimentos', color: 'var(--s1)' }], h: 200, every: 1, label: 'Faturamento de procedimentos por mês' }), '<span class="note">mês atual em dourado</span>')}</section>`; })()}`;
};
function agForm(a) {
  const pacs = S.clientes.filter(c => c.tipo === 'paciente').sort((x, y) => x.nome.localeCompare(y.nome));
  return `<form class="form" data-form="ag" data-id="${a.id || ''}">
    ${field('Paciente', `<select class="inp" name="pacienteId" required data-in="ag-pac"><option value="">Selecione…</option><option value="novo">+ Novo paciente</option>${opts(pacs.map(c => [c.id, c.nome]), a.pacienteId)}</select>`, 'full')}
    <div class="full form" id="novoPac" hidden style="grid-template-columns:1fr 1fr">${field('Nome do paciente', inp('pacNome'))}${field('WhatsApp', inp('pacTel', '', 'inputmode="tel" placeholder="(85) 9 9999-9999"'))}</div>
    ${field('Procedimento', `<select class="inp" name="procId" required data-in="ag-proc">${opts(S.procedimentos.map(p => [p.id, p.nome + ' · ' + brl(p.preco)]), a.procId)}</select>`, 'full')}
    ${field('Data', inp('data', a.data, 'type="date" required'))}${field('Horário', inp('hora', a.hora, 'type="time" step="900" required'))}
    ${field('Duração (min)', inp('dur', a.dur, 'type="number" min="15" step="15" required'))}${field('Valor (R$)', money('valor', a.valor))}
    ${field('Status', `<select class="inp" name="status">${opts([['agendado', 'Agendado'], ['confirmado', 'Confirmado']], a.status)}</select>`)}
    ${field('Observações', inp('obs', a.obs), '')}
    <div class="form__foot">${a.id ? `<button class="btn btn--ghost btn--danger grow" type="button" data-act="ag-del" data-id="${a.id}">Excluir</button>` : ''}<button class="btn" type="button" data-act="modal-close">Voltar</button><button class="btn btn--primary">Salvar</button></div></form>`;
}
function agNovo(data, hora) {
  const pr = S.procedimentos[0];
  modal('Novo agendamento', agForm({ data: data || today(), hora: hora || '09:00', procId: pr.id, dur: pr.dur, valor: pr.preco, status: 'agendado', pacienteId: '' }));
}
function agDetalhe(a) {
  const pr = PR(a.procId), pac = C(a.pacienteId);
  const lemb = `Olá, ${first(pac.nome)}! Aqui é da ${S.cfg.empresa}. Lembrando do seu horário de *${pr.nome}* com ${S.cfg.profissional} em ${SEM[toD(a.data).getDay()].toLowerCase()}, ${fdl(a.data)}, às ${a.hora}. Podemos confirmar?`;
  const hist = S.agenda.filter(x => x.pacienteId === a.pacienteId && x.id !== a.id && x.status === 'concluido').sort((x, y) => x.data < y.data ? 1 : -1).slice(0, 4);
  modal(pr.nome, `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><span class="st st--${a.status}">${a.status}</span><b>${SEM[toD(a.data).getDay()]}, ${fdl(a.data)} · ${a.hora}</b><span class="muted">${a.dur} min · ${brl(a.valor)}</span></div>
    <div class="card" style="box-shadow:none"><b>${esc(pac.nome)}</b><p class="small muted">${fone(pac.tel)}${pac.nasc ? ' · ' + (new Date().getFullYear() - +pac.nasc.slice(0, 4)) + ' anos' : ''}</p>${pac.obs ? `<div class="callout callout--warn" style="margin-top:8px">${ic('alert')}<span>${esc(pac.obs)}</span></div>` : ''}
    ${hist.length ? `<p class="small" style="margin-top:8px"><b>Histórico:</b> ${hist.map(h => fd(h.data) + ' ' + esc(PR(h.procId).nome)).join(' · ')}</p>` : ''}</div>
    ${pr.insumos.length ? `<p class="small muted">Insumos previstos: ${pr.insumos.map(i => esc(P(i.prodId).nome) + ' ' + nf(i.qtd) + ' ' + P(i.prodId).uso.un + (i.qtd > 1 && P(i.prodId).uso.un !== 'UI' ? 's' : '')).join(', ')}</p>` : ''}
    ${a.status === 'concluido' ? `<div class="callout callout--good">${ic('check')}<span>Concluído. Recebido ${brl(a.valor)} no ${FORMA[a.forma] || '—'}${a.forma === 'credito' ? ' em ' + a.parc + 'x' : ''}. Insumos baixados: ${brl(sum(a.insumos || [], i => i.custo))}.</span></div>` : ''}
    ${a.obs ? `<p class="small"><b>Obs.:</b> ${esc(a.obs)}</p>` : ''}
    <div class="form__foot" style="justify-content:flex-start">
      ${['agendado', 'confirmado'].includes(a.status) ? `<a class="btn btn--wa" href="${waLink(pac.tel, lemb)}" target="_blank" rel="noopener">${ic('wa')}Lembrete</a>
      ${a.status === 'agendado' ? `<button class="btn" data-act="ag-st" data-id="${a.id}" data-v="confirmado">Confirmar</button>` : ''}
      <button class="btn btn--primary" data-act="ag-concluir" data-id="${a.id}">${ic('check')}Concluir e cobrar</button>
      <button class="btn" data-act="ag-st" data-id="${a.id}" data-v="faltou">Faltou</button>
      <button class="btn btn--ghost btn--danger" data-act="ag-st" data-id="${a.id}" data-v="cancelado">Cancelar</button>
      <button class="btn btn--ghost" data-act="ag-edit" data-id="${a.id}">Editar</button>` : `<button class="btn" data-act="modal-close">Fechar</button>`}
    </div>`);
}
function agConcluir(a) {
  const pr = PR(a.procId);
  modal('Concluir e cobrar', `<form class="form" data-form="concluir" data-id="${a.id}">
    <p class="full"><b>${esc(pr.nome)}</b> · ${esc(C(a.pacienteId).nome)}</p>
    ${field('Valor cobrado (R$)', money('valor', a.valor, 'required'))}
    ${field('Forma de pagamento', `<select class="inp" name="forma">${opts(Object.entries(FORMA), 'pix')}</select>`)}
    ${field('Parcelas (crédito)', `<select class="inp" name="parc">${opts(Array.from({ length: 12 }, (_, i) => [i + 1, (i + 1) + 'x']), 1)}</select>`)}
    ${MULTI() ? field('Insumos saem de', `<select class="inp" name="unidade">${opts(UNS().map(x => [x.id, x.nome]), a.unidade || UI.est.un || UNS()[0].id)}</select>`) : '<span></span>'}
    <div class="full"><b class="small">Insumos usados</b><p class="note">Ajuste a quantidade real aplicada. Toxinas em UI; preenchedores em seringas.</p></div>
    <div class="full" id="insRows" style="display:grid;gap:8px">${pr.insumos.map(insRow).join('')}</div>
    <button class="link full" type="button" data-act="ins-add" style="justify-self:start">+ Adicionar insumo</button>
    <div class="form__foot"><button class="btn" type="button" data-act="ag" data-id="${a.id}">Voltar</button><button class="btn btn--primary">Concluir atendimento</button></div></form>`);
}
const insRow = (i = { prodId: S.produtos[0].id, qtd: 1 }) => `<div class="ins"><select class="inp" name="insProd" aria-label="Produto">${opts(S.produtos.map(p => [p.id, p.nome + ' (' + (p.uso.un === 'UI' ? 'UI' : p.uso.un) + ') · estoque ' + nf(estoque(p.id) * p.uso.por, 0)]), i.prodId)}</select><input class="inp" name="insQtd" inputmode="decimal" value="${nf(i.qtd, i.qtd % 1 ? 1 : 0)}" aria-label="Quantidade"><button type="button" class="iconbtn" data-act="ins-del" aria-label="Remover insumo">×</button></div>`;

/* ---------- Procedimentos ---------- */
PAGES.procedimentos = () => {
  const t = today(), tm = taxaMedia();
  return `<section class="phead"><div><span class="eyebrow">Clínica</span><h1>Procedimentos</h1><p>Preço, duração e insumos de cada procedimento. O custo dos insumos sai do custo médio do estoque, e a margem já desconta imposto (${pct(S.cfg.imposto, 0)}) e taxa média de cartão (${pct(tm)}).</p></div>
  <div class="phead__act"><button class="btn btn--primary" data-act="proc-novo">${ic('plus')}Novo procedimento</button></div></section>
  ${(() => { const xs = S.agenda.filter(a => a.status === 'concluido' && a.data >= addD(t, -89)); const rows = S.procedimentos.map(p => { const ys = xs.filter(a => a.procId === p.id); return { l: p.nome, v: [sum(ys, a => a.valor)], tip: `${p.nome}: ${ys.length} atendimentos · ${brl(sum(ys, a => a.valor))}` }; }).filter(x => x.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]); return cardChart('Faturamento por procedimento · 90 dias', hb(rows, [{ color: 'var(--s1)' }], brl, 'Nenhum atendimento concluído em 90 dias.')); })()}
  <div class="proc">${S.procedimentos.map(p => {
    const ci = sum(p.insumos, i => P(i.prodId).custo * i.qtd / P(i.prodId).uso.por), liq = p.preco * (1 - (S.cfg.imposto + tm) / 100) - ci;
    const n30 = S.agenda.filter(a => a.procId === p.id && a.status === 'concluido' && a.data >= addD(t, -29)).length;
    return `<article class="card" data-act="proc" data-id="${p.id}" tabindex="0"><div style="display:flex;justify-content:space-between;gap:8px;align-items:start"><h3>${esc(p.nome)}</h3><span class="price">${brl(p.preco)}</span></div>
      <p class="small muted">${p.dur} min · ${n30} realizados em 30 dias</p>
      <p class="small">${p.insumos.map(i => `${esc(P(i.prodId).nome)} · ${nf(i.qtd)} ${P(i.prodId).uso.un}${i.qtd > 1 && P(i.prodId).uso.un !== 'UI' ? 's' : ''}`).join('<br>') || '<span class="muted">Sem insumos</span>'}</p>
      <div class="calc" style="grid-template-columns:1fr 1fr"><div><span>Custo dos insumos</span><b>${brl(ci)}</b></div><div><span>Lucro líquido</span><b class="${liq >= 0 ? 'up' : 'down'}">${brl(liq)}${p.preco ? ' · ' + pct(liq / p.preco * 100, 0) : ''}</b></div></div></article>`;
  }).join('')}</div>`;
};
function procForm(p) {
  modal(p.id ? 'Editar procedimento' : 'Novo procedimento', `<form class="form" data-form="proc" data-id="${p.id || ''}">
    ${field('Nome', inp('nome', p.nome, 'required'), 'full')}
    ${field('Preço (R$)', money('preco', p.preco, 'required'))}${field('Duração (min)', inp('dur', p.dur, 'type="number" min="15" step="15" required'))}
    ${field('Cor na agenda', inp('cor', p.cor || '#7a1d38', 'type="color"'))}<span></span>
    <div class="full"><b class="small">Insumos por atendimento</b><p class="note">Toxinas em UI; preenchedores e bioestimuladores em seringas ou frascos.</p></div>
    <div class="full" id="insRows" style="display:grid;gap:8px">${(p.insumos || []).map(insRow).join('')}</div>
    <button class="link full" type="button" data-act="ins-add" style="justify-self:start">+ Adicionar insumo</button>
    <div class="form__foot">${p.id ? `<button class="btn btn--ghost btn--danger grow" type="button" data-act="proc-del" data-id="${p.id}">Excluir</button>` : ''}<button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`);
}
const readIns = form => { const ps = $$('[name=insProd]', form).map(s => s.value), qs = $$('[name=insQtd]', form).map(i => num(i.value)); return ps.map((p, i) => ({ prodId: p, qtd: qs[i] })).filter(x => x.qtd > 0); };

/* ---------- Clientes ---------- */
PAGES.clientes = () => {
  if (!ADM()) UI.cli.tab = 'prof';
  const u = UI.cli, q = u.q.toLowerCase(), t = today();
  const list = S.clientes.filter(c => c.tipo === u.tab && (!q || (c.nome + ' ' + (c.reg || '') + ' ' + (c.cidade || '')).toLowerCase().includes(q))).sort((a, b) => a.nome.localeCompare(b.nome));
  const nP = S.clientes.filter(c => c.tipo === 'prof').length, nPa = S.clientes.length - nP;
  let rows;
  if (u.tab === 'prof') rows = list.map(c => { const vs = vendasOk().filter(v => v.clienteId === c.id); const ult = vs.map(v => v.data).sort().pop(); return `<tr data-act="cliente" data-id="${c.id}"><td><b>${esc(c.nome)}</b><br><small class="muted">${esc(c.prof || '')}</small></td><td>${esc(c.conselho || '')}-${esc(c.uf || '')} ${esc(c.reg || '')}</td><td>${esc(c.cidade || '')}</td><td>${c.verificado ? `<span class="chip chip--good">${ic('shield')}Verificado</span>` : '<span class="chip chip--warn">Pendente</span>'}</td><td class="r">${brl(sum(vs.filter(v => v.data >= addD(t, -89)), v => v.total))}</td><td class="num">${ult ? fdl(ult) : '—'}</td></tr>`; });
  else rows = list.map(c => { const at = S.agenda.filter(a => a.pacienteId === c.id); const ult = at.filter(a => a.status === 'concluido').map(a => a.data).sort().pop(); const prox = at.filter(a => a.data >= t && ['agendado', 'confirmado'].includes(a.status)).map(a => a.data + ' ' + a.hora).sort()[0]; return `<tr data-act="cliente" data-id="${c.id}"><td><b>${esc(c.nome)}</b>${c.obs ? ' <span class="chip chip--warn">alerta</span>' : ''}</td><td class="num">${fone(c.tel)}</td><td class="num">${c.nasc ? new Date().getFullYear() - +c.nasc.slice(0, 4) + ' anos' : '—'}</td><td class="r">${at.filter(a => a.status === 'concluido').length}</td><td class="num">${ult ? fdl(ult) : '—'}</td><td class="num">${prox ? fdt(prox.replace(' ', 'T')) : '—'}</td></tr>`; });
  return `<section class="phead"><div><span class="eyebrow">Clínica e vendas</span><h1>Clientes</h1><p>Profissionais compram produtos e precisam de registro no conselho comprovado. Pacientes são atendidos na agenda.</p></div>
    <div class="phead__act"><button class="btn btn--primary" data-act="cliente-novo">${ic('plus')}${u.tab === 'prof' ? 'Novo profissional' : 'Novo paciente'}</button></div></section>
  ${(() => { if (u.tab === 'prof') { const m = {}; vendasOk().filter(v => v.data >= addD(t, -89)).forEach(v => { m[v.clienteId] = m[v.clienteId] || { n: 0, t: 0 }; m[v.clienteId].n++; m[v.clienteId].t += v.total; }); const rows = Object.entries(m).sort((a, b) => b[1].t - a[1].t).slice(0, 8).map(([id, x]) => ({ l: C(id).nome, v: [x.t], tip: `${C(id).nome}: ${x.n} compras · ${brl(x.t)}` })); return cardChart('Profissionais que mais compram · 90 dias', hb(rows, [{ color: 'var(--s1)' }], brl, 'Nenhuma compra nos últimos 90 dias.')); }
    const ms = mesesAte(6), rows = ms.map(mm => { const [x, y] = mesRange(mm), xs = S.agenda.filter(a => a.status === 'concluido' && inRange(a.data, x, y)), pac = new Set(xs.map(a => a.pacienteId)); return { l: mesCurto(mm), v: [pac.size], tip: `${mesNome(mm)}: ${pac.size} pacientes atendidos` }; }); return cardChart('Pacientes atendidos por mês', chart({ rows, series: [{ name: 'Pacientes', color: 'var(--s1)' }], h: 190, every: 1, fmt: fmtN, zero: 4, label: 'Pacientes atendidos por mês' })); })()}
  <div class="card">${ADM() ? `<div class="tabs" role="tablist"><button role="tab" aria-selected="${u.tab === 'prof'}" data-act="cli-tab" data-v="prof">Profissionais (${nP})</button><button role="tab" aria-selected="${u.tab === 'paciente'}" data-act="cli-tab" data-v="paciente">Pacientes (${nPa})</button></div>` : ''}
  <div class="toolbar" style="margin:12px 0"><label class="search">${ic('search')}<span class="sr">Buscar</span><input class="inp" type="search" placeholder="Nome, registro ou cidade" value="${esc(u.q)}" data-in="cli-q"></label></div>
  <div class="tbl-wrap"><table><thead><tr>${u.tab === 'prof' ? '<th>Profissional</th><th>Registro</th><th>Cidade</th><th>Comprovação</th><th class="r">Compras 90 dias</th><th>Última compra</th>' : '<th>Paciente</th><th>WhatsApp</th><th>Idade</th><th class="r">Atendimentos</th><th>Último</th><th>Próximo</th>'}</tr></thead><tbody>${rows.join('') || '<tr><td colspan="6" class="empty">Nenhum cliente encontrado.</td></tr>'}</tbody></table></div></div>`;
};
function clienteForm(c) {
  const prof = c.tipo === 'prof';
  const hist = !c.id ? '' : prof ? vendasOk().filter(v => v.clienteId === c.id).sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 6).map(v => `<li><span class="num" style="width:48px">${fd(v.data)}</span><span style="flex:1">#${v.num} · ${v.itens.map(i => i.qtd + '× ' + esc(P(i.prodId).nome)).join(', ')}</span><b class="num">${brl(v.total)}</b></li>`).join('')
    : S.agenda.filter(a => a.pacienteId === c.id).sort((a, b) => a.data < b.data ? 1 : -1).slice(0, 8).map(a => `<li><span class="num" style="width:48px">${fd(a.data)}</span><span style="flex:1">${esc(PR(a.procId).nome)}</span><span class="st st--${a.status}">${a.status}</span></li>`).join('');
  modal(c.id ? c.nome : (prof ? 'Novo profissional' : 'Novo paciente'), `<form class="form" data-form="cliente" data-id="${c.id || ''}" data-tipo="${c.tipo}">
    ${field('Nome completo', inp('nome', c.nome, 'required'), 'full')}
    ${field('WhatsApp', inp('tel', c.tel ? fone(c.tel) : '', 'inputmode="tel" placeholder="(85) 9 9999-9999"'))}
    ${prof ? field('Profissão', inp('prof', c.prof, 'placeholder="Cirurgiã-dentista, biomédica…"')) : field('Nascimento', inp('nasc', c.nasc, 'type="date"'))}
    ${prof ? `${field('Conselho', `<select class="inp" name="conselho">${opts(['CRO', 'CRM', 'CRBM', 'COREN', 'CRF', 'Outro'].map(x => [x, x]), c.conselho || 'CRO')}</select>`)}${field('Nº do registro', inp('reg', c.reg))}
      ${field('UF', inp('uf', c.uf || 'CE', 'maxlength="2"'))}${field('Cidade', inp('cidade', c.cidade))}
      <label class="check full"><input type="checkbox" name="verificado" ${c.verificado ? 'checked' : ''}> Registro conferido no site do conselho e documento arquivado</label>` : ''}
    ${field(prof ? 'Observações' : 'Alertas e anamnese', `<textarea class="inp" name="obs" rows="2">${esc(c.obs)}</textarea>`, 'full')}
    ${hist ? `<div class="full"><b class="small">${prof ? 'Últimas compras' : 'Histórico'}</b><ul class="alerts">${hist}</ul></div>` : ''}
    <div class="form__foot">${c.id && ADM() ? `<button class="btn btn--ghost btn--danger grow" type="button" data-act="cliente-del" data-id="${c.id}">Excluir</button>` : ''}${c.tel ? `<a class="btn btn--wa" href="${waLink(c.tel, 'Olá, ' + first(c.nome) + '! Aqui é da ' + S.cfg.empresa + '.')}" target="_blank" rel="noopener">${ic('wa')}WhatsApp</a>` : ''}<button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`, { wide: !!hist });
}

/* ---------- Estoque ---------- */
PAGES.estoque = () => {
  const u = UI.est, t = today();
  if (u.un && !UNS().some(x => x.id === u.un)) u.un = '';
  const LS = S.lotes.filter(l => naUn(l, u.un)), multi = MULTI(), cols = multi && !u.un;
  const custo = sum(LS, l => l.qtd * l.custo), venda = sum(LS, l => l.qtd * P(l.prodId).venda);
  const baixo = alertasEstoque(), venc = lotesVencendo(90, u.un), semVal = LS.filter(l => l.qtd > 0 && !l.validade).length;
  let body;
  if (u.tab === 'produtos') body = `<table><thead><tr><th>Produto</th>${cols ? UNS().map(x => `<th class="r">${esc(x.nome)}</th>`).join('') : ''}<th class="r">${cols ? 'Total' : 'Em estoque'}</th><th class="r">Mínimo</th><th>Situação</th><th>Próx. validade</th><th class="r">Valor a custo</th></tr></thead><tbody>${S.produtos.map(p => { const e = estoque(p.id, u.un), pv = proxVenc(p.id, u.un), dv = pv ? diffD(pv, t) : 999; return `<tr data-act="prod-lotes" data-id="${p.id}"><td><div class="pcell">${imgTag(p)}<div><b>${esc(p.nome)}</b><small>${esc(p.apres)} · ${esc(CAT[p.cat][0])}</small></div></div></td>${cols ? UNS().map(x => { const q = estoque(p.id, x.id); return `<td class="r">${q ? nf(q, q % 1 ? 2 : 0) : '<span class="muted">—</span>'}</td>`; }).join('') : ''}<td class="r">${fmtQtd(p, e)}</td><td class="r">${p.min}</td><td>${e < 1 ? '<span class="chip chip--bad">Sem estoque</span>' : e < p.min ? '<span class="chip chip--warn">Abaixo do mínimo</span>' : '<span class="chip chip--good">OK</span>'}</td><td>${pv ? `<span class="chip ${dv < 0 ? 'chip--bad' : dv <= 90 ? 'chip--warn' : ''}">${fdl(pv)}</span>` : '—'}</td><td class="r">${brl(sum(LS.filter(l => l.prodId === p.id), l => l.qtd * l.custo))}</td></tr>`; }).join('')}</tbody></table>`;
  else if (u.tab === 'lotes') body = `<table><thead><tr><th>Lote</th><th>Produto</th>${multi ? '<th>Unidade</th>' : ''}<th>Validade</th><th class="r">Qtd</th><th>Fornecedor</th><th>Entrada</th><th class="r">Custo un.</th></tr></thead><tbody>${LS.filter(l => l.qtd > 0).sort((a, b) => valKey(a) < valKey(b) ? -1 : 1).map(l => `<tr data-act="lote-edit" data-id="${l.id}"><td class="num"><b>${esc(l.lote)}</b></td><td>${esc(P(l.prodId).nome)}</td>${multi ? `<td>${esc(UN(unDe(l)))}</td>` : ''}<td>${valChip(l.validade, t)}</td><td class="r">${nf(l.qtd, l.qtd % 1 ? 2 : 0)}</td><td>${esc(F(l.fornId).nome)}</td><td class="num">${fdl(l.entrada)}</td><td class="r">${brl(l.custo)}</td></tr>`).join('')}</tbody></table>`;
  else body = `<table><thead><tr><th>Data</th><th>Produto</th><th>Tipo</th><th class="r">Qtd</th><th>Lote</th>${multi ? '<th>Unidade</th>' : ''}<th>Origem</th></tr></thead><tbody>${S.movs.map(m => [m, S.lotes.find(l => l.id === m.loteId)]).filter(([, l]) => !u.un || (l && naUn(l, u.un))).slice(0, 200).map(([m, l]) => `<tr><td class="num">${fdt(m.data)}</td><td>${esc(P(m.prodId).nome)}</td><td><span class="chip ${m.qtd > 0 ? 'chip--good' : m.tipo === 'perda' ? 'chip--bad' : 'chip--wine'}">${m.tipo}</span></td><td class="r ${m.qtd > 0 ? 'up' : ''}">${m.qtd > 0 ? '+' : ''}${nf(m.qtd, m.qtd % 1 ? 2 : 0)}</td><td class="num">${esc((l || {}).lote || '—')}</td>${multi ? `<td>${l ? esc(UN(unDe(l))) : '—'}</td>` : ''}<td>${esc(m.obs || '')}</td></tr>`).join('')}</tbody></table>`;
  return `<section class="phead"><div><span class="eyebrow">Estoque</span><h1>Estoque e lotes${u.un ? ' · ' + esc(UN(u.un)) : ''}</h1><p>Cada frasco e seringa tem lote e validade${multi ? ', separados por unidade' : ''}. Vendas e atendimentos baixam primeiro o lote que vence antes (PEPS por validade), e toxinas mostram o saldo em UI.</p></div>
    <div class="phead__act">${unSeg(u.un, 'est-un')}<button class="btn" data-act="ajuste">Ajuste ou perda</button>${multi ? '<button class="btn" data-act="transf">Transferir entre unidades</button>' : ''}<button class="btn btn--primary" data-act="entrada">${ic('plus')}Entrada de mercadoria</button></div></section>
  <section class="kpis"><div class="kpi kpi--hero"><span>Estoque a custo</span><b>${brl(custo)}</b><small>${nf(sum(LS, l => l.qtd), 0)} unidades em ${LS.filter(l => l.qtd > 0).length} lotes</small></div>
    <div class="kpi"><span>Valor a preço de venda</span><b>${brl(venda)}</b><small>Lucro bruto potencial ${brl(venda - custo)}</small></div>
    <div class="kpi"><span>Abaixo do mínimo</span><b>${baixo.length} ${baixo.length === 1 ? 'produto' : 'produtos'}</b><small>${baixo.map(p => esc(p.nome)).join(', ') || 'Nenhum'}</small></div>
    <div class="kpi"><span>Vencem em 90 dias</span><b>${venc.length} ${venc.length === 1 ? 'lote' : 'lotes'}</b><small>${brl(sum(venc, l => l.qtd * l.custo))} a custo · priorize na venda${semVal ? ` · <span class="down">${semVal} ${semVal === 1 ? 'lote' : 'lotes'} sem validade</span>` : ''}</small></div></section>
  ${(() => { const s2 = [{ name: 'Em estoque', color: 'var(--s1)' }, { name: 'Mínimo', color: 'var(--s2)' }]; const rows = S.produtos.filter(p => p.ativo !== false).map(p => { const e = estoque(p.id, u.un); return { l: p.nome, v: [e, p.min], tip: `${p.nome}\nEm estoque: ${nf(e, e % 1 ? 1 : 0)} un.\nMínimo: ${p.min} un.` }; });
    const cats = Object.keys(CAT).map(c => { const ls = LS.filter(l => P(l.prodId).cat === c); return { l: CAT[c][0], v: [sum(ls, l => l.qtd * l.custo)], tip: `${CAT[c][0]}: ${brl(sum(ls, l => l.qtd * l.custo))} a custo` }; }).filter(x => x.v[0] > 0).sort((a, b) => b.v[0] - a.v[0]);
    return `<section class="grid g-main">${cardChart('Estoque × mínimo (unidades)', legend(s2) + hb(rows, s2, v => nf(v, v % 1 ? 1 : 0) + ' un.'))}${cardChart('Valor a custo por categoria', hb(cats, [{ color: 'var(--s1)' }], brl, 'Sem estoque.'))}</section>`; })()}
  <div class="card"><div class="tabs" role="tablist">${[['produtos', 'Por produto'], ['lotes', 'Lotes e validade'], ['movs', 'Movimentações']].map(([v, l]) => `<button role="tab" aria-selected="${u.tab === v}" data-act="est-tab" data-v="${v}">${l}</button>`).join('')}</div><div class="tbl-wrap">${body}</div></div>`;
};
function entradaForm(pid) {
  const p = P(pid || S.produtos[0].id);
  modal('Entrada de mercadoria', `<form class="form" data-form="entrada">
    ${field('Produto', `<select class="inp" name="prodId" data-in="ent-prod">${opts(S.produtos.map(x => [x.id, x.nome + ' · ' + x.apres]), p.id)}</select>`, 'full')}
    ${MULTI() ? field('Unidade', `<select class="inp" name="unidade">${opts(UNS().map(x => [x.id, x.nome]), UI.est.un || UNS()[0].id)}</select>`, 'full') : ''}
    ${field('Fornecedor', `<select class="inp" name="fornId">${opts(S.fornecedores.map(f => [f.id, f.nome]), '')}</select>`, 'full')}
    ${field('Nº do lote', inp('lote', '', 'required'))}${field('Validade', inp('validade', addD(today(), 540), 'type="date" required'))}
    ${field('Quantidade (caixas/frascos)', inp('qtd', '', 'type="number" min="1" step="1" required'))}${field('Custo unitário (R$)', money('custo', p.custo, 'required'))}
    ${field('Nota fiscal', inp('nf', '', 'placeholder="Opcional"'))}${field('Vencimento do pagamento', inp('venc', addD(today(), 28), 'type="date"'))}
    <label class="check full"><input type="checkbox" name="atualiza" checked> Atualizar o custo do produto com este valor</label>
    <label class="check full"><input type="checkbox" name="pago"> Já paguei esta compra</label>
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Registrar entrada</button></div></form>`);
}
function ajusteForm() {
  const pid = S.produtos[0].id;
  modal('Ajuste ou perda', `<form class="form" data-form="ajuste">
    ${field('Produto', `<select class="inp" name="prodId" data-in="aj-prod">${opts(S.produtos.map(x => [x.id, x.nome]), pid)}</select>`, 'full')}
    ${field('Lote', `<select class="inp" name="loteId" id="ajLote">${lotesOpts(pid)}</select>`, 'full')}
    ${field('Tipo', `<select class="inp" name="tipo">${opts([['perda', 'Perda ou quebra (sai)'], ['vencido', 'Vencido / descarte (sai)'], ['ajuste-', 'Ajuste de inventário (sai)'], ['ajuste+', 'Ajuste de inventário (entra)']], 'perda')}</select>`)}
    ${field('Quantidade', inp('qtd', '', 'inputmode="decimal" required'))}
    ${field('Motivo', inp('obs', '', 'required placeholder="Ex.: frasco quebrou no transporte"'), 'full')}
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Registrar</button></div></form>`);
}
const lotesOpts = (pid, so) => opts(S.lotes.filter(l => l.prodId === pid && (!so || l.qtd > 0)).sort((a, b) => b.qtd - a.qtd).map(l => [l.id, `${MULTI() ? UN(unDe(l)) + ' · ' : ''}${l.lote} · val. ${l.validade ? fdl(l.validade) : 'a informar'} · ${nf(l.qtd, l.qtd % 1 ? 2 : 0)} un.`]), '');
function transfForm(pid) {
  pid = pid || (S.lotes.find(l => l.qtd > 0) || S.produtos[0]).prodId || S.produtos[0].id;
  modal('Transferir entre unidades', `<form class="form" data-form="transf">
    ${field('Produto', `<select class="inp" name="prodId" data-in="tr-prod">${opts(S.produtos.filter(p => estoque(p.id) > 0).map(x => [x.id, x.nome]), pid)}</select>`, 'full')}
    ${field('Sai do lote', `<select class="inp" name="loteId" id="trLote">${lotesOpts(pid, true)}</select>`, 'full')}
    ${field('Vai para', `<select class="inp" name="destino">${opts(UNS().map(x => [x.id, x.nome]), '')}</select>`)}
    ${field('Quantidade', inp('qtd', '', 'inputmode="decimal" required'))}
    ${field('Observação', inp('obs', '', 'placeholder="Opcional"'), 'full')}
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Transferir</button></div></form>`);
}
function loteForm(l) {
  modal('Lote · ' + P(l.prodId).nome, `<form class="form" data-form="lote" data-id="${l.id}">
    <p class="full small muted">${MULTI() ? esc(UN(unDe(l))) + ' · ' : ''}${nf(l.qtd, l.qtd % 1 ? 2 : 0)} un. em estoque · entrada ${fdl(l.entrada) || '—'}</p>
    ${field('Nº do lote', inp('lote', l.lote, 'required'))}${field('Validade', inp('validade', l.validade, 'type="date"'))}
    ${field('Custo unitário (R$)', money('custo', l.custo))}
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar lote</button></div></form>`);
}
function prodLotes(pid) {
  const p = P(pid), ls = S.lotes.filter(l => l.prodId === pid).sort((a, b) => unDe(a) < unDe(b) ? -1 : unDe(a) > unDe(b) ? 1 : valKey(a) < valKey(b) ? -1 : 1), ms = S.movs.filter(m => m.prodId === pid).slice(0, 12);
  const multi = MULTI();
  modal(p.nome, `<div class="pcell">${imgTag(p)}<div><b>${esc(p.apres)} · ${esc(p.linha)}</b><small>${fmtQtd(p, estoque(pid))} em estoque${multi ? ' (' + UNS().map(x => esc(x.nome) + ' ' + nf(estoque(pid, x.id), 0)).join(' · ') + ')' : ''} · mínimo ${p.min}</small></div></div>
    <div class="tbl-wrap"><table><thead><tr><th>Lote</th>${multi ? '<th>Unidade</th>' : ''}<th>Validade</th><th class="r">Qtd</th><th>Fornecedor</th></tr></thead><tbody>${ls.map(l => `<tr data-act="lote-edit" data-id="${l.id}"${l.qtd <= 0 ? ' style="opacity:.5"' : ''}><td class="num">${esc(l.lote)}</td>${multi ? `<td>${esc(UN(unDe(l)))}</td>` : ''}<td>${valChip(l.validade, today())}</td><td class="r">${nf(l.qtd, l.qtd % 1 ? 2 : 0)}</td><td>${esc(F(l.fornId).nome)}</td></tr>`).join('')}</tbody></table></div>
    <b class="small">Últimas movimentações</b><ul class="alerts">${ms.map(m => `<li><span class="num" style="width:90px">${fdt(m.data)}</span><span style="flex:1">${esc(m.obs || m.tipo)}</span><b class="num ${m.qtd > 0 ? 'up' : ''}">${m.qtd > 0 ? '+' : ''}${nf(m.qtd, m.qtd % 1 ? 2 : 0)}</b></li>`).join('') || '<li class="muted">Sem movimentações.</li>'}</ul>
    <p class="note">Toque num lote para corrigir número, validade ou custo.</p>
    <div class="form__foot"><button class="btn" data-act="prod" data-id="${pid}">Editar produto</button>${multi ? `<button class="btn" data-act="transf" data-id="${pid}">Transferir</button>` : ''}<button class="btn btn--primary" data-act="entrada" data-id="${pid}">${ic('plus')}Entrada</button></div>`, { wide: true });
}

/* ---------- Produtos e preços ---------- */
PAGES.produtos = () => {
  const tm = taxaMedia();
  return `<section class="phead"><div><span class="eyebrow">Estoque</span><h1>Produtos e preços</h1><p>Valor de compra, valor de venda, comissão e margem de cada produto. A margem líquida desconta o custo, o imposto de ${pct(S.cfg.imposto, 0)}, a taxa média de cartão real das vendas (${pct(tm)}) e a comissão do vendedor.</p></div>
    <div class="phead__act"><button class="btn btn--primary" data-act="prod-novo">${ic('plus')}Novo produto</button></div></section>
  ${(() => { const s2 = [{ name: 'Lucro líquido / un.', color: 'var(--s1)' }, { name: 'Valor de compra', color: 'var(--s2)' }]; const rows = S.produtos.filter(p => p.ativo !== false).map(p => { const k = precos(p); return { l: p.nome, v: [Math.max(0, k.liq), p.custo], tip: `${p.nome}\nVenda: ${brl(p.venda)}\nCompra: ${brl(p.custo)}\nLucro líquido: ${brl(k.liq)} (${pct(k.mliq)})` }; }).sort((a, b) => b.v[0] - a.v[0]); return cardChart('Quanto sobra de cada venda', legend(s2) + hb(rows, s2, brl), '<span class="note">por unidade, já sem imposto, taxa e comissão</span>'); })()}
  <div class="card"><div class="tbl-wrap"><table><thead><tr><th>Produto</th><th class="r">Valor de compra</th><th class="r">Valor de venda</th><th class="r">Comissão</th><th class="r">Margem bruta</th><th class="r">Markup</th><th class="r">Lucro líquido / un.</th><th class="r">Margem líquida</th></tr></thead><tbody>
  ${S.produtos.map(p => { const k = precos(p); return `<tr data-act="prod" data-id="${p.id}"${p.ativo === false ? ' style="opacity:.5"' : ''}><td><div class="pcell">${imgTag(p)}<div><b>${esc(p.nome)}</b><small>${esc(p.apres)} · ${esc(p.linha)}</small></div></div></td><td class="r">${brl(p.custo)}</td><td class="r"><span class="price">${brl(p.venda)}</span></td><td class="r">${pct(p.com, 1)}<br><small class="muted">${brl(k.cm)}</small></td><td class="r">${pct(k.bruta)}</td><td class="r">${nf(k.markup, 2)}×</td><td class="r"><b class="${k.liq >= 0 ? 'up' : 'down'}">${brl(k.liq)}</b></td><td class="r">${pct(k.mliq)}</td></tr>`; }).join('')}
  </tbody></table></div><p class="note" style="margin-top:10px">Margem bruta = (venda − compra) ÷ venda. Markup = venda ÷ compra. Toque num produto para simular o preço pela margem que você quer.</p></div>`;
};
function prodForm(p) {
  modal(p.id ? p.nome : 'Novo produto', `<form class="form" data-form="prod" data-id="${p.id || ''}">
    ${field('Nome', inp('nome', p.nome, 'required'))}${field('Marca / linha', inp('linha', p.linha))}
    ${field('Categoria', `<select class="inp" name="cat">${opts(Object.entries(CAT).map(([k, v]) => [k, v[0]]), p.cat)}</select>`)}${field('Apresentação', inp('apres', p.apres, 'placeholder="1 mL, 200 UI…"'))}
    ${field('Valor de compra (R$)', money('custo', p.custo, 'required data-calc'))}${field('Valor de venda (R$)', money('venda', p.venda, 'required data-calc'))}
    ${field('Comissão do vendedor', '<input class="inp" name="com" value="1" readonly data-calc><small class="muted">Fixa em 1% para todos os produtos</small>')}${field('Estoque mínimo', inp('min', p.min, 'type="number" min="0"'))}
    ${field('Unidade de aplicação', `<select class="inp" name="usoUn">${opts([['UI', 'UI (toxina)'], ['seringa', 'Seringa'], ['frasco', 'Frasco'], ['mL', 'mL'], ['un', 'Unidade']], p.uso.un)}</select>`)}${field('Quantas por embalagem', inp('usoPor', p.uso.por, 'type="number" min="1"'))}
    ${field('Registro ANVISA', inp('anvisa', p.anvisa, 'placeholder="Opcional"'))}<label class="check" style="align-self:end"><input type="checkbox" name="ativo" ${p.ativo !== false ? 'checked' : ''}> Ativo no catálogo</label>
    <div class="calc" id="pcalc"></div>
    <div class="full" style="display:flex;gap:8px;align-items:end;flex-wrap:wrap">${field('Margem líquida desejada (%)', inp('alvo', '20', 'inputmode="decimal" data-calc style="width:120px"'))}<span class="small" id="psug"></span><button class="btn btn--sm btn--gold" type="button" data-act="usar-sug">Usar preço sugerido</button></div>
    <div class="form__foot">${p.id ? `<button class="btn btn--ghost btn--danger grow" type="button" data-act="prod-del" data-id="${p.id}">Excluir</button>` : ''}<button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`, { wide: true, mount: calcProd });
}
function calcProd() {
  const f = $('[data-form=prod]'); if (!f) return;
  const c = num(f.custo.value), v = num(f.venda.value), com = num(f.com.value), alvo = num(f.alvo.value), k = precos({}, v, c, com), sg = sugerido(c, com, alvo);
  $('#pcalc').innerHTML = `<div><span>Margem bruta</span><b>${pct(k.bruta)}</b></div><div><span>Markup</span><b>${nf(k.markup, 2)}×</b></div><div><span>Imposto (${pct(S.cfg.imposto, 0)})</span><b>${brl(k.imp)}</b></div><div><span>Taxa média cartão</span><b>${brl(k.tx)}</b></div><div><span>Comissão</span><b>${brl(k.cm)}</b></div><div><span>Lucro líquido / un.</span><b class="${k.liq >= 0 ? 'up' : 'down'}">${brl(k.liq)} · ${pct(k.mliq)}</b></div>`;
  $('#psug').innerHTML = sg ? `Preço sugerido: <b>${brl(sg)}</b>` : 'Margem impossível com esses custos.';
  f.dataset.sug = sg;
}

/* ---------- Fornecedores ---------- */
PAGES.fornecedores = () => {
  const t = today();
  return `<section class="phead"><div><span class="eyebrow">Estoque</span><h1>Fornecedores</h1><p>Distribuidoras autorizadas, com o que foi comprado e o que falta pagar.</p></div><div class="phead__act"><button class="btn btn--primary" data-act="forn-novo">${ic('plus')}Novo fornecedor</button></div></section>
  ${(() => { const s2 = [{ name: 'Comprado em 180 dias', color: 'var(--s1)' }, { name: 'A pagar', color: 'var(--s2)' }]; const rows = S.fornecedores.map(f => { const ls = S.lanc.filter(l => l.fornId === f.id); const c = sum(ls.filter(l => l.data >= addD(t, -179)), l => l.valor), ap = sum(ls.filter(l => !l.pago), l => l.valor); return { l: f.nome, v: [c, ap], tip: `${f.nome}\nComprado em 180 dias: ${brl(c)}\nA pagar: ${brl(ap)}` }; }).filter(x => x.v[0] + x.v[1] > 0); return cardChart('Compras por fornecedor', legend(s2) + hb(rows, s2, brl, 'Nenhuma compra registrada.')); })()}
  <div class="card"><div class="tbl-wrap"><table><thead><tr><th>Fornecedor</th><th>CNPJ</th><th>Contato</th><th class="r">Compras 90 dias</th><th class="r">A pagar</th></tr></thead><tbody>
  ${S.fornecedores.map(f => { const ls = S.lanc.filter(l => l.fornId === f.id); return `<tr data-act="forn" data-id="${f.id}"><td><b>${esc(f.nome)}</b></td><td class="num">${esc(f.cnpj)}</td><td>${esc(f.contato || '')} · ${esc(f.tel || '')}</td><td class="r">${brl(sum(ls.filter(l => l.data >= addD(t, -89)), l => l.valor))}</td><td class="r">${brl(sum(ls.filter(l => !l.pago), l => l.valor))}</td></tr>`; }).join('')}
  </tbody></table></div></div>`;
};
const fornForm = f => modal(f.id ? f.nome : 'Novo fornecedor', `<form class="form" data-form="forn" data-id="${f.id || ''}">${field('Razão social', inp('nome', f.nome, 'required'), 'full')}${field('CNPJ', inp('cnpj', f.cnpj))}${field('Telefone', inp('tel', f.tel))}${field('Contato', inp('contato', f.contato))}<span></span><div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`);

/* ---------- Financeiro ---------- */
PAGES.financeiro = () => {
  const u = UI.fin, m = u.mes, [a, b] = mesRange(m), t = today(), cx = u.cx, LS = S.lanc.filter(l => noCx(l, cx));
  const rec = LS.filter(l => l.tipo === 'receita'), des = LS.filter(l => l.tipo === 'despesa');
  const entr = sum(rec.filter(l => l.pago && inRange(l.dataPag, a, b)), l => l.valor), sai = sum(des.filter(l => l.pago && inRange(l.dataPag, a, b)), l => l.valor);
  const aRec = rec.filter(l => !l.pago && l.venc <= addD(t, 30)), aPag = des.filter(l => !l.pago && l.venc <= addD(t, 30)), atras = des.filter(l => !l.pago && l.venc < t);
  const r = resumo(a, b > t ? t : b, cx);
  let body = '';
  if (u.tab === 'geral') {
    const meses = Array.from({ length: 6 }, (_, i) => addM(m, i - 5));
    const rows = meses.map(mm => { const [x, y] = mesRange(mm); const rr = resumo(x, y > t ? t : y, cx); return { l: MES[+mm.slice(5, 7) - 1].slice(0, 3), v: [Math.max(0, rr.lucro)], hl: mm === m, tip: `${mesNome(mm)}\nReceita: ${brl(rr.receita)}\nLucro líquido: ${brl(rr.lucro)}` }; });
    const linha = (l, v, cls = '', strong) => { const t = (v < 0 ? '− ' : '') + brl(Math.abs(v)); return `<tr class="${cls}"><td>${strong ? '<b>' + l + '</b>' : l}</td><td class="r">${strong ? '<b>' + t + '</b>' : t}</td><td class="r muted">${r.receita ? pct(v / r.receita * 100) : '—'}</td></tr>`; };
    const porCat = {}; r.fixasL.forEach(l => porCat[l.cat] = (porCat[l.cat] || 0) + l.valor);
    body = `<div class="grid g2"><div><h2 style="margin:6px 0 10px">Resultado de ${mesNome(m)}${b > t ? ' (até hoje)' : ''}</h2><div class="tbl-wrap"><table><tbody>
      ${cx !== 'leclinic' ? linha('Venda de produtos', r.prod) : ''}${cx !== 'faceharmony' ? linha('Procedimentos', r.proc) : ''}${linha('Receita bruta', r.receita, '', true)}
      ${linha('(−) Impostos (' + pct(S.cfg.imposto, 0) + ')', -r.imp)}${linha('(−) Taxas de cartão', -r.taxas)}${cx !== 'leclinic' ? linha('(−) Custo da mercadoria vendida', -r.cmv) : ''}${cx !== 'faceharmony' ? linha('(−) Insumos dos procedimentos', -r.insumos) : ''}${linha('(−) Comissões', -r.com)}
      ${linha('Margem de contribuição', r.mc, '', true)}
      ${Object.entries(porCat).map(([c, v]) => linha('(−) ' + esc(c), -v)).join('')}
      ${linha('Lucro líquido', r.lucro, '', true)}</tbody></table></div></div>
      <div><h2 style="margin:6px 0 10px">Lucro líquido · últimos 6 meses</h2>${chart({ rows, series: [{ name: 'Lucro líquido', color: 'var(--s1)' }], h: 250, every: 1, label: 'Lucro líquido por mês' })}<p class="note">Mês selecionado em dourado. Regime de competência: venda conta no dia em que foi feita.</p></div></div>
      <div class="grid g2" style="margin-top:18px">
        <div><h2 style="margin:6px 0 10px">Entradas e saídas de caixa</h2>${(() => { const s2 = [{ name: 'Entrou', color: 'var(--s1)' }, { name: 'Saiu', color: 'var(--s2)' }]; const rr = meses.map(mm => { const [x, y] = mesRange(mm), e = sum(rec.filter(l => l.pago && inRange(l.dataPag, x, y)), l => l.valor), o = sum(des.filter(l => l.pago && inRange(l.dataPag, x, y)), l => l.valor); return { l: mesCurto(mm) + '/' + mm.slice(2, 4), v: [e, o], tip: `${mesNome(mm)}\nEntrou: ${brl(e)}\nSaiu: ${brl(o)}\nSaldo: ${brl(e - o)}` }; }); return legend(s2) + hbars(rr, s2, brlK); })()}</div>
        <div><h2 style="margin:6px 0 10px">Despesas de ${mesNome(m)} por categoria</h2>${(() => { const pc = {}; des.filter(l => inRange(l.venc, a, b)).forEach(l => pc[l.cat] = (pc[l.cat] || 0) + l.valor); const rr = Object.entries(pc).sort((x, y) => y[1] - x[1]).map(([c, v]) => ({ l: c, v: [v], tip: `${c}: ${brl(v)}` })); return hb(rr, [{ color: 'var(--s1)' }], brl, 'Nenhuma despesa no mês.'); })()}</div>
      </div>`;
  } else {
    const tipo = u.tab === 'receber' ? 'receita' : u.tab === 'pagar' ? 'despesa' : null;
    let ls = tipo ? LS.filter(l => l.tipo === tipo && (!l.pago || inRange(l.venc, a, b))).filter(l => !l.pago ? l.venc <= b || inRange(l.venc, a, b) : true) : LS.filter(l => inRange(l.venc, a, b));
    ls = ls.sort((x, y) => (x.pago - y.pago) || (x.venc < y.venc ? -1 : 1)).slice(0, 400);
    body = `<div class="tbl-wrap"><table><thead><tr><th>Vencimento</th><th>Descrição</th><th>Categoria</th><th>Caixa</th><th class="r">Valor</th><th>Situação</th><th></th></tr></thead><tbody>${ls.map(l => { const d = diffD(l.venc, t); return `<tr><td class="num">${fdl(l.venc)}</td><td>${esc(l.desc)}</td><td>${esc(l.cat)}</td><td><span class="chip">${CAIXAS[cxOf(l)]}</span></td><td class="r ${l.tipo === 'receita' ? 'up' : ''}">${l.tipo === 'despesa' ? '− ' : ''}${brl(l.valor)}</td><td>${l.pago ? `<span class="chip chip--good">${l.tipo === 'receita' ? 'Recebido' : 'Pago'} ${fd(l.dataPag)}</span>` : d < 0 ? `<span class="chip chip--bad">Atrasado ${-d}d</span>` : `<span class="chip chip--warn">Em aberto</span>`}</td><td class="r">${l.pago ? '' : `<button class="btn btn--sm" data-act="pay" data-id="${l.id}">${l.tipo === 'receita' ? 'Receber' : 'Pagar'}</button>`}</td></tr>`; }).join('') || '<tr><td colspan="7" class="empty">Nada por aqui.</td></tr>'}</tbody></table></div>`;
  }
  return `<section class="phead"><div><span class="eyebrow">Gestão</span><h1>Financeiro${cx ? ' · ' + CAIXAS[cx] : ''}</h1><p>Dois caixas: a venda de produtos entra no caixa FaceHarmony e os procedimentos no caixa LE CLINIC. Cada despesa sai do caixa que você escolher. Cartão de crédito vira recebível a cada 30 dias, já sem a taxa.</p></div>
    <div class="phead__act"><div class="seg" role="group" aria-label="Caixa">${[['', 'Todos'], ['leclinic', 'LE CLINIC'], ['faceharmony', 'FaceHarmony']].map(([v, l]) => `<button type="button" data-act="fin-cx" data-v="${v}" aria-pressed="${cx === v}">${l}</button>`).join('')}</div><button class="btn" data-act="lanc-novo" data-v="receita">Nova receita</button><button class="btn btn--primary" data-act="lanc-novo" data-v="despesa">${ic('plus')}Nova despesa</button></div></section>
  <section class="kpis"><div class="kpi kpi--hero"><span>Saldo ${cx ? 'do caixa ' + CAIXAS[cx] : 'dos dois caixas'} no mês</span><b>${brl(entr - sai)}</b><small>Entrou ${brl(entr)} · saiu ${brl(sai)}</small></div>
    <div class="kpi"><span>A receber em 30 dias</span><b>${brl(sum(aRec, l => l.valor))}</b><small>${aRec.length} recebíveis de cartão e parcelas</small></div>
    <div class="kpi"><span>A pagar em 30 dias</span><b>${brl(sum(aPag, l => l.valor))}</b><small>${atras.length ? `<span class="down">${atras.length} em atraso (${brl(sum(atras, l => l.valor))})</span>` : 'Nada em atraso'}</small></div>
    <div class="kpi"><span>Lucro líquido do mês</span><b class="${r.lucro >= 0 ? '' : 'down'}">${brl(r.lucro)}</b><small>${pct(r.receita ? r.lucro / r.receita * 100 : 0)} da receita</small></div></section>
  <div class="card"><div class="toolbar" style="margin-bottom:8px"><button class="iconbtn" data-act="fin-mes" data-d="-1" aria-label="Mês anterior">${ic('left')}</button><h2 style="min-width:190px;text-align:center">${mesNome(m)}</h2><button class="iconbtn" data-act="fin-mes" data-d="1" aria-label="Próximo mês">${ic('right')}</button></div>
  <div class="tabs" role="tablist">${[['geral', 'Resultado (DRE)'], ['receber', 'A receber'], ['pagar', 'A pagar'], ['todos', 'Lançamentos']].map(([v, l]) => `<button role="tab" aria-selected="${u.tab === v}" data-act="fin-tab" data-v="${v}">${l}</button>`).join('')}</div>${body}</div>`;
};
function lancForm(tipo) {
  const cats = tipo === 'despesa' ? ['Ocupação', 'Pessoal', 'Serviços', 'Marketing', 'Impostos', 'Compra de mercadoria', 'Outros'] : ['Venda de produtos', 'Procedimentos', 'Outros'];
  modal(tipo === 'despesa' ? 'Nova despesa' : 'Nova receita', `<form class="form" data-form="lanc" data-tipo="${tipo}">
    ${field('Descrição', inp('desc', '', 'required'), 'full')}${field('Categoria', `<select class="inp" name="cat">${opts(cats.map(c => [c, c]), cats[0])}</select>`)}${field('Valor (R$)', money('valor', '', 'required'))}
    ${field('Caixa', `<select class="inp" name="caixa">${opts([['leclinic', 'LE CLINIC'], ['faceharmony', 'FaceHarmony']], UI.fin.cx || (tipo === 'despesa' ? 'leclinic' : 'faceharmony'))}</select>`)}${field('Vencimento', inp('venc', today(), 'type="date" required'))}${field('Repetir por (meses)', inp('rep', 1, 'type="number" min="1" max="24"'))}
    <label class="check full"><input type="checkbox" name="pago"> Já ${tipo === 'despesa' ? 'paga' : 'recebida'}</label>
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`);
}

/* ---------- Comissões ---------- */
PAGES.comissoes = () => {
  const m = UI.com.mes, [a, b] = mesRange(m);
  const adm = ADM(), ks = S.comissoes.filter(k => inRange(k.data, a, b) && (adm || !ME.equipeId || k.pessoaId === ME.equipeId));
  const pessoas = adm ? S.equipe.filter(e => ks.some(k => k.pessoaId === e.id) || e.meta > 0) : S.equipe.filter(e => e.id === ME.equipeId);
  return `<section class="phead"><div><span class="eyebrow">${adm ? 'Gestão' : 'Vendas'}</span><h1>${adm ? 'Comissões' : 'Minhas comissões'}</h1><p>A comissão do vendedor é fixa em 1% do valor vendido, já com o desconto.${adm ? ' A comissão da profissional nos procedimentos fica em <a href="#equipe">Equipe</a>.' : ''}</p></div></section>
  <div class="toolbar"><button class="iconbtn" data-act="com-mes" data-d="-1" aria-label="Mês anterior">${ic('left')}</button><h2 style="min-width:190px;text-align:center">${mesNome(m)}</h2><button class="iconbtn" data-act="com-mes" data-d="1" aria-label="Próximo mês">${ic('right')}</button></div>
  ${(() => { const s2 = [{ name: 'Pago', color: 'var(--s1)' }, { name: 'Pendente', color: 'var(--s2)' }]; const ms = mesesAte(6, m), rows = ms.map(mm => { const [x, y] = mesRange(mm), kk = S.comissoes.filter(k => inRange(k.data, x, y) && (adm || k.pessoaId === ME.equipeId)); const pg = sum(kk.filter(k => k.pago), k => k.valor), pe = sum(kk.filter(k => !k.pago), k => k.valor); return { l: mesCurto(mm), v: [pg, pe], tip: `${mesNome(mm)}\nPago: ${brl(pg)}\nPendente: ${brl(pe)}` }; }); return cardChart(adm ? 'Comissões por mês' : 'Minhas comissões por mês', legend(s2) + chart({ rows, series: s2, h: 200, every: 1, label: 'Comissões pagas e pendentes por mês' }), '<span class="note">6 meses até o mês escolhido</span>'); })()}
  <section class="grid g3">${pessoas.map(e => {
    const kk = ks.filter(k => k.pessoaId === e.id), base = sum(kk, k => k.base), tot = sum(kk, k => k.valor), pend = sum(kk.filter(k => !k.pago), k => k.valor);
    return `<div class="card"><div class="card__head"><h2>${esc(e.nome)}</h2><span class="chip">${esc(e.cargo)}</span></div>
      <div class="kpis" style="grid-template-columns:1fr 1fr"><div><span class="small muted">Vendido</span><b style="display:block;font-size:20px" class="num">${brl(base)}</b><small class="muted">${kk.length} vendas</small></div><div><span class="small muted">Comissão</span><b style="display:block;font-size:20px" class="num">${brl(tot)}</b><small class="muted">${base ? pct(tot / base * 100, 2) : '—'} efetiva</small></div></div>
      ${e.meta ? `<div class="meter" style="margin-top:12px"><i style="width:${Math.min(100, base / e.meta * 100)}%"></i></div><small class="muted">${pct(base / e.meta * 100, 0)} da meta de ${brl(e.meta)}</small>` : ''}
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;gap:8px">${pend ? `<span class="chip chip--warn">Pendente ${brl(pend)}</span>${adm ? `<button class="btn btn--sm btn--primary" data-act="com-pagar" data-id="${e.id}">Pagar ${brl(pend)}</button>` : ''}` : tot ? '<span class="chip chip--good">Tudo pago</span>' : '<span class="muted small">Sem comissões no mês</span>'}</div></div>`;
  }).join('')}</section>
  <div class="card"><div class="card__head"><h2>Comissões de ${mesNome(m)}</h2></div><div class="tbl-wrap"><table><thead><tr><th>Data</th><th>Pessoa</th><th>Origem</th><th class="r">Base</th><th class="r">Comissão</th><th>Situação</th></tr></thead><tbody>
  ${ks.sort((x, y) => x.data < y.data ? 1 : -1).slice(0, 300).map(k => { const v = S.vendas.find(x => x.id === k.ref); return `<tr${v ? ` data-act="venda" data-id="${v.id}"` : ''}><td class="num">${fdl(k.data)}</td><td>${esc(E(k.pessoaId).nome)}</td><td>${v ? 'Venda #' + v.num + ' · ' + esc(C(v.clienteId).nome) : 'Procedimento'}</td><td class="r">${brl(k.base)}</td><td class="r">${brl(k.valor)}</td><td>${k.pago ? `<span class="chip chip--good">Pago ${fd(k.dataPag)}</span>` : '<span class="chip chip--warn">Pendente</span>'}</td></tr>`; }).join('') || '<tr><td colspan="6" class="empty">Nenhuma comissão no mês.</td></tr>'}
  </tbody></table></div></div>`;
};

/* ---------- Equipe ---------- */
PAGES.equipe = () => {
  const m = today().slice(0, 7), [a, b] = mesRange(m);
  return `<section class="phead"><div><span class="eyebrow">Gestão</span><h1>Equipe</h1><p>Vendedores com meta mensal e a profissional que atende na agenda. A comissão sobre procedimentos é opcional.</p></div><div class="phead__act"><button class="btn btn--primary" data-act="eq-novo">${ic('plus')}Nova pessoa</button></div></section>
  ${(() => { const s2 = [{ name: 'Vendido no mês', color: 'var(--s1)' }, { name: 'Meta', color: 'var(--s2)' }]; const rows = S.equipe.filter(e => e.meta > 0).map(e => { const vd = sum(vendasOk().filter(v => v.vendedorId === e.id && inRange(v.data.slice(0, 10), a, b)), v => v.total); return { l: e.nome, v: [vd, e.meta], tip: `${e.nome}\nVendido: ${brl(vd)}\nMeta: ${brl(e.meta)} (${pct(vd / e.meta * 100, 0)})` }; }); return cardChart('Vendas do mês × meta', legend(s2) + hb(rows, s2, brl, 'Ninguém com meta definida.')); })()}
  <div class="card"><div class="tbl-wrap"><table><thead><tr><th>Nome</th><th>Função</th><th>WhatsApp</th><th class="r">Meta mensal</th><th class="r">Vendido no mês</th><th class="r">Comissão procedimentos</th></tr></thead><tbody>
  ${S.equipe.map(e => `<tr data-act="eq" data-id="${e.id}"><td><b>${esc(e.nome)}</b></td><td>${esc(e.cargo)}</td><td class="num">${fone(e.tel)}</td><td class="r">${e.meta ? brl(e.meta) : '—'}</td><td class="r">${brl(sum(vendasOk().filter(v => v.vendedorId === e.id && inRange(v.data.slice(0, 10), a, b)), v => v.total))}</td><td class="r">${pct(e.comProc || 0, 0)}</td></tr>`).join('')}
  </tbody></table></div></div>
  ${DEMO ? '' : `<div class="card"><div class="card__head"><h2>Acessos ao sistema</h2><button class="btn btn--sm btn--primary" data-act="acesso-novo">${ic('plus')}Novo acesso</button></div>
    <p class="note" style="margin-bottom:10px">Administração vê e altera tudo. Vendedora só vende, cadastra profissionais e vê as próprias vendas e comissões, sem custo nem lucro.</p>
    <div id="acessos" class="muted">Carregando acessos…</div></div>`}`;
};
let ACESSOS = [];
const PAPEL = { admin: 'Administração', vendedora: 'Vendedora' };
async function fnUsuarios(body) { const { data, error } = await sb.functions.invoke('usuarios', { body }); if (error) { let m = error.message; try { const j = await error.context.json(); m = j.erro || j.error || m; } catch (x) { } throw new Error(m); } return data; }
async function loadAcessos() {
  const el = $('#acessos'); if (!el) return;
  try { ACESSOS = (await fnUsuarios({ acao: 'listar' })).usuarios || []; }
  catch (e) { el.textContent = 'Não foi possível carregar os acessos: ' + e.message; return; }
  el.className = 'tbl-wrap';
  el.innerHTML = `<table><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Vinculada a</th><th>Último acesso</th><th></th></tr></thead><tbody>${ACESSOS.map(u => `<tr><td><b>${esc(u.nome)}</b>${u.user_id === USER.id ? ' <span class="chip">você</span>' : ''}</td><td>${esc(u.email)}</td><td>${esc(PAPEL[u.papel] || u.papel)}</td><td>${u.equipe_id ? esc(E(u.equipe_id).nome) : '—'}</td><td class="num">${u.ultimo ? new Date(u.ultimo).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }) : 'nunca'}</td><td class="r"><button class="btn btn--sm" data-act="acesso-senha" data-id="${u.user_id}">Nova senha</button>${u.user_id !== USER.id ? ` <button class="btn btn--sm btn--ghost btn--danger" data-act="acesso-del" data-id="${u.user_id}">Remover</button>` : ''}</td></tr>`).join('')}</tbody></table>`;
}
const AFTER = DEMO ? {} : { equipe: loadAcessos };
function acessoForm() {
  const vends = S.equipe.filter(e => e.id !== 'e1');
  modal('Novo acesso', `<form class="form" data-form="acesso">
    ${field('Nome', inp('nome', '', 'required'), 'full')}
    ${field('E-mail de login', inp('email', '', 'type="email" required autocomplete="off"'), 'full')}
    ${field('Senha inicial', inp('senha', '', 'type="text" minlength="8" required autocomplete="new-password" placeholder="Mínimo 8 caracteres"'))}
    ${field('Perfil', `<select class="inp" name="papel">${opts([['vendedora', 'Vendedora'], ['admin', 'Administração']], 'vendedora')}</select>`)}
    ${field('Vendedora da equipe (para vendas e comissões)', `<select class="inp" name="equipe_id">${opts([['', '—'], ...vends.map(e => [e.id, e.nome])], vends[0] ? vends[0].id : '')}</select>`, 'full')}
    <p class="note full">Para uma vendedora nova, cadastre a pessoa antes em “Nova pessoa”. A senha inicial deve ser trocada no primeiro acesso.</p>
    <div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Criar acesso</button></div></form>`);
}
const eqForm = e => modal(e.id ? e.nome : 'Nova pessoa', `<form class="form" data-form="eq" data-id="${e.id || ''}">${field('Nome', inp('nome', e.nome, 'required'), 'full')}${field('Função', `<select class="inp" name="cargo">${opts(['Vendedora', 'Vendedor', 'Profissional', 'Recepção', 'Gestão'].map(x => [x, x]), e.cargo || 'Vendedora')}</select>`)}${field('WhatsApp', inp('tel', e.tel ? fone(e.tel) : '', 'inputmode="tel"'))}${field('Meta mensal de vendas (R$)', money('meta', e.meta || 0))}${field('Comissão sobre procedimentos (%)', inp('comProc', nf(e.comProc || 0, 1), 'inputmode="decimal"'))}<div class="form__foot">${e.id && e.id !== 'e1' ? `<button class="btn btn--ghost btn--danger grow" type="button" data-act="eq-del" data-id="${e.id}">Excluir</button>` : ''}<button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar</button></div></form>`);

/* ---------- Relatórios ---------- */
PAGES.relatorios = () => {
  const d = UI.rel.dias, t = today(), a = addD(t, -(d - 1)), r = resumo(a, t);
  const tp = topProdutos(a, t).sort((x, y) => y.rec - x.rec), totRec = sum(tp, x => x.rec); let acc = 0;
  const abc = tp.map(x => { acc += x.rec; const p = acc / totRec * 100; return Object.assign(x, { acc: p, cls: p <= 80 ? 'A' : p <= 95 ? 'B' : 'C' }); });
  const cats = Object.keys(CAT).map(c => { const xs = tp.filter(x => x.p.cat === c); return { l: CAT[c][0], v: [sum(xs, x => x.rec), sum(xs, x => x.lucro)] }; }).filter(x => x.v[0] > 0);
  const procs = S.procedimentos.map(p => { const as = r.ag.filter(x => x.procId === p.id); return { l: p.nome.replace('Toxina botulínica', 'Toxina').replace('Preenchimento', 'Preench.').replace('Bioestimulador', 'Bioestim.'), v: [as.length], tip: `${p.nome}: ${as.length} atendimentos, ${brl(sum(as, x => x.valor))}` }; }).filter(x => x.v[0] > 0).sort((x, y) => y.v[0] - x.v[0]);
  const formas = Object.keys(FORMA).map(f => { const vs = r.vs.filter(v => v.forma === f); return { l: FORMA[f], v: [r.prod ? sum(vs, v => v.total) / r.prod * 100 : 0, r.taxas ? sum(vs, v => v.taxa) / sum(r.vs, v => v.taxa) * 100 : 0] }; });
  const cli = Object.values(r.vs.reduce((m, v) => { (m[v.clienteId] = m[v.clienteId] || { c: C(v.clienteId), t: 0, n: 0 }); m[v.clienteId].t += v.total; m[v.clienteId].n++; return m; }, {})).sort((x, y) => y.t - x.t).slice(0, 8);
  const s2 = [{ name: 'Receita', color: 'var(--s1)' }, { name: 'Lucro bruto', color: 'var(--s2)' }];
  return `<section class="phead"><div><span class="eyebrow">Gestão</span><h1>Relatórios</h1><p>Curva ABC, categorias, procedimentos, formas de pagamento e melhores clientes no período.</p></div>
    <div class="phead__act"><select class="inp" style="width:auto" data-in="rel-dias" aria-label="Período">${opts([[30, '30 dias'], [90, '90 dias'], [180, '180 dias']], d)}</select></div></section>
  ${(() => { const ms = mesesAte(6), rows = ms.map(mm => { const [x, y] = mesRange(mm), rr = resumo(x, y > t ? t : y), lb = rr.prod - rr.cmv + rr.proc - rr.insumos; return { l: mesCurto(mm), v: [Math.max(0, lb), Math.max(0, rr.receita - lb)], tip: `${mesNome(mm)}\nReceita: ${brl(rr.receita)}\nLucro bruto: ${brl(lb)}\nCusto (mercadoria e insumos): ${brl(rr.cmv + rr.insumos)}` }; }); const s2 = [{ name: 'Lucro bruto', color: 'var(--s1)' }, { name: 'Custo', color: 'var(--s2)' }]; return cardChart('Receita por mês: lucro bruto e custo', legend(s2) + chart({ rows, series: s2, h: 230, every: 1, label: 'Receita mensal dividida em lucro bruto e custo' }), '<span class="note">a barra inteira é a receita</span>'); })()}
  <section class="grid g2">
    <div class="card"><div class="card__head"><h2>Receita e lucro bruto por categoria</h2></div>${legend(s2)}${hbars(cats, s2, brlK)}</div>
    <div class="card"><div class="card__head"><h2>Procedimentos mais realizados</h2></div>${hbars(procs, [{ color: 'var(--s1)' }], v => v + ' atend.')}</div>
  </section>
  <div class="card"><div class="card__head"><h2>Curva ABC de produtos</h2><span class="note">A = 80% da receita, B = até 95%, C = o resto</span></div><div class="tbl-wrap"><table><thead><tr><th>Classe</th><th>Produto</th><th class="r">Unidades</th><th class="r">Receita</th><th class="r">Lucro bruto</th><th class="r">% acumulado</th></tr></thead><tbody>
    ${abc.map(x => `<tr><td><span class="chip ${x.cls === 'A' ? 'chip--wine' : x.cls === 'B' ? 'chip--gold' : ''}">${x.cls}</span></td><td><div class="pcell">${imgTag(x.p)}<b>${esc(x.p.nome)}</b></div></td><td class="r">${x.q}</td><td class="r">${brl(x.rec)}</td><td class="r">${brl(x.lucro)}</td><td class="r">${pct(x.acc)}</td></tr>`).join('')}</tbody></table></div></div>
  <section class="grid g2">
    <div class="card"><div class="card__head"><h2>Formas de pagamento: receita × taxas</h2></div>${legend([{ name: 'Parte da receita', color: 'var(--s1)' }, { name: 'Parte das taxas', color: 'var(--s2)' }])}${hbars(formas, s2, v => pct(v))}<p class="note" style="margin-top:10px">${brl(r.taxas)} pagos em taxas no período. Desconto no Pix leva vendas para a forma sem taxa.</p></div>
    <div class="card"><div class="card__head"><h2>Profissionais que mais compram</h2></div><div class="tbl-wrap"><table><thead><tr><th>Profissional</th><th class="r">Compras</th><th class="r">Total</th></tr></thead><tbody>${cli.map(x => `<tr data-act="cliente" data-id="${x.c.id}"><td>${esc(x.c.nome)}<br><small class="muted">${esc(x.c.cidade || '')}</small></td><td class="r">${x.n}</td><td class="r">${brl(x.t)}</td></tr>`).join('')}</tbody></table></div></div>
  </section>`;
};

/* ---------- Configurações ---------- */
PAGES.config = () => {
  const c = S.cfg, t = c.taxas;
  return `<section class="phead"><div><span class="eyebrow">Gestão</span><h1>Configurações</h1><p>Dados da empresa, imposto, taxas da maquininha, meta e cópia de segurança.</p></div></section>
  <div class="grid g2"><form class="card form" data-form="cfg">
    <h2 class="full">Empresa</h2>
    ${field('Nome', inp('empresa', c.empresa, 'required'))}${field('WhatsApp de atendimento', inp('whats', fone(c.whats), 'inputmode="tel"'))}
    ${field('Profissional da agenda', inp('profissional', c.profissional))}${field('Meta mensal de faturamento (R$)', money('meta', c.meta))}
    ${field('Agenda abre (h)', inp('abre', c.abre, 'type="number" min="5" max="12"'))}${field('Agenda fecha (h)', inp('fecha', c.fecha, 'type="number" min="13" max="23"'))}
    <h2 class="full" style="margin-top:8px">Imposto e taxas</h2>
    ${field('Imposto sobre faturamento (%)', inp('imposto', nf(c.imposto, 2), 'inputmode="decimal"'))}${field('Débito (%)', inp('debito', nf(t.debito, 2), 'inputmode="decimal"'))}
    ${field('Crédito à vista (%)', inp('credito1', nf(t.credito1, 2), 'inputmode="decimal"'))}${field('Crédito 2 a 6x (%)', inp('credito6', nf(t.credito6, 2), 'inputmode="decimal"'))}
    ${field('Crédito 7 a 12x (%)', inp('credito12', nf(t.credito12, 2), 'inputmode="decimal"'))}${field('Pix (%)', inp('pix', nf(t.pix, 2), 'inputmode="decimal"'))}
    <div class="form__foot"><button class="btn btn--primary">Salvar configurações</button></div></form>
  <div class="card" style="display:grid;gap:12px;align-content:start"><h2>Cópia de segurança</h2>
    ${DEMO ? `<p class="muted">Esta é a versão de demonstração: os dados ficam salvos só neste navegador. Baixe uma cópia ou importe uma cópia em outro aparelho.</p>
    <div class="toolbar"><button class="btn" data-act="backup">${ic('down')}Baixar cópia (JSON)</button><label class="btn">Importar cópia<input type="file" accept="application/json" data-in="import" hidden></label></div>
    <h2 style="margin-top:10px">Dados</h2>
    <div class="toolbar"><button class="btn" data-act="restore">Restaurar dados de exemplo</button><button class="btn btn--danger" data-act="zerar">Começar do zero</button></div>
    <p class="note">“Começar do zero” mantém produtos, preços, procedimentos, equipe, fornecedores e configurações, e apaga vendas, clientes, agenda, estoque, financeiro e comissões.</p>` : `<p class="muted">Os dados ficam no banco da ${esc(S.cfg.empresa)} na nuvem e são gravados a cada alteração. Baixe uma cópia de vez em quando para guardar fora do sistema.</p>
    <div class="toolbar"><button class="btn" data-act="backup">${ic('down')}Baixar cópia (JSON)</button></div>`}
    <div class="notice">${ic('shield')}<span>Venda exclusiva para profissionais legalmente habilitados, mediante comprovação de registro profissional. O PDV só fecha venda para cliente com registro verificado.</span></div></div></div>`;
};

/* ============ render ============ */
function render() {
  if (!S) return;
  const allowed = navList().filter(n => n.length > 1).map(n => n[0]), def = ADM() ? 'painel' : 'pdv';
  const r = (location.hash.slice(1) || def).split('/')[0], page = PAGES[r] && allowed.includes(r) ? r : def;
  CHARTS = [];
  $('#view').innerHTML = PAGES[page]();
  renderNav(page);
  drawCharts();
  AFTER[page] && AFTER[page]();
  const n = navList().find(x => x[0] === page);
  document.title = (n ? n[1] + ' · ' : '') + S.cfg.empresa;
  $('#today').textContent = SEM[new Date().getDay()] + ', ' + fdl(today());
  setMenu(false);
}
let lastPage = '';
window.addEventListener('hashchange', () => { if (!M.hidden) { M.hidden = true; document.body.style.overflow = ''; } render(); const p = location.hash; if (p !== lastPage) { window.scrollTo(0, 0); $('#main').focus({ preventScroll: true }); } lastPage = p; });
let rz; window.addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(drawCharts, 150); });

/* ============ ações ============ */
const findBy = (arr, id) => arr.find(x => x.id === id);
function setMenu(on) {
  document.body.classList.toggle('menu', on);
  const b = $('.tabbar__menu'); if (b) { b.setAttribute('aria-expanded', on); b.setAttribute('aria-label', on ? 'Fechar o menu' : 'Abrir o menu completo'); b.querySelector('.tabbar__lbl').textContent = on ? 'Fechar' : 'Menu'; }
}
const ACT = {
  'menu-open': () => setMenu(true), 'menu-close': () => setMenu(false), 'menu-toggle': () => setMenu(!document.body.classList.contains('menu')),
  'modal-close': closeModal,
  'side-toggle': () => setMini(!document.documentElement.classList.contains('side-mini')),
  theme: el => setTheme(el.dataset.v),
  restore: () => { if (DEMO && confirm('Restaurar os dados de exemplo? Tudo o que foi feito neste navegador será substituído.')) { S = window.FH_SEED(); save(); closeModal(); render(); toast('Dados de exemplo restaurados.'); } },
  zerar: () => { if (DEMO && confirm('Apagar vendas, clientes, agenda, estoque, financeiro e comissões? Esta ação não pode ser desfeita.')) { Object.assign(S, { clientes: [], lotes: [], movs: [], lanc: [], comissoes: [], vendas: [], agenda: [] }); save(); render(); toast('Pronto. Comece pela entrada de mercadoria.'); } },
  backup: () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(S)], { type: 'application/json' })); a.download = 'face-harmony-' + today() + '.json'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); },
  'csv-vendas': () => { const rows = [['numero', 'data', 'cliente', 'registro', 'vendedor', 'itens', 'forma', 'parcelas', 'desconto', 'total', 'taxa', 'custo', 'status']].concat(S.vendas.map(v => { const c = C(v.clienteId); return [v.num, v.data, c.nome, (c.conselho || '') + ' ' + (c.reg || ''), E(v.vendedorId).nome, v.itens.map(i => i.qtd + 'x ' + P(i.prodId).nome).join(' + '), v.forma, v.parc, v.desconto, v.total, v.taxa, r2(custoVenda(v)), v.status]; })); const csv = '﻿' + rows.map(r => r.map(x => '"' + String(x).replace(/"/g, '""') + '"').join(';')).join('\n'); const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); a.download = 'vendas-' + today() + '.csv'; a.click(); },
  // PDV
  qty: el => { const id = el.dataset.id, q = Math.max(0, (UI.pdv.cart[id] || 0) + +el.dataset.d), un = pdvUn(); if (q > estoque(id, un)) return toast('Só há ' + nf(estoque(id, un), 1) + ' un. em estoque' + (un ? ' em ' + UN(un) : '') + '.'); UI.pdv.cart[id] = q; const c = el.closest('.pc'); c.dataset.on = q > 0; c.querySelector('output').textContent = q; refreshCart(); },
  'pdv-cat': el => { UI.pdv.cat = el.dataset.v; render(); },
  'pdv-forma': el => { UI.pdv.forma = el.dataset.v; if (el.dataset.v !== 'credito') UI.pdv.parc = 1; refreshCart(); },
  'pdv-clear': () => { UI.pdv.cart = {}; UI.pdv.desc = 0; render(); },
  'pdv-fechar': fecharVenda,
  'pdv-orc': () => { const k = cartCalc(); const v = { clienteId: UI.pdv.cliente, itens: k.it.map(x => ({ prodId: x.p.id, qtd: x.q, preco: x.p.venda })), desconto: k.desc, total: k.total, forma: UI.pdv.forma, parc: UI.pdv.parc }; enviarLink(v, false); },
  'venda-link': el => enviarLink(findBy(S.vendas, el.dataset.id), true),
  venda: el => reciboModal(findBy(S.vendas, el.dataset.id)),
  'venda-cancelar': el => { const v = findBy(S.vendas, el.dataset.id); if (confirm('Cancelar a venda #' + v.num + '? O estoque volta para os lotes e os lançamentos em aberto são removidos.')) cancelarVenda(v); },
  // clientes
  cliente: el => clienteForm(findBy(S.clientes, el.dataset.id)),
  'cliente-novo': () => clienteForm({ tipo: location.hash === '#clientes' ? UI.cli.tab : 'prof' }),
  'cliente-del': el => { const c = findBy(S.clientes, el.dataset.id); if (S.vendas.some(v => v.clienteId === c.id) || S.agenda.some(a => a.pacienteId === c.id)) return toast('Cliente com histórico não pode ser excluído.'); if (confirm('Excluir ' + c.nome + '?')) { S.clientes = S.clientes.filter(x => x !== c); save(); closeModal(); render(); } },
  'cli-tab': el => { UI.cli.tab = el.dataset.v; render(); },
  // agenda
  'ag-week': el => { UI.ag.week = +el.dataset.d === 0 ? 0 : UI.ag.week + +el.dataset.d; render(); },
  'ag-novo': () => agNovo(),
  'cal-slot': (el, e) => { if (e.target.closest('.ev')) return; const y = e.clientY - el.getBoundingClientRect().top, min = Math.floor(y / 30) * 30 + S.cfg.abre * 60; agNovo(el.dataset.d, pad(Math.floor(min / 60)) + ':' + pad(min % 60)); },
  ag: el => agDetalhe(findBy(S.agenda, el.dataset.id)),
  'ag-edit': el => { const a = findBy(S.agenda, el.dataset.id); modal('Editar agendamento', agForm(a)); },
  'ag-st': el => { const a = findBy(S.agenda, el.dataset.id); a.status = el.dataset.v; save(); closeModal(); render(); toast('Atendimento marcado como ' + el.dataset.v + '.'); },
  'ag-del': el => { if (confirm('Excluir este agendamento?')) { S.agenda = S.agenda.filter(a => a.id !== el.dataset.id); save(); closeModal(); render(); } },
  'ag-concluir': el => agConcluir(findBy(S.agenda, el.dataset.id)),
  'ins-add': () => $('#insRows').insertAdjacentHTML('beforeend', insRow()),
  'ins-del': el => el.closest('.ins').remove(),
  // procedimentos
  proc: el => procForm(findBy(S.procedimentos, el.dataset.id)),
  'proc-novo': () => procForm({ nome: '', preco: 0, dur: 60, insumos: [] }),
  'proc-del': el => { if (confirm('Excluir procedimento?')) { S.procedimentos = S.procedimentos.filter(p => p.id !== el.dataset.id); save(); closeModal(); render(); } },
  // estoque
  'est-tab': el => { UI.est.tab = el.dataset.v; render(); },
  'est-un': el => { UI.est.un = el.dataset.v; localStorage.setItem('fh-est-un', UI.est.un); render(); },
  'pdv-un': el => { UI.pdv.un = el.dataset.v; localStorage.setItem('fh-pdv-un', UI.pdv.un); const un = UI.pdv.un; Object.keys(UI.pdv.cart).forEach(id => { UI.pdv.cart[id] = Math.min(UI.pdv.cart[id], Math.floor(estoque(id, un))); }); render(); },
  transf: el => transfForm(el.dataset.id),
  'lote-edit': el => { const l = findBy(S.lotes, el.dataset.id); if (l && ADM() && !l.id.startsWith('v')) loteForm(l); },
  entrada: el => entradaForm(el.dataset.id),
  ajuste: ajusteForm,
  'prod-lotes': el => prodLotes(el.dataset.id),
  prod: el => prodForm(findBy(S.produtos, el.dataset.id)),
  'prod-novo': () => prodForm({ nome: '', linha: '', cat: 'preenchedor', apres: '', custo: 0, venda: 0, com: 1, min: 2, uso: { un: 'seringa', por: 1 }, anvisa: '' }),
  'prod-del': el => { const p = findBy(S.produtos, el.dataset.id); if (S.vendas.some(v => v.itens.some(i => i.prodId === p.id)) || estoque(p.id) > 0) return toast('Produto com vendas ou estoque: desmarque “Ativo” em vez de excluir.'); if (confirm('Excluir ' + p.nome + '?')) { S.produtos = S.produtos.filter(x => x !== p); save(); closeModal(); render(); } },
  'usar-sug': () => { const f = $('[data-form=prod]'); const s = +f.dataset.sug; if (s) { f.venda.value = nf(Math.ceil(s), 2); calcProd(); } },
  forn: el => fornForm(findBy(S.fornecedores, el.dataset.id)), 'forn-novo': () => fornForm({}),
  // financeiro
  'fin-tab': el => { UI.fin.tab = el.dataset.v; render(); },
  'fin-cx': el => { UI.fin.cx = el.dataset.v; render(); },
  'fin-mes': el => { UI.fin.mes = addM(UI.fin.mes, +el.dataset.d); render(); },
  'lanc-novo': el => lancForm(el.dataset.v),
  pay: el => { const l = findBy(S.lanc, el.dataset.id); l.pago = true; l.dataPag = today(); save(); render(); toast((l.tipo === 'receita' ? 'Recebido: ' : 'Pago: ') + l.desc + ' · ' + brl(l.valor)); },
  // comissões e equipe
  'com-mes': el => { UI.com.mes = addM(UI.com.mes, +el.dataset.d); render(); },
  'com-pagar': el => { const [, b] = mesRange(UI.com.mes), e = E(el.dataset.id); const ks = S.comissoes.filter(k => k.pessoaId === e.id && !k.pago && k.data <= b); const tot = r2(sum(ks, k => k.valor)); if (!confirm(`Pagar ${brl(tot)} de comissão para ${e.nome}?`)) return; ks.forEach(k => { k.pago = true; k.dataPag = today(); }); ['faceharmony', 'leclinic'].forEach(c => { const v = r2(sum(ks.filter(k => cxCom(k) === c), k => k.valor)); if (v) S.lanc.push({ id: uid('t'), tipo: 'despesa', caixa: c, cat: 'Comissões', desc: 'Comissão · ' + e.nome, valor: v, data: today(), venc: today(), pago: true, dataPag: today() }); }); save(); render(); toast('Comissão paga e lançada no financeiro.'); },
  eq: el => eqForm(findBy(S.equipe, el.dataset.id)), 'eq-novo': () => eqForm({}),
  'acesso-novo': acessoForm,
  'acesso-senha': async el => { const u = ACESSOS.find(x => x.user_id === el.dataset.id); const senha = prompt('Nova senha para ' + u.nome + ' (mínimo 8 caracteres):'); if (!senha) return; if (senha.length < 8) return toast('A senha precisa de 8 caracteres ou mais.'); try { await fnUsuarios({ acao: 'senha', user_id: u.user_id, senha }); toast('Senha alterada.'); } catch (e) { toast(e.message); } },
  'acesso-del': async el => { const u = ACESSOS.find(x => x.user_id === el.dataset.id); if (!confirm('Remover o acesso de ' + u.nome + '? A pessoa não conseguirá mais entrar.')) return; try { await fnUsuarios({ acao: 'remover', user_id: u.user_id }); toast('Acesso removido.'); loadAcessos(); } catch (e) { toast(e.message); } },
  'senha-minha': () => modal('Trocar minha senha', `<form class="form" data-form="minhasenha">${field('Nova senha', inp('senha', '', 'type="password" minlength="8" required autocomplete="new-password"'), 'full')}${field('Repita a nova senha', inp('senha2', '', 'type="password" minlength="8" required autocomplete="new-password"'), 'full')}<div class="form__foot"><button class="btn" type="button" data-act="modal-close">Cancelar</button><button class="btn btn--primary">Salvar senha</button></div></form>`),
  sair: async () => { await flush(); if (DEMO) { localStorage.removeItem(DEMO_KEY + '-user'); location.hash = ''; return showLogin(); } await sb.auth.signOut(); },
  'demo-entrar': el => { const u = DEMO_USERS[+el.dataset.i]; const f = $('#loginForm'); f.email.value = u.email; f.senha.value = u.senha; f.requestSubmit(); },
  'eq-del': el => { if (S.vendas.some(v => v.vendedorId === el.dataset.id)) return toast('Pessoa com vendas não pode ser excluída.'); S.equipe = S.equipe.filter(e => e.id !== el.dataset.id); save(); closeModal(); render(); }
};
document.addEventListener('click', e => { const el = e.target.closest('[data-act]'); if (!el || el.disabled) return; const f = ACT[el.dataset.act]; if (f) { if (el.tagName === 'A') e.preventDefault(); f(el, e); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !M.hidden) closeModal();
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('tr[data-act],article[data-act],li[data-act]')) { e.preventDefault(); e.target.click(); }
});

/* ============ inputs ============ */
const IN = {
  'pdv-q': el => { UI.pdv.q = el.value; const pos = el.selectionStart; render(); const n = $('[data-in=pdv-q]'); n.focus(); n.setSelectionRange(pos, pos); },
  'pdv-cli': el => { UI.pdv.cliente = el.value; refreshCart(); },
  'pdv-vend': el => { UI.pdv.vendedor = el.value; },
  'pdv-desc': el => { UI.pdv.desc = num(el.value); $('#cartSum').innerHTML = cartSum(cartCalc()); const b = $('[data-act=pdv-fechar]'); if (!b.disabled) b.textContent = 'Finalizar venda · ' + brl(cartCalc().total); },
  'pdv-parc': el => { UI.pdv.parc = +el.value; $('#cartSum').innerHTML = cartSum(cartCalc()); },
  'v-q': el => { UI.vendas.q = el.value; rerenderKeep(el); }, 'v-dias': el => { UI.vendas.dias = el.value; render(); }, 'v-vend': el => { UI.vendas.vend = el.value; render(); }, 'v-forma': el => { UI.vendas.forma = el.value; render(); },
  'cli-q': el => { UI.cli.q = el.value; rerenderKeep(el); },
  'rel-dias': el => { UI.rel.dias = +el.value; render(); },
  'ag-pac': el => { $('#novoPac').hidden = el.value !== 'novo'; },
  'ag-proc': el => { const p = PR(el.value), f = el.form; f.dur.value = p.dur; f.valor.value = nf(p.preco, 2); },
  'ent-prod': el => { el.form.custo.value = nf(P(el.value).custo, 2); },
  'aj-prod': el => { $('#ajLote').innerHTML = lotesOpts(el.value); },
  'tr-prod': el => { $('#trLote').innerHTML = lotesOpts(el.value, true); },
  import: el => { const f = el.files[0]; if (!f || !DEMO) return; const r = new FileReader(); r.onload = () => { try { const d = JSON.parse(r.result); if (d.v !== 1 || !d.produtos) throw 0; S = d; save(); render(); toast('Cópia importada.'); } catch (x) { toast('Arquivo inválido.'); } }; r.readAsText(f); }
};
function rerenderKeep(el) { const k = el.dataset.in, pos = el.selectionStart; render(); const n = $(`[data-in="${k}"]`); if (n) { n.focus(); n.setSelectionRange(pos, pos); } }
document.addEventListener('input', e => { const el = e.target; if (el.dataset.in && IN[el.dataset.in] && el.tagName === 'INPUT' && el.type !== 'file') IN[el.dataset.in](el); if (el.matches('[data-calc]')) calcProd(); });
document.addEventListener('change', e => { const el = e.target; if (el.dataset.in && IN[el.dataset.in] && (el.tagName === 'SELECT' || el.type === 'file')) IN[el.dataset.in](el); if (el.matches('[data-calc]')) calcProd(); });

/* ============ formulários ============ */
const FORMS = {
  ag(d, f) {
    let pacId = d.pacienteId;
    if (pacId === 'novo') { if (!d.pacNome.trim()) return toast('Informe o nome do paciente.'); const c = { id: uid('p'), tipo: 'paciente', nome: d.pacNome.trim(), tel: '55' + onlyDigits(d.pacTel).replace(/^55/, ''), nasc: '', obs: '' }; S.clientes.push(c); pacId = c.id; }
    const ini = (h => +h[0] * 60 + +h[1])(d.hora.split(':')), fim = ini + +d.dur;
    const choque = S.agenda.find(a => a.id !== f.dataset.id && a.data === d.data && !['cancelado', 'faltou'].includes(a.status) && (h => { const s = +h[0] * 60 + +h[1]; return s < fim && s + a.dur > ini; })(a.hora.split(':')));
    if (choque && !confirm(`Conflita com ${C(choque.pacienteId).nome} às ${choque.hora}. Agendar mesmo assim?`)) return;
    const a = f.dataset.id ? findBy(S.agenda, f.dataset.id) : { id: uid('a'), profId: 'e1' };
    Object.assign(a, { pacienteId: pacId, procId: d.procId, data: d.data, hora: d.hora, dur: +d.dur, valor: num(d.valor), status: d.status, obs: d.obs });
    if (!f.dataset.id) S.agenda.push(a);
    UI.ag.week = Math.floor(diffD(d.data, weekStart(0)) / 7); save(); closeModal(); location.hash === '#agenda' ? render() : (location.hash = 'agenda'); toast('Agendado: ' + fd(d.data) + ' às ' + d.hora + '.');
  },
  concluir(d, f) {
    const a = findBy(S.agenda, f.dataset.id), ins = readIns(f);
    const un = MULTI() ? d.unidade : '';
    for (const i of ins) { const p = P(i.prodId); if (estoque(p.id, un) * p.uso.por < i.qtd - 1e-6) return toast(`Estoque insuficiente de ${p.nome}${un ? ' em ' + UN(un) : ''}: ${nf(estoque(p.id, un) * p.uso.por)} ${p.uso.un}.`); }
    const valor = num(d.valor), parc = d.forma === 'credito' ? +d.parc : 1, taxa = r2(valor * taxaPct(d.forma, parc) / 100), pr = PR(a.procId);
    a.insumos = ins.map(i => { const p = P(i.prodId); baixar(p.id, i.qtd / p.uso.por, 'procedimento', pr.nome + ' · ' + C(a.pacienteId).nome, a.data + 'T' + a.hora, un); return { prodId: p.id, qtd: i.qtd, custo: r2(p.custo * i.qtd / p.uso.por) }; });
    Object.assign(a, { status: 'concluido', valor, forma: d.forma, parc, taxa, unidade: un });
    if (valor > 0) lancarReceita(valor, taxa, d.forma, parc, 'Procedimentos', pr.nome + ' · ' + C(a.pacienteId).nome, a.id, a.data);
    const prof = E(a.profId); if (prof.comProc > 0 && valor > 0) S.comissoes.push({ id: uid('k'), ref: a.id, origem: 'procedimento', pessoaId: prof.id, data: a.data, base: valor, valor: r2(valor * prof.comProc / 100), pago: false, dataPag: '' });
    save(); closeModal(); render(); toast('Atendimento concluído: ' + brl(valor) + ' e insumos baixados.');
  },
  proc(d, f) {
    const p = f.dataset.id ? findBy(S.procedimentos, f.dataset.id) : { id: uid('pr') };
    Object.assign(p, { nome: d.nome.trim(), preco: num(d.preco), dur: +d.dur, cor: d.cor, insumos: readIns(f) });
    if (!f.dataset.id) S.procedimentos.push(p); save(); closeModal(); render(); toast('Procedimento salvo.');
  },
  cliente(d, f) {
    const c = f.dataset.id ? findBy(S.clientes, f.dataset.id) : { id: uid(f.dataset.tipo === 'prof' ? 'c' : 'p'), tipo: f.dataset.tipo };
    const ver = !!d.verificado;
    Object.assign(c, { nome: d.nome.trim(), tel: onlyDigits(d.tel) ? '55' + onlyDigits(d.tel).replace(/^55/, '') : '', obs: d.obs });
    if (c.tipo === 'prof') { if (ver && !d.reg.trim()) return toast('Informe o número do registro para marcar como verificado.'); Object.assign(c, { prof: d.prof, conselho: d.conselho, reg: d.reg.trim(), uf: d.uf.toUpperCase(), cidade: d.cidade, verificadoEm: ver ? (c.verificado ? c.verificadoEm : today()) : '', verificado: ver }); }
    else c.nasc = d.nasc;
    if (!f.dataset.id) { S.clientes.push(c); if (c.tipo === 'prof' && location.hash === '#pdv') UI.pdv.cliente = c.id; }
    save(); closeModal(); render(); toast('Cliente salvo.');
  },
  entrada(d) {
    const p = P(d.prodId), qtd = +d.qtd, custo = num(d.custo);
    if (!qtd || !custo) return toast('Informe quantidade e custo.');
    const L = { id: uid('l'), prodId: p.id, lote: d.lote.trim().toUpperCase(), validade: d.validade, qtd, inicial: qtd, custo, entrada: today(), fornId: d.fornId, unidade: MULTI() ? d.unidade : '' };
    S.lotes.push(L); S.movs.unshift({ id: uid('m'), data: nowISO(), prodId: p.id, loteId: L.id, tipo: 'entrada', qtd, obs: 'Compra' + (d.nf ? ' · NF ' + d.nf : '') + ' · ' + F(d.fornId).nome });
    if (d.atualiza) p.custo = custo;
    S.lanc.push({ id: uid('t'), tipo: 'despesa', caixa: 'faceharmony', cat: 'Compra de mercadoria', desc: p.nome + ' · lote ' + L.lote + (d.nf ? ' · NF ' + d.nf : ''), valor: r2(qtd * custo), data: today(), venc: d.venc || today(), pago: !!d.pago, dataPag: d.pago ? today() : '', fornId: d.fornId });
    save(); closeModal(); render(); toast(`Entrada de ${qtd} un. de ${p.nome} registrada${L.unidade ? ' em ' + UN(L.unidade) : ''}.`);
  },
  transf(d) {
    const l = findBy(S.lotes, d.loteId); if (!l) return toast('Escolha o lote.');
    const q = num(d.qtd), de = unDe(l); if (!q) return toast('Informe a quantidade.');
    if (d.destino === de) return toast('O lote já está em ' + UN(de) + '.');
    if (q > l.qtd + 1e-6) return toast('O lote só tem ' + nf(l.qtd, l.qtd % 1 ? 2 : 0) + ' un.');
    let alvo = S.lotes.find(x => x.prodId === l.prodId && unDe(x) === d.destino && x.lote === l.lote && x.validade === l.validade && x.custo === l.custo);
    if (!alvo) { alvo = { id: uid('l'), prodId: l.prodId, lote: l.lote, validade: l.validade, qtd: 0, inicial: q, custo: l.custo, entrada: today(), fornId: l.fornId, unidade: d.destino }; S.lotes.push(alvo); }
    l.qtd = r4(l.qtd - q); alvo.qtd = r4(alvo.qtd + q);
    const obs = 'Transferência ' + UN(de) + ' → ' + UN(d.destino) + (d.obs ? ' · ' + d.obs : ''), dt = nowISO();
    S.movs.unshift({ id: uid('m'), data: dt, prodId: l.prodId, loteId: l.id, tipo: 'transferência', qtd: -q, obs });
    S.movs.unshift({ id: uid('m'), data: dt, prodId: l.prodId, loteId: alvo.id, tipo: 'transferência', qtd: q, obs });
    save(); closeModal(); render(); toast(`${nf(q, q % 1 ? 2 : 0)} un. de ${P(l.prodId).nome} transferidas para ${UN(d.destino)}.`);
  },
  lote(d, f) {
    const l = findBy(S.lotes, f.dataset.id); if (!l) return;
    Object.assign(l, { lote: d.lote.trim().toUpperCase(), validade: d.validade || '', custo: num(d.custo) });
    save(); closeModal(); render(); toast('Lote atualizado.');
  },
  ajuste(d) {
    const l = findBy(S.lotes, d.loteId); if (!l) return toast('Escolha o lote.');
    const q = num(d.qtd), entra = d.tipo === 'ajuste+'; if (!q) return toast('Informe a quantidade.');
    if (!entra && q > l.qtd) return toast('O lote só tem ' + nf(l.qtd, 2) + ' un.');
    l.qtd = r4(l.qtd + (entra ? q : -q));
    S.movs.unshift({ id: uid('m'), data: nowISO(), prodId: l.prodId, loteId: l.id, tipo: d.tipo.replace(/[+-]/, ''), qtd: entra ? q : -q, obs: d.obs });
    save(); closeModal(); render(); toast('Ajuste registrado.');
  },
  prod(d, f) {
    const p = f.dataset.id ? findBy(S.produtos, f.dataset.id) : { id: uid('x'), img: '' };
    Object.assign(p, { nome: d.nome.trim(), linha: d.linha, cat: d.cat, apres: d.apres, custo: num(d.custo), venda: num(d.venda), com: 1, min: +d.min || 0, uso: { un: d.usoUn, por: +d.usoPor || 1 }, anvisa: d.anvisa, ativo: !!d.ativo });
    if (!f.dataset.id) S.produtos.push(p); save(); closeModal(); render(); toast('Produto salvo.');
  },
  forn(d, f) { const x = f.dataset.id ? findBy(S.fornecedores, f.dataset.id) : { id: uid('f') }; Object.assign(x, d); if (!f.dataset.id) S.fornecedores.push(x); save(); closeModal(); render(); },
  lanc(d, f) {
    const v = num(d.valor), n = Math.max(1, +d.rep || 1); if (!v) return toast('Informe o valor.');
    for (let i = 0; i < n; i++) { const venc = i ? ymd(new Date(+d.venc.slice(0, 4), +d.venc.slice(5, 7) - 1 + i, +d.venc.slice(8, 10))) : d.venc; S.lanc.push({ id: uid('t'), tipo: f.dataset.tipo, caixa: d.caixa || 'leclinic', cat: d.cat, desc: d.desc + (n > 1 ? ` (${i + 1}/${n})` : ''), valor: v, data: today(), venc, pago: !!d.pago && i === 0, dataPag: d.pago && i === 0 ? today() : '' }); }
    save(); closeModal(); render(); toast('Lançamento salvo.');
  },
  eq(d, f) { const e = f.dataset.id ? findBy(S.equipe, f.dataset.id) : { id: uid('e') }; Object.assign(e, { nome: d.nome.trim(), cargo: d.cargo, tel: onlyDigits(d.tel) ? '55' + onlyDigits(d.tel).replace(/^55/, '') : '', meta: num(d.meta), comProc: num(d.comProc) }); if (!f.dataset.id) S.equipe.push(e); save(); closeModal(); render(); },
  async acesso(d, f) {
    if (d.papel === 'vendedora' && !d.equipe_id) return toast('Escolha a vendedora da equipe.');
    const b = f.querySelector('.btn--primary'); b.disabled = true;
    try { await fnUsuarios({ acao: 'criar', email: d.email.trim(), senha: d.senha, nome: d.nome.trim(), papel: d.papel, equipe_id: d.papel === 'vendedora' ? d.equipe_id : null }); closeModal(); toast('Acesso criado.'); loadAcessos(); }
    catch (e) { b.disabled = false; toast(e.message); }
  },
  async minhasenha(d, f) {
    if (d.senha !== d.senha2) return toast('As senhas não conferem.');
    const { error } = await sb.auth.updateUser({ password: d.senha });
    if (error) return toast('Não foi possível trocar: ' + error.message);
    closeModal(); toast('Senha alterada.');
  },
  cfg(d) {
    Object.assign(S.cfg, { empresa: d.empresa.trim(), whats: '55' + onlyDigits(d.whats).replace(/^55/, ''), profissional: d.profissional.trim(), meta: num(d.meta), abre: +d.abre, fecha: +d.fecha, imposto: num(d.imposto) });
    ['pix', 'debito', 'credito1', 'credito6', 'credito12'].forEach(k => S.cfg.taxas[k] = num(d[k]));
    save(); render(); toast('Configurações salvas.');
  }
};
document.addEventListener('submit', e => { const f = e.target; if (!f.dataset.form) return; e.preventDefault(); const d = {}; new FormData(f).forEach((v, k) => { if (!(k in d)) d[k] = v; }); FORMS[f.dataset.form](d, f); });

/* ============ tooltip ============ */
const tip = $('#tip');
document.addEventListener('pointerover', e => { const el = e.target.closest('[data-tip]'); if (!el) { tip.hidden = true; return; } tip.innerHTML = esc(el.dataset.tip).replace(/\n/g, '<br>'); tip.hidden = false; });
document.addEventListener('pointermove', e => { if (tip.hidden) return; const w = tip.offsetWidth, h = tip.offsetHeight; tip.style.left = Math.min(innerWidth - w - 8, e.clientX + 14) + 'px'; tip.style.top = Math.max(8, e.clientY - h - 12) + 'px'; });
document.addEventListener('scroll', () => { tip.hidden = true; }, { passive: true });

/* ============ tema ============ */
function setTheme(v) { localStorage.setItem('fh-theme', v); if (v === 'auto') delete document.documentElement.dataset.theme; else document.documentElement.dataset.theme = v; $$('[data-act=theme]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === v)); drawCharts(); }
setTheme(localStorage.getItem('fh-theme') || 'light');
setMini(localStorage.getItem('fh-side') === 'mini');
/* topo vira vidro fosco ao rolar */
const topEl = $('.top'); let topOn = false;
window.addEventListener('scroll', () => { const on = scrollY > 8; if (on !== topOn) { topOn = on; topEl.classList.toggle('solido', on); } }, { passive: true });

/* ============ rodapé do menu ============ */
const IC_KEY = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16 7l2.5 2.5M14 9l2 2"/></svg>';
const IC_OUT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11"/></svg>';
const IC_RST = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.6"/><path d="M4 4v4.6h4.6"/></svg>';
function renderFoot() {
  const mono = (ME.nome || '?').trim().slice(0, 1).toUpperCase();
  $('.side__foot').innerHTML = DEMO_USERS
    ? `<p class="who"><b>${esc(ME.nome)}</b><small>${esc(PAPEL[ROLE] || ROLE)} · demonstração</small></p><span class="who__mono" data-tip="${esc(ME.nome + ' · ' + (PAPEL[ROLE] || ROLE))}">${esc(mono)}</span>
       ${ADM() ? `<button class="side__btn" type="button" data-act="restore" data-tipmini="Restaurar dados de exemplo">${IC_RST}<span>Restaurar exemplo</span></button>` : ''}
       <button class="side__btn" type="button" data-act="sair" data-tipmini="Sair">${IC_OUT}<span>Sair</span></button>`
    : DEMO
    ? `<p class="who"><b>Demonstração</b><small>Salvos neste navegador.</small></p><span class="who__mono" data-tip="Demonstração · dados salvos neste navegador">D</span>
       <button class="side__btn" type="button" data-act="restore" data-tipmini="Restaurar dados de exemplo">${IC_RST}<span>Restaurar exemplo</span></button>`
    : `<p class="who"><b>${esc(ME.nome)}</b><small>${esc(PAPEL[ROLE] || ROLE)} · ${esc(USER.email)}</small></p><span class="who__mono" data-tip="${esc(ME.nome + ' · ' + (PAPEL[ROLE] || ROLE))}">${esc(mono)}</span>
       <button class="side__btn" type="button" data-act="senha-minha" data-tipmini="Trocar senha">${IC_KEY}<span>Trocar senha</span></button>
       <button class="side__btn" type="button" data-act="sair" data-tipmini="Sair">${IC_OUT}<span>Sair</span></button>`;
  if (MINI()) $$('[data-tipmini]').forEach(x => x.dataset.tip = x.dataset.tipmini);
}

/* ============ login e início ============ */
const LG = $('#login') || document.createElement('section');
function showLogin(msg) {
  S = null; ROLE = ''; ME = null; USER = null; setMenu(false);
  document.body.classList.add('auth'); LG.hidden = false; $('#view').innerHTML = ''; $('#nav').innerHTML = '';
  const f = $('#loginForm'); f.querySelector('button').disabled = false; f.querySelector('button').textContent = 'Entrar';
  $('#loginMsg').textContent = msg || ''; f.email.focus();
}
function pedirSenha(session) {
  showLogin(); const box = $('#loginForm'); box.style.display = 'none';
  let f = $('#senhaForm');
  if (!f) {
    f = document.createElement('form'); f.id = 'senhaForm'; f.className = 'login__box'; f.autocomplete = 'on';
    f.innerHTML = `<h1>LE CLINIC</h1><p class="login__sub">Primeiro acesso: crie a sua senha</p>
      <input type="email" name="email" autocomplete="username" hidden>
      <label>Nova senha<input class="inp" name="s1" type="password" autocomplete="new-password" minlength="8" required></label>
      <label>Repita a senha<input class="inp" name="s2" type="password" autocomplete="new-password" minlength="8" required></label>
      <p class="login__msg" role="alert"></p>
      <button class="btn btn--primary" type="submit">Salvar senha e entrar</button>
      <p class="login__note">Mínimo de 8 caracteres. A senha provisória deixa de valer.</p>`;
    box.after(f);
    f.addEventListener('submit', async e => {
      e.preventDefault(); const m = f.querySelector('.login__msg'), bt = f.querySelector('button');
      if (f.s1.value.length < 8) return void (m.textContent = 'Use pelo menos 8 caracteres.');
      if (f.s1.value !== f.s2.value) return void (m.textContent = 'As duas senhas não são iguais.');
      bt.disabled = true; bt.textContent = 'Salvando…'; m.textContent = '';
      const { data, error } = await sb.auth.updateUser({ password: f.s1.value, data: { trocar_senha: false } });
      if (error) { bt.disabled = false; bt.textContent = 'Salvar senha e entrar'; m.textContent = /different|same/i.test(error.message) ? 'Escolha uma senha diferente da provisória.' : error.message; return; }
      f.remove(); box.style.display = ''; start({ ...session, user: data.user });
    });
  }
  f.email.value = session.user.email || ''; f.s1.focus();
}
async function start(session) {
  if (session.user.user_metadata && session.user.user_metadata.trocar_senha) return pedirSenha(session);
  USER = session.user;
  LG.hidden = true; document.body.classList.remove('auth');
  $('#view').innerHTML = '<div class="card empty">Carregando dados…</div>';
  try { await loadData(); }
  catch (e) { console.error(e); await sb.auth.signOut(); return showLogin(e.message || 'Não foi possível carregar os dados.'); }
  renderFoot();
  if (!ADM()) UI.pdv.vendedor = ME.equipeId;
  else { const v = S.equipe.find(e => /vend/i.test(e.cargo) || e.meta > 0); if (v) UI.pdv.vendedor = v.id; }
  setSync('Salvo', 'ok');
  render();
}
if (DEMO_USERS) $('#loginForm').addEventListener('submit', e => {
  e.preventDefault(); const f = e.target;
  const u = DEMO_USERS.find(x => x.email === f.email.value.trim().toLowerCase() && x.senha === f.senha.value);
  if (!u) return void ($('#loginMsg').textContent = 'E-mail ou senha incorretos. Use um dos acessos de demonstração abaixo.');
  localStorage.setItem(DEMO_KEY + '-user', u.email); startDemo(u);
});
if (DEMO_USERS) $('#loginDemo').innerHTML = DEMO_USERS.map((u, i) => `<button class="login__demo" type="button" data-act="demo-entrar" data-i="${i}"><b>${esc(u.rotulo)}</b><small>${esc(u.email)} · senha ${esc(u.senha)}</small></button>`).join('');
if (!DEMO) $('#loginForm').addEventListener('submit', async e => {
  e.preventDefault(); const f = e.target, b = f.querySelector('button');
  b.disabled = true; b.textContent = 'Entrando…'; $('#loginMsg').textContent = '';
  const { error } = await sb.auth.signInWithPassword({ email: f.email.value.trim(), password: f.senha.value });
  if (error) { b.disabled = false; b.textContent = 'Entrar'; $('#loginMsg').textContent = /invalid/i.test(error.message) ? 'E-mail ou senha incorretos.' : error.message; }
});
let started = '';
if (DEMO_USERS) { const u = DEMO_USERS.find(x => x.email === localStorage.getItem(DEMO_KEY + '-user')); if (u) startDemo(u); else showLogin(); }
else if (DEMO) { loadDemo(); renderFoot(); UI.pdv.vendedor = (S.equipe.find(e => /vend/i.test(e.cargo) || e.meta > 0) || {}).id || ''; setSync('Salvo neste navegador', 'ok'); render(); }
else sb.auth.onAuthStateChange((ev, session) => {
  if (session && session.user && started !== session.user.id) { started = session.user.id; setTimeout(() => start(session)); }
  else if (!session) { started = ''; showLogin(); }
});
/* atualiza com o que outras pessoas gravaram, quando a aba volta ao foco */
let lastLoad = Date.now();
async function refresh() {
  if (DEMO || !S || pend || vendendo || !M.hidden || Date.now() - lastLoad < 30000) return;
  lastLoad = Date.now(); await syncing;
  try { await loadData(); render(); } catch (e) { console.error(e); }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') refresh(); });
setInterval(refresh, 120000);
window.addEventListener('beforeunload', e => { if (pend && DEMO) { flush(); return; } if (pend) { flush(); e.preventDefault(); e.returnValue = ''; } });
})();
