# Leão 3D com coroa dourada · Bless Multimarcas

Reel animado para o Instagram (1080×1920, 9:16), com o logo da Bless no canto superior esquerdo e a mensagem "Temos todos os modelos de iPhone — lacrados e seminovos". O leão é de corpo inteiro, sentado e de frente, em porcelana branca com filigranas de ouro, olhos âmbar e coroa de ouro com esmeraldas. A arte foi gerada por IA no Figma, a partir das referências enviadas, e fica em `img/leao-corpo.webp`. Na cena, ela vira uma malha 3D deslocada por um mapa de profundidade (`img/leao-corpo-profundidade.png`), por isso cabeça, coroa e peito têm parallax real quando o leão balança. Há também uma versão só com a cabeça do leão (`img/leao-cabeca.webp`), mais fiel à referência, flutuando no centro. Em volta: iPhone 18 Pro, 18 Pro Max e iPhone Duo (aberto e fechado) flutuando, HUD, circuitos e chão espelhado.

- **Three.js**: cena 3D, chão espelhado e bloom.
- **Motion** (`vendor/motion.js`): toda a coreografia. O leão surge e ganha relevo, a coroa acende com flash e onda de choque, os olhos âmbar brilham e um reflexo corre pelo metal. Os textos entram em seguida e o "Bless" dourado ganha um brilho.

## Arquivos
- `saida/leao-coroa.mp4` e `saida/capa.png`: versão corpo inteiro (formato antigo 4:5; regrave com `node record.mjs 10`).
- `saida/leao-cabeca.mp4` e `saida/capa-cabeca.png`: reel 9:16 da versão só cabeça, rugindo (10 s, 30 fps).
- `img/logo-bless.png`: logo branco recortado (fundo transparente).
- `index.html`: versão ao vivo. Para abrir, sirva a pasta: `npx http-server .` (acrescente `?cabeca` na URL para a versão só cabeça)
- `src/leao.js`: cena e animação. Depois de editar, rode `npm run build`.

## Editar textos
Os textos ficam em `index.html` (headline, subtítulo, selos Lacrados/Seminovos e CTA). As telas dos iPhones ficam em `src/leao.js`, nas funções `screenLock`, `screenLion`, `screenApps` e `screenCrown`.

## Regerar o vídeo
```
npm install
npm run build
node record.mjs 10            # → saida/leao-coroa.mp4
node record.mjs --still=5     # → saida/quadro-5s.png (capa)
node record.mjs 10 --cabeca   # → saida/leao-cabeca.mp4
```
