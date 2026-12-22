# Gera site/tibau/index.html: o Tibau Paradise em 3D realista, no modelo do Village do Conde.
# Renders: Blender (Cycles) a partir do modelo 3D do condomínio (src/build_blender.py, src/voo_blender.py)
# e do chalé decorado (src/interior_blender.py, src/sol_blender.py), sol real de Tibau. Situação dos chalés FICTÍCIA.
import json, os, html
AQUI = os.path.dirname(os.path.abspath(__file__))
import time, hashlib, re, glob
V = time.strftime('%Y%m%d%H%M')

VISTAS = [
    {'nome': 'Visão geral', 'frase': 'As duas fileiras curvas de chalés, o jardim de coqueiros no meio e o lazer no canto, na parte alta de Tibau.'},
    {'nome': 'Rumo ao mar', 'frase': 'O condomínio a poucas quadras da praia: Tibau inteira entre os chalés e o mar.'},
    {'nome': 'Lazer', 'frase': 'Piscina com ilha e prainha, bar molhado, deck e a área gourmet coberta.'},
    {'nome': 'Os chalés', 'frase': '22 chalés duplex de 111 m², cada um com garagem na porta e sacadas no superior.'},
    {'nome': 'Portaria', 'frase': 'Uma só entrada, com guarita elevada e muro em todo o terreno.'},
    {'nome': 'Acima de Tibau', 'frase': 'Do alto: o bairro, as avenidas e a orla logo ali.'},
]
SACADAS = [
    {'id': '03', 'nome': 'Chalé 03 · Bloco A', 'frase': 'Da sacada dos fundos, o jardim de coqueiros e as fachadas do Bloco B.'},
    {'id': '08', 'nome': 'Chalé 08 · Bloco A', 'frase': 'No meio da fileira: a rua interna, os coqueiros e o céu aberto de Tibau.'},
    {'id': '17', 'nome': 'Chalé 17 · Bloco B', 'frase': 'Da sacada da suíte, o jardim e os fundos do Bloco A, com as varandas e as poltronas.'},
    {'id': '20', 'nome': 'Chalé 20 · Bloco B', 'frase': 'Perto do lazer: a piscina, a ilha e a área gourmet logo abaixo da sacada.'},
]
LAZER = [
    {'id': 'piscina', 'nome': 'Piscina', 'frase': 'A piscina redonda com ilha de coqueiros, prainha e deck, e a área gourmet ao fundo.'},
    {'id': 'bar', 'nome': 'Bar molhado', 'frase': 'O balcão dentro d\'água, com bancos submersos e pergolado de madeira, junto da área gourmet.'},
    {'id': 'chales', 'nome': 'Jardim', 'frase': 'O jardim dos fundos, com coqueiros, gramado e as varandas térreas de cada chalé.'},
    {'id': 'portaria', 'nome': 'Portaria', 'frase': 'O pórtico de entrada com a guarita elevada e o muro em todo o terreno.'},
]
DENTRO = [
    {'id': 'sala', 'nome': 'Sala', 'frase': 'Sala de estar e jantar integradas, abertas para a varanda e o jardim.'},
    {'id': 'cozinha', 'nome': 'Cozinha', 'frase': 'Cozinha americana aberta para a sala, com área de serviço separada.'},
    {'id': 'suite1', 'nome': 'Suíte', 'frase': 'A suíte nos fundos do superior, com varanda e banheiro privativo.'},
    {'id': 'suite2', 'nome': 'Suíte, da varanda', 'frase': 'A suíte vista da porta da varanda: cama de casal, espelho e armário.'},
    {'id': 'suite3', 'nome': 'Suíte, a cama', 'frase': 'A cabeceira e a luz da tarde que entra pela porta-janela.'},
    {'id': 'quarto', 'nome': 'Quarto 2', 'frase': 'O quarto 2, também com varanda, na frente do superior.'},
]
SOL = {'cima': 14, 'datas': [
    {'id': '2026-12-21', 'nome': 'Verão', 'dia': '21/12', 'desc': 'Solstício de dezembro: o sol mais ao sul do ano e o dia mais longo.',
     'q': [[6, 9.5, 113.0], [7, 23.3, 113.4], [8, 36.9, 115.8], [9, 50.1, 121.3], [10, 62.0, 133.7], [11, 70.3, 161.4], [12, 69.8, 202.5], [13, 60.9, 228.1], [14, 48.7, 239.5], [15, 35.5, 244.6], [16, 21.8, 246.7], [17, 8.1, 247.0]]},
    {'id': '2026-03-20', 'nome': 'Equinócio', 'dia': '20/03', 'desc': 'Equinócio: o sol nasce no leste, se põe no oeste e passa quase a pino ao meio-dia.',
     'q': [[6, 5.7, 90.1], [7, 20.7, 88.8], [8, 35.6, 87.2], [9, 50.5, 84.9], [10, 65.3, 80.6], [11, 79.7, 65.1], [12, 82.8, 307.4], [13, 68.9, 281.4], [14, 54.1, 276.0], [15, 39.2, 273.4], [16, 24.2, 271.7], [17, 9.3, 270.4]]},
    {'id': '2026-06-21', 'nome': 'Inverno', 'dia': '21/06', 'desc': 'Solstício de junho: o sol mais ao norte do ano e o dia mais curto.',
     'q': [[6, 4.9, 65.9], [7, 18.4, 63.3], [8, 31.5, 58.7], [9, 43.7, 50.7], [10, 54.1, 37.0], [11, 60.8, 14.3], [12, 60.8, 346.0], [13, 54.2, 323.2], [14, 43.8, 309.4], [15, 31.6, 301.4], [16, 18.5, 296.7], [17, 5.0, 294.1]]},
]}
HORAS_VIDEO = [h for h in ('08h', '17h', 'noite') if os.path.exists(os.path.join(AQUI, '..', 'm', 'voo', h, 'voo.mp4'))]
_h = hashlib.sha256()
for _f in sorted(glob.glob(os.path.join(AQUI, '..', 'm', '**', '*.*'), recursive=True)): _h.update(os.path.relpath(_f, AQUI).encode() + open(_f, 'rb').read())
MV = _h.hexdigest()[:10]   # muda só quando alguma mídia muda
DADOS = {'base': '/m', 'mv': MV, 'zap': '558421425316', 'voo': {'fps': 24, 'q': 48, 'horas': HORAS_VIDEO},
         'vistas': VISTAS, 'sacadas': SACADAS, 'lazer': LAZER, 'dentro': DENTRO, 'sol': SOL}

def e(s): return html.escape(s, quote=True)
cards = ''.join('<button type="button" class="card" data-i="%d" aria-pressed="%s"><img src="/m/thumbs/%d.webp" width="360" height="203" alt="" aria-hidden="true" decoding="async"><span>%s</span></button>'
                % (i, 'true' if i == 0 else 'false', i, e(v['nome'])) for i, v in enumerate(VISTAS))
rumo = ''.join('<i%s></i>' % (' class="on"' if i == 0 else '') for i in range(len(VISTAS)))
abas_sac = ''.join('<button type="button" class="aba" data-v="%s" aria-pressed="%s"><img src="/m/sacada/%s-17h-t.webp" width="320" height="160" alt="" aria-hidden="true" loading="lazy"><span>Chalé %s</span></button>'
                   % (s['id'], 'true' if k == 0 else 'false', s['id'], s['id']) for k, s in enumerate(SACADAS))
abas_laz = ''.join('<button type="button" class="aba" data-v="%s" aria-pressed="%s"><img src="/m/lazer/%s-17h-t.webp" width="320" height="180" alt="" aria-hidden="true" loading="lazy"><span>%s</span></button>'
                   % (a['id'], 'true' if k == 0 else 'false', a['id'], e(a['nome'])) for k, a in enumerate(LAZER))
abas_den = ''.join('<button type="button" class="aba" data-v="%s" aria-pressed="%s"><img src="/m/dentro/%s-t.webp" width="320" height="200" alt="" aria-hidden="true" loading="lazy"><span>%s</span></button>'
                   % (a['id'], 'true' if k == 0 else 'false', a['id'], e(a['nome'])) for k, a in enumerate(DENTRO))

T = open(os.path.join(AQUI, 'index.src.html'), encoding='utf-8').read()
for k, v in {'{{V}}': V, '{{CARDS}}': cards, '{{RUMO}}': rumo, '{{N}}': str(len(VISTAS)), '{{ABAS_SAC}}': abas_sac, '{{ABAS_LAZ}}': abas_laz,
             '{{ABAS_DEN}}': abas_den, '{{V0}}': e(VISTAS[0]['nome']), '{{F0}}': e(VISTAS[0]['frase']), '{{S0T}}': e(SACADAS[0]['nome']), '{{S0F}}': e(SACADAS[0]['frase']),
             '{{L0}}': e(LAZER[0]['frase']), '{{D0}}': e(DENTRO[0]['frase']),
             '{{DADOS}}': json.dumps(DADOS, ensure_ascii=False).replace('</', '<\\/')}.items():
    T = T.replace(k, v)
T = re.sub(r'(/m/[\w/-]+\.(?:webp|mp4|jpg))', r'\1?v=' + MV, T)
assert '{{' not in T, T[T.index('{{'):T.index('{{')+40]
open(os.path.join(AQUI, '..', 'index.html'), 'w', encoding='utf-8').write(T)
print('index.html ok', len(T), 'bytes; vídeo:', HORAS_VIDEO)

# tour 3D (/3d): página do tour no modelo do Village; o motor é src/tour.js empacotado em js/tour.js (src/empacotar.sh)
T3 = open(os.path.join(AQUI, '3d.src.html'), encoding='utf-8').read().replace('{{V}}', V)
assert '{{' not in T3
open(os.path.join(AQUI, '..', '3d.html'), 'w', encoding='utf-8').write(T3)
print('3d.html ok', len(T3), 'bytes')
