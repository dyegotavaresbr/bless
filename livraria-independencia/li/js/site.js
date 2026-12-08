(function () {
  "use strict";
  var C = window.LI || {};
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); };

  /* ---------- Conteúdo: posts recentes do Instagram @livrariaindependencia ---------- */
  var IG = "https://www.instagram.com/";
  var FEED = [
    { slug: "rb-colecao-2027", brand: "Rebecca Bonbon", title: "Coleção RB 2027", text: "Chamando todas as RB Lovers: a coleção 2027 chegou pra deixar o volta às aulas ainda mais estiloso.", url: IG + "reel/Dgc06I5SAyd/", video: true },
    { slug: "rb-mochila-carrinho", brand: "Rebecca Bonbon", title: "Mochila de carrinho RB", text: "Carrinho retrátil, capa pras rodinhas, espaço pra notebook ou tablet e bolso antifurto.", url: IG + "p/Dge93zRBTrL/" },
    { slug: "rb-foil-gloss", brand: "Rebecca Bonbon", title: "Coleção Foil & Gloss", text: "Mochila, estojo e lancheira com detalhes metalizados. Um trio pra volta às aulas.", url: IG + "p/Dgkisw9Rnus/" },
    { slug: "rb-street-monochrome", brand: "Rebecca Bonbon", title: "Mochila Street Monochrome", text: "Minimalista nos detalhes, marcante no visual. Urbana e moderna pra rotina.", url: IG + "p/Dghu51XBTvP/" },
    { slug: "clio-flamengo", brand: "Clio Style", title: "Linha Flamengo", text: "Pra quem tem orgulho de ser rubro-negro. Só pra quem é deca!", url: IG + "reel/DgcZa19SYJV/", video: true },
    { slug: "kika-acessorios", brand: "KIKA", title: "Bolsas e mochilas KIKA", text: "Cada KIKA tem uma personalidade. Escolhe os acessórios que combinam com o seu dia.", url: IG + "reel/Dgp6o8ay0jG/", video: true },
    { slug: "acrilex-pano-de-prato", brand: "Acrilex", title: "Pano de prato de Natal", text: "Tinta para tecido e boleadores pra personalizar o pano de prato. Fácil até pra quem está começando.", url: IG + "reel/DgqWCxMSSDo/", video: true },
    { slug: "acrilex-puff-paint", brand: "Acrilex", title: "Popcorn Puff Paint", text: "A tinta cresce com o calor e o desenho fica em alto-relevo. Sempre com a ajuda de um adulto.", url: IG + "reel/Dge_Y0OSyMb/", video: true }
  ];

  var PICKS = [
    ["Cadernos", "10 matérias, brochura, espiral"], ["Mochila", "costas ou de rodinhas"], ["Estojo", "simples ou com divisórias"],
    ["Lápis e borracha", "grafite, apontador"], ["Lápis de cor", "12, 24 ou 36 cores"], ["Canetas", "esferográfica, gel, marca-texto"],
    ["Tesoura sem ponta", ""], ["Cola", "bastão ou líquida"], ["Fichário", "e refil"], ["Agenda escolar", ""],
    ["Livros paradidáticos", "da lista da escola"], ["Fardamento", "da escola do seu filho"], ["Garrafinha e lancheira", ""], ["Papelaria fofa", "adesivos, post-it, washi tape"]
  ];

  /* ---------- Lista (sacola) ---------- */
  var KEY = "li-lista-v1";
  var bag = [];
  try { bag = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { bag = []; }
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify(bag)); } catch (e) {} };
  var has = function (name) { return bag.some(function (i) { return i.name === name; }); };

  function toast(msg) {
    var t = $("[data-toast]");
    t.textContent = msg;
    t.classList.add("is-on");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("is-on"); }, 2200);
  }

  function setQty(name, delta) {
    for (var i = 0; i < bag.length; i++) {
      if (bag[i].name === name) {
        bag[i].qty += delta;
        if (bag[i].qty < 1) { bag.splice(i, 1); }
        break;
      }
    }
    save(); render();
  }

  function toggle(name) {
    if (has(name)) { bag = bag.filter(function (i) { return i.name !== name; }); toast("Tirou da lista: " + name); }
    else { bag.push({ name: name, qty: 1 }); toast("Na lista: " + name); bump(); }
    save(); render();
  }

  function bump() {
    var c = $("[data-bag-count]");
    c.classList.remove("is-bump"); void c.offsetWidth; c.classList.add("is-bump");
  }

  function render() {
    var total = bag.reduce(function (n, i) { return n + i.qty; }, 0);
    $("[data-bag-count]").textContent = total;
    $$("[data-pick]").forEach(function (b) {
      var on = has(b.getAttribute("data-pick"));
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    $$("[data-want]").forEach(function (b) {
      var on = has(b.getAttribute("data-want"));
      b.setAttribute("aria-pressed", on ? "true" : "false");
      b.querySelector("span").textContent = on ? "Na lista" : "Quero";
    });
    var ul = $("[data-bag-items]");
    ul.innerHTML = bag.map(function (i) {
      return '<li class="bag__item"><span class="bag__name">' + esc(i.name) + '</span>' +
        '<span class="qty"><button type="button" data-dec="' + esc(i.name) + '" aria-label="Diminuir ' + esc(i.name) + '">−</button>' +
        '<b aria-label="Quantidade">' + i.qty + '</b>' +
        '<button type="button" data-inc="' + esc(i.name) + '" aria-label="Aumentar ' + esc(i.name) + '">+</button></span></li>';
    }).join("");
    $("[data-bag-empty]").hidden = bag.length > 0;
    $("[data-send-bag]").disabled = bag.length === 0;
    $("[data-clear-bag]").hidden = bag.length === 0;
  }

  /* ---------- Envio ---------- */
  function send(text, noteEl) {
    if (C.whatsapp) {
      window.open("https://wa.me/" + C.whatsapp.replace(/\D/g, "") + "?text=" + encodeURIComponent(text), "_blank", "noopener");
      return;
    }
    if (navigator.share) {
      navigator.share({ title: "Livraria Independência", text: text }).catch(function () {});
      noteEl.textContent = "Escolhe o app e manda pra Livraria Independência. Se preferir, liga: " + C.phone + ".";
      return;
    }
    var done = function () {
      noteEl.innerHTML = 'Lista copiada. Cola no Direct do <a href="' + esc(C.instagram) + '" target="_blank" rel="noopener">Instagram</a> ou liga pra gente: <a href="tel:' + esc(C.phoneHref) + '">' + esc(C.phone) + "</a>.";
    };
    if (navigator.clipboard) { navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); }); }
    else { fallbackCopy(text); done(); }
  }
  function fallbackCopy(text) {
    var ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- Horário ---------- */
  function toMin(h) { var p = h.split(":"); return (+p[0]) * 60 + (+p[1]); }
  var DAYS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  function nowInMossoro() {
    // Mossoró: UTC−3, sem horário de verão.
    var d = new Date(Date.now() - 3 * 3600 * 1000);
    return { day: d.getUTCDay(), min: d.getUTCHours() * 60 + d.getUTCMinutes() };
  }
  function openState() {
    var n = nowInMossoro(), h = C.hours[n.day];
    if (h && n.min >= toMin(h[0]) && n.min < toMin(h[1])) { return { open: true, text: "Aberto agora, até " + h[1].replace(":", "h") }; }
    for (var k = 0; k < 8; k++) {
      var day = (n.day + k) % 7, hh = C.hours[day];
      if (!hh) { continue; }
      if (k === 0 && n.min >= toMin(hh[0])) { continue; }
      var when = k === 0 ? "hoje" : k === 1 ? "amanhã" : DAYS[day].toLowerCase();
      return { open: false, text: "Fechado agora. Abre " + when + " às " + hh[0].replace(":", "h") };
    }
    return { open: false, text: "Fechado agora" };
  }

  /* ---------- Montagem ---------- */
  function buildFeed() {
    var el = $("[data-feed]");
    el.innerHTML = FEED.map(function (p, i) {
      return '<article class="post" style="--p-bg:' + p.bg + ';--p-fg:' + p.fg + '">' +
        '<a class="post__media" href="' + esc(p.url) + '" target="_blank" rel="noopener" aria-label="Ver ' + (p.video ? "vídeo" : "post") + ' de ' + esc(p.title) + ' no Instagram">' +
          '<div class="post__ph"><span class="post__brand">' + esc(p.brand) + '</span><span class="post__big">' + esc(p.title) + '</span></div>' +
          '<img src="/li/img/fb/' + p.slug + '.jpg" alt="" loading="' + (i < 2 ? "eager" : "lazy") + '" onerror="this.remove()">' +
          '<span class="post__chip">' + esc(p.brand) + '</span><span class="post__note">Foto ilustrativa</span>' +
          (p.video ? '<span class="post__play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>' : '') +
        '</a>' +
        '<div class="post__body"><h3 class="post__title">' + esc(p.title) + '</h3><p class="post__text">' + esc(p.text) + '</p>' +
        '<button class="want" type="button" data-want="' + esc(p.title) + '" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20s-8-4.6-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.4 12 20 12 20Z"/></svg><span>Quero</span></button></div>' +
      '</article>';
    }).join("");
  }

  function buildPicks() {
    $("[data-picks]").innerHTML = PICKS.map(function (p) {
      return '<li><button class="pick" type="button" data-pick="' + esc(p[0]) + '" aria-pressed="false"><span class="pick__check" aria-hidden="true"></span><span class="pick__name">' + esc(p[0]) + '</span>' + (p[1] ? '<span class="pick__hint">' + esc(p[1]) + '</span>' : "") + '</button></li>';
    }).join("");
  }

  function buildVisit() {
    var st = openState();
    $$("[data-open-text]").forEach(function (e) { e.textContent = st.open ? "Aberto agora no Centro de Mossoró" : "Loja no Centro de Mossoró"; });
    $$("[data-open-dot]").forEach(function (e) { e.classList.toggle("is-open", st.open); });
    var s = $("[data-open-status]"); s.textContent = st.text; s.classList.toggle("is-open", st.open);
    $("[data-address]").textContent = C.address;
    var m = $("[data-maps]"); m.href = C.maps;
    var ph = $("[data-phone]"); ph.href = "tel:" + C.phoneHref; ph.textContent = "Ligar " + C.phone;
    var pp = $("[data-phone-plain]"); pp.href = "tel:" + C.phoneHref; pp.textContent = C.phone;
    var today = nowInMossoro().day;
    $("[data-hours]").innerHTML = [1, 2, 3, 4, 5, 6, 0].map(function (d) {
      var h = C.hours[d];
      return '<tr' + (d === today ? ' class="is-today"' : "") + '><th scope="row">' + DAYS[d] + (d === today ? " <small>hoje</small>" : "") + '</th><td>' + (h ? h[0].replace(":", "h") + " às " + h[1].replace(":", "h") : "Fechado") + "</td></tr>";
    }).join("");
    $("[data-year]").textContent = new Date().getFullYear();
  }

  /* ---------- Sacola: abrir/fechar ---------- */
  var lastFocus = null;
  function openBag() {
    lastFocus = document.activeElement;
    var b = $("[data-bag]"); b.hidden = false;
    requestAnimationFrame(function () { b.classList.add("is-open"); });
    document.body.classList.add("no-scroll");
    $(".bag__panel .icon-btn").focus();
  }
  function closeBag() {
    var b = $("[data-bag]"); b.classList.remove("is-open");
    document.body.classList.remove("no-scroll");
    setTimeout(function () { b.hidden = true; }, 220);
    if (lastFocus) { lastFocus.focus(); }
  }

  /* ---------- Eventos ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest("button, [data-close-bag]");
    if (!t) { return; }
    if (t.hasAttribute("data-open-bag")) { openBag(); }
    else if (t.hasAttribute("data-close-bag")) { closeBag(); }
    else if (t.hasAttribute("data-pick")) { toggle(t.getAttribute("data-pick")); }
    else if (t.hasAttribute("data-want")) { toggle(t.getAttribute("data-want")); }
    else if (t.hasAttribute("data-inc")) { setQty(t.getAttribute("data-inc"), 1); }
    else if (t.hasAttribute("data-dec")) { setQty(t.getAttribute("data-dec"), -1); }
    else if (t.hasAttribute("data-clear-bag")) { bag = []; save(); render(); $("[data-bag-msg]").textContent = ""; }
    else if (t.hasAttribute("data-send-bag")) {
      var lines = bag.map(function (i) { return "• " + i.qty + "x " + i.name; });
      var note = $("[data-bag-note]").value.trim();
      var txt = "Olá, Livraria Independência! Vim pelo site e quero saber preço e disponibilidade destes itens:\n\n" + lines.join("\n") + (note ? "\n\nObservação: " + note : "");
      send(txt, $("[data-bag-msg]"));
    }
  });

  document.addEventListener("keydown", function (e) {
    var b = $("[data-bag]");
    if (b.hidden) { return; }
    if (e.key === "Escape") { closeBag(); }
    if (e.key === "Tab") {
      var f = $$("button, a[href], textarea", b).filter(function (x) { return !x.disabled && x.offsetParent !== null; });
      if (!f.length) { return; }
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  $("[data-school-form]").addEventListener("submit", function (e) {
    e.preventDefault();
    var f = e.target, note = $("[data-school-note]");
    var itens = f.itens.value.trim();
    if (!itens) { note.textContent = "Escreve pelo menos um item da lista."; f.itens.focus(); return; }
    var head = "Olá, Livraria Independência! Quero um orçamento da lista escolar" +
      (f.escola.value.trim() ? " da escola " + f.escola.value.trim() : "") +
      (f.serie.value.trim() ? ", " + f.serie.value.trim() : "") + ":";
    send(head + "\n\n" + itens, note);
  });

  buildFeed(); buildPicks(); buildVisit(); render();
  setInterval(buildVisit, 60000);
})();
