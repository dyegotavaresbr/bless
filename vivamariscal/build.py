"""Gera o site estático da Vivamariscal: python3 build.py"""
import time as _t
VER = _t.strftime("%Y%m%d%H%M")
import glob
import json
import os
from html import escape as e

from icones import icone
from marinho import deco, gaivotas, mapa
from data import (AIRBNB_PROFILE, AVALIACOES, CASAS, EMAIL, HOST, INSTAGRAM,
                  WHATSAPP, WHATSAPP_FMT)

ROOT = os.path.dirname(os.path.abspath(__file__))


def fotos(c):
    """Fotos locais da casa: capas (c*) primeiro, depois o tour (t*)."""
    p = c["fotos"]
    key = lambda f: (f.split("-")[-1][0], int(f.split("-")[-1][1:].split(".")[0]))
    fs = sorted((os.path.basename(f) for f in glob.glob(os.path.join(ROOT, "assets/fotos", p + "-*.webp"))
                 if not os.path.basename(f).startswith("poster")), key=key)
    return ["assets/fotos/" + f for f in fs]


def mini(u):
    return u.replace("assets/fotos/", "assets/fotos/m/")


def media(u):
    return u.replace("assets/fotos/", "assets/fotos/l/")


def srcset(prefix, u):
    return f"{prefix}{mini(u)} 720w, {prefix}{media(u)} 1200w, {prefix}{u} 1920w"


def ss(prefix, u, sizes):
    return f'src="{prefix}{mini(u)}" srcset="{srcset(prefix, u)}" sizes="{sizes}"'


def capa(c, n=0):
    return fotos(c)[n]


def poster(c):
    return "assets/img/cristal-poster.jpg" if c["slug"] == "casa-cristal" else capa(c)


def airbnb_url(c):
    return f"https://www.airbnb.com.br/rooms/{c['airbnb_id']}"


I = {
    "star": '<svg viewBox="0 0 24 24" class="i-star" aria-hidden="true"><path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2 6.3 20.3l1.2-6.4L2.8 9.5l6.4-.8z"/></svg>',
    "whats": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20l1.2-3.9A8 8 0 1 1 8 19z"/><path d="M9 9.2c.3 2.4 2.4 4.6 5 5l1.1-1.2 1.7.8-.3 1.6c-3.8.4-8-3.6-7.6-7.6l1.6-.3.8 1.7z"/></svg>',
    "airbnb": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 17.5c-1.7-2-3.4-4.4-3.4-6.3a3.4 3.4 0 0 1 6.8 0c0 1.9-1.7 4.3-3.4 6.3zm0 0c2 2.4 4.2 3.7 5.7 3.2 2-.6 2.4-2.9 1.4-5.2L14.3 5.3A2.6 2.6 0 0 0 12 4a2.6 2.6 0 0 0-2.3 1.3L4.9 15.5c-1 2.3-.6 4.6 1.4 5.2 1.5.5 3.7-.8 5.7-3.2z"/></svg>',
    "seta": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    "pess": '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 19c.6-3.2 3-5 6-5s5.4 1.8 6 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.6.2 4.4 1.8 5 4.8"/></svg>',
    "cama": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18V7M3 13h18v5M21 13v-1.5A3.5 3.5 0 0 0 17.5 8H11v5"/><circle cx="7" cy="10.5" r="1.8"/></svg>',
    "onda": '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 19.5c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/></svg>',
}

WAVES = """<svg class="ondas" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
  <path class="o o1" d="M0 60 C 240 20 480 100 720 60 S 1200 20 1440 60 S 1920 100 2160 60 S 2640 20 2880 60 V120 H0Z"/>
  <path class="o o2" d="M0 85 C 240 55 480 115 720 85 S 1200 55 1440 85 S 1920 115 2160 85 S 2640 55 2880 85 V120 H0Z"/>
</svg>"""


SITE = os.environ.get("SITE", "https://vivamariscal.com.br").rstrip("/")
NEGOCIO_ID = f"{SITE}/#vivamariscal"

# coordenadas aproximadas das praias (OpenStreetMap), usadas no schema.org e nas metas de localização
PRAIAS = {
    "Canto Grande": (-27.193, -48.502),
    "Bombas": (-27.139, -48.509),
    "Mariscal": (-27.177, -48.500),
}
BOMBINHAS = (-27.138, -48.515)


def ld(obj):
    """Bloco JSON-LD (schema.org)."""
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + "</script>"


def icones_head(prefix):
    """Favicon e ícones de app para todos os aparelhos (também usados no /painel)."""
    v = f"?v={VER}"
    return f"""<link rel="icon" href="{prefix}favicon.ico{v}" sizes="48x48">
<link rel="icon" href="{prefix}assets/img/favicon.svg{v}" type="image/svg+xml">
<link rel="icon" href="{prefix}assets/img/favicon-32.png{v}" type="image/png" sizes="32x32">
<link rel="icon" href="{prefix}assets/img/favicon-16.png{v}" type="image/png" sizes="16x16">
<link rel="apple-touch-icon" href="{prefix}assets/img/apple-touch-icon.png{v}" sizes="180x180">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="msapplication-TileColor" content="#0B2238">
<meta name="msapplication-TileImage" content="{prefix}assets/img/mstile-150.png{v}">"""


def head(title, desc, prefix, path="", og="og.jpg", alt="Vivamariscal, casas de temporada em Bombinhas, SC",
         dados=(), geo=BOMBINHAS):
    url = f"{SITE}/{path}"
    img = f"{SITE}/assets/img/{og}"
    lat, lon = geo
    blocos = "\n".join(ld(d) for d in dados)
    return f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<meta name="author" content="Vivamariscal">
<meta name="theme-color" content="#071E33">
<meta name="application-name" content="Vivamariscal">
<meta name="apple-mobile-web-app-title" content="Vivamariscal">
<link rel="canonical" href="{url}">
<link rel="alternate" hreflang="pt-BR" href="{url}">
<link rel="alternate" hreflang="x-default" href="{url}">
<meta name="geo.region" content="BR-SC">
<meta name="geo.placename" content="Bombinhas, Santa Catarina, Brasil">
<meta name="geo.position" content="{lat};{lon}">
<meta name="ICBM" content="{lat}, {lon}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Vivamariscal">
<meta property="og:locale" content="pt_BR">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}">
<meta property="og:image:secure_url" content="{img}">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="{e(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{e(title)}">
<meta name="twitter:description" content="{e(desc)}">
<meta name="twitter:image" content="{img}">
<meta name="twitter:image:alt" content="{e(alt)}">
{icones_head(prefix)}
<link rel="manifest" href="{prefix}site.webmanifest">
<link rel="alternate" type="text/plain" title="Resumo para IAs" href="{prefix}llms.txt">
<link rel="preload" href="{prefix}assets/fonts/the-seasons-400.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Gilda+Display&family=Urbanist:wght@300;400;500;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{prefix}assets/css/style.css?v={VER}">
{blocos}
</head>"""


def num(x):
    return float(str(x).replace(",", "."))


def abs_url(u):
    return f"{SITE}/{u.lstrip('/')}"


TEM_AQUECIDA = [c["nome"] for c in CASAS if any("aquecida" in x.lower() for x in c["comodidades"])]

FAQ = [
    ("Onde ficam as casas da Vivamariscal?",
     "Em Bombinhas, no litoral norte de Santa Catarina. São seis casas nas praias de Canto Grande (Casa Cristal e Mansão Diamante), "
     "Bombas (Casa Água Marinha, Casa Gaivota e Casa Corrupião) e Mariscal (Casa Topázio), entre 50 e 400 metros do mar."),
    ("Como faço para reservar?",
     f"Você pode reservar direto com a gente pelo WhatsApp {WHATSAPP_FMT}, sem taxa de plataforma, ou pelo Airbnb, "
     "onde somos Superhost. No site, o botão Reservar monta o pedido com casa, datas e número de hóspedes."),
    ("Qual casa recebe o maior grupo?",
     "A Mansão Diamante, com 8 suítes e até 34 hóspedes, a 50 metros da Praia de Canto Grande. A Casa Água Marinha recebe até 30 pessoas "
     "em duas casas no mesmo terreno e a Casa Cristal, até 22."),
    ("As piscinas são aquecidas?",
     f"Sim. {', '.join(TEM_AQUECIDA[:-1])} e {TEM_AQUECIDA[-1]} têm piscina aquecida o ano todo. A Casa Topázio tem piscina sem aquecimento."),
    ("Alguma casa tem acessibilidade?",
     "Sim. A Casa Cristal tem acessibilidade para pessoas com mobilidade reduzida e recebe até 20 hóspedes quando há pessoas com deficiência no grupo."),
    ("Posso fazer festa ou casamento?",
     "A Mansão Diamante recebe festas e casamentos na área de lazer, com valor sob consulta pelo WhatsApp."),
    ("Vocês aceitam pets?",
     "A Casa Safira, com 4 suítes para 12 pessoas, aceita pet e é reservada só direto com a gente. Para as outras casas, consulte pelo WhatsApp."),
    ("Há quanto tempo a Vivamariscal hospeda?",
     f"Há {HOST['years']} anos, com mais de 14.000 hóspedes recebidos. No Airbnb, a nota média é {HOST['rating']} em {HOST['reviews']} avaliações."),
    ("Em que idiomas vocês atendem?", "Em português, espanhol e inglês."),
]


def negocio():
    lat, lon = BOMBINHAS
    return {
        "@type": "LodgingBusiness",
        "@id": NEGOCIO_ID,
        "name": "Vivamariscal",
        "alternateName": "Vivamariscal Temporada",
        "description": "Casas de temporada com piscina em Bombinhas, SC, nas praias de Canto Grande, Bombas e Mariscal, "
                       "com reserva direta pelo WhatsApp ou pelo Airbnb.",
        "url": f"{SITE}/",
        "logo": abs_url("assets/img/icon-512.png"),
        "image": abs_url("assets/img/og.jpg"),
        "telephone": "+" + WHATSAPP,
        "email": EMAIL,
        "address": {"@type": "PostalAddress", "addressLocality": "Bombinhas", "addressRegion": "SC",
                    "postalCode": "88215-000", "addressCountry": "BR"},
        "geo": {"@type": "GeoCoordinates", "latitude": lat, "longitude": lon},
        "areaServed": {"@type": "City", "name": "Bombinhas"},
        "knowsLanguage": ["pt-BR", "es", "en"],
        "sameAs": [INSTAGRAM, AIRBNB_PROFILE],
        "contactPoint": {"@type": "ContactPoint", "contactType": "reservations", "telephone": "+" + WHATSAPP,
                         "email": EMAIL, "availableLanguage": ["Portuguese", "Spanish", "English"]},
        "aggregateRating": {"@type": "AggregateRating", "ratingValue": num(HOST["rating"]), "bestRating": 5,
                            "reviewCount": HOST["reviews"]},
        "amenityFeature": [{"@type": "LocationFeatureSpecification", "name": "Piscina aquecida", "value": True}],
    }


def site_ld():
    return {"@type": "WebSite", "@id": f"{SITE}/#site", "url": f"{SITE}/", "name": "Vivamariscal",
            "inLanguage": "pt-BR", "publisher": {"@id": NEGOCIO_ID}}


def faq_ld():
    return {"@type": "FAQPage", "@id": f"{SITE}/#perguntas",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": r}} for q, r in FAQ]}


def casa_ld(c):
    lat, lon = PRAIAS[c["praia"]]
    url = f"{SITE}/casas/{c['slug']}"
    n_quartos = int(c["quartos"].split()[0])
    aloj = {
        "@type": "Accommodation",
        "additionalType": "EntirePlace",
        "name": c["nome"],
        "numberOfBedrooms": n_quartos,
        "numberOfRooms": n_quartos,
        "numberOfBathroomsTotal": c["banheiros"],
        "occupancy": {"@type": "QuantitativeValue", "maxValue": c["hospedes"]},
        "bed": {"@type": "BedDetails", "numberOfBeds": c["camas"]},
        "amenityFeature": [{"@type": "LocationFeatureSpecification", "name": x, "value": True} for x in c["comodidades"]],
    }
    return {
        "@type": "VacationRental",
        "@id": url + "#casa",
        "identifier": c["slug"],
        "name": c["nome"],
        "url": url,
        "description": " ".join(c["descricao"]),
        "image": [abs_url(u) for u in fotos(c)[:12]],
        "address": {"@type": "PostalAddress", "addressLocality": "Bombinhas", "addressRegion": "SC",
                    "postalCode": "88215-000", "addressCountry": "BR",
                    "streetAddress": f"Praia de {c['praia']}" if c["praia"] != "Mariscal" else "Praia do Mariscal"},
        "geo": {"@type": "GeoCoordinates", "latitude": lat, "longitude": lon},
        "latitude": lat,
        "longitude": lon,
        "containsPlace": aloj,
        "aggregateRating": {"@type": "AggregateRating", "ratingValue": num(c["rating"]), "bestRating": 5,
                            "ratingCount": c["reviews"], "reviewCount": c["reviews"]},
        "brand": {"@id": NEGOCIO_ID},
        "containedInPlace": {"@type": "City", "name": "Bombinhas"},
        "sameAs": [airbnb_url(c)],
        "knowsLanguage": ["pt-BR", "es", "en"],
    }


def desc_casa(c):
    """Meta description com os fatos que mais buscam: praia, distância do mar, capacidade e quartos."""
    praia = f"{'do' if c['praia'] == 'Mariscal' else 'de'} {c['praia']}"
    destaque = c["comodidades"][0]
    if len(destaque) < 12:  # "Piscina" sozinha diz pouco
        destaque += ", " + c["comodidades"][2].lower()
    return (f"{c['nome']} em Bombinhas, SC: {c['quartos']} para até {c['hospedes']} pessoas, a {c['mar']} na Praia {praia}. "
            f"{destaque}. Reserve direto ou pelo Airbnb.")


def migalhas(c):
    return {"@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "name": "Vivamariscal", "item": f"{SITE}/"},
        {"@type": "ListItem", "position": 2, "name": "Casas", "item": f"{SITE}/#casas"},
        {"@type": "ListItem", "position": 3, "name": c["nome"], "item": f"{SITE}/casas/{c['slug']}"},
    ]}


def grafo(*itens):
    return {"@context": "https://schema.org", "@graph": list(itens)}


def faq_html():
    itens = "\n".join(f"""<details class="pergunta">
  <summary><h3>{e(q)}</h3></summary>
  <p>{e(r)}</p>
</details>""" for q, r in FAQ)
    return f"""<section class="secao perguntas" id="perguntas" aria-labelledby="perguntas-titulo">
  <div class="secao-topo"><h2 id="perguntas-titulo">Perguntas frequentes</h2></div>
  <div class="perguntas-lista">
{itens}
  </div>
</section>"""


SECOES_HOME = [("inicio", "Início"), ("casas", "Casas"), ("por-dentro", "Por dentro"), ("airbnb", "Avaliações"), ("bombinhas", "Bombinhas"), ("perguntas", "Perguntas"), ("contato", "Contato")]
SECOES_CASA = [("inicio", "Início"), ("a-casa", "A casa"), ("fotos", "Fotos"), ("outras", "Outras casas"), ("contato", "Contato")]

def linhas_mar():
    def onda(y, a, comp):
        d = f"M0 {y}"
        x = 0
        while x < 2880:
            d += f" q{comp / 4} {-a} {comp / 2} 0 t{comp / 2} 0"
            x += comp
        return d
    ps = "".join(f'<path class="lm lm{i}" d="{onda(30 + i * 26, 8 + i * 3, 240 + i * 60)}"/>' for i in range(5))
    return f'<svg class="linhas-mar" viewBox="0 0 1440 170" preserveAspectRatio="none" aria-hidden="true">{ps}</svg>'


ONDAS_TOPO = """<svg class="ondas ondas-topo" viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden="true">
  <path class="o o1" d="M0 60 C 240 20 480 100 720 60 S 1200 20 1440 60 S 1920 100 2160 60 S 2640 20 2880 60 V120 H0Z"/>
  <path class="o o2" d="M0 85 C 240 55 480 115 720 85 S 1200 55 1440 85 S 1920 115 2160 85 S 2640 55 2880 85 V120 H0Z"/>
</svg>"""


def nota_agua(nota):
    def crista(y):
        d = f"M0 {y}"
        for _ in range(12):
            d += " q30 -14 60 0 t60 0"
        return d + " V400 H0Z"
    return f"""<p class="nota-grande" aria-label="Nota {nota} de 5">
  <svg class="nota-svg" viewBox="0 0 520 210" data-nota-agua data-nivel="{float(nota.replace(',', '.')) / 5:.3f}" aria-hidden="true">
    <defs><clipPath id="clip-nota"><text x="4" y="190" class="nota-txt">{nota}</text></clipPath></defs>
    <text x="4" y="190" class="nota-txt nota-fundo">{nota}</text>
    <g clip-path="url(#clip-nota)"><g class="nota-nivel" data-nota-nivel>
      <path class="nota-onda na-b" d="{crista(14)}"/><path class="nota-onda na-a" d="{crista(6)}"/>
    </g></g>
    <text x="4" y="190" class="nota-txt nota-contorno">{nota}</text>
  </svg>
</p>"""


ONDA_BORDA = """<svg class="menu-onda" viewBox="0 0 1440 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0 H1440 V30 C 1200 80 960 0 720 30 S 240 80 0 30 Z"/></svg>"""


def header(prefix, home):
    base = "" if home else (prefix or "./")
    secoes = SECOES_HOME if home else SECOES_CASA
    links_menu = "".join(
        f'<li><a href="{base}#{i}" data-menu-link>{e(n)}</a></li>' for i, n in SECOES_HOME if i != "inicio")
    casas_menu = "".join(
        f'<li><a href="{prefix}casas/{c["slug"]}" data-menu-casa="{prefix}{media(capa(c))}" data-menu-link>'
        f'<span class="mc-nome">{e(c["nome"])}</span><span class="mc-info">{e(c["praia"])}, até {c["hospedes"]} pessoas</span></a></li>'
        for c in CASAS)
    trilho = "".join(
        f'<li><a href="#{i}" data-trilho="{i}"><span class="trilho-ponto" aria-hidden="true"></span><span class="trilho-nome">{e(n)}</span></a></li>'
        for i, n in secoes)
    return f"""<a class="pular" href="#conteudo">Pular para o conteúdo</a>
<header class="topo" data-topo>
  <a class="marca" href="{prefix or './'}" aria-label="Vivamariscal, página inicial">
    <img src="{prefix}assets/img/logo-horizontal-escura.svg?v={VER}" alt="Vivamariscal" width="190" height="50">
  </a>
  <button class="btn-menu" type="button" aria-expanded="false" aria-controls="menu-mar" data-menu-abrir>
    <span class="btn-menu-ondas" aria-hidden="true"><svg viewBox="0 0 28 14"><path d="M1 4c3 0 3-2.5 6.5-2.5S10.5 4 14 4s3.5-2.5 6.5-2.5S24 4 27 4"/><path d="M1 11c3 0 3-2.5 6.5-2.5S10.5 11 14 11s3.5-2.5 6.5-2.5S24 11 27 11"/></svg></span>
    <span class="btn-menu-txt">Menu</span>
  </button>
  <button class="btn btn-agua" type="button" data-reservar>Reservar</button>
</header>
<div class="menu-mar" id="menu-mar" data-menu aria-hidden="true" inert>
  <div class="menu-fundo" aria-hidden="true"><img alt="" data-menu-img></div>
  <div class="menu-in">
    <nav class="menu-secoes" aria-label="Seções">
      <ul>{links_menu}</ul>
    </nav>
    <nav class="menu-casas" aria-label="Casas">
      <p class="menu-titulo">Nossas casas</p>
      <ul>{casas_menu}</ul>
    </nav>
    <div class="menu-rodape">
      <a href="https://wa.me/{WHATSAPP}">WhatsApp {WHATSAPP_FMT}</a>
      <a href="{INSTAGRAM}">Instagram</a>
      <a href="{AIRBNB_PROFILE}">Airbnb</a>
    </div>
  </div>
  {ONDA_BORDA}
</div>
<nav class="trilho" aria-label="Seções desta página" data-trilho-nav>
  <span class="trilho-linha" aria-hidden="true"><span class="trilho-agua" data-trilho-agua></span></span>
  <ul>{trilho}</ul>
</nav>"""


def drawer(prefix):
    opts = "\n".join(f'<option value="{c["slug"]}">{e(c["nome"])}, até {c["hospedes"]} pessoas</option>' for c in CASAS)
    return f"""<div class="veu" data-veu hidden></div>
<aside class="gaveta" role="dialog" aria-modal="true" aria-labelledby="reserva-titulo" aria-hidden="true" data-gaveta>
  <div class="gaveta-topo">
    <div><img class="gaveta-marca" src="{prefix}assets/img/logo-horizontal-clara.svg?v={VER}" alt="Vivamariscal" width="150" height="39" data-marca-clara><h2 id="reserva-titulo">Reserve sua temporada</h2></div>
    <button class="fechar" type="button" data-fechar aria-label="Fechar reserva">&times;</button>
  </div>
  <div class="alternar" role="radiogroup" aria-label="Como você quer reservar">
    <button type="button" role="radio" aria-checked="true" data-modo="direto">Direto com a gente</button>
    <button type="button" role="radio" aria-checked="false" data-modo="airbnb">Pelo Airbnb</button>
    <span class="alternar-pilula" aria-hidden="true"></span>
  </div>
  <p class="modo-nota" data-nota></p>
  <form class="form-reserva" data-form novalidate>
    <div class="casa-escolhida" data-escolhida></div>
    <label class="campo">Casa<select name="casa" required>{opts}</select></label>
    <div class="linha2">
      <label class="campo">Chegada<input type="date" name="entrada" required></label>
      <label class="campo">Saída<input type="date" name="saida" required></label>
    </div>
    <div class="linha2">
      <label class="campo">Hóspedes<input type="number" name="hospedes" min="1" value="2" required></label>
      <p class="noites" data-noites aria-live="polite"></p>
    </div>
    <div class="so-direto">
      <label class="campo">Seu nome<input type="text" name="nome" autocomplete="name" required></label>
      <label class="campo">Algo que devemos saber?<textarea name="obs" rows="2" placeholder="Pets, aniversário, horário de chegada…"></textarea></label>
    </div>
    <p class="erro" data-erro role="alert"></p>
    <button class="btn btn-cheio so-direto" type="submit">{I['whats']}Enviar pedido pelo WhatsApp</button>
    <button class="btn btn-airbnb so-airbnb" type="submit">{I['airbnb']}Ver datas no Airbnb</button>
  </form>
  <p class="gaveta-rodape">Prefere ligar? {WHATSAPP_FMT}</p>
</aside>"""


def footer(prefix):
    nav_links = "".join(f'<li><a href="{prefix or './'}#{i}">{e(n)}</a></li>' for i, n in SECOES_HOME if i not in ("inicio", "contato"))
    casas_links = "".join(f'<li><a href="{prefix}casas/{c["slug"]}">{e(c["nome"])}</a> <span>{e(c["praia"])}</span></li>' for c in CASAS)
    return f"""<footer class="rodape" id="contato" data-tom="escuro">
  <div class="rodape-cta">
    <h2>Reserve direto com quem conhece cada casa</h2>
    <div class="acoes">
      <button class="btn btn-agua" type="button" data-reservar>Escolher datas</button>
      <a class="btn btn-vidro" href="https://wa.me/{WHATSAPP}">{I['whats']}WhatsApp {WHATSAPP_FMT}</a>
    </div>
  </div>
  <div class="rodape-in">
    <div class="rodape-marca">
      <img src="{prefix}assets/img/logo-escura.svg?v={VER}" alt="Vivamariscal" width="220" height="150">
      <p>Casas de temporada em Bombinhas, SC. Há 14 anos hospedando, com mais de 14.000 hóspedes recebidos.</p>
    </div>
    <nav class="mapa-site" aria-label="Mapa do site">
      <details>
        <summary>Explore o site</summary>
        <ul>{nav_links}</ul>
      </details>
      <details>
        <summary>As casas</summary>
        <ul>{casas_links}</ul>
      </details>
      <details>
        <summary>Fale com a gente</summary>
        <ul>
          <li><a href="https://wa.me/{WHATSAPP}">WhatsApp {WHATSAPP_FMT}</a></li>
          <li><a href="mailto:{EMAIL}">{EMAIL}</a></li>
        </ul>
      </details>
      <details>
        <summary>Redes</summary>
        <ul>
          <li><a href="{INSTAGRAM}">Instagram @vivamariscaltemporada</a></li>
          <li><a href="{AIRBNB_PROFILE}">Perfil no Airbnb</a></li>
        </ul>
      </details>
    </nav>
  </div>
  <div class="assina"><p>© 2026 Vivamariscal, Bombinhas, Santa Catarina. Atendimento em português, español e English.</p><a class="feito" href="https://blesstecnologia.com" target="_blank" rel="noopener">Feito com <span class="coracao" aria-label="amor">♥︎</span> pela Bless</a></div>
</footer>
<button class="ao-topo" type="button" aria-label="Voltar ao topo" data-ao-topo>
  <span class="ao-topo-agua" aria-hidden="true" data-ao-topo-agua></span>
  <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V6M6 11l6-6 6 6"/></svg>
</button>
<a class="flutua" href="https://wa.me/{WHATSAPP}" aria-label="Conversar no WhatsApp">{I['whats']}</a>"""


def script(prefix):
    dados = [{"slug": c["slug"], "nome": c["nome"], "hospedes": c["hospedes"], "airbnb": airbnb_url(c),
              "rating": c["rating"], "reviews": c["reviews"], "praia": c["praia"], "mar": c["mar"],
              "foto": prefix + media(capa(c))} for c in CASAS]
    return f"""<script>window.VM = {json.dumps({"casas": dados, "whats": WHATSAPP}, ensure_ascii=False)};</script>
<script src="{prefix}assets/js/main.js?v={VER}" defer></script>"""


def card(c, prefix, cls=""):
    pref = '<span class="card-pref">Preferido dos hóspedes</span>' if c["preferido"] else ""
    return f"""<a class="card {cls}" href="{prefix}casas/{c['slug']}" data-praia="{e(c['praia'])}" data-revela>
  <span class="card-midia" style="view-transition-name: midia-{c['slug']}">
    <img class="card-a" {ss(prefix, capa(c, 0), "(max-width: 760px) 60vw, 45vw")} alt="" loading="lazy">
    <img class="card-b" {ss(prefix, capa(c, 1), "(max-width: 760px) 60vw, 45vw")} alt="" loading="lazy">
  </span>
  <span class="card-topo"><span>{e(c['praia'])}</span><span class="card-nota">{I['star']}{c['rating']}</span></span>
  <span class="card-base">
    {pref}
    <span class="card-nome" style="view-transition-name: nome-{c['slug']}">{e(c['nome'])}</span>
    <span class="card-fatos"><span>{I['pess']}até {c['hospedes']}</span><span>{I['cama']}{e(c['quartos'])}</span><span>{I['onda']}{e(c['mar'])}</span></span>
    <span class="card-ver">Conhecer a casa</span>
  </span>
</a>"""


PRI = 'fetchpriority="high"'
LAZY = 'loading="lazy"'


def video(c, prefix, cls="fundo"):
    v = c.get("video")
    if not v:
        fs = fotos(c)
        seq = [x for x in fs if "-c" in x][:4] + [x for x in fs if "-t" in x][:4]
        # só a primeira foto carrega com a página; as demais entram uma a uma pelo JS
        imgs = "".join(
            f'<img class="slide ativo" {ss(prefix, u, "100vw")} alt="" {PRI} decoding="async">' if i == 0 else
            f'<img class="slide" data-srcset="{srcset(prefix, u)}" sizes="100vw" alt="" decoding="async">'
            for i, u in enumerate(seq))
        return f'<div class="{cls} slides" data-slides aria-hidden="true">{imgs}</div>'
    return f"""<video class="{cls}" autoplay muted loop playsinline disablepictureinpicture disableremoteplayback preload="auto" poster="{prefix}{poster(c)}" data-video>
  <source src="{prefix}assets/video/{v}-mobile.mp4" type="video/mp4" media="(max-width: 760px)">
  <source src="{prefix}assets/video/{v}.mp4" type="video/mp4">
</video>"""


# ---------------------------------------------------------------- home

def home():
    p = ""
    ordem = ["casa-cristal", "mansao-diamante", "casa-agua-marinha", "casa-gaivota", "casa-corrupiao", "casa-topazio"]
    tam = ["card-g", "card-g2", "", "", "", "card-larga"]
    porslug = {c["slug"]: c for c in CASAS}
    cards = "\n".join(card(porslug[s], p, t) for s, t in zip(ordem, tam))
    ids = {"Canto Grande": "canto-grande", "Bombas": "bombas", "Mariscal": "mariscal"}
    por_praia = {v: [c for c in CASAS if c["praia"] == k] for k, v in ids.items()}
    link_casa_home = lambda c: f'<a href="casas/{c["slug"]}">{e(c["nome"])}</a>'


    tour = []
    for c in CASAS:
        for f in [x for x in fotos(c) if "-t" in x][:4]:
            tour.append((c, f))
    tour = tour[::2] + tour[1::2]
    meio = len(tour) // 2

    def faixa(itens):
        figs = "".join(f'<a class="fita-item" href="casas/{c["slug"]}" tabindex="-1"><img src="{mini(f)}" alt="" loading="lazy"><span>{e(c["nome"])}</span></a>' for c, f in itens)
        return figs + figs  # duplicado para o loop contínuo

    revs = "\n".join(f"""<figure class="aval">
  <span class="aval-estrelas" aria-label="5 estrelas">{I['star'] * 5}</span>
  <blockquote>{e(a['texto'])}</blockquote>
  <figcaption><strong>{e(a['nome'])}</strong><span>{e(a['quando'])}</span></figcaption>
</figure>""" for a in AVALIACOES)

    ranking = "\n".join(f"""<li><a href="{airbnb_url(c)}" target="_blank" rel="noopener">
  <img src="{mini(capa(c))}" alt="" loading="lazy">
  <span class="rk-nome">{e(c['nome'])}{'<small>Preferido dos hóspedes</small>' if c['preferido'] else ''}</span>
  <span class="rk-nota">{I['star']}{c['rating']}<small>{c['reviews']} avaliações</small></span>
</a></li>""" for c in sorted(CASAS, key=lambda c: (-float(c['rating'].replace(',', '.')), -c['reviews'])))

    lista_ld = grafo(negocio(), site_ld(), faq_ld(), {
        "@type": "ItemList", "name": "Casas de temporada da Vivamariscal em Bombinhas",
        "itemListElement": [{"@type": "ListItem", "position": i + 1, "url": f"{SITE}/casas/{c['slug']}", "name": c["nome"]}
                            for i, c in enumerate(CASAS)]})
    html = f"""{head('Vivamariscal · Casas de temporada em Bombinhas, SC', 'Seis casas com piscina, perto do mar, em Canto Grande, Bombas e Mariscal. Reserve direto ou pelo Airbnb com um Superhost há 14 anos.', p, dados=[lista_ld])}
<body class="pg-home">
{header(p, True)}
<main id="conteudo">
<section class="heroi heroi-home" id="inicio" data-tom="escuro">
  <div class="heroi-midia">
    <video class="fundo" autoplay muted loop playsinline disablepictureinpicture disableremoteplayback preload="auto" poster="assets/img/cristal-pool.jpg" data-video>
      <source src="assets/video/hero-mobile.mp4" type="video/mp4" media="(max-width: 760px)">
      <source src="assets/video/hero.mp4" type="video/mp4">
    </video>
  </div>
  <div class="heroi-veu"></div>
  <div class="heroi-txt" data-paralaxe>
    <h1 class="titulo-linhas titulo-home">
      <span class="linha"><span style="--d:1.05s">Temporada em Bombinhas,</span></span>
      <span class="linha"><span style="--d:1.2s">com a casa inteira para você</span></span>
    </h1>
    <p class="heroi-sobre" data-entra style="--d:1.55s">Seis casas com piscina, a poucos passos do mar de Canto Grande, Bombas e Mariscal. Espaço para a família inteira, atendimento de quem hospeda há 14 anos.</p>
    <div class="acoes" data-entra style="--d:1.7s">
      <a class="btn btn-agua" href="#casas">Ver as casas</a>
      <button class="btn btn-vidro" type="button" data-reservar>Reservar direto</button>
    </div>
  </div>
  <span class="bando" aria-hidden="true">{gaivotas(4)}</span>
  <a class="rolar" href="#intro" aria-label="Rolar para o conteúdo"><span></span></a>
  {WAVES}
</section>

<section class="intro" id="intro">
  {deco("estrela", "d-intro-estrela", .18, 40)}
  {deco("concha", "d-intro-concha", -.1, -20)}
  <dl class="numeros-home">
    <div><dd data-conta="14000" data-prefixo="+">+14.000</dd><dt>hóspedes recebidos</dt></div>
    <div><dd data-conta="14">14</dd><dt>anos hospedando</dt></div>
    <div><dd>4,85</dd><dt>nota no Airbnb, em 68 avaliações</dt></div>
    <div><dd data-conta="34">34</dd><dt>hóspedes na maior casa</dt></div>
  </dl>
</section>

<section class="secao" id="casas">
  {deco("caramujo", "d-casas-caramujo", .22, 90)}
  {deco("estrela", "d-casas-estrela", -.14, -60)}
  <div class="secao-topo">
    <h2>As casas</h2>
    <div class="filtros" role="group" aria-label="Filtrar por praia">
      <button type="button" aria-pressed="true" data-filtro="todas">Todas</button>
      <button type="button" aria-pressed="false" data-filtro="Canto Grande">Canto Grande</button>
      <button type="button" aria-pressed="false" data-filtro="Bombas">Bombas</button>
      <button type="button" aria-pressed="false" data-filtro="Mariscal">Mariscal</button>
    </div>
  </div>
  <div class="bento" data-bento>
{cards}
  </div>
  <p class="mais-casas">Também temos a <strong>Casa Safira</strong> (4 suítes, 12 pessoas, aceita pet) e a <strong>Casa Esmeralda</strong> (4 quartos, 16 pessoas, a 350 m de Canto Grande), só na reserva direta. <a href="https://wa.me/{WHATSAPP}?text={e('Olá! Quero saber das casas Safira e Esmeralda.')}">Perguntar pelo WhatsApp</a></p>
</section>

<section class="fita" id="por-dentro" aria-label="Fotos de dentro das casas">
  {deco("gaivotas", "d-fita-gaivotas", .3)}
  <h2 class="fita-titulo">Por dentro das casas</h2>
  <div class="fita-trilho"><div class="fita-faixa">{faixa(tour[:meio])}</div></div>
  <div class="fita-trilho fita-reversa"><div class="fita-faixa">{faixa(tour[meio:])}</div></div>
</section>

<section class="airbnb" id="airbnb" data-tom="escuro">
  {ONDAS_TOPO}
  <div class="airbnb-in">
    <div class="airbnb-cab">
      <p class="superhost">{I['airbnb']}Superhost no Airbnb</p>
      {nota_agua(HOST['rating'])}
      <p class="nota-legenda">de 5 estrelas, em {HOST['reviews']} avaliações de hóspedes.<br>{HOST['years']} anos hospedando no Airbnb.</p>
      <a class="btn btn-airbnb" href="{AIRBNB_PROFILE}" target="_blank" rel="noopener">{I['airbnb']}Ver nosso perfil no Airbnb</a>
    </div>
    <div class="ranking">
      <h2>Nota de cada casa</h2>
      <ul>{ranking}</ul>
    </div>
  </div>
  <div class="avals-cab">
    <h2>O que dizem os hóspedes</h2>
    <div class="setas">
      <button type="button" data-aval="-1" aria-label="Avaliação anterior">‹</button>
      <button type="button" data-aval="1" aria-label="Próxima avaliação">›</button>
    </div>
  </div>
  <div class="avals" data-avals tabindex="0" aria-label="Avaliações de hóspedes">
{revs}
  </div>
  {linhas_mar()}
</section>

<section class="bombinhas" id="bombinhas" data-tom="escuro">
{mapa(por_praia, link_casa_home)}
</section>

{faq_html()}
</main>
{footer(p)}
{drawer(p)}
{script(p)}
</body>
</html>"""
    with open(os.path.join(ROOT, "index.html"), "w", encoding="utf-8") as f:
        f.write(html)


# ---------------------------------------------------------------- casa

def pagina_casa(c):
    p = "../"
    fs = fotos(c)
    gal = "\n".join(
        f'<button type="button" class="gal-item" data-foto="{p}{u}" data-revela aria-label="Ampliar foto {i + 1} de {len(fs)}"><img {ss(p, u, "(max-width: 760px) 50vw, 34vw")} alt="{e(c["nome"])} em Bombinhas, foto {i + 1} de {len(fs)}" loading="lazy"></button>'
        for i, u in enumerate(fs))
    com = "\n".join(f"<li>{icone(x)}{e(x)}</li>" for x in c["comodidades"])
    lead, *resto = c["descricao"]
    desc = "\n".join(f"<p>{e(x)}</p>" for x in resto)
    garagem = f"<div><dd>{c['garagem']}</dd><dt>vagas de garagem</dt></div>" if c["garagem"] else ""
    pref = ', preferido dos hóspedes.' if c["preferido"] else "."
    outras = "\n".join(card(o, p, "card-mini") for o in CASAS if o["slug"] != c["slug"])

    html = f"""{head(f"{c['nome']} em {c['praia']}, Bombinhas · Vivamariscal", desc_casa(c), p, path=f"casas/{c['slug']}", og=f"og-{c['slug']}.jpg", alt=f"{c['nome']}, Vivamariscal em Bombinhas", dados=[grafo(casa_ld(c), migalhas(c), {"@type": "LodgingBusiness", "@id": NEGOCIO_ID, "name": "Vivamariscal", "url": f"{SITE}/"})], geo=PRAIAS[c['praia']])}
<body class="pg-casa">
{header(p, False)}
<main id="conteudo">
<section class="heroi heroi-casa" id="inicio" data-tom="escuro">
  <div class="heroi-midia" style="view-transition-name: midia-{c['slug']}">{video(c, p)}</div>
  <div class="heroi-veu"></div>
  <div class="heroi-txt" data-paralaxe>
    <a class="voltar" href="../#casas" data-entra style="--d:.1s">‹ Todas as casas</a>
    <h1 class="titulo-casa" style="view-transition-name: nome-{c['slug']}">{e(c['nome'])}</h1>
    <p class="heroi-sobre" data-entra style="--d:.35s">Praia de {e(c['praia'])}, a {e(c['mar'].replace(' do mar', ''))} da areia. <span class="nota">{I["star"]}{c["rating"]}</span> em {c["reviews"]} avaliações{pref}</p>
    <div class="acoes" data-entra style="--d:.75s">
      <button class="btn btn-agua" type="button" data-reservar="{c['slug']}">Reservar direto</button>
      <a class="btn btn-vidro" href="{airbnb_url(c)}" target="_blank" rel="noopener">{I['airbnb']}Ver no Airbnb</a>
    </div>
  </div>
  <span class="bando" aria-hidden="true">{gaivotas(3)}</span>
  {WAVES}
</section>

<div class="casa-corpo" id="a-casa">
  {deco("concha", "d-casa-concha", .16, 30)}
  <article class="casa-conteudo">
    <p class="lead">{e(lead)}</p>
    {desc}
    <dl class="numeros-casa">
      <div><dd>{c['hospedes']}</dd><dt>hóspedes</dt></div>
      <div><dd>{e(c['quartos'].split()[0])}</dd><dt>{e(c['quartos'].split(' ', 1)[1])}</dt></div>
      <div><dd>{c['camas']}</dd><dt>camas</dt></div>
      <div><dd>{c['banheiros']}</dd><dt>banheiros</dt></div>
      {garagem}
    </dl>
    <h2>O que a casa oferece</h2>
    <ul class="comodidades">{com}</ul>
  </article>
  <aside class="casa-lado">
    <div class="cartao">
      <img class="cartao-img" src="{p}{mini(capa(c, 1))}" alt="" loading="lazy">
      <div class="cartao-in">
        <h2>Reserve a {e(c['nome'])}</h2>
        <p>Direto com a gente pelo WhatsApp ou pelo Airbnb. Você escolhe.</p>
        <button class="btn btn-cheio" type="button" data-reservar="{c['slug']}">Escolher datas</button>
        <div class="cartao-airbnb">
          <p class="superhost">{I['airbnb']}No Airbnb</p>
          <p class="cartao-titulo">{e(c['titulo_airbnb'])}</p>
          <p class="cartao-nota">{I['star']}<strong>{c['rating']}</strong> em {c['reviews']} avaliações</p>
          <a class="btn btn-airbnb" href="{airbnb_url(c)}" target="_blank" rel="noopener">{I['airbnb']}Abrir no Airbnb</a>
        </div>
      </div>
    </div>
  </aside>
</div>

<section class="secao galeria-secao" id="fotos">
  {deco("estrela", "d-gal-estrela", .2, 50)}
  <div class="secao-topo"><h2>Fotos da casa</h2><p class="secao-nota">{len(fs)} fotos</p></div>
  <div class="galeria">{gal}</div>
</section>

<section class="secao outras" id="outras">
  {deco("caramujo", "d-outras-caramujo", -.15, -80)}
  <div class="secao-topo"><h2>Outras casas</h2>
    <div class="setas"><button type="button" data-outras="-1" aria-label="Anterior">‹</button><button type="button" data-outras="1" aria-label="Próxima">›</button></div>
  </div>
  <div class="outras-lista" data-outras-lista>{outras}</div>
</section>
</main>
<dialog class="lightbox" data-lightbox aria-label="Foto ampliada">
  <img src="" alt="">
  <p class="lb-conta" data-lb-conta></p>
  <button type="button" class="fechar" data-lb-fechar aria-label="Fechar foto">&times;</button>
  <button type="button" class="lb-nav lb-ant" data-lb="-1" aria-label="Foto anterior">‹</button>
  <button type="button" class="lb-nav lb-prox" data-lb="1" aria-label="Próxima foto">›</button>
</dialog>
{footer(p)}
{drawer(p)}
{script(p)}
</body>
</html>"""
    os.makedirs(os.path.join(ROOT, "casas"), exist_ok=True)
    with open(os.path.join(ROOT, "casas", c["slug"] + ".html"), "w", encoding="utf-8") as f:
        f.write(html)


# ---------------------------------------------------------------- SEO, GEO e app

def escrever(rel, texto):
    with open(os.path.join(ROOT, rel), "w", encoding="utf-8") as f:
        f.write(texto)


def robots():
    escrever("robots.txt", f"""# Vivamariscal: buscadores e assistentes de IA são bem-vindos no site público.
User-agent: *
Allow: /
Disallow: /painel/

Sitemap: {SITE}/sitemap.xml
""")


def sitemap():
    hoje = _t.strftime("%Y-%m-%d")
    def url(loc, imgs, prio):
        im = "".join(f"<image:image><image:loc>{abs_url(u)}</image:loc></image:image>" for u in imgs)
        return f"<url><loc>{loc}</loc><lastmod>{hoje}</lastmod><changefreq>weekly</changefreq><priority>{prio}</priority>{im}</url>"
    urls = [url(f"{SITE}/", ["assets/img/og.jpg"] + [capa(c) for c in CASAS], "1.0")]
    urls += [url(f"{SITE}/casas/{c['slug']}", fotos(c)[:10], "0.8") for c in CASAS]
    escrever("sitemap.xml", '<?xml version="1.0" encoding="UTF-8"?>\n'
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n'
             + "\n".join(urls) + "\n</urlset>\n")


def llms():
    """Resumo em texto para assistentes de IA (llmstxt.org)."""
    casas = "\n".join(
        f"- [{c['nome']}]({SITE}/casas/{c['slug']}): Praia {'do' if c['praia'] == 'Mariscal' else 'de'} {c['praia']}, "
        f"a {c['mar']}. {c['quartos']}, {c['banheiros']} banheiros, até {c['hospedes']} hóspedes"
        f"{', garagem para ' + str(c['garagem']) + ' carros' if c['garagem'] else ''}. "
        f"Nota {c['rating']} no Airbnb ({c['reviews']} avaliações). Destaques: {'; '.join(c['comodidades'][:5])}."
        for c in CASAS)
    faq = "\n\n".join(f"### {q}\n{r}" for q, r in FAQ)
    escrever("llms.txt", f"""# Vivamariscal

> Casas de temporada com piscina em Bombinhas, Santa Catarina, Brasil. Seis casas inteiras nas praias de Canto Grande, Bombas e Mariscal, de 14 a 34 hóspedes, entre 50 e 400 metros do mar. Reserva direta pelo WhatsApp {WHATSAPP_FMT} ou pelo Airbnb (Superhost, nota {HOST['rating']} em {HOST['reviews']} avaliações). Hospedando há {HOST['years']} anos, com mais de 14.000 hóspedes.

Grafia correta: "Vivamariscal", numa palavra só.

## Casas
{casas}

Também há a Casa Safira (4 suítes, 12 pessoas, aceita pet) e a Casa Esmeralda (4 quartos, 16 pessoas, a 350 m de Canto Grande), só na reserva direta.

## Localização
- Bombinhas, no litoral norte de Santa Catarina, Brasil.
- Canto Grande: península entre o mar aberto e o Mar de Dentro, de águas calmas; trapiche com pôr do sol.
- Bombas: praia urbana com calçadão, lojas, restaurantes e mercados.
- Mariscal: a praia mais badalada de Bombinhas, com selo Bandeira Azul e areia branca.

## Reservas e contato
- WhatsApp: {WHATSAPP_FMT} (https://wa.me/{WHATSAPP})
- E-mail: {EMAIL}
- Instagram: {INSTAGRAM}
- Airbnb: {AIRBNB_PROFILE}
- Atendimento em português, espanhol e inglês.

## Perguntas frequentes
{faq}

## Páginas
- [Início]({SITE}/): todas as casas, avaliações, mapa das praias e perguntas frequentes
- [Sitemap]({SITE}/sitemap.xml)
""")


def manifestos():
    icones = [
        {"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png", "purpose": "any"},
        {"src": "/assets/img/icon-512.png", "sizes": "512x512", "type": "image/png", "purpose": "any"},
        {"src": "/assets/img/icon-maskable-192.png", "sizes": "192x192", "type": "image/png", "purpose": "maskable"},
        {"src": "/assets/img/icon-maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"},
        {"src": "/assets/img/favicon.svg", "sizes": "any", "type": "image/svg+xml", "purpose": "any"},
    ]
    atalho_ic = [{"src": "/assets/img/atalho-96.png", "sizes": "96x96", "type": "image/png"},
                 {"src": "/assets/img/icon-192.png", "sizes": "192x192", "type": "image/png"}]
    porslug = {c["slug"]: c for c in CASAS}
    atalhos = [{"name": "Reservar", "short_name": "Reservar", "description": "Escolher casa e datas", "url": "/?reservar", "icons": atalho_ic},
               {"name": "Nossas casas", "short_name": "Casas", "description": "Todas as casas em Bombinhas", "url": "/#casas", "icons": atalho_ic}]
    atalhos += [{"name": porslug[s]["nome"], "short_name": porslug[s]["nome"].replace("Casa ", ""),
                 "description": f"{porslug[s]['quartos']}, até {porslug[s]['hospedes']} pessoas", "url": f"/casas/{s}", "icons": atalho_ic}
                for s in ("mansao-diamante", "casa-cristal")]
    base = {"lang": "pt-BR", "dir": "ltr", "display": "standalone", "display_override": ["standalone", "minimal-ui"],
            "orientation": "portrait", "background_color": "#071E33", "theme_color": "#071E33", "icons": icones}
    site = {"id": "/", "name": "Vivamariscal · Casas de temporada em Bombinhas", "short_name": "Vivamariscal",
            "description": "Casas de temporada com piscina em Bombinhas, SC. Reserve direto ou pelo Airbnb.",
            "start_url": "/", "scope": "/", "categories": ["travel", "lifestyle"], **base, "shortcuts": atalhos}
    escrever("site.webmanifest", json.dumps(site, ensure_ascii=False, indent=2) + "\n")
    # app do painel: instala separado, abre direto no painel, atalhos para cada casa
    casas_painel = json.load(open(os.path.join(ROOT, "painel", "casas.json"), encoding="utf-8"))["casas"]
    painel = {"id": "/painel/", "name": "Painel Vivamariscal", "short_name": "Painel VM",
              "description": "Painel interno das casas: calendário, reservas e financeiro.",
              "start_url": "/painel/", "scope": "/painel/", **base,
              "shortcuts": [{"name": "Todas as casas", "short_name": "Todas", "url": "/painel/", "icons": atalho_ic}] +
                           [{"name": c["nome"], "short_name": c["nome"].replace("Casa ", ""), "url": f"/painel/{c['slug']}/", "icons": atalho_ic}
                            for c in casas_painel][:3]}
    escrever("painel/app.webmanifest", json.dumps(painel, ensure_ascii=False, indent=2) + "\n")


def painel_head():
    """Mesmo favicon e ícones do site no /painel, com manifesto próprio. Mantém noindex."""
    caminho = os.path.join(ROOT, "painel", "index.html")
    html = open(caminho, encoding="utf-8").read()
    ini, fim = "<!-- icones:inicio -->", "<!-- icones:fim -->"
    bloco = f'{ini}\n{icones_head("/")}\n<link rel="manifest" href="/painel/app.webmanifest">\n{fim}'
    if ini in html:
        html = html[:html.index(ini)] + bloco + html[html.index(fim) + len(fim):]
    else:
        html = html.replace('<link rel="icon" href="/assets/img/favicon.svg" type="image/svg+xml">', bloco)
    html = html.replace('<meta name="apple-mobile-web-app-title" content="Painel VM">\n', "")
    html = html.replace(ini, '<meta name="apple-mobile-web-app-title" content="Painel VM">\n' + ini, 1)
    escrever("painel/index.html", html)


if __name__ == "__main__":
    home()
    for c in CASAS:
        pagina_casa(c)
    robots()
    sitemap()
    llms()
    manifestos()
    painel_head()
    print("ok:", 1 + len(CASAS), "páginas")
