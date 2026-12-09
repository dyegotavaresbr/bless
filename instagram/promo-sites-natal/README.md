# Reel "Oferta de Natal" — Bless Tecnologia

Reel 9:16 (1080×1920, 8 s, 30 fps) num cenário de Natal em 3D (pinheiros com luzes, lua, vila com neve e o Papai Noel no trenó com renas cruzando o céu), com dois iPhones em 3D (Three.js + Motion) rolando sites reais feitos pela Bless:
Vivamariscal (esquerda) e BSI Serviços (direita). Oferta: sites a partir de R$ 497, com hospedagem e domínio inclusos por 1 ano.

- `saida/promo-sites-reel.mp4`: o reel
- `saida/promo-sites-capa.png`: a capa (quadro em 4,5 s)

## Gerar de novo
```
npm run build
node record.mjs 8 --story              # reel
node record.mjs --still=4.5 --story    # capa
```
Textos em `index.html`; cena, aparelhos e animação em `src/sites.js`.
As telas usam `img/site-vivamariscal.webp` e `img/site-bsi.webp`, que são capturas mobile da página inteira.
A captura do BSI veio de bsiservicos.vercel.app, porque o domínio bsiservicos.com.br não resolve no DNS.
