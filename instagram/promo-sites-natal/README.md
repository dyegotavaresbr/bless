# Reel "Oferta de Natal" — Bless Tecnologia

Reel 9:16 (1080×1920, 8 s, 30 fps) num cenário de Natal em 3D (pinheiros com luzes, lua, vila com neve e o Papai Noel no trenó com renas cruzando o céu), com um MacBook e um iPhone em 3D (Three.js + Motion) mostrando sites reais feitos pela Bless:
o MacBook abre a tampa e rola a Vivamariscal (versão desktop); o iPhone rola a BSI Serviços. Oferta: sites a partir de R$ 497, com hospedagem e domínio inclusos por 1 ano.

- `saida/promo-sites-reel.mp4`: o reel
- `saida/promo-sites-capa.png`: a capa (quadro em 3,4 s)

## Gerar de novo
```
npm run build
node record.mjs 8 --story              # reel
node record.mjs --still=3.4 --story    # capa
```
Textos em `index.html`; cena, aparelhos e animação em `src/sites.js`.
As telas usam `img/site-vivamariscal-desktop.webp` (captura desktop, 1440 px) e `img/site-bsi.webp` (captura mobile da página inteira).
A captura do BSI veio de bsiservicos.vercel.app, porque o domínio bsiservicos.com.br não resolve no DNS.
