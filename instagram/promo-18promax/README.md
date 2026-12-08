# Promo iPhone 18 Pro Max 256GB · Bless Multimarcas

Arte promocional do iPhone 18 Pro Max 256GB nas cores bordô e preto, por R$ 9.997. Traz os selos de lacrado e garantia de 1 ano e o parcelamento em até 12x, com juros da maquineta.

Os dois aparelhos são renderizados em 3D com Three.js: unibody de alumínio, platô de câmera de ponta a ponta, 3 câmeras, flash e LiDAR. A cena tem chão espelhado, halo e anéis de luz bordô, feixe anamórfico, faíscas, onda de choque, uma luz que varre o metal e bloom. Toda a animação usa Motion (`vendor/motion.js`).

## Arquivos
- `saida/promo-feed.png`: post de feed, 1080×1350 (4:5).
- `saida/promo-story.png`: story estático, 1080×1920 (9:16).
- `saida/promo-reel.mp4`: reel ou story animado, 1080×1920, 8 s, 30 fps.
- `index.html`: versão ao vivo. Sirva a pasta com `npx http-server .` e acrescente `?story` na URL para o formato 9:16.

## Editar
- Preço, textos e selos ficam em `index.html`.
- Cores, aparelhos e efeitos ficam em `src/promo.js`. Depois de editar, rode `npm run build`.

## Regerar
```
npm install && npm run build
node record.mjs --still=4.5            # saida/promo-feed.png
node record.mjs --still=4.5 --story    # saida/promo-story.png
node record.mjs 8 --story              # saida/promo-reel.mp4
```
