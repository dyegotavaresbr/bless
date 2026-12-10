"""Gera favicon e ícones do app (PWA, iOS, Android) a partir do símbolo dourado do logo.

    python3 favicons.py

Fonte: o símbolo embutido em assets/img/simbolo-escura.svg. Saídas em assets/img/ e favicon.ico na raiz.
"""
import base64
import io
import os
import re

from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.abspath(__file__))
IMG = os.path.join(ROOT, "assets", "img")
FUNDO = (11, 34, 56, 255)  # #0B2238, o azul-marinho do site


def simbolo():
    svg = open(os.path.join(IMG, "simbolo-escura.svg"), encoding="utf-8").read()
    dados = re.search(r'base64,([^"]+)', svg).group(1)
    im = Image.open(io.BytesIO(base64.b64decode(dados))).convert("RGBA")
    return im.crop(im.getchannel("A").point(lambda v: 255 if v > 24 else 0).getbbox())


def icone(lado, largura, raio=0.0, alto_y=0.5):
    """Quadrado `lado` px com o símbolo ocupando `largura` (fração) da largura.
    raio > 0 dá cantos arredondados transparentes; 0 = sangrado (maskable, iOS)."""
    esc = 4  # desenha maior e reduz, para bordas suaves
    L = lado * esc
    base = Image.new("RGBA", (L, L), (0, 0, 0, 0))
    mascara = Image.new("L", (L, L), 0)
    ImageDraw.Draw(mascara).rounded_rectangle((0, 0, L - 1, L - 1), radius=int(L * raio), fill=255)
    base.paste(Image.new("RGBA", (L, L), FUNDO), (0, 0), mascara)
    s = SIMBOLO
    w = int(L * largura)
    h = round(w * s.height / s.width)
    s = s.resize((w, h), Image.LANCZOS)
    base.alpha_composite(s, ((L - w) // 2, int(L * alto_y - h / 2)))
    return base.resize((lado, lado), Image.LANCZOS)


def salvar(im, nome):
    im.save(os.path.join(IMG, nome), optimize=True)


def favicon_svg():
    """SVG leve: reaproveita o WebP do símbolo, centrado num quadrado arredondado."""
    svg = open(os.path.join(IMG, "simbolo-escura.svg"), encoding="utf-8").read()
    dados = re.search(r'base64,([^"]+)', svg).group(1)
    s = SIMBOLO_ORIG
    w = 0.80 * 512
    h = w * s.height / s.width
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
            f'<rect width="512" height="512" rx="112" fill="#0B2238"/>'
            f'<image x="{(512 - w) / 2:.1f}" y="{(512 - h) / 2:.1f}" width="{w:.1f}" height="{h:.1f}" '
            f'href="data:image/webp;base64,{dados}"/></svg>')


SIMBOLO = simbolo()
SIMBOLO_ORIG = Image.open(io.BytesIO(base64.b64decode(re.search(r'base64,([^"]+)', open(os.path.join(IMG, "simbolo-escura.svg"), encoding="utf-8").read()).group(1))))

if __name__ == "__main__":
    # navegador (aba): símbolo grande para continuar legível em 16 px
    peq = {n: icone(n, 0.90, 0.18) for n in (16, 32, 48)}
    salvar(peq[16], "favicon-16.png")
    salvar(peq[32], "favicon-32.png")
    salvar(peq[48], "favicon-48.png")
    peq[48].save(os.path.join(ROOT, "favicon.ico"), sizes=[(16, 16), (32, 32), (48, 48)],
                 append_images=[peq[16], peq[32]])
    with open(os.path.join(IMG, "favicon.svg"), "w", encoding="utf-8") as f:
        f.write(favicon_svg())
    # iOS: quadrado sangrado (o iOS arredonda sozinho; transparência vira preto)
    salvar(icone(180, 0.72).convert("RGB"), "apple-touch-icon.png")
    # Android / PWA: "any" com cantos arredondados e "maskable" sangrado com margem de segurança
    for n in (192, 512):
        salvar(icone(n, 0.78, 0.22), f"icon-{n}.png")
        salvar(icone(n, 0.62).convert("RGB"), f"icon-maskable-{n}.png")
    # atalhos do app (menu de toque longo no ícone)
    salvar(icone(96, 0.78, 0.22), "atalho-96.png")
    # Windows (blocos fixados)
    salvar(icone(150, 0.62).convert("RGB"), "mstile-150.png")
    print("ícones gerados")
