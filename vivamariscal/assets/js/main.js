(() => {
  const VM = window.VM || { casas: [], whats: "" };
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const porSlug = (slug) => VM.casas.find((c) => c.slug === slug) || VM.casas[0];
  const reduz = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* topo sólido ao rolar */
  const topo = $("[data-topo]");
  let ultimoY = scrollY;
  const aoRolar = () => {
    if (!topo) return;
    const y = scrollY;
    topo.classList.toggle("solido", y > 40);
    // some ao descer, volta ao subir (nunca no topo da página)
    if (Math.abs(y - ultimoY) > 6) {
      topo.classList.toggle("escondido", y > ultimoY && y > innerHeight * 0.6 && !document.body.classList.contains("menu-aberto"));
      ultimoY = y;
    }
  };
  addEventListener("scroll", aoRolar, { passive: true });
  aoRolar();
  topo && topo.addEventListener("focusin", () => topo.classList.remove("escondido"));

  /* herói da home: depois que a maré sobe, o vídeo assenta */
  const heroiHome = $(".heroi-home");
  if (heroiHome) setTimeout(() => heroiHome.classList.add("pronto"), 400);

  /* troca de estado com View Transition quando o navegador suporta */
  const transicao = (fn) => (!reduz && document.startViewTransition ? document.startViewTransition(fn) : (fn(), null));

  /* vídeos de fundo: sempre em autoplay, mudos e em loop, sem controles */
  $$("[data-video]").forEach((v) => {
    v.muted = true; v.defaultMuted = true; v.playsInline = true;
    const tocar = () => v.play().catch(() => {});
    tocar();
    v.addEventListener("pause", () => { if (!document.hidden) tocar(); });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) tocar(); });
    ["touchstart", "click", "scroll"].forEach((ev) => window.addEventListener(ev, tocar, { once: true, passive: true }));
  });

  /* filtro por praia */
  $$("[data-filtro]").forEach((b) =>
    b.addEventListener("click", () => {
      $$("[data-filtro]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      const f = b.dataset.filtro;
      const cards = $$(".bento .card");
      cards.forEach((c, i) => { c.style.viewTransitionName = `filtro-${i}`; c.classList.add("visivel"); });
      const t = transicao(() => {
      $$(".bento .card").forEach((c) => (c.hidden = f !== "todas" && c.dataset.praia !== f));
      const bento = $("[data-bento]");
      if (bento) bento.classList.toggle("filtrado", f !== "todas");
      document.dispatchEvent(new Event("vm:filtro"));
      });
      const limpar = () => cards.forEach((c) => (c.style.viewTransitionName = ""));
      t ? t.finished.finally(limpar) : limpar();
    })
  );


  /* revelação ao rolar, com atraso em cascata.
     Cards e fotos usam clip-path (o IntersectionObserver os vê como invisíveis), então são checados pela posição. */
  const reveladores = $$("[data-revela]");
  const recorte = (el) => el.matches(".card, .gal-item");
  if (reduz || !("IntersectionObserver" in window)) reveladores.forEach((el) => el.classList.add("visivel"));
  else {
    const io = new IntersectionObserver((entradas) => {
      let n = 0;
      entradas.forEach((en) => {
        if (!en.isIntersecting) return;
        en.target.style.setProperty("--atraso", `${Math.min(n++, 5) * 0.09}s`);
        en.target.classList.add("visivel");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    reveladores.filter((el) => !recorte(el)).forEach((el) => io.observe(el));

    let pendentes = reveladores.filter(recorte), agendado = false;
    const checar = () => {
      agendado = false;
      let n = 0;
      pendentes = pendentes.filter((el) => {
        if (el.hidden) return true;
        const r = el.getBoundingClientRect();
        if (r.width && r.top < innerHeight * 0.92 && r.bottom > 0 && r.left < innerWidth) {
          el.style.setProperty("--atraso", `${Math.min(n++, 5) * 0.1}s`);
          el.classList.add("visivel");
          return false;
        }
        return true;
      });
    };
    const agendar = () => { if (!agendado && pendentes.length) { agendado = true; requestAnimationFrame(checar); } };
    addEventListener("scroll", agendar, { passive: true });
    addEventListener("resize", agendar);
    document.addEventListener("vm:filtro", agendar);
    const lista = $("[data-outras-lista]");
    if (lista) lista.addEventListener("scroll", agendar, { passive: true });
    agendar();
  }

  /* contadores */
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const contaIO = "IntersectionObserver" in window && new IntersectionObserver((ens) => ens.forEach((en) => {
    if (!en.isIntersecting) return;
    contaIO.unobserve(en.target);
    const el = en.target, alvo = Number(el.dataset.conta), pre = el.dataset.prefixo || "";
    if (reduz) return;
    const t0 = performance.now(), dur = 1600;
    const passo = (t) => {
      const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 4);
      el.textContent = pre + fmt(Math.round(alvo * e));
      if (k < 1) requestAnimationFrame(passo);
    };
    requestAnimationFrame(passo);
  }), { threshold: 0.6 });
  if (contaIO) $$("[data-conta]").forEach((el) => contaIO.observe(el));

  /* paralaxe leve */
  const pTxt = $$("[data-paralaxe]"), pImg = $$("[data-paralaxe-img]");
  if (!reduz && (pTxt.length || pImg.length)) {
    let pend = false;
    const mover = () => {
      pend = false;
      const y = scrollY;
      pTxt.forEach((el) => {
        if (y < innerHeight * 1.2) {
          el.style.transform = `translateY(${y * 0.28}px)`;
          el.style.opacity = String(Math.max(0, 1 - y / (innerHeight * 0.85)));
        }
      });
      pImg.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom > 0 && r.top < innerHeight) {
          const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
          el.style.transform = `translateY(${k * -10}%)`;
        }
      });
    };
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(mover); } }, { passive: true });
    mover();
  }

  /* carrosséis com setas */
  const rolarLista = (lista, dir) => {
    const item = lista.firstElementChild;
    const passo = item ? item.getBoundingClientRect().width + 16 : lista.clientWidth * 0.8;
    lista.scrollBy({ left: dir * passo, behavior: reduz ? "auto" : "smooth" });
  };
  const avals = $("[data-avals]");
  $$("[data-aval]").forEach((b) => b.addEventListener("click", () => avals && rolarLista(avals, Number(b.dataset.aval))));
  const outras = $("[data-outras-lista]");
  $$("[data-outras]").forEach((b) => b.addEventListener("click", () => outras && rolarLista(outras, Number(b.dataset.outras))));

  /* ---------------- menu vertical: desce como uma onda */
  const menu = $("[data-menu]");
  const btnMenu = $("[data-menu-abrir]");
  if (menu && btnMenu) {
    let focoAntes = null;
    $$("li", menu).forEach((li, i) => li.style.setProperty("--i", i));
    const abrirMenu = () => {
      focoAntes = document.activeElement;
      menu.inert = false;
      menu.setAttribute("aria-hidden", "false");
      menu.classList.remove("fechando");
      menu.classList.add("aberto");
      document.body.classList.add("menu-aberto");
      btnMenu.setAttribute("aria-expanded", "true");
      $(".btn-menu-txt", btnMenu).textContent = "Fechar";
      setTimeout(() => { const l = $("[data-menu-link]", menu); l && l.focus({ preventScroll: true }); }, 500);
    };
    const fecharMenu = (devolverFoco = true) => {
      if (!menu.classList.contains("aberto")) return;
      menu.classList.remove("aberto");
      menu.classList.add("fechando");
      menu.inert = true;
      menu.setAttribute("aria-hidden", "true");
      document.body.classList.remove("menu-aberto");
      btnMenu.setAttribute("aria-expanded", "false");
      $(".btn-menu-txt", btnMenu).textContent = "Menu";
      setTimeout(() => menu.classList.remove("fechando"), 1000);
      if (devolverFoco && focoAntes) focoAntes.focus({ preventScroll: true });
    };
    btnMenu.addEventListener("click", () => (menu.classList.contains("aberto") ? fecharMenu() : abrirMenu()));
    addEventListener("keydown", (ev) => { if (ev.key === "Escape") fecharMenu(); });
    // links de âncora fecham o menu; os de outra página deixam a transição de página agir
    $$("[data-menu-link]", menu).forEach((a) => a.addEventListener("click", () => {
      if (a.getAttribute("href").includes("#")) fecharMenu(false);
    }));
    // passar o mouse numa casa mostra a foto dela no fundo do menu
    const fundo = $(".menu-fundo", menu), fImg = $("[data-menu-img]", menu);
    $$("[data-menu-casa]", menu).forEach((a) => {
      const mostrar = () => {
        if (fImg.getAttribute("src") !== a.dataset.menuCasa) {
          fundo.classList.remove("ativo");
          fImg.onload = () => fundo.classList.add("ativo");
          fImg.src = a.dataset.menuCasa;
          if (fImg.complete) fundo.classList.add("ativo");
        } else fundo.classList.add("ativo");
      };
      a.addEventListener("pointerenter", mostrar);
      a.addEventListener("focus", mostrar);
      a.addEventListener("pointerleave", () => fundo.classList.remove("ativo"));
    });
  }

  /* ---------------- trilho lateral + voltar ao topo */
  const trilho = $("[data-trilho-nav]");
  const agua = $("[data-trilho-agua]");
  const linksTrilho = $$("[data-trilho]");
  const secoes = linksTrilho.map((a) => document.getElementById(a.dataset.trilho)).filter(Boolean);
  const escuras = $$('[data-tom="escuro"]');
  const aoTopo = $("[data-ao-topo]");
  let navPend = false;
  const navegar = () => {
    navPend = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    const prog = max > 0 ? Math.min(1, scrollY / max) : 0;
    if (agua) agua.style.transform = `scaleY(${prog})`;
    if (aoTopo) {
      aoTopo.style.setProperty("--nivel", prog.toFixed(3));
      aoTopo.classList.toggle("visivel", scrollY > innerHeight * 0.7);
    }
    if (!trilho) return;
    // seção atual: a última cujo topo passou do meio da tela
    let atual = secoes[0];
    secoes.forEach((sec) => { if (sec.getBoundingClientRect().top < innerHeight * 0.45) atual = sec; });
    linksTrilho.forEach((a) => {
      const sim = atual && a.dataset.trilho === atual.id;
      a.classList.toggle("atual", sim);
      if (sim) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
    });
    // o trilho fica branco quando passa por cima de uma seção escura
    const r = trilho.getBoundingClientRect(), meio = r.top + r.height / 2;
    trilho.classList.toggle("escuro", escuras.some((el) => {
      const b = el.getBoundingClientRect();
      return b.top <= meio && b.bottom >= meio;
    }));
  };
  addEventListener("scroll", () => { if (!navPend) { navPend = true; requestAnimationFrame(navegar); } }, { passive: true });
  addEventListener("resize", navegar);
  navegar();
  if (aoTopo) aoTopo.addEventListener("click", () => {
    aoTopo.classList.add("subindo");
    scrollTo({ top: 0, behavior: reduz ? "auto" : "smooth" });
    setTimeout(() => aoTopo.classList.remove("subindo"), 1200);
    const alvo = $("#conteudo") || document.body;
    alvo.setAttribute("tabindex", "-1");
    alvo.focus({ preventScroll: true });
  });

  /* ---------------- mapa 3D de Bombinhas */
  const mapa = $("[data-mapa]");
  if (mapa) {
    const palco = $("[data-mapa-palco]", mapa), plano = $("[data-mapa-plano]", mapa);
    const lista = $(".praias");
    const pins = $$("[data-pin]", mapa), btns = $$("[data-praia-btn]");
    const selecionar = (id) => {
      const mesmo = pins.some((p) => p.dataset.pin === id && p.getAttribute("aria-pressed") === "true");
      const alvo = mesmo ? null : id;
      pins.forEach((p) => p.setAttribute("aria-pressed", String(p.dataset.pin === alvo)));
      btns.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.praiaBtn === alvo)));
      $$("[data-praia-item]").forEach((a) => a.classList.toggle("ativa", a.dataset.praiaItem === alvo));
      lista && lista.classList.toggle("tem-ativa", !!alvo);
    };
    pins.forEach((p) => p.addEventListener("click", (ev) => { ev.stopPropagation(); selecionar(p.dataset.pin); }));
    btns.forEach((b) => b.addEventListener("click", () => { selecionar(b.dataset.praiaBtn); mapa.classList.add("no-ar"); }));

    // o mapa sai da vista de cima e inclina quando aparece na tela
    if (reduz || !("IntersectionObserver" in window)) mapa.classList.add("no-ar");
    else {
      const io = new IntersectionObserver(([en]) => {
        if (en.isIntersecting) { mapa.classList.add("no-ar"); io.disconnect(); }
      }, { threshold: 0.35 });
      io.observe(mapa);
    }

    // arrastar gira (horizontal) e inclina (vertical)
    let arr = null;
    const angulo = (prop, padrao) => parseFloat(getComputedStyle(plano).getPropertyValue(prop)) || padrao;
    palco.addEventListener("pointerdown", (ev) => {
      if (ev.target.closest("[data-pin]")) return;
      arr = { x: ev.clientX, y: ev.clientY, rz: angulo("--rz", 66), rx: angulo("--rx", 54), id: ev.pointerId, moveu: false };
      plano.classList.add("livre");
    });
    addEventListener("pointermove", (ev) => {
      if (!arr || ev.pointerId !== arr.id) return;
      const dx = ev.clientX - arr.x, dy = ev.clientY - arr.y;
      if (!arr.moveu && Math.abs(dx) < 4 && Math.abs(dy) < 4) return;
      if (!arr.moveu) { arr.moveu = true; palco.classList.add("arrastando"); try { palco.setPointerCapture(arr.id); } catch (_) {} }
      plano.style.setProperty("--rz", `${arr.rz + dx * 0.35}deg`);
      plano.style.setProperty("--rx", `${Math.max(20, Math.min(68, arr.rx - dy * 0.2))}deg`);
    });
    const soltar = () => { if (!arr) return; arr = null; palco.classList.remove("arrastando"); };
    addEventListener("pointerup", soltar);
    addEventListener("pointercancel", soltar);
    // duplo clique volta ao ângulo original
    palco.addEventListener("dblclick", () => {
      plano.classList.remove("livre");
      plano.style.removeProperty("--rz");
      plano.style.removeProperty("--rx");
    });
  }

  /* ---------------- nota que enche de água */
  const notaSvg = $("[data-nota-agua]");
  if (notaSvg) {
    const nivel = $("[data-nota-nivel]", notaSvg);
    const txt = $(".nota-contorno", notaSvg);
    const ajustar = () => {
      try {
        const bb = txt.getBBox();
        notaSvg.setAttribute("viewBox", `${bb.x - 4} 0 ${bb.width + 8} 210`);
      } catch (_) {}
    };
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(ajustar);
    const encher = () => {
      const n = Number(notaSvg.dataset.nivel) || 0.9;
      const topo = 190 - n * 154; // linha de base menos a altura dos algarismos
      nivel.style.transform = `translateY(${topo - 6}px)`;
    };
    if (reduz || !("IntersectionObserver" in window)) encher();
    else {
      const io = new IntersectionObserver(([en]) => { if (en.isIntersecting) { encher(); io.disconnect(); } }, { threshold: 0.3 });
      io.observe(notaSvg);
    }
  }

  /* ---------------- ondinhas onde o cursor passa nas notas */
  if (!reduz) {
    $$(".ranking a, .aval").forEach((el) => {
      let ultimo = 0;
      el.addEventListener("pointermove", (ev) => {
        const t = performance.now();
        if (t - ultimo < 160) return;
        ultimo = t;
        const r = el.getBoundingClientRect();
        const o = document.createElement("span");
        o.className = "ondinha";
        o.style.left = `${ev.clientX - r.left}px`;
        o.style.top = `${ev.clientY - r.top}px`;
        el.appendChild(o);
        o.addEventListener("animationend", () => o.remove());
      });
    });
  }

  /* ---------------- elementos marinhos derivam com a rolagem */
  const derivas = $$("[data-deriva]");
  if (derivas.length && !reduz) {
    let pend = false;
    const derivar = () => {
      pend = false;
      derivas.forEach((el) => {
        const r = el.parentElement.getBoundingClientRect();
        if (r.bottom < -200 || r.top > innerHeight + 200) return;
        const k = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
        const v = Number(el.dataset.deriva), g = Number(el.dataset.giro);
        el.style.transform = `translateY(${k * v * 400}px) rotate(${k * g}deg)`;
      });
    };
    addEventListener("scroll", () => { if (!pend) { pend = true; requestAnimationFrame(derivar); } }, { passive: true });
    derivar();
  }

  /* ---------------- gaveta de reserva */
  const gaveta = $("[data-gaveta]");
  const veu = $("[data-veu]");
  const form = $("[data-form]");
  if (!gaveta) return;
  let ultimoFoco = null;
  gaveta.dataset.modo = "direto";

  const notas = {
    direto: "Fale direto com o Valério pelo WhatsApp, sem taxas de plataforma.",
    airbnb: "Reserve com a proteção do Airbnb. Somos Superhost, com nota 4,85.",
  };

  const hoje = new Date();
  const iso = (d) => d.toISOString().slice(0, 10);
  form.entrada.min = iso(hoje);
  form.saida.min = iso(new Date(hoje.getTime() + 864e5));

  function abrir(slug) {
    if (slug) form.casa.value = slug;
    ultimoFoco = document.activeElement;
    veu.hidden = false;
    requestAnimationFrame(() => { veu.classList.add("aberto"); gaveta.classList.add("aberta"); });
    gaveta.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    atualizar();
    setTimeout(() => $('[data-modo][aria-checked="true"]', gaveta).focus(), 60);
  }
  function fechar() {
    veu.classList.remove("aberto");
    gaveta.classList.remove("aberta");
    gaveta.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    setTimeout(() => (veu.hidden = true), 300);
    if (ultimoFoco) ultimoFoco.focus();
  }
  $$("[data-reservar]").forEach((b) => b.addEventListener("click", () => abrir(b.dataset.reservar)));
  // atalho do app / link direto: /?reservar ou #reservar abre a gaveta de reserva
  if (location.hash === "#reservar" || new URLSearchParams(location.search).has("reservar")) setTimeout(() => abrir(), 400);
  $("[data-fechar]").addEventListener("click", fechar);
  veu.addEventListener("click", fechar);
  addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && gaveta.classList.contains("aberta")) fechar();
    if (ev.key === "Tab" && gaveta.classList.contains("aberta")) {
      const foc = $$("button, input, select, textarea, a[href]", gaveta).filter((el) => el.offsetParent);
      const [ini, fim] = [foc[0], foc[foc.length - 1]];
      if (ev.shiftKey && document.activeElement === ini) { ev.preventDefault(); fim.focus(); }
      else if (!ev.shiftKey && document.activeElement === fim) { ev.preventDefault(); ini.focus(); }
    }
  });

  /* toggle Direto | Airbnb */
  const botoesModo = $$("[data-modo]", gaveta);
  function modo(m) {
    gaveta.dataset.modo = m;
    botoesModo.forEach((b) => {
      const sel = b.dataset.modo === m;
      b.setAttribute("aria-checked", String(sel));
      b.tabIndex = sel ? 0 : -1;
    });
    $("[data-nota]").textContent = notas[m];
    $("[data-erro]").textContent = "";
    atualizar();
  }
  botoesModo.forEach((b) => {
    b.addEventListener("click", () => modo(b.dataset.modo));
    b.addEventListener("keydown", (ev) => {
      if (["ArrowLeft", "ArrowRight"].includes(ev.key)) {
        ev.preventDefault();
        const m = b.dataset.modo === "direto" ? "airbnb" : "direto";
        modo(m);
        $(`[data-modo="${m}"]`, gaveta).focus();
      }
    });
  });
  modo("direto");

  function noites() {
    const a = form.entrada.value && new Date(form.entrada.value);
    const b = form.saida.value && new Date(form.saida.value);
    return a && b ? Math.round((b - a) / 864e5) : 0;
  }
  const br = (s) => s.split("-").reverse().join("/");

  function atualizar() {
    const c = porSlug(form.casa.value);
    form.hospedes.max = c.hospedes;
    if (form.entrada.value) {
      const min = new Date(new Date(form.entrada.value).getTime() + 864e5);
      form.saida.min = iso(min);
      if (form.saida.value && form.saida.value <= form.entrada.value) form.saida.value = iso(min);
    }
    const n = noites();
    $("[data-noites]").textContent = n > 0 ? `${n} ${n === 1 ? "noite" : "noites"}` : "";
    const esc = $("[data-escolhida]");
    if (esc && esc.dataset.slug !== c.slug) {
      esc.dataset.slug = c.slug;
      esc.innerHTML = `<img src="${c.foto}" alt=""><span>${c.nome}</span><small>até ${c.hospedes} pessoas</small>`;
    }
  }
  form.addEventListener("input", atualizar);

  function validar(exigeNome) {
    const c = porSlug(form.casa.value);
    const h = Number(form.hospedes.value);
    if (!form.entrada.value || !form.saida.value) return "Escolha as datas de chegada e saída.";
    if (noites() < 1) return "A saída precisa ser depois da chegada.";
    if (!h || h < 1) return "Informe quantos hóspedes vão.";
    if (h > c.hospedes) return `A ${c.nome} recebe até ${c.hospedes} pessoas. Diminua os hóspedes ou escolha outra casa.`;
    if (exigeNome && !form.nome.value.trim()) return "Diga seu nome para a gente te responder.";
    return "";
  }

  /* se o navegador bloquear a nova aba, mostra o link para tocar */
  function abrirLink(url, rotulo) {
    let w = null;
    try { w = window.open(url, "_blank", "noopener"); } catch (_) {}
    if (!w) {
      const a = document.createElement("a");
      a.href = url; a.target = "_blank"; a.rel = "noopener"; a.textContent = rotulo;
      const erro = $("[data-erro]");
      erro.textContent = "Pedido pronto. ";
      erro.appendChild(a);
    }
  }

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const m = gaveta.dataset.modo;
    const erro = validar(m === "direto");
    $("[data-erro]").textContent = erro;
    if (erro) return;
    const c = porSlug(form.casa.value);
    if (m === "airbnb") {
      const u = new URL(c.airbnb);
      u.searchParams.set("check_in", form.entrada.value);
      u.searchParams.set("check_out", form.saida.value);
      u.searchParams.set("adults", form.hospedes.value);
      abrirLink(u.toString(), "Abrir o Airbnb");
      return;
    }
    const n = noites();
    const txt = [
      `Olá! Sou ${form.nome.value.trim()} e quero reservar a *${c.nome}*.`,
      `Chegada: ${br(form.entrada.value)}`,
      `Saída: ${br(form.saida.value)} (${n} ${n === 1 ? "noite" : "noites"})`,
      `Hóspedes: ${form.hospedes.value}`,
      form.obs.value.trim() ? `Obs.: ${form.obs.value.trim()}` : "",
      "Vi no site vivamariscal.com.br",
    ].filter(Boolean).join("\n");
    abrirLink(`https://wa.me/${VM.whats}?text=${encodeURIComponent(txt)}`, "Abrir o WhatsApp");
  });

  /* ---------------- galeria */
  const lb = $("[data-lightbox]");
  if (lb) {
    const itens = $$("[data-foto]");
    let atual = 0;
    const mostrar = (i) => {
      atual = (i + itens.length) % itens.length;
      const img = $("img", lb);
      img.src = itens[atual].dataset.foto;
      img.alt = $("img", itens[atual]).alt;
      const conta = $("[data-lb-conta]");
      if (conta) conta.textContent = `${atual + 1} de ${itens.length}`;
    };
    const lbImg = $("img", lb);
    const abrirLb = (i) => {
      const mini = $("img", itens[i]);
      mini.style.viewTransitionName = "foto-lb";
      const t = transicao(() => {
        mini.style.viewTransitionName = "";
        mostrar(i);
        lbImg.style.viewTransitionName = "foto-lb";
        lb.showModal();
      });
      const limpar = () => { lbImg.style.viewTransitionName = ""; mini.style.viewTransitionName = ""; };
      t ? t.finished.finally(limpar) : limpar();
    };
    const fecharLb = () => {
      const mini = $("img", itens[atual]);
      const r = mini.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) { lb.close(); return; }
      lbImg.style.viewTransitionName = "foto-lb";
      const t = transicao(() => {
        lbImg.style.viewTransitionName = "";
        lb.close();
        mini.style.viewTransitionName = "foto-lb";
      });
      const limpar = () => { lbImg.style.viewTransitionName = ""; mini.style.viewTransitionName = ""; };
      t ? t.finished.finally(limpar) : limpar();
    };
    itens.forEach((b, i) => b.addEventListener("click", () => abrirLb(i)));
    $("[data-lb-fechar]").addEventListener("click", fecharLb);
    $$("[data-lb]", lb).forEach((b) => b.addEventListener("click", () => mostrar(atual + Number(b.dataset.lb))));
    lb.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") mostrar(atual + 1);
      if (ev.key === "ArrowLeft") mostrar(atual - 1);
    });
    lb.addEventListener("click", (ev) => { if (ev.target === lb) fecharLb(); });
    lb.addEventListener("cancel", (ev) => { ev.preventDefault(); fecharLb(); });
  }
  /* Transição de fotos no fundo das casas sem vídeo */
  document.querySelectorAll("[data-slides]").forEach((box) => {
    const sl = [...box.querySelectorAll(".slide")];
    if (sl.length < 2) return;
    const carrega = (im) => { if (im.dataset.srcset) { im.srcset = im.dataset.srcset; delete im.dataset.srcset; } };
    // a próxima foto só começa a baixar depois que a primeira apareceu
    const pre = () => carrega(sl[1]);
    if (sl[0].complete) setTimeout(pre, 1200); else sl[0].addEventListener("load", () => setTimeout(pre, 1200), { once: true });
    let i = 0;
    const passo = () => {
      if (document.hidden) return;
      const prox = sl[(i + 1) % sl.length];
      const vai = () => {
        sl[i].classList.remove("ativo"); sl[i].classList.add("saindo");
        const velho = sl[i];
        setTimeout(() => velho.classList.remove("saindo"), 1800);
        i = (i + 1) % sl.length;
        sl[i].classList.add("ativo");
        carrega(sl[(i + 1) % sl.length]);
      };
      carrega(prox);
      if (prox.complete && prox.naturalWidth) vai(); else prox.addEventListener("load", vai, { once: true });
    };
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setInterval(passo, 5200);
  });
})();
