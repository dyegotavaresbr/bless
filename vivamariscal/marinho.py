"""Desenhos marinhos em traço (SVG) e o mapa 3D de Bombinhas."""
import json
import math
import os

ROOT = os.path.dirname(os.path.abspath(__file__))


def _estrela():
    cx = cy = 50
    pts = []
    for i in range(5):
        a = -math.pi / 2 + i * 2 * math.pi / 5
        pts.append(("o", cx + 46 * math.cos(a), cy + 46 * math.sin(a)))
        b = a + math.pi / 5
        pts.append(("i", cx + 17 * math.cos(b), cy + 17 * math.sin(b)))
    # contorno: curvas que incham em direção às pontas
    d = ""
    ins = [p for p in pts if p[0] == "i"]
    outs = [p for p in pts if p[0] == "o"]
    d = f"M{ins[-1][1]:.1f} {ins[-1][2]:.1f}"
    for i in range(5):
        o, n = outs[i], ins[i]
        d += f" Q{o[1]:.1f} {o[2]:.1f} {n[1]:.1f} {n[2]:.1f}"
    pontos = ""
    for i in range(5):
        a = -math.pi / 2 + i * 2 * math.pi / 5
        for r in (12, 21, 30):
            pontos += f'<circle cx="{cx + r * math.cos(a):.1f}" cy="{cy + r * math.sin(a):.1f}" r="1.3"/>'
    return f'<svg viewBox="0 0 100 100"><path d="{d}"/>{pontos}</svg>'


def _concha():
    ribs = ""
    for i in range(9):
        t = math.pi * (0.12 + 0.76 * i / 8)
        x, y = 50 - 40 * math.cos(t), 52 - 38 * math.sin(t)
        ribs += f'<path d="M50 86 L{x:.1f} {y:.1f}"/>'
    return ('<svg viewBox="0 0 100 100"><path d="M50 86 C30 86 8 60 10 40 C12 18 30 10 50 10 C70 10 88 18 90 40 C92 60 70 86 50 86Z"/>'
            '<path d="M40 86 L36 94 L64 94 L60 86"/>' + ribs + '</svg>')


def _caramujo():
    d = "M50 50"
    for k in range(1, 160):
        t = k / 12
        r = 2.2 * math.exp(0.19 * t)
        d += f" L{50 + r * math.cos(t):.1f} {50 + r * math.sin(t):.1f}"
    return f'<svg viewBox="0 0 100 100"><path d="{d}"/></svg>'


def _gaivotas(n=3):
    aves = ""
    pos = [(0, 18, 1), (34, 0, .8), (62, 24, .65), (90, 8, .5)][:n]
    for i, (x, y, s) in enumerate(pos):
        aves += (f'<g transform="translate({x} {y}) scale({s})"><path class="asa" style="--d:{i * .37:.2f}s" '
                 'd="M0 10 Q10 0 20 10 Q30 0 40 10"/></g>')
    return f'<svg viewBox="-2 -4 120 50">{aves}</svg>'


ESTRELA, CONCHA, CARAMUJO = _estrela(), _concha(), _caramujo()


def gaivotas(n=3):
    return _gaivotas(n)


def deco(nome, cls, vel=0.12, giro=0):
    """Elemento decorativo com deriva ao rolar."""
    svg = {"estrela": ESTRELA, "concha": CONCHA, "caramujo": CARAMUJO, "gaivotas": _gaivotas(4)}[nome]
    return f'<span class="deco deco-{nome} {cls}" aria-hidden="true" data-deriva="{vel}" data-giro="{giro}">{svg}</span>'


# ------------------------------------------------------------ mapa 3D

PRAIAS = [
    # id, nome, x%, y% (sobre o contorno), texto
    ("bombas", "Bombas", 54.6, 29.2,
     "Calçadão com lojas, restaurantes, mercados e farmácias. Tudo a pé, a 100 m da areia."),
    ("mariscal", "Mariscal", 59.8, 60.3,
     "A praia mais badalada de Bombinhas, com selo Bandeira Azul e areia branca."),
    ("canto-grande", "Canto Grande", 61.0, 76.3,
     "Mar calmo e o pôr do sol mais famoso da região, visto do trapiche. Trilha do Morro do Macaco logo ali."),
]


def mapa(casas_por_praia, link_casa):
    d = json.load(open(os.path.join(ROOT, "mapa_bombinhas.json")))
    terra = " ".join(d["paths"])
    camadas = "".join(
        f'<svg class="mapa-camada" viewBox="0 0 1000 1322" style="--z:{z}" aria-hidden="true"><use href="#vm-terra"/></svg>'
        for z in range(1, 9))
    pins = ""
    for pid, nome, x, y, _ in PRAIAS:
        n = len(casas_por_praia[pid])
        pins += f"""<span class="pin-base" style="--x:{x}%;--y:{y}%" aria-hidden="true"></span>
<button type="button" class="pin" style="--x:{x}%;--y:{y}%" data-pin="{pid}" aria-pressed="false" aria-label="Praia de {nome}, {n} {'casa' if n == 1 else 'casas'}">
  <span class="pin-haste"><span class="pin-corpo"><span class="pin-cabeca">{n}</span><span class="pin-rotulo">{nome}</span></span></span>
</button>"""
    lista = ""
    for pid, nome, _, _, txt in PRAIAS:
        casas = ", ".join(link_casa(c) for c in casas_por_praia[pid])
        lista += f"""<article class="praia" data-praia-item="{pid}">
  <h3><button type="button" data-praia-btn="{pid}" aria-pressed="false">{nome}</button></h3>
  <p>{txt}</p>
  <p class="praia-casas">{casas}</p>
</article>"""
    return f"""<svg width="0" height="0" class="vm-defs" aria-hidden="true"><defs>
  <path id="vm-terra" d="{terra}"/>
  <clipPath id="vm-clip"><use href="#vm-terra"/></clipPath>
</defs></svg>
<div class="bombinhas-in">
  <div class="praias-txt">
    <h2>Três praias, três jeitos de curtir Bombinhas</h2>
    <p class="mapa-dica">Toque num pino para ver as casas daquela praia. Arraste o mapa para girar.</p>
    <div class="praias">{lista}</div>
  </div>
  <div class="mapa" data-mapa>
    <div class="mapa-palco" data-mapa-palco>
      <div class="mapa-plano" data-mapa-plano>
        <div class="mapa-mar" aria-hidden="true"></div>
        <span class="mapa-rotulo mr-oceano" aria-hidden="true">Oceano Atlântico</span>
        <span class="mapa-norte" aria-hidden="true"><svg viewBox="0 0 40 40"><path d="M20 3 L26 22 L20 19 L14 22Z"/><circle cx="20" cy="20" r="17"/></svg><b>N</b></span>
        <div class="mapa-terra">
          {camadas}
          <svg class="mapa-topo" viewBox="0 0 1000 1322" aria-hidden="true">
            <use href="#vm-terra" class="t-base"/>
            <g clip-path="url(#vm-clip)">
              <use href="#vm-terra" class="t-c1"/><use href="#vm-terra" class="t-c2"/><use href="#vm-terra" class="t-c3"/><use href="#vm-terra" class="t-areia"/>
            </g>
            <use href="#vm-terra" class="t-espuma"/>
          </svg>
          {pins}
        </div>
      </div>
    </div>
    <p class="mapa-fonte">Contorno da costa: © colaboradores do OpenStreetMap</p>
  </div>
</div>"""
