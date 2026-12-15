#!/usr/bin/env python3
"""Gera a demonstração (site/harmony) a partir do app em nuvem (faceharmony/).
O mesmo app.js roda nos dois: com data.js carregado (window.FH_SEED) entra no modo demo local."""
import os, re, shutil
SRC = os.path.dirname(os.path.abspath(__file__))
DST = os.path.join(SRC, '..', 'site', 'harmony')
for f in ('app.js', 'app.css'):
    shutil.copy2(os.path.join(SRC, f), os.path.join(DST, f))
shutil.copytree(os.path.join(SRC, 'img'), os.path.join(DST, 'img'), dirs_exist_ok=True)
h = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
h = re.sub(r'<section class="login" id="login">.*?</section>\n', '', h, flags=re.S)
h = h.replace('<body class="auth">', '<body>')
h = h.replace('<script src="vendor/supabase.js"></script>', '<script src="data.js"></script>')
assert 'supabase' not in h and 'loginForm' not in h
open(os.path.join(DST, 'index.html'), 'w', encoding='utf-8').write(h)
print('demo atualizada em', os.path.normpath(DST))
