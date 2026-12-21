# Converte os renders de site_r/ para site/tibau/m/ (webp) — pula o que falta.
import os, sys, glob, subprocess
from PIL import Image
R = '/tmp/claude-0/s/896661208227/scratchpad/bl3d/site_r/'
B = '/tmp/claude-0/s/896661208227/scratchpad/bl3d/'
M = '/home/user/bless/site/tibau/m/'
def sv(src, dst, size=None, q=80, bg=None):
    if not os.path.exists(src): return False
    if os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src) and '-f' not in sys.argv: return True
    im = Image.open(src)
    if bg and im.mode == 'RGBA':
        b = Image.new('RGBA', im.size, bg); b.alpha_composite(im); im = b
    im = im.convert('RGB')
    if size: im = im.resize(size, Image.LANCZOS)
    os.makedirs(os.path.dirname(dst), exist_ok=True); im.save(dst, 'WEBP', quality=q, method=6); return True
H = ('08h', '17h', 'noite')
n = 0
for i in range(6):
    for h in H: n += sv(R + 'p%d-%s.png' % (i, h), M + 'paradas/%d-%s.webp' % (i, h), (1920, 1080), 78)
    sv(R + 'p%d-17h.png' % i, M + 'thumbs/%d.webp' % i, (360, 203), 72)
for a in ('piscina', 'bar', 'chales', 'portaria'):
    for h in H:
        n += sv(R + 'l-%s-%s.png' % (a, h), M + 'lazer/%s-%s.webp' % (a, h), (1600, 900), 80)
        sv(R + 'l-%s-%s.png' % (a, h), M + 'lazer/%s-%s-t.webp' % (a, h), (320, 180), 72)
for u in ('03', '08', '17', '20'):
    for h in H:
        n += sv(R + 's-%s-%s.png' % (u, h), M + 'sacada/%s-%s.webp' % (u, h), (1600, 800), 80)
        sv(R + 's-%s-%s.png' % (u, h), M + 'sacada/%s-%s-t.webp' % (u, h), (320, 160), 72)
for f in glob.glob(R + 'sol/*.png'):
    n += sv(f, M + 'sol/' + os.path.basename(f)[:-4] + '.webp', (1600, 720), 76, bg=(233, 226, 212, 255))
for k in ('sala', 'cozinha', 'suite1', 'suite2', 'suite3', 'quarto'):
    n += sv(B + 'ri_%s.jpg' % k, M + 'dentro/%s.webp' % k, (1600, 1000), 82)
    sv(B + 'ri_%s.jpg' % k, M + 'dentro/%s-t.webp' % k, (320, 200), 72)
if os.path.exists(R + 'p0-17h.png'):
    im = Image.open(R + 'p0-17h.png').convert('RGB'); w, h = im.size; c = im.crop((0, int(h*.08), w, int(h*.08) + int(w*630/1200))).resize((1200, 630), Image.LANCZOS)
    c.save(M + 'og.jpg', quality=84)
print('imagens', n)
