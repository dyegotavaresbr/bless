"""Gera o vídeo simulado do episódio 1 (T1:E1 · De onde vem o desconto?).

Uso: python3 -I make_video.py <assets_dir> <fonts_dir> <saida.mp4>
Cada cena = fundo com movimento lento (Ken Burns) + camada de texto com fade.
"""
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ASSETS, FONTS, OUT = Path(sys.argv[1]), Path(sys.argv[2]), Path(sys.argv[3])
WORK = Path(__file__).parent / "build"
WORK.mkdir(exist_ok=True)
W, H, FPS = 1280, 720, 30
RED = (229, 9, 20)
RED_SOFT = (214, 40, 40)
WHITE = (245, 245, 245)
GREY = (185, 185, 185)
GREEN = (70, 200, 120)


def font(name, size):
    files = {
        "display": "bebas-neue-latin-400-normal.woff",
        "title": "dm-serif-display-latin-400-normal.woff",
        "bold": "roboto-latin-700-normal.woff",
        "regular": "roboto-latin-400-normal.woff",
    }
    return ImageFont.truetype(str(FONTS / files[name]), size)


def gradient_layer(strength_left=235, strength_bottom=200, full=0):
    """Escurece a esquerda e a base, como os destaques de streaming."""
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    px = layer.load()
    for x in range(W):
        left = max(0.0, 1 - x / (W * 0.72)) * strength_left
        for y in range(H):
            bottom = max(0.0, (y - H * 0.45) / (H * 0.55)) * strength_bottom
            a = int(min(255, max(left, bottom, full)))
            px[x, y] = (10, 10, 10, a)
    return layer


GRAD = gradient_layer()
GRAD_FULL = gradient_layer(full=150)


def watermark(draw):
    f = font("regular", 18)
    draw.text((W - 28, 26), "VÍDEO SIMULADO · DEMONSTRAÇÃO", font=f, fill=(255, 255, 255, 150), anchor="ra")


def rating(draw, x, y):
    draw.rounded_rectangle((x, y, x + 34, y + 34), radius=5, fill=(0, 152, 70, 255))
    draw.text((x + 17, y + 18), "L", font=font("bold", 22), fill=WHITE, anchor="mm")


def wrap(draw, text, fnt, max_width):
    words, lines, line = text.split(), [], ""
    for word in words:
        test = f"{line} {word}".strip()
        if draw.textlength(test, font=fnt) <= max_width:
            line = test
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def kicker(draw, x, y, text):
    draw.text((x, y), "L", font=font("display", 44), fill=RED, anchor="ls")
    draw.text((x + 30, y - 4), text, font=font("bold", 20), fill=WHITE, anchor="ls")


def bullet_list(draw, x, y, items, size=30, gap=62, color=RED_SOFT):
    for index, (head, sub) in enumerate(items):
        top = y + index * gap
        draw.rounded_rectangle((x, top + 6, x + 8, top + 42), radius=3, fill=color)
        draw.text((x + 26, top), head, font=font("bold", size), fill=WHITE)
        if sub:
            draw.text((x + 26, top + size + 6), sub, font=font("regular", 20), fill=GREY)


# ---------- cenas ----------

def scene_intro(img):
    d = ImageDraw.Draw(img)
    logo = Image.open(ASSETS / "lanceflix-logo.png").convert("RGBA")
    logo = logo.resize((int(logo.width * 0.9), int(logo.height * 0.9)), Image.LANCZOS)
    img.alpha_composite(logo, ((W - logo.width) // 2, (H - logo.height) // 2 - 30))
    d.text((W // 2, H // 2 + 115), "APRESENTA", font=font("bold", 22), fill=GREY, anchor="mm")


def scene_title(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 250, "UMA SÉRIE LANCEFLIX")
    d.text((70, 262), "Bastidores", font=font("title", 104), fill=WHITE)
    d.text((70, 372), "do Leilão", font=font("title", 104), fill=WHITE)
    rating(d, 72, 512)
    d.text((122, 529), "T1:E1  ·  De onde vem o desconto?", font=font("bold", 28), fill=WHITE, anchor="lm")
    d.text((72, 576), "Temporada 1 · Primeiros passos na assessoria", font=font("regular", 22), fill=GREY)
    watermark(d)


def scene_question(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 210, "A PERGUNTA DO EPISÓDIO")
    y = 250
    for line in wrap(d, "Por que um imóvel chega ao leilão custando bem menos que o mercado?", font("title", 64), 760):
        d.text((70, y), line, font=font("title", 64), fill=WHITE)
        y += 76
    d.text((72, y + 20), "Todo desconto tem uma origem — e entender essa origem é o primeiro passo.", font=font("regular", 24), fill=GREY)
    watermark(d)


def scene_origins(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 150, "DE ONDE VÊM OS IMÓVEIS")
    d.text((70, 165), "Três caminhos até o leilão", font=font("title", 56), fill=WHITE)
    bullet_list(d, 74, 270, [
        ("Financiamento não pago", "Alienação fiduciária: o banco retoma o imóvel e precisa vendê-lo."),
        ("Dívida cobrada na Justiça", "Leilão judicial para quitar credores, condomínio ou impostos."),
        ("Estoque de bancos", "Imóveis já retomados, vendidos em leilão ou venda direta."),
    ], gap=96)
    watermark(d)


def scene_reasons(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 150, "POR QUE O PREÇO CAI")
    d.text((70, 165), "O desconto tem motivo", font=font("title", 56), fill=WHITE)
    bullet_list(d, 74, 270, [
        ("Quem vende tem pressa", "O objetivo é recuperar o crédito, não maximizar o preço."),
        ("Poucos compradores preparados", "Regras, prazos e pagamento à vista afastam a concorrência."),
        ("Riscos precificados", "Ocupação, dívidas e documentação incerta reduzem o valor."),
    ], gap=96)
    watermark(d)


def money(value):
    return "R$ " + f"{value:,.0f}".replace(",", ".")


def scene_numbers(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 120, "EXEMPLO SIMULADO")
    d.text((70, 135), "Abaixo do mercado não é igual a lucro", font=font("title", 50), fill=WHITE)
    lance, mercado = 180_000, 320_000
    despesas = lance * 0.05 + lance * 0.03 + lance * 0.05 + 15_000
    total = lance + despesas
    rows = [
        ("Preço de referência", money(mercado), GREY),
        ("Lance vencedor", money(lance), WHITE),
        ("Comissão, ITBI, registro e reserva", "+ " + money(despesas), (255, 170, 80)),
        ("Investimento total", money(total), WHITE),
        ("Diferença antes da revenda", money(mercado - total), GREEN),
    ]
    y = 225
    for index, (label, value, color) in enumerate(rows):
        if index in (3, 4):
            d.line((74, y - 10, 760, y - 10), fill=(255, 255, 255, 60), width=1)
        weight = "bold" if index >= 3 else "regular"
        d.text((74, y), label, font=font(weight, 28), fill=color)
        d.text((760, y), value, font=font("bold", 30), fill=color, anchor="ra")
        y += 64
    d.text((74, y + 18), "Ainda faltam tempo de venda, corretagem e impostos — veja a calculadora.", font=font("regular", 21), fill=GREY)
    watermark(d)


def scene_checklist(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 150, "ANTES DE QUALQUER LANCE")
    d.text((70, 165), "Desconto não é compra segura", font=font("title", 56), fill=WHITE)
    items = [("Edital", "Regras, prazos e responsabilidades"), ("Matrícula", "Registros, ônus e averbações"),
             ("Ocupação", "Quem ocupa e o custo da posse"), ("Débitos", "IPTU, condomínio e quem paga")]
    for index, (head, sub) in enumerate(items):
        col, row = index % 2, index // 2
        x, y = 74 + col * 390, 275 + row * 120
        d.rounded_rectangle((x, y, x + 360, y + 98), radius=12, fill=(30, 30, 30, 215), outline=(255, 255, 255, 40))
        d.ellipse((x + 18, y + 30, x + 56, y + 68), fill=RED)
        d.text((x + 37, y + 49), str(index + 1), font=font("bold", 22), fill=WHITE, anchor="mm")
        d.text((x + 74, y + 22), head, font=font("bold", 28), fill=WHITE)
        d.text((x + 74, y + 58), sub, font=font("regular", 18), fill=GREY)
    watermark(d)


def scene_next(img):
    d = ImageDraw.Draw(img)
    kicker(d, 72, 230, "NO PRÓXIMO EPISÓDIO")
    d.text((70, 245), "Do perfil do cliente", font=font("title", 72), fill=WHITE)
    d.text((70, 330), "à entrega das chaves", font=font("title", 72), fill=WHITE)
    d.text((72, 445), "T1:E2 · O papel de quem orienta o comprador", font=font("bold", 26), fill=WHITE)
    d.text((72, 600), "Conteúdo simulado para demonstração da plataforma. Não é recomendação de investimento.", font=font("regular", 18), fill=GREY)
    watermark(d)


SCENES = [
    # (fundo, duração, desenho, camada escura, zoom de/até)
    (None, 5.0, scene_intro, None, None),
    ("hero.jpg", 7.0, scene_title, GRAD, (1.0, 1.10)),
    ("caminho-assessor.jpg", 8.0, scene_question, GRAD, (1.12, 1.0)),
    ("leilao-caixa.jpg", 11.0, scene_origins, GRAD_FULL, (1.0, 1.12)),
    ("encontrar-imoveis.jpg", 11.0, scene_reasons, GRAD_FULL, (1.12, 1.0)),
    ("calcular-custos.jpg", 13.0, scene_numbers, GRAD_FULL, (1.0, 1.10)),
    ("analisar-imovel.jpg", 11.0, scene_checklist, GRAD_FULL, (1.10, 1.0)),
    ("assessora-leiloes.jpg", 8.0, scene_next, GRAD, (1.0, 1.08)),
]
XFADE = 0.8


def run(cmd):
    result = subprocess.run(cmd, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
    if result.returncode:
        sys.exit(result.stderr[-2500:])


def build_scene(index, background, duration, draw, shade, zoom):
    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    if shade is not None:
        overlay.alpha_composite(shade)
    draw(overlay)
    overlay_path = WORK / f"overlay{index}.png"
    overlay.save(overlay_path)
    clip = WORK / f"scene{index}.mp4"
    frames = int(duration * FPS)
    if background is None:
        bg = ["-f", "lavfi", "-i", f"color=c=0x0a0a0a:s={W}x{H}:r={FPS}:d={duration}"]
        base = "[0:v]format=yuv420p[bg]"
    else:
        src = Image.open(ASSETS / background).convert("RGB")
        src = src.resize((W * 2, H * 2), Image.LANCZOS).filter(ImageFilter.GaussianBlur(1.2))
        bg_path = WORK / f"bg{index}.png"
        src.save(bg_path)
        z0, z1 = zoom
        bg = ["-loop", "1", "-framerate", str(FPS), "-t", str(duration), "-i", str(bg_path)]
        base = (f"[0:v]zoompan=z='{z0}+({z1}-{z0})*on/{frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
                f":d={frames}:s={W}x{H}:fps={FPS},format=yuv420p[bg]")
    fade_in = 0.6 if index else 1.2
    graph = (f"{base};[1:v]format=rgba,fade=t=in:st=0.3:d={fade_in}:alpha=1[ov];"
             f"[bg][ov]overlay=0:0:format=auto,trim=duration={duration},setpts=PTS-STARTPTS[v]")
    run(["ffmpeg", "-y", *bg, "-loop", "1", "-framerate", str(FPS), "-t", str(duration), "-i", str(overlay_path),
         "-filter_complex", graph, "-map", "[v]", "-r", str(FPS), "-c:v", "libx264", "-preset", "medium",
         "-crf", "18", "-pix_fmt", "yuv420p", str(clip)])
    return clip


def main():
    clips = [build_scene(i, *scene) for i, scene in enumerate(SCENES)]
    durations = [scene[1] for scene in SCENES]
    inputs, chain, offset, last = [], [], 0.0, "[0:v]"
    for clip in clips:
        inputs += ["-i", str(clip)]
    for i in range(1, len(clips)):
        offset += durations[i - 1] - XFADE
        label = f"[x{i}]"
        chain.append(f"{last}[{i}:v]xfade=transition=fade:duration={XFADE}:offset={offset:.2f}{label}")
        last = label
    total = sum(durations) - XFADE * (len(clips) - 1)
    # Trilha ambiente sintetizada: acorde suave com respiração lenta e um impacto grave na abertura.
    audio = (f"aevalsrc='0.05*sin(2*PI*110*t)*(0.6+0.4*sin(2*PI*0.08*t))+0.035*sin(2*PI*164.81*t)*(0.6+0.4*sin(2*PI*0.06*t+1))"
             f"+0.03*sin(2*PI*220*t)*(0.5+0.5*sin(2*PI*0.05*t+2))+0.022*sin(2*PI*329.63*t)*(0.5+0.5*sin(2*PI*0.07*t+3))"
             f"+0.35*sin(2*PI*48*t)*exp(-2.2*t)':s=44100:d={total:.2f},"
             f"lowpass=f=1800,afade=t=in:d=0.4,afade=t=out:st={total - 3:.2f}:d=3,volume=1.6[a]")
    graph = ";".join(chain) + f";{last}format=yuv420p[v];{audio}"
    run(["ffmpeg", "-y", *inputs, "-filter_complex", graph, "-map", "[v]", "-map", "[a]", "-c:v", "libx264",
         "-preset", "slow", "-crf", "26", "-profile:v", "high", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "96k",
         "-movflags", "+faststart", str(OUT)])
    # Pôster/miniatura do episódio a partir do quadro de título.
    run(["ffmpeg", "-y", "-ss", "8.5", "-i", str(OUT), "-frames:v", "1", "-q:v", "3", str(OUT.with_suffix(".jpg"))])
    print(f"ok {OUT} {total:.1f}s")


if __name__ == "__main__":
    main()
