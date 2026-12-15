#!/usr/bin/env python3
"""Gera uma demonstração independente, com marca, pessoas, produtos e valores fictícios,
em ../demo-ficticia/ a partir do app (faceharmony/) e dos dados de exemplo (site/harmony/data.js).
Pode ser publicada como projeto próprio na Vercel."""
import colorsys, os, re, shutil
from PIL import Image, ImageDraw, ImageFont

SRC = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.normpath(os.path.join(SRC, '..'))
DST = os.path.join(ROOT, 'demo-ficticia')
MARCA, MONO, SUB = 'Lume Estética', 'LE', 'Gestão estética'
PROF = 'Marina Valente'
USERS = ("window.FH_DEMO_USERS = [\n"
         "  { rotulo: 'Entrar como administração', nome: 'Administração', papel: 'admin', email: 'admin@lume.demo', senha: 'demo1234' },\n"
         "  { rotulo: 'Entrar como vendedora', nome: 'Vendedora', papel: 'vendedora', email: 'vendedora@lume.demo', senha: 'demo1234' }\n];\n")

# ---------- cores: vinho vira azul-petróleo; dourado e cores de status ficam ----------
KEEP = {'b3261e', 'ff8a80', 'fbe3e1', '3d1817', '1d7a4d', '5fd39a', 'e3f4ea', '173326', 'fff', 'ffffff', '000', '000000'}
def shift(r, g, b):
    h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
    deg = h * 360
    if s < .06 or 28 <= deg <= 300:  # cinzas, dourados, verdes e azuis ficam
        return r, g, b
    d = ((deg - 340 + 540) % 360) - 180
    nh = ((188 + d * .35) % 360) / 360
    ns = s * (.85 if l > .85 else 1)
    return tuple(round(x * 255) for x in colorsys.hls_to_rgb(nh, l, ns))
def recolor(txt):
    def hx(m):
        v = m.group(1)
        if v.lower() in KEEP: return m.group(0)
        full = ''.join(c * 2 for c in v) if len(v) == 3 else v
        r, g, b = (int(full[i:i + 2], 16) for i in (0, 2, 4))
        return '#%02x%02x%02x' % shift(r, g, b)
    txt = re.sub(r'#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b(?![0-9a-fA-F])', hx, txt)
    def rg(m):
        r, g, b = shift(*(int(x) for x in m.group(1, 2, 3)))
        return f'rgb({r} {g} {b}{m.group(4)}'
    return re.sub(r'rgb\((\d+) (\d+) (\d+)(\s*/)', rg, txt)

# ---------- produtos fictícios: id antigo -> (id, nome, linha, apresentação, venda, custo) ----------
PROD = {
    'rich':     ('vsoft', 'Velura Soft', 'Velura Derm', '1 mL', 245, 166),
    'volume':   ('vdeep', 'Velura Deep', 'Velura Derm', '1 mL', 245, 166),
    'vplus':    ('vplus', 'Velura Deep Plus', 'Velura Derm', '1 mL', 270, 183),
    'biogelis': ('hyal', 'Hyalis Contour', 'Hyalis Lab', '2 mL (2 × 1 mL)', 410, 281),
    'belotero': ('aqua', 'Aquelle Intense', 'Aquelle', '1 mL', 280, 192),
    'subskin':  ('fbody', 'Fillora Body', 'Fillora', '3 mL (3 × 1 mL)', 690, 470),
    'radiesse': ('colg', 'Colágenix CaHA', 'Colágenix', '1,5 mL', 720, 498),
    'sculptra': ('rplla', 'Restaura PLLA', 'Restaura Bio', '150 mg / 5 mL', 880, 603),
    'dysport':  ('neur', 'Neurela 500', 'Neurela', '500 UI', 1190, 845),
    'botox':    ('toxy', 'Toxyra 200', 'Toxyra', '200 UI', 990, 701),
    'xeomin':   ('botu', 'Botulina 100', 'Botulina Pharma', '100 U', 640, 448),
}
PESSOAS = [('Lorena Gurgel', PROF), ('Camila Rocha', 'Bianca Fontes'), ('Rafael Moura', 'Caio Mendes'), ('Juliana Pires', 'Lívia Sampaio')]
FORN = [('Dermo Distribuidora Nordeste', 'Distribuidora Aurora Derm'), ('AestheticPharma Distribuição', 'Prisma Médica Distribuição'), ('MedFill Comércio de Produtos Médicos', 'Linha Fina Produtos Estéticos')]

def dados():
    d = open(os.path.join(ROOT, 'site', 'harmony', 'data.js'), encoding='utf-8').read()
    d = d.replace('Dados de exemplo da Face Harmony', 'Dados fictícios da demonstração Lume Estética')
    d = d.replace("empresa: 'Face Harmony', slogan: 'Produtos injetáveis estéticos'", f"empresa: '{MARCA}', slogan: 'Estética avançada (demonstração)'")
    d = d.replace('meta: 220000', 'meta: 180000')
    for a, b in PESSOAS + FORN: d = d.replace(a, b)
    d = d.replace('Agenda da Lorena', 'Agenda da profissional')
    # telefones: prefixo fictício
    d = re.sub(r"'5585984253135'", "'5511900000000'", d)
    d = re.sub(r"'55859911100(\d\d)'", r"'55119000000\1'", d)
    d = d.replace("'5585' + (988000000", "'5511' + (900000000").replace("'5585' + (996000000", "'5511' + (900100000")
    d = re.sub(r"cnpj: '[\d./-]+'", lambda m, it=iter(['00.111.222/0001-00', '00.333.444/0001-00', '00.555.666/0001-00']): f"cnpj: '{next(it)}'", d)
    # produtos
    for old, (nid, nome, linha, apres, venda, custo) in PROD.items():
        d = re.sub(r"\{ id: '%s', nome: '[^']*', linha: '[^']*', cat: '(\w+)', apres: '[^']*', img: '[^']*', venda: \d+, custo: \d+" % old,
                   lambda m: f"{{ id: '{nid}', nome: '{nome}', linha: '{linha}', cat: '{m.group(1)}', apres: '{apres}', img: '{nid}', venda: {venda}, custo: {custo}", d)
    for old, (nid, *_rest) in PROD.items():
        d = re.sub(r"(?<![\w])'%s'" % old, f"'{nid}'", d)
        d = re.sub(r"(?<=[{ ,])%s:" % old, f"{nid}:", d)
    d = d.replace('Bioestimulador Sculptra', 'Bioestimulador PLLA').replace('Bioestimulador Radiesse', 'Bioestimulador CaHA')
    for bad in ('Face Harmony', 'Lorena', 'Botox', 'Dysport', 'Xeomin', 'Radiesse', 'Sculptra', 'Croma', 'Belotero', 'Subskin', 'Biogelis', '5585'):
        assert bad not in d, bad
    return recolor(d)

def imagens():
    os.makedirs(os.path.join(DST, 'img'), exist_ok=True)
    fs = '/usr/share/fonts/truetype/dejavu/'
    serif = ImageFont.truetype(fs + 'DejaVuSerif-Bold.ttf', 25)
    sans = ImageFont.truetype(fs + 'DejaVuSans.ttf', 14)
    small = ImageFont.truetype(fs + 'DejaVuSans-Bold.ttf', 12)
    cores = {'preenchedor': ((24, 98, 112), (214, 236, 238)), 'bioestimulador': ((120, 92, 40), (243, 233, 214)), 'toxina': ((40, 58, 104), (222, 228, 243))}
    cat = {k: re.search(r"id: '%s'.*?cat: '(\w+)'" % k, open(os.path.join(ROOT, 'site', 'harmony', 'data.js'), encoding='utf-8').read()).group(1) for k in PROD}
    for old, (nid, nome, linha, apres, *_x) in PROD.items():
        c, bg = cores[cat[old]]
        im = Image.new('RGB', (240, 246), (250, 249, 247)); dr = ImageDraw.Draw(im)
        dr.polygon([(44, 58), (178, 40), (206, 62), (206, 206), (70, 222), (44, 200)], fill=(226, 224, 220))
        dr.polygon([(44, 58), (178, 40), (206, 62), (72, 80)], fill=bg)
        dr.polygon([(178, 40), (206, 62), (206, 206), (178, 190)], fill=tuple(int(x * .8) for x in bg))
        dr.rectangle([44, 80, 178, 200], fill=(255, 255, 255)); dr.rectangle([44, 168, 178, 200], fill=c)
        dr.text((54, 90), linha.upper()[:16], font=small, fill=c)
        palavras = nome.split(' '); l1 = palavras[0]; l2 = ' '.join(palavras[1:])
        dr.text((54, 108), l1, font=serif, fill=(30, 34, 40)); dr.text((54, 138), l2[:12], font=sans, fill=(70, 74, 80))
        dr.text((54, 176), apres[:18], font=small, fill=(255, 255, 255))
        im.save(os.path.join(DST, 'img', nid + '.webp'), 'WEBP', quality=86)
    icon = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="#e9cf9a"/><stop offset="1" stop-color="#b98a4e"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="#6b132b"/><path d="M12 20C26 12 42 11 54 14" fill="none" stroke="url(#g)" stroke-width="3" stroke-linecap="round"/><text x="32" y="47" text-anchor="middle" font-family="Georgia,serif" font-size="26" font-weight="700" fill="#fbf0ee">{MONO}</text></svg>'
    open(os.path.join(DST, 'img', 'icon.svg'), 'w').write(recolor(icon))

def absolutos(pasta, prefixo):
    """No site a página é servida sem barra final: troca caminhos relativos por absolutos."""
    p = os.path.join(pasta, 'index.html'); h = open(p, encoding='utf-8').read()
    for a in ('href="img/', 'href="app.css"', 'src="data.js"', 'src="app.js"'):
        h = h.replace(a, a.replace('"', '"' + prefixo, 1))
    open(p, 'w', encoding='utf-8').write(h)
    p = os.path.join(pasta, 'app.js'); j = open(p, encoding='utf-8').read()
    assert j.count('src="img/${') == 2
    open(p, 'w', encoding='utf-8').write(j.replace('src="img/${', 'src="' + prefixo + 'img/${'))

def main():
    if os.path.isdir(DST): shutil.rmtree(DST)
    os.makedirs(DST)
    shutil.copytree(os.path.join(SRC, 'fonts'), os.path.join(DST, 'fonts'))
    open(os.path.join(DST, 'app.css'), 'w', encoding='utf-8').write(recolor(open(os.path.join(SRC, 'app.css'), encoding='utf-8').read()))
    js = open(os.path.join(SRC, 'app.js'), encoding='utf-8').read()
    open(os.path.join(DST, 'app.js'), 'w', encoding='utf-8').write(recolor(js))
    open(os.path.join(DST, 'data.js'), 'w', encoding='utf-8').write(dados() + "\nwindow.FH_KEY = 'lume-demo-v1';\n" + USERS)
    h = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
    h = h.replace('<title>Face Harmony · Gestão</title>', f'<title>{MARCA} · Gestão (demonstração)</title>')
    h = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="Demonstração do Bless Estética, sistema de gestão para clínicas de estética: vendas, estoque com lote e validade, agenda, financeiro e comissões. Dados fictícios.">', h)
    h = h.replace('<meta name="robots" content="noindex,nofollow">', '<meta name="robots" content="noindex,nofollow">') if 'robots' in h else h.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n<meta name="robots" content="noindex,nofollow">')
    h = h.replace('aria-label="Face Harmony, ir para o início"', f'aria-label="{MARCA}, ir para o início"')
    h = h.replace('>FH</span>', f'>{MONO}</span>').replace('<b>Face Harmony</b>', f'<b>{MARCA}</b>').replace('<small>Gestão estética</small>', f'<small>{SUB}</small>')
    h = h.replace('<h1>Face Harmony</h1>', f'<h1>{MARCA}</h1>').replace('Gestão estética · acesso restrito', 'Demonstração · dados fictícios')
    h = h.replace('<p class="login__note">Venda exclusiva para profissionais legalmente habilitados.</p>',
                  '<p class="login__or">Ou entre com um acesso de demonstração</p>\n    <div class="login__demos" id="loginDemo"></div>\n    <p class="login__note">Sistema de gestão para clínicas de estética da <a href="https://blesstecnologia.com.br/estetica">Bless Tecnologia</a>.</p>')
    h = h.replace('<script src="vendor/supabase.js"></script>', '<script src="data.js"></script>')
    assert 'Face Harmony' not in h and 'Lorena' not in h and 'supabase' not in h and 'loginDemo' in h
    open(os.path.join(DST, 'index.html'), 'w', encoding='utf-8').write(recolor(h))
    imagens()
    open(os.path.join(DST, '.gitignore'), 'w').write('.vercel\n.env*.local\n')
    open(os.path.join(DST, 'robots.txt'), 'w').write('User-agent: *\nDisallow: /\n')
    open(os.path.join(DST, 'vercel.json'), 'w').write('''{
  "cleanUrls": true,
  "headers": [
    { "source": "/(img|fonts)/(.*)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=2592000, stale-while-revalidate=86400" }] },
    { "source": "/(app.js|app.css|data.js)", "headers": [{ "key": "Cache-Control", "value": "public, max-age=0, must-revalidate" }] },
    { "source": "/(.*)", "headers": [
      { "key": "Content-Security-Policy", "value": "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; frame-src 'none'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'" },
      { "key": "X-Content-Type-Options", "value": "nosniff" },
      { "key": "Referrer-Policy", "value": "strict-origin-when-cross-origin" },
      { "key": "X-Frame-Options", "value": "DENY" },
      { "key": "X-Robots-Tag", "value": "noindex, nofollow" }
    ] }
  ]
}
''')
    site = os.path.join(ROOT, 'site', 'estetica', 'demo')
    if os.path.isdir(site): shutil.rmtree(site)
    shutil.copytree(DST, site, ignore=shutil.ignore_patterns('fonts', 'vercel.json', 'robots.txt', '.gitignore', '.vercel'))
    absolutos(site, '/estetica/demo/')
    print('demo fictícia gerada em', DST, 'e', site)

main()
