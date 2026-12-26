/* Painel Vivamariscal — abre dados.enc no navegador (AES-GCM + PBKDF2) e monta o painel de cada casa. */
(() => {
  "use strict";

  // ---------- utilidades
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const D = (s) => new Date(s + "T00:00:00Z");
  const iso = (d) => d.toISOString().slice(0, 10);
  const soma = (s, n) => { const d = D(s); d.setUTCDate(d.getUTCDate() + n); return iso(d); };
  const dif = (a, b) => Math.round((D(b) - D(a)) / 864e5);
  const dsem = (s) => D(s).getUTCDay();
  const hojeLocal = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
  const MESES = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho", "agosto", "setembro", "outubro", "novembro", "dezembro"];
  const MES3 = MESES.map((m) => m.slice(0, 3));
  const SEM = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
  const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const num = new Intl.NumberFormat("pt-BR");
  const R = (v) => (v == null ? "—" : brl.format(v));
  const Rk = (v) => (v >= 1e6 ? `R$ ${(v / 1e6).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mi` : v >= 1e4 ? `R$ ${(v / 1e3).toLocaleString("pt-BR", { maximumFractionDigits: v >= 1e5 ? 0 : 1 })} mil` : brl.format(v));
  const dm = (s) => `${s.slice(8, 10)}/${s.slice(5, 7)}`;
  const dma = (s) => `${dm(s)}/${s.slice(2, 4)}`;
  const temporadaDe = (s) => { const y = +s.slice(0, 4), m = +s.slice(5, 7); const a = m >= 7 ? y : y - 1; return `${String(a % 100).padStart(2, "0")}-${String((a + 1) % 100).padStart(2, "0")}`; };
  const rotTemp = (t) => t.replace("-", "/");
  const CORES = ["#C9A866", "#8FE8F0", "#6BB6E5", "#EDE4D0", "#8A97E8", "#E8A0B4", "#4FB3A9", "#9A7638"];
  const COR_OUTROS = "#4E6275";
  const plural = (n, s, p) => `${num.format(n)} ${n === 1 ? s : p || s + "s"}`;
  const wa = (t) => (t ? `https://wa.me/${t.length <= 11 ? "55" + t : t}` : null);
  const fmtTel = (t) => (!t ? "" : t.length === 11 ? `(${t.slice(0, 2)}) ${t.slice(2, 7)}-${t.slice(7)}` : t.length === 10 ? `(${t.slice(0, 2)}) ${t.slice(2, 6)}-${t.slice(6)}` : t);

  // ---------- acesso (API no servidor, sessão por cookie)
  const API = "/painel/api/index.php";
  let CSRF = null;
  async function api(acao, corpo) {
    const op = corpo === undefined ? { cache: "no-store", credentials: "same-origin" } : { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json", "X-Painel": CSRF || "" }, body: JSON.stringify(corpo) };
    const r = await fetch(`${API}?acao=${acao}`, op);
    const j = await r.json().catch(() => ({ erro: "resposta inválida do servidor" }));
    if (!r.ok) { const e = new Error(j.erro || `erro ${r.status}`); e.status = r.status; e.dados = j; throw e; }
    return j;
  }

  const form = $("#form-senha");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const btn = form.querySelector("button");
    btn.disabled = true; btn.firstElementChild.textContent = "Abrindo…";
    try {
      const r = await api("login", { senha: $("#senha").value, lembrar: $("#lembrar").checked });
      CSRF = r.csrf;
      entrar(await api("dados"));
    } catch (err) {
      $("#erro-senha").hidden = false;
      $("#erro-senha").textContent = err.status === 401 ? "Senha incorreta." : err.message;
      form.classList.remove("treme"); void form.offsetWidth; form.classList.add("treme");
      $("#senha").select();
    } finally {
      btn.disabled = false; btn.firstElementChild.textContent = "Entrar";
    }
  });
  $("#sair").addEventListener("click", async () => { try { await api("sair", {}); } catch {} location.reload(); });

  api("sessao").then(async (s) => { if (s.ok) { CSRF = s.csrf; entrar(await api("dados")); } }).catch(() => {});

  async function recarregar(msg) {
    DADOS = await api("dados");
    for (const k in MED) delete MED[k];
    const slug = est.modo === "geral" ? "*" : CASA && CASA.slug;
    CASA = null;
    montarCasas(slug === "*" || DADOS.casas.some((c) => c.slug === slug) ? slug : DADOS.casas[0].slug);
    if (msg) toast(msg);
  }

  // ---------- tema
  function aplicarTema(t) {
    document.documentElement.dataset.tema = t;
    localStorage.setItem("vm-painel-tema", t);
    const cor = t === "claro" ? "clara" : "escura";
    $$("img[data-logo]").forEach((i) => (i.src = `/assets/img/logo-${i.dataset.logo === "horizontal" ? "horizontal-" : ""}${cor}.svg`));
    document.querySelector('meta[name="theme-color"]').content = t === "claro" ? "#EEF4F7" : "#071E33";
  }
  aplicarTema(document.documentElement.dataset.tema || "escuro");
  $("#tema").addEventListener("click", () => aplicarTema(document.documentElement.dataset.tema === "claro" ? "escuro" : "claro"));

  // ---------- estado
  let DADOS, CASA, M; // M = medidas calculadas da casa
  const HOJE = hojeLocal();
  const MED = {};
  const medidas = (c) => (MED[c.slug] ||= medir(c));
  const corCasa = (slug) => CORES[Math.max(0, DADOS.casas.findIndex((c) => c.slug === slug)) % CORES.length];
  const curto = (n) => n.replace(/^(Casa|Mansão) /, "");
  function contexto(slug) { const c = DADOS.casas.find((x) => x.slug === slug); if (c) { CASA = c; M = medidas(c); } return c; }
  const est = { modo: "casa", gFiltro: null, gIni: null, gN: 90, gDatas: null, calModo: "ano", calInicio: null, livresF: "todas", cliF: "todos", cliBusca: "", cliOrdem: ["ultima", -1] };

  let entrou = false;
  function entrar(dados) {
    DADOS = dados;
    if (entrou) return;
    entrou = true;
    $("#cadeado").classList.add("abrindo");
    setTimeout(() => {
      $("#cadeado").hidden = true;
      $("#app").hidden = false;
      const pedida = casaDaUrl();
      montarCasas(pedida || (DADOS.casas.length > 1 ? "*" : localStorage.getItem("vm-painel-casa")));
      efeitos();
    }, 380);
  }

  function montarCasas(slug) {
    const box = $("#casas");
    box.innerHTML = (DADOS.casas.length > 1 ? `<button type="button" role="tab" data-slug="*"><span class="gema"></span>Todas</button>` : "") +
      DADOS.casas.map((c) => `<button type="button" role="tab" data-slug="${esc(c.slug)}"><span class="gema" style="color:${corCasa(c.slug)}"></span>${esc(curto(c.nome))}</button>`).join("");
    box.onclick = (e) => { const b = e.target.closest("button"); if (b) { escolherCasa(b.dataset.slug); scrollTo({ top: 0, behavior: calmo ? "auto" : "smooth" }); } };
    escolherCasa(slug === "*" && DADOS.casas.length > 1 ? "*" : DADOS.casas.some((c) => c.slug === slug) ? slug : DADOS.casas[0].slug);
  }

  let navegou = false;
  const urlCasa = (slug) => (slug === "*" ? "/painel/" : `/painel/${encodeURIComponent(slug)}/`);
  function casaDaUrl() {
    const q = new URLSearchParams(location.search).get("casa");
    if (q) return q;
    const m = location.pathname.match(/^\/painel\/([a-z0-9-]+)\/?$/);
    return m && m[1] !== "index.html" ? m[1] : null;
  }
  addEventListener("popstate", () => { if (DADOS) escolherCasa(casaDaUrl() || (DADOS.casas.length > 1 ? "*" : DADOS.casas[0].slug)); });
  function escolherCasa(slug, manterCal) {
    $$("#casas button").forEach((b) => { b.classList.toggle("ativo", b.dataset.slug === slug); b.setAttribute("aria-selected", b.dataset.slug === slug); });
    const url = urlCasa(slug);
    if (location.pathname + location.search !== url) history[location.search || !navegou ? "replaceState" : "pushState"]({ slug }, "", url);
    navegou = true;
    document.title = slug === "*" ? "Painel · Vivamariscal" : `${curto(DADOS.casas.find((c) => c.slug === slug)?.nome || "")} · Painel Vivamariscal`;
    document.body.classList.toggle("modo-geral", slug === "*");
    if (slug === "*") { est.modo = "geral"; renderGeral(); return; }
    est.modo = "casa";
    CASA = DADOS.casas.find((c) => c.slug === slug);
    localStorage.setItem("vm-painel-casa", slug);
    M = medidas(CASA);
    if (!manterCal || !est.calInicio) est.calInicio = inicioCal();
    renderTudo();
  }

  const estreito = () => innerWidth < 700;
  const inicioCal = () => (estreito() ? HOJE.slice(0, 8) + "01" : inicioTemporada(HOJE));
  const inicioTemporada = (s) => { const y = +s.slice(0, 4), m = +s.slice(5, 7); return `${m >= 7 ? y : y - 1}-07-01`; };

  // ---------- cálculos
  function medir(casa) {
    const reservas = casa.reservas.map((r) => ({ ...r }));
    const porId = new Map(reservas.map((r) => [r.id, r]));
    const noite = new Map(), saida = new Map();
    for (const r of reservas) {
      for (let d = r.entrada; d < r.saida; d = soma(d, 1)) if (!noite.has(d)) noite.set(d, r);
      saida.set(r.saida, r);
    }
    const tf = casa.tarifas;
    const periodos = tf ? tf.periodos : [];
    const pad = (tf && tf.padrao) || {};
    const tarifa = (d) => {
      const p = periodos.find((p) => p.inicio <= d && d < p.fim) || periodos.find((p) => p.inicio <= d && d <= p.fim);
      const fds = [5, 6].includes(dsem(d));
      if (!p) { const v = fds ? pad.fds || pad.semana : pad.semana || pad.fds; return v ? { p: { nome: "Fora da tabela", minimo: 0 }, valor: v, fds, padrao: true } : null; }
      return { p, valor: fds ? p.fds : p.semana, fds };
    };
    const hIni = periodos.length ? periodos[0].inicio : null;
    const hFim = periodos.length ? periodos.reduce((a, p) => (p.fim > a ? p.fim : a), periodos[0].fim) : null;
    const taxas = (tf && tf.taxas) || {};
    // taxas do período da noite de entrada (tabelas antigas guardam as taxas da época); sem isso, as atuais
    const taxasDe = (d, roupas) => { const t = tarifa(d), p = (t && t.p) || {}; return (p.limpeza ?? taxas.limpeza ?? 0) + (roupas ? p.roupas ?? taxas.roupas ?? 0 : 0); };
    for (const r of reservas) {
      let total = 0, ok = r.noites > 0;
      for (let d = r.entrada; d < r.saida; d = soma(d, 1)) { const t = tarifa(d); if (!t) { ok = false; break; } total += t.valor; }
      r.diarias = ok ? total : null;
      r.padrao = ok ? total + taxasDe(r.entrada, r.roupas) : null;
      r.estimado = r.valor != null ? r.valor : r.padrao; // valor do contrato manda; sem ele, a tabela
      r.temp = temporadaDe(r.entrada);
    }
    return { reservas, porId, noite, saida, tarifa, hIni, hFim, taxas, taxasDe, periodos };
  }

  const ocupadas = (a, b) => { let n = 0; for (let d = a; d < b; d = soma(d, 1)) if (M.noite.has(d)) n++; return n; };

  // ---------- render
  function renderTudo() {
    const c = CASA;
    $("#casa-nome").textContent = c.nome;
    $("#casa-local").textContent = c.local || "";
    const temps = [...new Set(M.reservas.map((r) => r.temp))];
    $("#casa-sub").textContent = `${plural(M.reservas.length, "reserva")} registradas desde ${MESES[+M.reservas[0].entrada.slice(5, 7) - 1]} de ${M.reservas[0].entrada.slice(0, 4)}, em ${temps.length} temporadas. Hoje é ${SEM[dsem(HOJE)]}, ${dma(HOJE)}.`;
    $("#heroi-foto").innerHTML = c.foto ? `<img src="${esc(c.foto)}" alt="">` : "";
    $("#gerado").textContent = `atualizado em ${new Date(DADOS.gerado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`;
    renderKpis(); renderChegadas(); renderSync(); renderCal(); renderLivres(); renderFin(); renderClientes(); renderHistorico();
    animarNumeros(); revelar();
  }

  function kpi({ rot, valor, fmt = "n", sub = "", barra = null }) {
    return `<dl class="kpi vidro brilho"><dt>${rot}</dt><dd data-valor="${valor}" data-fmt="${fmt}">${formatar(valor, fmt)}</dd>${barra != null ? `<div class="barrinha"><i data-w="${Math.min(100, barra)}"></i></div>` : ""}${sub ? `<small>${sub}</small>` : ""}</dl>`;
  }
  const formatar = (v, f) => (v == null || Number.isNaN(v) ? "—" : f === "R" ? Rk(v) : f === "%" ? `${Math.round(v)}%` : f.startsWith("t:") ? f.slice(2) : num.format(Math.round(v)));

  function renderKpis() {
    const t = temporadaDe(HOJE), ini = inicioTemporada(HOJE), fim = soma(ini, dif(ini, `${+ini.slice(0, 4) + 1}-07-01`));
    const oc90 = ocupadas(HOJE, soma(HOJE, 90)) / 90 * 100;
    const nTemp = ocupadas(ini, fim), diasTemp = dif(ini, fim);
    const rsTemp = M.reservas.filter((r) => r.temp === t);
    const comTarifa = rsTemp.filter((r) => r.estimado != null);
    const receitaTemp = comTarifa.reduce((a, r) => a + r.estimado, 0);
    const abertas = M.reservas.filter((r) => r.saida >= HOJE);
    const aReceber = abertas.reduce((a, r) => a + (r.pendente || 0), 0);
    const agora = M.reservas.find((r) => r.entrada <= HOJE && HOJE < r.saida);
    const prox = M.reservas.find((r) => r.entrada > HOJE);
    const futuras = M.reservas.filter((r) => r.entrada >= HOJE).length;
    $("#kpis").innerHTML = [
      kpi({ rot: "Ocupação 90 dias", valor: oc90, fmt: "%", barra: oc90, sub: `${ocupadas(HOJE, soma(HOJE, 90))} de 90 noites reservadas` }),
      kpi({ rot: `Temporada ${rotTemp(t)}`, valor: nTemp, sub: `noites reservadas · ${Math.round(nTemp / diasTemp * 100)}% de ocupação`, barra: nTemp / diasTemp * 100 }),
      kpi({ rot: "Receita estimada", valor: receitaTemp, fmt: "R", sub: `temporada ${rotTemp(t)} · ${comTarifa.length} de ${rsTemp.length} reservas com tarifa` }),
      kpi({ rot: "Saldo a receber", valor: aReceber, fmt: "R", sub: `${abertas.filter((r) => r.pendente > 0).length} reservas com saldo em aberto` }),
      agora
        ? kpi({ rot: "Hospedado agora", valor: 0, fmt: `t:${esc(agora.nome.split(" ")[0])}`, sub: `sai ${SEM[dsem(agora.saida)]}, ${dm(agora.saida)}${agora.hora_saida ? " às " + esc(agora.hora_saida) : ""}` })
        : kpi({ rot: "Próxima chegada", valor: prox ? dif(HOJE, prox.entrada) : null, fmt: prox ? `t:${dif(HOJE, prox.entrada) === 1 ? "amanhã" : "em " + dif(HOJE, prox.entrada) + " dias"}` : "n", sub: prox ? `${esc(prox.nome)} · ${dm(prox.entrada)}` : "nenhuma reserva futura" }),
      kpi({ rot: "Reservas futuras", valor: futuras, sub: `até ${dma(M.reservas.at(-1).saida)}` }),
    ].join("");
  }

  function etiquetas(r) {
    const e = [];
    if (r.pax) e.push(`<span class="etq">${r.pax} pessoas</span>`);
    if (r.canal) e.push(`<span class="etq agua">${esc(r.canal)}</span>`);
    if (r.roupas) e.push(`<span class="etq ouro">com roupas</span>`);
    if (r.tipo) e.push(`<span class="etq">${r.tipo}</span>`);
    if (r.pendente > 0) e.push(`<span class="etq ouro">saldo ${Rk(r.pendente)}</span>`);
    if (r.alerta) e.push(`<span class="etq alerta">alerta</span>`);
    if (r.origem === "airbnb" || r.origem === "google") e.push(`<span class="etq">${r.origem === "airbnb" ? "via Airbnb" : "via Google"}</span>`);
    return e.join("");
  }

  function renderChegadas() {
    const lista = M.reservas.filter((r) => r.saida > HOJE).slice(0, innerWidth < 700 ? 4 : 8);
    $("#chegadas").innerHTML = lista.length ? lista.map((r) => {
      const n = dif(HOJE, r.entrada), agora = n <= 0;
      return `<article class="chegada vidro brilho" data-r="${r.id}">
        <div class="quando"><span class="dia">${dm(r.entrada)}</span><span class="falta ${agora ? "agora" : ""}">${agora ? "hospedado agora" : n === 1 ? "amanhã" : n < 60 ? `em ${n} dias` : `em ${Math.round(n / 30)} meses`}</span></div>
        <h3>${esc(r.nome)}</h3>
        <p>${SEM[dsem(r.entrada)]} ${r.hora_entrada ? esc(r.hora_entrada) : ""} → ${SEM[dsem(r.saida)]} ${dm(r.saida)} ${r.hora_saida ? esc(r.hora_saida) : ""} · ${plural(r.noites, "noite")}</p>
        ${r.obs ? `<p style="margin-top:.5rem">${esc(r.obs)}</p>` : ""}
        <div class="etiquetas">${etiquetas(r)}</div>
      </article>`;
    }).join("") : `<p class="vazio-msg">Nenhuma chegada prevista.</p>`;
  }

  // ---------- calendário
  function celula(d, grande) {
    const r = M.noite.get(d), s = M.saida.get(d), t = M.tarifa(d);
    const cls = ["d"];
    if (d < HOJE) cls.push("passado");
    if (d === HOJE) cls.push("hoje");
    if (t && t.p.feriado) cls.push("feriado");
    let rot = "";
    if (r) {
      cls.push("oc");
      if (r.entrada === d) cls.push(s && s !== r ? "fim-ini" : "ini");
      if (grande && (r.entrada === d || d.endsWith("-01") || dsem(d) === 0)) rot = esc(r.nome.split(" ")[0]);
    } else if (s) {
      cls.push("so-fim");
      if (grande) rot = `sai ${esc(s.nome.split(" ")[0])}`;
    } else if (grande && t && d >= HOJE) rot = Rk(t.valor);
    const id = r ? r.id : s ? s.id : "";
    return `<div class="${cls.join(" ")}" data-d="${d}" data-r="${id}">${grande ? `<b>${+d.slice(8)}</b><em>${rot}</em>` : +d.slice(8)}</div>`;
  }

  function mesHTML(y, m, grande) {
    const p = `${y}-${String(m + 1).padStart(2, "0")}-01`;
    const dias = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const ult = soma(p, dias);
    const oc = ocupadas(p, ult);
    let h = "";
    for (let i = 0; i < dsem(p); i++) h += `<div class="d vazio"></div>`;
    for (let i = 0; i < dias; i++) h += celula(soma(p, i), grande);
    return `<div class="mes vidro"><h4>${MESES[m][0].toUpperCase() + MESES[m].slice(1)} ${grande ? y : `<span style="opacity:.5;font-size:.8em">${y}</span>`}<small>${Math.round(oc / dias * 100)}% · ${oc} noites</small></h4>
      <div class="semana">${SEM.map((s) => `<span>${grande ? s : s[0].toUpperCase()}</span>`).join("")}</div><div class="dias">${h}</div></div>`;
  }

  function renderCal() {
    const [y, m] = est.calInicio.split("-").map(Number);
    const box = $("#cal");
    const grande = est.calModo === "mes";
    box.classList.toggle("grande", grande);
    let h = "";
    const n = grande ? 1 : 12;
    for (let i = 0; i < n; i++) { const mm = (m - 1 + i) % 12, yy = y + Math.floor((m - 1 + i) / 12); h += mesHTML(yy, mm, grande); }
    box.innerHTML = h;
    const fim = grande ? soma(est.calInicio, new Date(Date.UTC(y, m, 0)).getUTCDate()) : `${y + 1}-${String(m).padStart(2, "0")}-01`;
    const oc = ocupadas(est.calInicio, fim), tot = dif(est.calInicio, fim);
    $("#cal-rotulo").textContent = grande ? `${MES3[m - 1]} ${y}` : `${MES3[m - 1]} ${y} – ${MES3[(m + 10) % 12]} ${y + (m === 1 ? 0 : 1)}`;
    $("#cal-sub").textContent = `${oc} de ${tot} noites reservadas no período (${Math.round(oc / tot * 100)}%). Passe o mouse para ver hóspede ou diária; clique para detalhes.`;
  }

  $("#cal-modo").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    est.calModo = b.dataset.modo;
    $$("#cal-modo button").forEach((x) => x.classList.toggle("ativo", x === b));
    est.calInicio = est.calModo === "mes" ? HOJE.slice(0, 8) + "01" : inicioCal();
    renderCal();
  });
  const moverCal = (dir) => {
    const [y, m] = est.calInicio.split("-").map(Number);
    const passo = est.calModo === "mes" ? 1 : 12;
    const t = (m - 1) + dir * passo;
    est.calInicio = `${y + Math.floor(t / 12)}-${String(((t % 12) + 12) % 12 + 1).padStart(2, "0")}-01`;
    renderCal();
  };
  $("#cal-ant").addEventListener("click", () => moverCal(-1));
  $("#cal-prox").addEventListener("click", () => moverCal(1));
  $("#cal-hoje").addEventListener("click", () => { est.calInicio = est.calModo === "mes" ? HOJE.slice(0, 8) + "01" : inicioCal(); renderCal(); const h = $("#cal .hoje"); h && h.classList.add("destaque"); });

  // ---------- datas livres
  function janelasLivres() {
    if (!M.hFim) return [];
    const out = [];
    let cur = null;
    const fecha = () => { if (cur) { out.push(cur); cur = null; } };
    for (let d = HOJE > M.hIni ? HOJE : M.hIni; d < M.hFim; d = soma(d, 1)) {
      const t = M.tarifa(d);
      if (M.noite.has(d) || !t) { fecha(); continue; }
      if (!cur) cur = { inicio: d, p: t.p, ps: [], noites: 0, valor: 0, fds: 0 };
      if (!cur.ps.includes(t.p)) cur.ps.push(t.p);
      cur.noites++; cur.valor += t.valor; if (t.fds) cur.fds++;
      cur.fim = soma(d, 1);
    }
    fecha();
    return out.map((j) => ({ ...j, feriado: j.ps.some((p) => p.feriado), nomes: j.ps.map((p) => p.nome).join(", "), vendavel: j.noites >= Math.min(...j.ps.map((p) => p.minimo)) }));
  }

  function renderLivres() {
    const todas = janelasLivres();
    const f = est.livresF;
    const lista = todas.filter((j) => f === "todas" || (f === "vendaveis" && j.vendavel) || (f === "feriados" && j.feriado) || (f === "fds" && j.fds > 0));
    const vend = todas.filter((j) => j.vendavel);
    $("#livres-sub").textContent = M.hFim
      ? `${plural(todas.reduce((a, j) => a + j.noites, 0), "noite livre", "noites livres")} até ${dma(M.hFim)}, ${plural(vend.length, "janela vendável", "janelas vendáveis")} respeitando a estada mínima. Potencial de ${Rk(vend.reduce((a, j) => a + j.valor, 0))} em diárias.`
      : "Sem tabela de tarifas para esta casa.";
    $("#lista-livres").innerHTML = lista.length ? lista.map((j) => `
      <article class="livre vidro brilho ${j.vendavel ? "" : "curta"}" data-d="${j.inicio}">
        <div class="datas">${SEM[dsem(j.inicio)]} ${dm(j.inicio)} → ${SEM[dsem(j.fim)]} ${dm(j.fim)}<small>${j.inicio.slice(0, 4)} · ${plural(j.noites, "noite")}</small></div>
        <div class="linha"><span>${esc(j.nomes)} · mín. ${plural(j.p.minimo, "noite")}</span><span class="valor">${Rk(j.valor)}</span></div>
        <div class="etiquetas">${j.vendavel ? `<span class="etq agua">vendável</span>` : `<span class="etq">abaixo da estada mínima</span>`}${j.feriado ? `<span class="etq ouro">feriado / pacote</span>` : ""}${j.fds ? `<span class="etq">${plural(j.fds, "noite")} de fim de semana</span>` : ""}</div>
      </article>`).join("") : `<p class="vazio-msg">Nenhuma data neste filtro.</p>`;
    est._livres = lista;
  }
  $("#livres-filtro").addEventListener("click", (e) => {
    const b = e.target.closest("button"); if (!b) return;
    est.livresF = b.dataset.f; $$("#livres-filtro button").forEach((x) => x.classList.toggle("ativo", x === b)); renderLivres(); revelar();
  });
  $("#copiar-livres").addEventListener("click", async () => {
    const vend = (est._livres || []).filter((j) => j.vendavel);
    const txt = `Datas disponíveis · ${CASA.nome}\n` + vend.map((j) => `• ${dm(j.inicio)} a ${dm(j.fim)}/${j.fim.slice(2, 4)} (${plural(j.noites, "noite")}) · ${j.nomes}`).join("\n");
    try { await navigator.clipboard.writeText(txt); toast(`${vend.length} janelas copiadas`); } catch { toast("Não foi possível copiar"); }
  });
  $("#lista-livres").addEventListener("click", (e) => {
    const c = e.target.closest(".livre"); if (!c) return;
    est.calModo = "mes"; $$("#cal-modo button").forEach((x) => x.classList.toggle("ativo", x.dataset.modo === "mes"));
    est.calInicio = c.dataset.d.slice(0, 8) + "01"; renderCal();
    $("#calendario").scrollIntoView();
    const cel = $(`#cal [data-d="${c.dataset.d}"]`); cel && cel.classList.add("destaque");
  });

  // ---------- financeiro
  function renderFin() {
    const box = $("#kpis-fin");
    if (!M.hFim) { box.innerHTML = ""; $("#g-receita").innerHTML = `<p class="vazio-msg">Sem tabela de tarifas.</p>`; }
    else {
      const rsH = M.reservas.filter((r) => r.entrada >= M.hIni && r.estimado != null);
      const reservado = rsH.reduce((a, r) => a + r.estimado, 0);
      const noitesR = rsH.reduce((a, r) => a + r.noites, 0);
      const diarias = rsH.reduce((a, r) => a + r.diarias, 0);
      const livres = janelasLivres();
      const pot = livres.reduce((a, j) => a + j.valor, 0);
      const potV = livres.filter((j) => j.vendavel).reduce((a, j) => a + j.valor, 0);
      const totalN = dif(M.hIni, M.hFim);
      const cauc = M.reservas.filter((r) => r.saida >= HOJE && r.caucao).reduce((a, r) => a + r.caucao, 0);
      box.innerHTML = [
        kpi({ rot: "Receita reservada", valor: reservado, fmt: "R", sub: `${plural(rsH.length, "reserva")} de ${MES3[+M.hIni.slice(5, 7) - 1]}/${M.hIni.slice(2, 4)} a ${MES3[+M.hFim.slice(5, 7) - 1]}/${M.hFim.slice(2, 4)}` }),
        kpi({ rot: "Potencial em aberto", valor: potV, fmt: "R", sub: `em janelas vendáveis · ${Rk(pot)} somando todas as noites livres`, barra: reservado / (reservado + pot) * 100 }),
        kpi({ rot: "Diária média", valor: noitesR ? diarias / noitesR : null, fmt: "R", sub: `${noitesR} noites vendidas no período` }),
        kpi({ rot: "Ticket médio", valor: rsH.length ? reservado / rsH.length : null, fmt: "R", sub: "por reserva, com taxas" }),
        kpi({ rot: "Cauções em jogo", valor: cauc, fmt: "R", sub: "a receber ou devolver nas próximas estadas" }),
        kpi({ rot: "Ocupação do período", valor: ocupadas(M.hIni, M.hFim) / totalN * 100, fmt: "%", barra: ocupadas(M.hIni, M.hFim) / totalN * 100, sub: `${ocupadas(M.hIni, M.hFim)} de ${totalN} noites com tarifa` }),
      ].join("");
      graficoReceita();
    }
    graficoCanais();
    tabelaPendencias();
  }

  function graficoReceita() {
    const meses = [];
    for (let d = M.hIni.slice(0, 8) + "01"; d < M.hFim; ) {
      const [y, m] = d.split("-").map(Number);
      const prox = `${m === 12 ? y + 1 : y}-${String(m === 12 ? 1 : m + 1).padStart(2, "0")}-01`;
      let res = 0, pot = 0;
      for (let x = d; x < prox && x < M.hFim; x = soma(x, 1)) {
        const t = M.tarifa(x); if (!t) continue;
        if (M.noite.has(x)) res += t.valor; else if (x >= HOJE) pot += t.valor;
      }
      for (const r of M.reservas) if (r.entrada >= d && r.entrada < prox && r.estimado != null) res += r.estimado - (r.diarias || 0);
      meses.push({ rot: `${MES3[m - 1]}${m === 1 || meses.length === 0 ? "/" + String(y).slice(2) : ""}`, res, pot, chave: d });
      d = prox;
    }
    const W = 640, H = 260, pad = { l: 46, r: 8, t: 10, b: 26 };
    const max = Math.max(...meses.map((m) => m.res + m.pot)) * 1.08 || 1;
    const bw = (W - pad.l - pad.r) / meses.length;
    const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
    let s = "";
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; s += `<line class="eixo" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${v >= 1000 ? Math.round(v / 1000) + "k" : 0}</text>`; }
    meses.forEach((m, i) => {
      const x = pad.l + i * bw + bw * 0.16, w = bw * 0.68;
      s += `<rect class="barra-g" style="animation-delay:${i * 40}ms" x="${x}" y="${y(m.res + m.pot)}" width="${w}" height="${y(m.res) - y(m.res + m.pot)}" rx="4" fill="rgba(143,232,240,.10)" stroke="rgba(143,232,240,.55)" stroke-dasharray="3 3" data-dica="<b>${m.rot}</b><br>Potencial livre: ${R(m.pot)}"/>`;
      s += `<rect class="barra-g" style="animation-delay:${i * 40}ms" x="${x}" y="${y(m.res)}" width="${w}" height="${H - pad.b - y(m.res)}" rx="4" fill="url(#gOuro)" data-dica="<b>${m.rot}</b><br>Reservado: ${R(m.res)}"/>`;
      s += `<text x="${x + w / 2}" y="${H - 8}" text-anchor="middle">${m.rot}</text>`;
    });
    $("#g-receita").innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="gOuro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1E2B8"/><stop offset="1" stop-color="#9A7638"/></linearGradient></defs>${s}</svg>
      <div class="leg-g"><span><i style="background:linear-gradient(#F1E2B8,#9A7638)"></i>Reservado (estimado)</span><span><i style="border:1px dashed rgba(143,232,240,.7)"></i>Potencial das noites livres</span></div>`;
  }

  function contarCanais(rs) {
    const c = new Map();
    for (const r of rs) c.set(r.canal || "Não informado", (c.get(r.canal || "Não informado") || 0) + 1);
    return [...c.entries()].sort((a, b) => b[1] - a[1]);
  }

  function graficoCanais() {
    const t = temporadaDe(HOJE);
    const rs = M.reservas.filter((r) => r.temp >= t);
    $("#g-canais-sub").textContent = `Temporada ${rotTemp(t)} em diante · ${plural(rs.length, "reserva")}`;
    let lst = contarCanais(rs);
    if (lst.length > 7) lst = [...lst.slice(0, 6), ["Outros", lst.slice(6).reduce((a, x) => a + x[1], 0)]];
    const tot = lst.reduce((a, x) => a + x[1], 0) || 1;
    let ang = -Math.PI / 2, s = "";
    const C = 90, Rr = 82, ri = 54;
    lst.forEach(([nome, n], i) => {
      const a2 = ang + (n / tot) * Math.PI * 2;
      const big = a2 - ang > Math.PI ? 1 : 0;
      const p = (a, r) => `${C + r * Math.cos(a)} ${C + r * Math.sin(a)}`;
      const cor = nome === "Outros" ? COR_OUTROS : CORES[i % CORES.length];
      s += lst.length === 1
        ? `<circle class="fatia" cx="${C}" cy="${C}" r="${(Rr + ri) / 2}" fill="none" stroke="${cor}" stroke-width="${Rr - ri}"/>`
        : `<path class="fatia" d="M ${p(ang, Rr)} A ${Rr} ${Rr} 0 ${big} 1 ${p(a2, Rr)} L ${p(a2, ri)} A ${ri} ${ri} 0 ${big} 0 ${p(ang, ri)} Z" fill="${cor}" data-dica="<b>${esc(nome)}</b><br>${n} reservas · ${Math.round(n / tot * 100)}%"/>`;
      ang = a2;
    });
    $("#g-canais").innerHTML = `<svg viewBox="0 0 180 180">${s}<text class="rosca-centro" x="90" y="96" text-anchor="middle">${tot}</text><text x="90" y="114" text-anchor="middle">reservas</text></svg>
      <ul>${lst.map(([n, v], i) => `<li><i style="background:${n === "Outros" ? COR_OUTROS : CORES[i % CORES.length]}"></i>${esc(n)}<b>${Math.round(v / tot * 100)}%</b></li>`).join("")}</ul>`;
  }

  function tabelaPendencias() {
    const rs = M.reservas.filter((r) => r.saida >= HOJE);
    const tot = rs.reduce((a, r) => a + (r.pendente || 0), 0);
    $("#t-pendencias").innerHTML = `<thead><tr><th>Hóspede</th><th>Entrada</th><th>Noites</th><th>Canal</th><th>Caução</th><th>Estimado</th><th>Saldo</th></tr></thead><tbody>${rs.map((r) => `
      <tr data-r="${r.id}" style="cursor:pointer"><td><strong>${esc(r.nome)}</strong></td><td>${dma(r.entrada)}</td><td class="n">${r.noites}</td><td>${esc(r.canal || "—")}</td><td class="n">${R(r.caucao)}</td><td class="n">${R(r.estimado)}</td>
      <td class="n">${r.pendente === 0 ? `<span class="etq agua">quitado</span>` : r.pendente ? `<strong>${R(r.pendente)}</strong>` : "—"}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td colspan="6"><strong>Total a receber</strong></td><td class="n"><strong style="color:var(--ouro-claro)">${R(tot)}</strong></td></tr></tfoot>`;
  }

  // ---------- clientes
  function clientes() {
    const g = new Map();
    for (const r of M.reservas) {
      const k = r.telefone ? "t" + r.telefone.slice(-8) : "n" + r.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
      if (!g.has(k)) g.set(k, { nome: r.nome, telefone: r.telefone, pais: r.pais, reservas: [], noites: 0, canais: new Map(), alerta: false, pax: 0 });
      const c = g.get(k);
      c.reservas.push(r); c.noites += r.noites; c.alerta ||= r.alerta; c.pax = Math.max(c.pax, r.pax || 0);
      if (r.canal) c.canais.set(r.canal, (c.canais.get(r.canal) || 0) + 1);
      if (r.entrada >= c.reservas[0].entrada) { c.nome = r.nome.length >= 3 ? r.nome : c.nome; c.telefone = r.telefone || c.telefone; }
    }
    return [...g.values()].map((c) => ({ ...c, n: c.reservas.length, primeira: c.reservas[0].entrada, ultima: c.reservas.at(-1).entrada, canal: [...c.canais.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "—", estimado: c.reservas.reduce((a, r) => a + (r.estimado || 0), 0) }));
  }

  function renderClientes() {
    const todos = clientes();
    M.clientes = todos;
    const rec = todos.filter((c) => c.n >= 2);
    const resRec = rec.reduce((a, c) => a + c.n, 0);
    const paxs = M.reservas.filter((r) => r.pax).map((r) => r.pax);
    $("#clientes-sub").textContent = `${plural(todos.length, "cliente")} agrupados por telefone (ou nome, quando não há telefone). CPF e RG não entram no painel.`;
    $("#kpis-cli").innerHTML = [
      kpi({ rot: "Clientes únicos", valor: todos.length, sub: `em ${plural(M.reservas.length, "reserva")}` }),
      kpi({ rot: "Voltaram", valor: rec.length, sub: `${Math.round(resRec / M.reservas.length * 100)}% das reservas vêm de quem já se hospedou`, barra: resRec / M.reservas.length * 100 }),
      kpi({ rot: "Grupo médio", valor: paxs.length ? paxs.reduce((a, b) => a + b, 0) / paxs.length : null, sub: `pessoas por reserva · máximo de ${Math.max(...paxs)}` }),
      kpi({ rot: "Estada média", valor: M.reservas.reduce((a, r) => a + r.noites, 0) / M.reservas.length, fmt: "t:" + (M.reservas.reduce((a, r) => a + r.noites, 0) / M.reservas.length).toLocaleString("pt-BR", { maximumFractionDigits: 1 }), sub: "noites por reserva" }),
    ].join("");
    tabelaClientes();
  }

  function tabelaClientes() {
    const q = est.cliBusca.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const qd = q.replace(/\D/g, "");
    let lst = M.clientes.filter((c) => est.cliF === "todos" || (est.cliF === "recorrentes" && c.n >= 2) || (est.cliF === "alertas" && c.alerta));
    if (q) lst = lst.filter((c) => c.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q) || (qd.length >= 3 && (c.telefone || "").includes(qd)));
    const [campo, dir] = est.cliOrdem;
    lst.sort((a, b) => (a[campo] > b[campo] ? 1 : a[campo] < b[campo] ? -1 : 0) * dir);
    const th = (k, t) => `<th data-k="${k}">${t}${campo === k ? (dir > 0 ? " ↑" : " ↓") : ""}</th>`;
    $("#t-clientes").innerHTML = `<thead><tr>${th("nome", "Cliente")}<th>Contato</th>${th("n", "Reservas")}${th("noites", "Noites")}${th("pax", "Grupo")}${th("canal", "Canal")}${th("primeira", "Primeira")}${th("ultima", "Última")}</tr></thead><tbody>${lst.map((c) => `
      <tr data-r="${c.reservas.at(-1).id}" style="cursor:pointer"><td><strong>${esc(c.nome)}</strong> ${c.n >= 2 ? `<span class="etq ouro">${c.n}×</span>` : ""} ${c.alerta ? `<span class="etq alerta">não alugar</span>` : ""}</td>
      <td>${c.telefone ? `<a class="wa" href="${wa(c.telefone)}" target="_blank" rel="noopener">${fmtTel(c.telefone)}</a>` : esc(c.pais || "—")}</td>
      <td class="n">${c.n}</td><td class="n">${c.noites}</td><td class="n">${c.pax || "—"}</td><td>${esc(c.canal)}</td><td>${dma(c.primeira)}</td><td>${dma(c.ultima)}</td></tr>`).join("")}</tbody>`;
  }
  $("#cli-filtro").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; est.cliF = b.dataset.f; $$("#cli-filtro button").forEach((x) => x.classList.toggle("ativo", x === b)); tabelaClientes(); });
  $("#busca-cli").addEventListener("input", (e) => { est.cliBusca = e.target.value; tabelaClientes(); });
  $("#t-clientes").addEventListener("click", (e) => {
    const th = e.target.closest("th[data-k]");
    if (th) { const k = th.dataset.k; est.cliOrdem = [k, est.cliOrdem[0] === k ? -est.cliOrdem[1] : (k === "nome" || k === "canal" ? 1 : -1)]; tabelaClientes(); }
  });

  // ---------- histórico
  const PARADAS = [[0, [24, 62, 104]], [0.35, [54, 120, 160]], [0.6, [154, 118, 56]], [0.8, [201, 168, 102]], [1, [241, 226, 184]]];
  function misturar(p) {
    let i = 1; while (i < PARADAS.length - 1 && p > PARADAS[i][0]) i++;
    const [p0, c0] = PARADAS[i - 1], [p1, c1] = PARADAS[i], k = (p - p0) / (p1 - p0 || 1);
    return `rgb(${c0.map((c, j) => Math.round(c + (c1[j] - c) * k)).join(",")})`;
  }
  function renderHistorico() {
    const temps = [...new Set(M.reservas.map((r) => r.temp))].sort();
    const porT = temps.map((t) => { const rs = M.reservas.filter((r) => r.temp === t); return { t, n: rs.length, noites: rs.reduce((a, r) => a + r.noites, 0), rs }; });
    // barras de noites + número de reservas
    const W = 640, H = 260, pad = { l: 40, r: 8, t: 22, b: 26 };
    const max = Math.max(...porT.map((x) => x.noites)) * 1.1;
    const bw = (W - pad.l - pad.r) / porT.length;
    const y = (v) => H - pad.b - (v / max) * (H - pad.t - pad.b);
    let s = "";
    for (let i = 0; i <= 4; i++) { const v = (max / 4) * i; s += `<line class="eixo" x1="${pad.l}" x2="${W - pad.r}" y1="${y(v)}" y2="${y(v)}"/><text x="${pad.l - 8}" y="${y(v) + 4}" text-anchor="end">${Math.round(v)}</text>`; }
    const atual = temporadaDe(HOJE);
    porT.forEach((x, i) => {
      const bx = pad.l + i * bw + bw * 0.18, w = bw * 0.64;
      s += `<rect class="barra-g" style="animation-delay:${i * 50}ms" x="${bx}" y="${y(x.noites)}" width="${w}" height="${H - pad.b - y(x.noites)}" rx="4" fill="${x.t === atual ? "url(#gAgua)" : "url(#gOuro2)"}" data-dica="<b>Temporada ${rotTemp(x.t)}</b><br>${x.n} reservas · ${x.noites} noites${x.t >= atual ? "<br>(em andamento)" : ""}"/>`;
      s += `<text x="${bx + w / 2}" y="${y(x.noites) - 6}" text-anchor="middle" style="fill:var(--txt-2)">${x.n}</text>`;
      s += `<text x="${bx + w / 2}" y="${H - 8}" text-anchor="middle">${x.t.slice(0, 2)}</text>`;
    });
    $("#g-temporadas").innerHTML = `<svg viewBox="0 0 ${W} ${H}"><defs><linearGradient id="gOuro2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1E2B8"/><stop offset="1" stop-color="#9A7638"/></linearGradient><linearGradient id="gAgua" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FE8F0"/><stop offset="1" stop-color="#22307A"/></linearGradient></defs>${s}</svg>
      <div class="leg-g"><span><i style="background:linear-gradient(#F1E2B8,#9A7638)"></i>Noites reservadas (número de reservas acima)</span><span><i style="background:linear-gradient(#8FE8F0,#22307A)"></i>Temporada atual</span></div>`;

    // canais por temporada (100%)
    const top = contarCanais(M.reservas).filter(([n]) => n !== "Não informado").slice(0, 6).map(([n]) => n);
    const cor = (n) => (top.includes(n) ? CORES[top.indexOf(n)] : COR_OUTROS);
    const W2 = 420, H2 = 260, pad2 = { l: 34, r: 4, t: 10, b: 26 };
    const bw2 = (W2 - pad2.l - pad2.r) / porT.length;
    const y2 = (p) => pad2.t + (1 - p) * (H2 - pad2.t - pad2.b);
    let s2 = "";
    [0, .5, 1].forEach((p) => { s2 += `<line class="eixo" x1="${pad2.l}" x2="${W2 - pad2.r}" y1="${y2(p)}" y2="${y2(p)}"/><text x="${pad2.l - 6}" y="${y2(p) + 4}" text-anchor="end">${p * 100}%</text>`; });
    porT.forEach((x, i) => {
      const cont = new Map();
      for (const r of x.rs) { const k = !r.canal ? null : top.includes(r.canal) ? r.canal : "Outros"; if (k) cont.set(k, (cont.get(k) || 0) + 1); }
      const tot = [...cont.values()].reduce((a, b) => a + b, 0) || 1;
      let acc = 0;
      const bx = pad2.l + i * bw2 + bw2 * 0.14, w = bw2 * 0.72;
      [...top, "Outros"].forEach((k) => {
        const v = cont.get(k) || 0; if (!v) return;
        const p0 = acc / tot, p1 = (acc + v) / tot; acc += v;
        s2 += `<rect class="barra-g" style="animation-delay:${i * 50}ms" x="${bx}" y="${y2(p1)}" width="${w}" height="${y2(p0) - y2(p1)}" fill="${cor(k)}" data-dica="<b>${rotTemp(x.t)} · ${esc(k)}</b><br>${v} de ${tot} reservas (${Math.round(v / tot * 100)}%)"/>`;
      });
      s2 += `<text x="${bx + w / 2}" y="${H2 - 8}" text-anchor="middle">${x.t.slice(0, 2)}</text>`;
    });
    $("#g-canais-anos").innerHTML = `<svg viewBox="0 0 ${W2} ${H2}">${s2}</svg><div class="leg-g">${[...top, "Outros"].map((n) => `<span><i style="background:${cor(n)}"></i>${esc(n)}</span>`).join("")}</div>`;

    // mapa de calor
    const ordem = [7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6];
    let h = `<table><thead><tr><th>Temporada</th>${ordem.map((m) => `<th>${MES3[m - 1]}</th>`).join("")}<th>Ano</th></tr></thead><tbody>`;
    for (const t of temps) {
      const a = 2000 + +t.slice(0, 2);
      let linha = "", oc = 0, tot = 0;
      for (const m of ordem) {
        const y = m >= 7 ? a : a + 1;
        const ini = `${y}-${String(m).padStart(2, "0")}-01`;
        const dias = new Date(Date.UTC(y, m, 0)).getUTCDate();
        const o = ocupadas(ini, soma(ini, dias));
        oc += o; tot += dias;
        const p = o / dias;
        const bg = p === 0 ? "rgba(255,255,255,.035)" : misturar(p);
        linha += `<td style="background:${bg};${p > .55 ? "" : ""}" data-dica="<b>${MESES[m - 1]} ${y}</b><br>${o} de ${dias} noites · ${Math.round(p * 100)}%">${Math.round(p * 100)}%</td>`;
      }
      h += `<tr><th>${rotTemp(t)}</th>${linha}<th style="color:var(--ouro-claro)">${Math.round(oc / tot * 100)}%</th></tr>`;
    }
    $("#g-calor").innerHTML = h + "</tbody></table>";

    const av = CASA.avisos || [];
    $("#n-avisos").textContent = av.length ? `${av.length} ajustes automáticos` : "nenhum ajuste";
    $("#avisos").innerHTML = av.map((a) => `<li>${esc(a)}</li>`).join("");
  }

  // ---------- detalhes (modal)
  function abrirReserva(id) {
    const r = M.porId.get(id); if (!r) return;
    const cli = (M.clientes || []).find((c) => c.reservas.includes(r));
    $("#modal-corpo").innerHTML = `<p class="sobretitulo">${r.entrada <= HOJE && HOJE < r.saida ? "Hospedado agora" : r.entrada > HOJE ? "Reserva futura" : "Estada concluída"} · temporada ${rotTemp(r.temp)}</p>
      <h3>${esc(r.nome)}</h3>
      <div class="etiquetas">${etiquetas(r)}</div>
      <dl>
        <dt>Entrada</dt><dd>${SEM[dsem(r.entrada)]}, ${dma(r.entrada)}${r.hora_entrada ? " às " + esc(r.hora_entrada) : ""}</dd>
        <dt>Saída</dt><dd>${SEM[dsem(r.saida)]}, ${dma(r.saida)}${r.hora_saida ? " às " + esc(r.hora_saida) : ""}</dd>
        <dt>Noites</dt><dd>${r.noites}</dd>
        <dt>Contato</dt><dd>${r.telefone ? `<a href="${wa(r.telefone)}" target="_blank" rel="noopener" style="color:var(--agua)">${fmtTel(r.telefone)}</a>` : esc(r.pais || "—")}</dd>
        <dt>Caução</dt><dd>${R(r.caucao)}</dd>
        <dt>Saldo</dt><dd>${r.pendente === 0 ? "quitado" : R(r.pendente)}</dd>
        <dt>${r.valor != null ? "Contrato" : "Estimado"}</dt><dd>${r.valor != null ? `${R(r.valor)}${r.padrao != null && Math.round(r.padrao) !== Math.round(r.valor) ? ` <span style="color:var(--txt-3)">(padrão ${R(r.padrao)}, ${r.valor < r.padrao ? "desconto" : "acréscimo"} de ${R(Math.abs(r.valor - r.padrao))})</span>` : ` <span style="color:var(--txt-3)">(igual ao padrão)</span>`}` : r.padrao != null ? `${R(r.padrao)} <span style="color:var(--txt-3)">(${R(r.diarias)} em diárias + taxas, pela tabela)</span>` : "sem tarifa para essas datas"}</dd>
        ${r.obs ? `<dt>Observações</dt><dd>${esc(r.obs)}</dd>` : ""}
        ${cli && cli.n > 1 ? `<dt>Histórico</dt><dd>${cli.n} estadas: ${cli.reservas.map((x) => dma(x.entrada)).join(", ")}</dd>` : ""}
        <dt>Origem</dt><dd>${esc(ORIGENS[r.origem] || r.origem || "—")}</dd>
      </dl>
      <div class="acoes-modal">
        <button class="btn-vidro mini" type="button" data-editar="${r.id}">Editar</button>
        ${r.origem !== "airbnb" ? `<button class="btn-vidro mini perigo" type="button" data-cancelar="${r.id}">Cancelar reserva</button>` : `<span class="nota-modal">Datas e cancelamento são feitos no Airbnb.</span>`}
      </div>`;
    $("#modal").showModal();
  }
  $("#modal").addEventListener("click", async (e) => {
    if (e.target.matches("[data-fechar]") || e.target === $("#modal")) return $("#modal").close();
    const ed = e.target.closest("[data-editar]");
    if (ed) return abrirFormulario(M.porId.get(+ed.dataset.editar));
    const cn = e.target.closest("[data-cancelar]");
    if (cn) {
      const r = M.porId.get(+cn.dataset.cancelar);
      if (cn.dataset.confirmar !== "1") { cn.dataset.confirmar = "1"; cn.textContent = "Confirmar cancelamento"; return; }
      try { await api("cancelar", { id: r.id }); $("#modal").close(); await recarregar(`Reserva de ${r.nome.split(" ")[0]} cancelada`); }
      catch (err) { toast(err.message); }
    }
  });
  document.addEventListener("click", (e) => {
    const livre = e.target.closest("#cal .d[data-d]");
    if (livre && livre.dataset.r === "" && !livre.classList.contains("vazio") && livre.dataset.d >= HOJE) {
      const t = M.tarifa(livre.dataset.d);
      return abrirFormulario(null, livre.dataset.d, soma(livre.dataset.d, t ? t.p.minimo : 2));
    }
    const ir = e.target.closest("[data-ir]");
    if (ir) { e.preventDefault(); escolherCasa(ir.dataset.ir); scrollTo({ top: 0 }); return; }
    const rsv = e.target.closest("[data-reservar]");
    if (rsv) { contexto(rsv.dataset.reservar); return abrirFormulario(null, rsv.dataset.e || undefined, rsv.dataset.s || undefined); }
    const el = e.target.closest("[data-r]");
    if (!el || el.dataset.r === "" || e.target.closest("a")) return;
    if (el.dataset.casa) contexto(el.dataset.casa);
    if (el.closest("#app")) abrirReserva(+el.dataset.r);
  });
  $("#nova-reserva").addEventListener("click", () => abrirFormulario(null));

  // ---------- todas as casas
  const ocupM = (m, a, b) => { let n = 0; for (let d = a; d < b; d = soma(d, 1)) if (m.noite.has(d)) n++; return n; };
  const casasFiltradas = () => DADOS.casas.filter((c) => !est.gFiltro || est.gFiltro.has(c.slug));
  function resumoCasa(c) {
    const m = medidas(c), t = temporadaDe(HOJE);
    const rsTemp = m.reservas.filter((r) => r.temp === t);
    const agora = m.reservas.find((r) => r.entrada <= HOJE && HOJE < r.saida);
    const prox = m.reservas.find((r) => r.entrada > HOJE);
    let livreAte = null;
    if (!agora) livreAte = prox ? prox.entrada : null;
    return {
      c, m, agora, prox, livreAte,
      oc90: ocupM(m, HOJE, soma(HOJE, 90)) / 90 * 100,
      receita: rsTemp.reduce((a, r) => a + (r.estimado || 0), 0),
      semTarifa: rsTemp.filter((r) => r.estimado == null).length,
      saldo: m.reservas.filter((r) => r.saida >= HOJE).reduce((a, r) => a + (r.pendente || 0), 0),
      futuras: m.reservas.filter((r) => r.entrada >= HOJE).length,
    };
  }
  function renderGeral() {
    est.gIni ||= HOJE;
    if (!est.gDatas) { const f = proxFds(); est.gDatas = f; }
    const todas = DADOS.casas, cs = casasFiltradas(), rs = cs.map(resumoCasa);
    $("#g-fotos").innerHTML = todas.filter((c) => c.foto).map((c) => `<img src="${esc(c.foto)}" alt="">`).join("");
    const nRes = todas.reduce((a, c) => a + c.reservas.length, 0);
    $("#g-sub").textContent = `${plural(todas.length, "casa")} · ${plural(nRes, "reserva")} no histórico. Hoje é ${SEM[dsem(HOJE)]}, ${dma(HOJE)}.`;
    $("#g-filtro").innerHTML = todas.map((c) => `<button type="button" class="chip ${!est.gFiltro || est.gFiltro.has(c.slug) ? "ativo" : ""}" data-filtro="${esc(c.slug)}" style="--cor:${corCasa(c.slug)}"><i></i>${esc(curto(c.nome))}</button>`).join("") +
      `<a class="chip link" href="#g-casas">Ver detalhes ↓</a>`;
    const t = temporadaDe(HOJE);
    const ocupados = rs.filter((x) => x.agora).length;
    const chegam7 = rs.reduce((a, x) => a + x.m.reservas.filter((r) => r.entrada >= HOJE && r.entrada <= soma(HOJE, 7)).length, 0);
    const oc = rs.length ? rs.reduce((a, x) => a + x.oc90, 0) / rs.length : 0;
    $("#g-kpis").innerHTML = [
      kpi({ rot: "Ocupação 90 dias", valor: oc, fmt: "%", barra: oc, sub: `média de ${plural(rs.length, "casa")}` }),
      kpi({ rot: "Com hóspedes agora", valor: ocupados, sub: `de ${plural(rs.length, "casa")} · ${plural(chegam7, "chegada")} nos próximos 7 dias` }),
      kpi({ rot: `Receita ${rotTemp(t)}`, valor: rs.reduce((a, x) => a + x.receita, 0), fmt: "R", sub: "estimada pela tabela de tarifas" }),
      kpi({ rot: "Saldo a receber", valor: rs.reduce((a, x) => a + x.saldo, 0), fmt: "R", sub: "estadas que ainda não terminaram" }),
      kpi({ rot: "Reservas futuras", valor: rs.reduce((a, x) => a + x.futuras, 0), sub: rs.map((x) => `${esc(curto(x.c.nome))} ${x.futuras}`).join(" · ") }),
    ].join("");
    $("#g-lista").innerHTML = rs.map((x) => {
      const st = x.agora ? `<span class="status ocupada">Com hóspedes · sai ${dm(x.agora.saida)}</span>` : `<span class="status livre">Livre${x.livreAte ? ` até ${dm(x.livreAte)}` : ""}</span>`;
      return `<article class="cartao-casa vidro brilho" style="--cor:${corCasa(x.c.slug)}">
        <a class="cc-foto" href="/painel/${esc(x.c.slug)}/" data-ir="${esc(x.c.slug)}">${x.c.foto ? `<img src="${esc(x.c.foto)}" alt="" loading="lazy">` : ""}${st}</a>
        <div class="cc-corpo">
          <p class="sobretitulo">${esc(x.c.local || "")}</p>
          <h3>${esc(x.c.nome)}</h3>
          <dl class="cc-dados">
            <div><dt>Ocupação 90 dias</dt><dd>${Math.round(x.oc90)}%</dd><div class="barrinha"><i data-w="${Math.min(100, x.oc90)}"></i></div></div>
            <div><dt>Próxima chegada</dt><dd>${x.prox ? `${dm(x.prox.entrada)} <small>${esc(x.prox.nome.split(" ")[0])}</small>` : "—"}</dd></div>
            <div><dt>Receita ${rotTemp(t)}</dt><dd>${Rk(x.receita)}</dd></div>
            <div><dt>Saldo a receber</dt><dd>${Rk(x.saldo)}</dd></div>
          </dl>
          <div class="cc-acoes">
            <a class="btn btn-ouro mini-ouro" href="/painel/${esc(x.c.slug)}/" data-ir="${esc(x.c.slug)}"><span>Abrir painel</span></a>
            <button class="btn-vidro mini" type="button" data-reservar="${esc(x.c.slug)}">+ Reservar</button>
            <a class="btn-vidro mini" href="/casas/${esc(x.c.slug)}" target="_blank" rel="noopener">Página no site ↗</a>
          </div>
        </div>
      </article>`;
    }).join("") || `<p class="vazio-msg">Nenhuma casa selecionada no filtro.</p>`;
    renderDisp(); renderGantt(); renderGChegadas(); renderGFin();
    $("#gerado").textContent = `atualizado em ${new Date(DADOS.gerado_em).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}`;
    animarNumeros(); revelar();
  }
  function proxFds() { let d = HOJE; while (dsem(d) !== 5) d = soma(d, 1); return { e: d, s: soma(d, 2) }; }
  function renderDisp() {
    const f = $("#g-datas"), { e, s } = est.gDatas;
    f.entrada.value = e; f.saida.value = s;
    const box = $("#g-disp-lista");
    if (!e || !s || s <= e) { box.innerHTML = `<p class="vazio-msg">Escolha uma saída depois da entrada.</p>`; return; }
    const n = dif(e, s);
    box.innerHTML = casasFiltradas().map((c) => {
      const m = medidas(c), conf = new Map();
      let total = 0, falta = false, minimo = 0;
      for (let d = e; d < s; d = soma(d, 1)) {
        const o = m.noite.get(d); if (o) conf.set(o.id, o);
        const t = m.tarifa(d); if (t) { total += t.valor; minimo = Math.max(minimo, t.p.minimo || 0); } else falta = true;
      }
      const taxas = m.taxasDe(e, false);
      const livre = !conf.size;
      return `<article class="disp-item vidro ${livre ? "ok" : "nao"}" style="--cor:${corCasa(c.slug)}">
        <div><h3>${esc(c.nome)}</h3>
        ${livre ? `<p class="status livre">Livre nas ${plural(n, "noite")}</p>` : `<p class="status ocupada">Ocupada</p>`}
        ${livre ? `<p>${falta ? "Sem tarifa cadastrada para parte das datas" : `${R(total)} em diárias + ${R(taxas)} de limpeza = <b>${R(total + taxas)}</b>`}${minimo && n < minimo ? `<br><span class="etq ouro">mínimo de ${minimo} noites no período</span>` : ""}</p>`
          : `<p>${[...conf.values()].map((o) => `<span class="lnk" data-r="${o.id}" data-casa="${esc(c.slug)}">${esc(o.nome)} · ${dm(o.entrada)} a ${dm(o.saida)}</span>`).join("<br>")}</p>`}</div>
        ${livre ? `<button class="btn btn-ouro mini-ouro" type="button" data-reservar="${esc(c.slug)}" data-e="${e}" data-s="${s}"><span>Reservar</span></button>` : ""}
      </article>`;
    }).join("");
  }
  $("#g-datas").addEventListener("input", (ev) => { const f = ev.currentTarget; est.gDatas = { e: f.entrada.value, s: f.saida.value }; if (f.entrada.value && (!f.saida.value || f.saida.value <= f.entrada.value)) { est.gDatas.s = soma(f.entrada.value, 2); } renderDisp(); });
  $("#g-atalhos").addEventListener("click", (ev) => {
    const b = ev.target.closest("button"); if (!b) return;
    const y = +HOJE.slice(0, 4), a = b.dataset.a;
    if (a === "fds") est.gDatas = proxFds();
    if (a === "ano") { const ano = HOJE > `${y}-12-31` ? y + 1 : y; est.gDatas = { e: `${ano}-12-28`, s: `${ano + 1}-01-02` }; }
    if (a === "carnaval") { const ano = HOJE.slice(5) > "03-05" ? y + 1 : y; const p = pascoa(ano); est.gDatas = { e: soma(p, -51), s: soma(p, -46) }; }
    renderDisp();
  });
  function pascoa(y) { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return `${y}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`; }
  function renderGantt() {
    const ini = est.gIni, n = est.gN, fim = soma(ini, n), cs = casasFiltradas();
    $("#g-linha-sub").textContent = `${dma(ini)} a ${dma(soma(fim, -1))} · clique numa reserva para ver os detalhes`;
    const pct = (d) => (dif(ini, d) / n) * 100;
    let meses = "", d = ini;
    while (d < fim) { const prox = soma(`${d.slice(0, 7)}-01`, 32).slice(0, 7) + "-01"; const ate = prox < fim ? prox : fim; meses += `<span style="left:${pct(d)}%;width:${pct(ate) - pct(d)}%">${MESES[+d.slice(5, 7) - 1]}${pct(ate) - pct(d) > 12 ? " " + d.slice(0, 4) : ""}</span>`; d = ate; }
    let fds = "";
    for (let x = ini; x < fim; x = soma(x, 1)) if (dsem(x) === 5 || dsem(x) === 6) fds += `<i style="left:${pct(x)}%;width:${100 / n}%"></i>`;
    const hoje = HOJE >= ini && HOJE < fim ? `<b class="g-hoje" style="left:${pct(HOJE)}%"></b>` : "";
    const linhas = cs.map((c) => {
      const m = medidas(c);
      const barras = m.reservas.filter((r) => r.saida > ini && r.entrada < fim).map((r) => {
        const a = r.entrada < ini ? ini : r.entrada, b = r.saida > fim ? fim : r.saida, w = pct(b) - pct(a);
        return `<span class="g-barra ${r.origem === "airbnb" ? "abnb" : ""}" data-r="${r.id}" data-casa="${esc(c.slug)}" style="left:${pct(a)}%;width:${w}%" title="${esc(r.nome)} · ${dm(r.entrada)} a ${dm(r.saida)}">${w > 6 ? esc(r.nome.split(" ")[0]) : ""}</span>`;
      }).join("");
      const oc = Math.round(ocupM(m, ini, fim) / n * 100);
      return `<div class="g-linha" style="--cor:${corCasa(c.slug)}"><a class="g-nome" href="/painel/${esc(c.slug)}/" data-ir="${esc(c.slug)}">${esc(curto(c.nome))}<small>${oc}%</small></a><div class="g-trilho">${fds}${barras}${hoje}</div></div>`;
    }).join("");
    $("#g-gantt").innerHTML = `<div class="g-linha g-cab"><span></span><div class="g-meses">${meses}</div></div>${linhas}`;
  }
  $("#g-janela").addEventListener("click", (e) => { const b = e.target.closest("button"); if (!b) return; est.gN = +b.dataset.n; $$("#g-janela button").forEach((x) => x.classList.toggle("ativo", x === b)); renderGantt(); });
  $("#g-ant").addEventListener("click", () => { est.gIni = soma(est.gIni, -Math.round(est.gN / 2)); renderGantt(); });
  $("#g-prox").addEventListener("click", () => { est.gIni = soma(est.gIni, Math.round(est.gN / 2)); renderGantt(); });
  $("#g-hoje").addEventListener("click", () => { est.gIni = HOJE; renderGantt(); });
  $("#g-filtro").addEventListener("click", (e) => {
    const b = e.target.closest("[data-filtro]"); if (!b) return;
    const todos = DADOS.casas.map((c) => c.slug);
    const f = new Set(est.gFiltro || todos);
    f.has(b.dataset.filtro) ? f.delete(b.dataset.filtro) : f.add(b.dataset.filtro);
    est.gFiltro = f.size === todos.length ? null : f.size ? f : new Set([b.dataset.filtro]);
    renderGeral();
  });
  function renderGChegadas() {
    const lista = casasFiltradas().flatMap((c) => medidas(c).reservas.filter((r) => r.saida > HOJE).map((r) => [c, r])).sort((a, b) => (a[1].entrada < b[1].entrada ? -1 : 1)).slice(0, innerWidth < 700 ? 4 : 8);
    $("#g-chegadas-lista").innerHTML = lista.length ? lista.map(([c, r]) => {
      const n = dif(HOJE, r.entrada), agora = n <= 0;
      return `<article class="chegada vidro brilho" data-r="${r.id}" data-casa="${esc(c.slug)}" style="--cor:${corCasa(c.slug)}">
        <div class="quando"><span class="dia">${dm(r.entrada)}</span><span class="falta ${agora ? "agora" : ""}">${agora ? "hospedado agora" : n === 1 ? "amanhã" : n < 60 ? `em ${n} dias` : `em ${Math.round(n / 30)} meses`}</span></div>
        <p class="casa-tag"><i></i>${esc(c.nome)}</p>
        <h3>${esc(r.nome)}</h3>
        <p>${SEM[dsem(r.entrada)]} ${r.hora_entrada ? esc(r.hora_entrada) : ""} → ${SEM[dsem(r.saida)]} ${dm(r.saida)} ${r.hora_saida ? esc(r.hora_saida) : ""} · ${plural(r.noites, "noite")}</p>
        <div class="etiquetas">${etiquetas(r)}</div>
      </article>`;
    }).join("") : `<p class="vazio-msg">Nenhuma chegada prevista.</p>`;
  }
  function renderGFin() {
    const t = temporadaDe(HOJE), ini = inicioTemporada(HOJE), rs = casasFiltradas().map(resumoCasa);
    $("#g-fin-sub").textContent = `Temporada ${rotTemp(t)} (julho a junho). Valores estimados pela tabela de tarifas de cada casa.`;
    const max = Math.max(1, ...rs.map((x) => x.receita));
    $("#g-receita").innerHTML = rs.map((x) => `<div class="bc-linha" style="--cor:${corCasa(x.c.slug)}"><span>${esc(curto(x.c.nome))}</span><div class="bc-trilho"><i data-w="${x.receita / max * 100}" class="bc-barra"></i></div><b>${Rk(x.receita)}</b></div>`).join("") +
      `<p class="cartao-sub" style="margin-top:1rem">Total: <b>${R(rs.reduce((a, x) => a + x.receita, 0))}</b>${rs.some((x) => x.semTarifa) ? ` · ${rs.reduce((a, x) => a + x.semTarifa, 0)} reservas sem tarifa ficaram fora` : ""}</p>`;
    requestAnimationFrame(() => $$("#g-receita .bc-barra").forEach((i) => (i.style.width = i.dataset.w + "%")));
    const meses = Array.from({ length: 12 }, (_, i) => soma(`${+ini.slice(0, 4) + Math.floor((6 + i) / 12)}-${String(((6 + i) % 12) + 1).padStart(2, "0")}-01`, 0));
    $("#g-ocup").innerHTML = `<thead><tr><th></th>${meses.map((m) => `<th>${MES3[+m.slice(5, 7) - 1]}</th>`).join("")}</tr></thead><tbody>${rs.map((x) => `<tr><th>${esc(curto(x.c.nome))}</th>${meses.map((m) => {
      const prox = soma(`${m.slice(0, 7)}-01`, 32).slice(0, 7) + "-01", dias = dif(m, prox), p = ocupM(x.m, m, prox) / dias;
      return `<td style="background:${misturar(p)};color:${p > .55 ? "#0B1B2B" : "inherit"}" title="${Math.round(p * 100)}%">${Math.round(p * 100)}</td>`;
    }).join("")}</tr>`).join("")}</tbody>`;
    const pend = rs.flatMap((x) => x.m.reservas.filter((r) => r.saida >= HOJE && r.pendente > 0).map((r) => [x.c, r])).sort((a, b) => (a[1].entrada < b[1].entrada ? -1 : 1));
    $("#g-pend").innerHTML = pend.length ? `<thead><tr><th>Casa</th><th>Hóspede</th><th>Estada</th><th class="num">Saldo</th></tr></thead><tbody>${pend.map(([c, r]) => `<tr data-r="${r.id}" data-casa="${esc(c.slug)}"><td><span class="ponto" style="--cor:${corCasa(c.slug)}"></span>${esc(curto(c.nome))}</td><td>${esc(r.nome)}</td><td>${dm(r.entrada)} a ${dm(r.saida)}</td><td class="num">${R(r.pendente)}</td></tr>`).join("")}</tbody><tfoot><tr><td colspan="3">Total</td><td class="num">${R(pend.reduce((a, p) => a + p[1].pendente, 0))}</td></tr></tfoot>` : `<tbody><tr><td>Nenhum saldo em aberto.</td></tr></tbody>`;
  }

  // ---------- formulário de reserva
  const ORIGENS = { painel: "Painel", planilha: "Planilha", airbnb: "Airbnb (sincronizado)", google: "Google Agenda" };
  const CANAIS_FORM = ["Cliente direto", "Instagram", "Airbnb", "Booking", "Facebook", "Site", "WhatsApp", "VRBO", "Indicação", "Outro"];
  function abrirFormulario(r, entrada, saida) {
    const novo = !r;
    r = r || { entrada: entrada || "", saida: saida || "", canal: "Cliente direto", roupas: false };
    const airbnb = r.origem === "airbnb";
    const v = (k) => esc(r[k] ?? "");
    $("#modal-corpo").innerHTML = `<p class="sobretitulo">${novo ? "Nova reserva" : "Editar reserva"} · ${esc(CASA.nome)}</p>
      <h3>${novo ? "Reservar datas" : esc(r.nome)}</h3>
      <form id="form-reserva" class="form-reserva" novalidate>
        <label class="campo largo"><span>Nome do hóspede *</span><input name="nome" required value="${v("nome")}" autocomplete="off"></label>
        <label class="campo"><span>Entrada *</span><input type="date" name="entrada" required value="${v("entrada")}" ${airbnb ? "disabled" : ""}></label>
        <label class="campo"><span>Saída *</span><input type="date" name="saida" required value="${v("saida")}" ${airbnb ? "disabled" : ""}></label>
        <label class="campo"><span>Hora de entrada</span><input name="hora_entrada" placeholder="16h" value="${v("hora_entrada")}"></label>
        <label class="campo"><span>Hora de saída</span><input name="hora_saida" placeholder="10h" value="${v("hora_saida")}"></label>
        <label class="campo"><span>Telefone</span><input name="telefone" inputmode="tel" placeholder="(47) 99999-9999" value="${esc(fmtTel(r.telefone || ""))}"></label>
        <label class="campo"><span>Pessoas</span><input type="number" min="1" name="pax" value="${v("pax")}"></label>
        <label class="campo"><span>Canal</span><select name="canal">${[...new Set([...(r.canal ? [r.canal] : []), ...CANAIS_FORM])].map((c) => `<option ${c === r.canal ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
        <label class="campo"><span>PF / PJ</span><select name="tipo"><option value="">—</option><option ${r.tipo === "PF" ? "selected" : ""}>PF</option><option ${r.tipo === "PJ" ? "selected" : ""}>PJ</option></select></label>
        <label class="campo"><span>Caução (R$)</span><input type="number" min="0" step="50" name="caucao" value="${v("caucao")}"></label>
        <label class="campo"><span>Saldo a receber (R$)</span><input type="number" min="0" step="50" name="pendente" value="${v("pendente")}"></label>
        <label class="lembrar largo"><input type="checkbox" name="roupas" ${r.roupas ? "checked" : ""}> Com roupas de cama e banho</label>
        <label class="campo largo valor-contrato"><span>Valor do contrato (R$)</span>
          <span class="linha-form"><input type="number" min="0" step="10" name="valor" inputmode="decimal" value="${r.valor != null ? r.valor : ""}">
          <button class="btn-vidro mini" type="button" id="valor-padrao">Usar padrão</button></span>
          <small id="valor-nota"></small></label>
        <label class="campo largo"><span>Observações</span><textarea name="obs" rows="2">${v("obs")}</textarea></label>
        <div class="resumo-form largo" id="resumo-form"></div>
        <div class="acoes-modal largo">
          <button class="btn btn-ouro" type="submit"><span>${novo ? "Reservar" : "Salvar"}</span></button>
          <button class="btn-vidro mini" type="button" data-fechar>Voltar</button>
        </div>
      </form>`;
    const f = $("#form-reserva");
    const resumo = () => {
      const e = f.entrada.value, s = f.saida.value, box = $("#resumo-form");
      if (!e || !s || s <= e) { box.innerHTML = e && s ? `<span class="etq alerta">A saída precisa ser depois da entrada</span>` : ""; return; }
      const n = dif(e, s);
      let total = 0, falta = false, minimo = 0, conflito = null;
      for (let d = e; d < s; d = soma(d, 1)) {
        const t = M.tarifa(d); if (t) { total += t.valor; minimo = Math.max(minimo, t.p.minimo); } else falta = true;
        const o = M.noite.get(d); if (o && o.id !== r.id && !conflito) conflito = o;
      }
      const taxas = M.taxasDe(e, f.roupas.checked);
      padrao = falta ? null : total + taxas;
      if (!manual) f.valor.value = padrao != null ? padrao : "";
      const v = f.valor.value === "" ? null : +f.valor.value;
      $("#valor-nota").innerHTML = padrao == null ? "Sem tarifa para parte das datas: informe o valor combinado."
        : !manual || v === padrao ? `Valor padrão pela tabela da casa. Altere se o contrato tiver outro valor.`
        : v == null ? `Em branco: vale o padrão de ${R(padrao)}.`
        : `Personalizado: ${v < padrao ? "desconto" : "acréscimo"} de <b>${R(Math.abs(v - padrao))}</b> sobre o padrão de ${R(padrao)}.`;
      box.innerHTML = `<b>${plural(n, "noite")}</b> · ${falta ? "sem tarifa cadastrada para parte das datas" : `padrão: ${R(total)} em diárias + ${R(taxas)} de taxas = <b>${R(total + taxas)}</b>`}${v != null ? ` · contrato: <b>${R(v)}</b>` : ""}
        ${minimo && n < minimo ? `<br><span class="etq ouro">Abaixo da estada mínima de ${minimo} noites para o período</span>` : ""}
        ${conflito ? `<br><span class="etq alerta">Conflito com ${esc(conflito.nome)} (${dm(conflito.entrada)} a ${dm(conflito.saida)})</span>` : ""}`;
      f.querySelector("[type=submit]").disabled = !!conflito;
    };
    let padrao = null, manual = r.valor != null;
    f.addEventListener("input", (ev) => { if (ev.target.name === "valor") manual = true; resumo(); });
    f.addEventListener("change", (ev) => { if (ev.target.name === "roupas") resumo(); });
    $("#valor-padrao").addEventListener("click", () => { manual = false; resumo(); });
    resumo();
    f.addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const dados = Object.fromEntries(new FormData(f));
      dados.roupas = f.roupas.checked;
      dados.valor = f.valor.value === "" ? null : +f.valor.value;
      if (airbnb) { delete dados.entrada; delete dados.saida; }
      const btn = f.querySelector("[type=submit]"); btn.disabled = true;
      try {
        await api("salvar", { casa: CASA.slug, id: r.id, reserva: dados });
        $("#modal").close();
        await recarregar(novo ? `Reserva de ${dados.nome.split(" ")[0]} criada` : "Reserva atualizada");
      } catch (err) {
        const c = err.dados && err.dados.conflitos;
        $("#resumo-form").innerHTML = `<span class="etq alerta">${esc(err.message)}${c ? " " + c.map((x) => `${esc(x.nome)} (${dm(x.entrada)} a ${dm(x.saida)})`).join(", ") : ""}</span>`;
        btn.disabled = false;
      }
    });
    if (!$("#modal").open) $("#modal").showModal();
    setTimeout(() => f.nome.focus(), 50);
  }

  // ---------- sincronização
  const ha = (iso) => { if (!iso) return "nunca"; const m = Math.round((Date.now() - new Date(iso)) / 60000); return m < 1 ? "agora" : m < 60 ? `há ${m} min` : m < 1440 ? `há ${Math.round(m / 60)} h` : `há ${Math.round(m / 1440)} dias`; };
  function renderSync() {
    const s = CASA.sync || {}, a = s.airbnb || {}, g = s.google;
    const conf = (a.conflitos || []);
    const stA = !s.tem_link_airbnb ? `<span class="etq">Airbnb não conectado</span>` : a.status === "erro" ? `<span class="etq alerta">Airbnb: falha na leitura ${ha(a.em)}</span>` : `<span class="etq agua">Airbnb sincronizado ${ha(a.ok_em || a.em)}</span>`;
    const stG = g ? `<span class="etq agua">Google Agenda ${ha(g.em)}</span>` : `<span class="etq">Google Agenda não conectado</span>`;
    $("#sync").innerHTML = `${stA}${stG}${conf.length ? `<span class="etq alerta">${plural(conf.length, "conflito")} com o Airbnb</span>` : ""}
      <button class="btn-vidro mini" type="button" id="sync-agora">Sincronizar agora</button>
      <button class="btn-vidro mini" type="button" id="sync-config">Conexões</button>
      <button class="btn-vidro mini" type="button" id="valores-config">Valores padrão</button>`;
  }
  document.addEventListener("click", async (e) => {
    if (e.target.closest("#sync-agora")) {
      const b = e.target.closest("#sync-agora"); b.disabled = true; b.textContent = "Sincronizando…";
      try { await api("sincronizar", {}); await recarregar("Calendários sincronizados"); } catch (err) { toast(err.message); b.disabled = false; }
    }
    if (e.target.closest("#sync-config")) abrirConexoes();
    if (e.target.closest("#valores-config")) abrirValores();
  });
  function abrirValores() {
    const tf = CASA.tarifas || {}, tx = tf.taxas || {}, pad = tf.padrao || {};
    const per = (tf.periodos || []).map((p, i) => ({ ...p, i })).filter((p) => p.fim >= HOJE);
    const n = (v) => (v == null ? "" : v);
    $("#modal-corpo").innerHTML = `<p class="sobretitulo">Valores padrão · ${esc(CASA.nome)}</p><h3>Tabela da casa</h3>
      <p class="cartao-sub">Estes valores calculam o padrão de cada reserva. Cada contrato pode ter o próprio valor no formulário da reserva; contratos já com valor próprio não mudam.</p>
      <form id="form-valores" class="form-reserva" novalidate>
        <label class="campo"><span>Limpeza (R$)</span><input type="number" min="0" step="10" name="limpeza" value="${n(tx.limpeza)}"></label>
        <label class="campo"><span>Roupas de cama e banho (R$)</span><input type="number" min="0" step="10" name="roupas" value="${n(tx.roupas)}"></label>
        <label class="campo"><span>Diária fora da tabela, semana (R$)</span><input type="number" min="0" step="10" name="pad_semana" value="${n(pad.semana)}" placeholder="sem valor"></label>
        <label class="campo"><span>Diária fora da tabela, sex e sáb (R$)</span><input type="number" min="0" step="10" name="pad_fds" value="${n(pad.fds)}" placeholder="sem valor"></label>
        <div class="largo tabela-rolagem"><table class="tabela-valores"><thead><tr><th>Período</th><th class="num">Semana</th><th class="num">Sex e sáb</th><th class="num">Mín. noites</th></tr></thead><tbody>
          ${per.length ? per.map((p) => `<tr data-i="${p.i}"><td>${esc(p.nome || "—")}<small>${dm(p.inicio)} a ${dm(p.fim)}</small></td>
            <td><input type="number" min="0" step="10" name="semana" value="${n(p.semana)}"></td><td><input type="number" min="0" step="10" name="fds" value="${n(p.fds)}"></td><td><input type="number" min="0" step="1" name="minimo" value="${n(p.minimo)}"></td></tr>`).join("") : `<tr><td colspan="4">Sem períodos vigentes na tabela.</td></tr>`}
        </tbody></table></div>
        <div class="acoes-modal largo"><button class="btn btn-ouro" type="submit"><span>Salvar valores</span></button><button class="btn-vidro mini" type="button" data-fechar>Voltar</button><span class="nota-modal" id="val-msg"></span></div>
      </form>`;
    if (!$("#modal").open) $("#modal").showModal();
    $("#form-valores").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target, b = f.querySelector("[type=submit]"), periodos = {};
      f.querySelectorAll("tr[data-i]").forEach((tr) => { periodos[tr.dataset.i] = { semana: tr.querySelector("[name=semana]").value, fds: tr.querySelector("[name=fds]").value, minimo: tr.querySelector("[name=minimo]").value }; });
      b.disabled = true;
      try {
        await api("valores", { casa: CASA.slug, taxas: { limpeza: f.limpeza.value, roupas: f.roupas.value }, padrao: { semana: f.pad_semana.value, fds: f.pad_fds.value }, periodos });
        $("#modal").close(); await recarregar("Valores padrão atualizados");
      } catch (err) { $("#val-msg").textContent = err.message; b.disabled = false; }
    });
  }
  function abrirConexoes() {
    const s = CASA.sync || {};
    $("#modal-corpo").innerHTML = `<p class="sobretitulo">Conexões · ${esc(CASA.nome)}</p><h3>Calendários sincronizados</h3>
      <div class="conexao">
        <h4>1. Airbnb → painel</h4>
        <p>No Airbnb: Agenda › Disponibilidade › Conectar calendários › Exportar calendário. Cole o link aqui:</p>
        <form id="form-airbnb" class="linha-form"><input name="url" placeholder="https://www.airbnb.com.br/calendar/ical/..." value="">
        <button class="btn-vidro mini" type="submit">${s.tem_link_airbnb ? "Trocar link" : "Conectar"}</button></form>
        ${s.tem_link_airbnb ? `<p class="nota-modal">Conectado. O painel lê o Airbnb a cada 10 minutos de uso e a cada sincronização do Google.</p>` : ""}
      </div>
      <div class="conexao">
        <h4>2. Painel → Airbnb</h4>
        <p>No Airbnb: Conectar calendários › Importar calendário, com este link (só mostra "Reservado", sem dados de hóspedes):</p>
        <div class="linha-form"><input readonly value="${esc(s.ical?.url || "")}"><button class="btn-vidro mini" type="button" data-copiar="${esc(s.ical?.url || "")}">Copiar</button></div>
      </div>
      <div class="conexao">
        <h4>3. Google Agenda (nos dois sentidos)</h4>
        <p>Funciona por um script que roda na sua conta Google a cada 5 minutos. Para instalar: abra <a href="https://script.google.com/home/projects/create" target="_blank" rel="noopener">script.google.com</a>, apague o conteúdo, cole o script copiado aqui, escolha a função <b>instalar</b> e clique em Executar. Ele cria uma agenda "Vivamariscal · ${esc(CASA.nome)}".</p>
        <div class="linha-form"><button class="btn-vidro mini" type="button" id="copiar-script">Copiar script do Google Agenda</button></div>
        <p class="nota-modal">${s.google ? `Última sincronização: ${ha(s.google.em)}.` : "Ainda não instalado."} O script leva uma chave secreta; não compartilhe.</p>
      </div>
      <div class="conexao">
        <h4>4. Importar casas das planilhas</h4>
        <p>Para incluir casas novas: escolha o arquivo <b>dados.enc</b> preparado para o painel e confirme com a senha do painel. Casas que já têm reservas não são alteradas.</p>
        <form id="form-importar" class="form-reserva">
          <label class="campo largo"><span>Arquivo</span><input type="file" name="arquivo" accept=".enc,application/json" required></label>
          <label class="campo largo"><span>Senha do painel</span><input type="password" name="senha" autocomplete="current-password" required></label>
          <div class="acoes-modal largo"><button class="btn-vidro mini" type="submit">Importar</button><span class="nota-modal" id="imp-msg"></span></div>
        </form>
      </div>`;
    if (!$("#modal").open) $("#modal").showModal();
    $("#copiar-script").addEventListener("click", async () => {
      try {
        const txt = (await (await fetch("/painel/google-agenda.gs?v=3", { cache: "no-store" })).text()).replace("COLE_AQUI_O_LINK_DO_PAINEL", s.google_url || "");
        await navigator.clipboard.writeText(txt); toast("Script copiado");
      } catch { toast("Não foi possível copiar"); }
    });
    $("#form-importar").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      const f = ev.target, msg = $("#imp-msg"), b = f.querySelector("button");
      b.disabled = true; msg.textContent = "Importando…";
      try {
        const r = await api("importar", { arquivo: await f.arquivo.files[0].text(), senha: f.senha.value });
        f.senha.value = "";
        if (!r.importadas.length) { msg.textContent = "Nenhuma casa nova no arquivo."; b.disabled = false; return; }
        $("#modal").close();
        est.modo = "geral";
        await recarregar(`${r.importadas.join(" e ")} ${r.importadas.length > 1 ? "importadas" : "importada"}`);
      } catch (err) { msg.textContent = err.message; b.disabled = false; f.senha.value = ""; }
    });
    $("#form-airbnb").addEventListener("submit", async (ev) => {
      ev.preventDefault();
      try { await api("link_airbnb", { casa: CASA.slug, url: ev.target.url.value }); $("#modal").close(); await recarregar("Airbnb conectado"); }
      catch (err) { toast(err.message); }
    });
  }
  document.addEventListener("click", async (e) => {
    const c = e.target.closest("[data-copiar]"); if (!c) return;
    try { await navigator.clipboard.writeText(c.dataset.copiar); toast("Link copiado"); } catch { toast("Não foi possível copiar"); }
  });

  // ---------- dicas
  const dica = $("#dica");
  document.addEventListener("pointerover", (e) => {
    const el = e.target.closest("[data-dica], .d[data-d]");
    if (!el || el.classList.contains("vazio")) { dica.hidden = true; return; }
    let h = el.dataset.dica;
    if (!h) {
      const d = el.dataset.d, r = M.noite.get(d), s = M.saida.get(d), t = M.tarifa(d);
      const dt = `${SEM[dsem(d)]}, ${dma(d)}`;
      if (r) h = `<b>${esc(r.nome)}</b><br>${dt} · ${dm(r.entrada)} → ${dm(r.saida)}${r.pax ? ` · ${r.pax} pessoas` : ""}${s && s !== r ? `<br>sai ${esc(s.nome)} pela manhã` : ""}`;
      else if (s) h = `<b>Livre a partir de ${esc(s.hora_saida || "hoje")}</b><br>${dt} · sai ${esc(s.nome)}${t ? `<br>${esc(t.p.nome)} · ${R(t.valor)}/noite` : ""}`;
      else h = `<b>Livre</b><br>${dt}${t ? `<br>${esc(t.p.nome)} · ${R(t.valor)}/noite · mín. ${t.p.minimo}` : ""}${d >= HOJE ? "<br><i>clique para reservar</i>" : ""}`;
    }
    dica.innerHTML = h; dica.hidden = false;
    const b = el.getBoundingClientRect();
    dica.style.left = Math.min(innerWidth - 140, Math.max(140, b.left + b.width / 2)) + "px";
    dica.style.top = Math.max(70, b.top) + "px";
  });
  addEventListener("scroll", () => (dica.hidden = true), { passive: true });

  function toast(t) { const el = $("#toast"); el.textContent = t; el.classList.add("mostra"); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove("mostra"), 2400); }

  // ---------- efeitos
  const calmo = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animarNumeros() {
    $$(".kpi dd[data-valor]").forEach((el) => {
      const v = parseFloat(el.dataset.valor), f = el.dataset.fmt;
      if (calmo || Number.isNaN(v) || f.startsWith("t:")) return;
      const t0 = performance.now(), dur = 1300;
      const passo = (t) => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 4); el.textContent = formatar(v * e, f); if (p < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    });
    requestAnimationFrame(() => $$(".barrinha i").forEach((i) => (i.style.width = i.dataset.w + "%")));
  }
  let io;
  function revelar() {
    io ||= new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visto"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    $$(".kpi, .chegada, .mes, .livre, .cartao, .bloco-topo").forEach((el, i) => { if (!el.classList.contains("revelar")) { el.classList.add("revelar"); el.style.transitionDelay = `${(i % 6) * 60}ms`; } if (!el.classList.contains("visto")) io.observe(el); });
  }
  function efeitos() {
    document.addEventListener("pointermove", (e) => {
      const el = e.target.closest(".brilho"); if (!el) return;
      const b = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${e.clientX - b.left}px`); el.style.setProperty("--my", `${e.clientY - b.top}px`);
    }, { passive: true });
    const links = $$(".barra-nav a");
    const nav = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) links.forEach((a) => a.classList.toggle("ativo", a.getAttribute("href") === "#" + e.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    $$("main section[id]").forEach((s) => nav.observe(s));
  }
})();
