# Leão 3D com coroa dourada · Bless Multimarcas

Post animado para o Instagram (1080×1350, 4:5). O leão é de corpo inteiro, sentado e de frente, em porcelana branca com filigranas de ouro, olhos âmbar e coroa de ouro com esmeraldas. A arte foi gerada por IA no Figma, a partir das referências enviadas, e fica em `img/leao-corpo.webp`. Na cena, ela vira uma malha 3D deslocada por um mapa de profundidade (`img/leao-corpo-profundidade.png`), por isso cabeça, coroa e peito têm parallax real quando o leão balança. Em volta: iPhone 18 Pro, 18 Pro Max e iPhone Duo (aberto e fechado) flutuando, HUD, circuitos e chão espelhado.

- **Three.js**: cena 3D, chão espelhado e bloom.
- **Motion** (`vendor/motion.js`): toda a coreografia. O leão surge e ganha relevo, a coroa acende com flash e onda de choque, os olhos âmbar brilham e um reflexo corre pelo metal. Os textos entram em seguida e o "Bless" dourado ganha um brilho.

## Arquivos
- `saida/leao-coroa.mp4`: vídeo pronto para postar (10 s, 30 fps).
- `index.html`: versão ao vivo. Para abrir, sirva a pasta: `npx http-server .`
- `src/leao.js`: cena e animação. Depois de editar, rode `npm run build`.

## Editar textos
Os textos ficam em `index.html` (headline, subtítulo, CTA e chips). As telas dos iPhones ficam em `src/leao.js`, nas funções `screenLock`, `screenLion`, `screenApps` e `screenCrown`.

## Regerar o vídeo
```
npm install
npm run build
node record.mjs 10            # → saida/leao-coroa.mp4
node record.mjs --still=6     # → saida/quadro-6s.png (capa)
```
