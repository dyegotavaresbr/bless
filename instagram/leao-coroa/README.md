# Leão 3D com coroa dourada · Bless Multimarcas

Post animado para o Instagram (1080×1350, 4:5). O leão é o símbolo da marca (`site/img/leao-linha.webp`) vetorizado e extrudado em 3D. Por cima dele, uma coroa dourada com joias, iPhones flutuando, um HUD e circuitos de tecnologia.

- **Three.js**: cena 3D, chão espelhado e bloom.
- **Motion** (`vendor/motion.js`): toda a coreografia. A coroa cai girando e pousa com onda de choque. Os textos entram em seguida e o "Bless" dourado ganha um reflexo.

## Arquivos
- `saida/leao-coroa.mp4`: vídeo pronto para postar (10 s, 30 fps).
- `index.html`: versão ao vivo. Para abrir, sirva a pasta: `npx http-server .`
- `src/leao.js`: cena e animação. Depois de editar, rode `npm run build`.
- `src/lion-paths.js`: contornos do leão e da coroa, gerados a partir da logo.

## Editar textos
Os textos ficam em `index.html` (headline, subtítulo, CTA e chips). As telas dos iPhones ficam em `src/leao.js`, nas funções `screenLock`, `screenLion`, `screenApps` e `screenCrown`.

## Regerar o vídeo
```
npm install
npm run build
node record.mjs 10            # → saida/leao-coroa.mp4
node record.mjs --still=6     # → saida/quadro-6s.png (capa)
```
