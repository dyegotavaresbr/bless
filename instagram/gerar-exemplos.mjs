// Gera PNGs de exemplo usando o próprio editor (botão "Baixar PNG").
// Uso: node gerar-exemplos.mjs   (precisa do Playwright)
// As fotos em assets/fotos/ são do Unsplash (ver CREDITOS.md). Troque pelas fotos reais da loja.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const F = n => path.join(dir, 'assets/fotos', n + '.jpg');
const exemplos = [
  { nome:'pvitrine-story-novo',  foto:F('loja-caixas'),    q:{ idea:29, m2:'Pro Max', corn:'Azul, Vinho' } },
  { nome:'pvitrine-story-semi',  foto:F('ip14pro-roxo-b'), q:{ idea:30, m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo', bat:'89', ciclos:'412', gar:'Garantia Bless de 3 meses', preco:'4.299' } },
  { nome:'pvitrine-feed-novo',   foto:F('macbooks-loja'),  q:{ idea:29, fmt:'feed', m1:'MacBook Air', m2:'M4', gb:'256 GB', corn:'Prata, Meia-noite' } },
  { nome:'premium-produto-feed',        foto:F('pro-fundo-preto'),      q:{ idea:19, m1:'iPhone 16', m2:'Pro', corn:'Titânio Branco' } },
  { nome:'premium-produto-caixa',       foto:F('ip15pro-caixa'),        q:{ idea:19, m1:'iPhone 15', m2:'Pro', corn:'Titânio Natural' } },
  { nome:'premium-produto-story-semi',  foto:F('frente-parede-escura'), q:{ idea:20 } },
  { nome:'premium-beneficios-feed',     foto:null,                      q:{ idea:21 } },
  { nome:'premium-marca-feed',          foto:null,                      q:{ idea:22 } },
  { nome:'premium-ambiente-feed',       foto:F('ambiente-loja'),        q:{ idea:23 } },
  { nome:'premium-beneficios-story',    foto:null,                      q:{ idea:21, fmt:'story', bh:'Por que comprar na *Bless*' } },
  { nome:'espacial-feed-novo',     foto:F('ip15pro-cinza'),  q:{ idea:17, leao:'neon-roxo', m1:'iPhone 15', m2:'Pro', corn:'Titânio Preto', py:'-6' } },
  { nome:'espacial-story-semi',    foto:F('ip14pro-roxo-b'), q:{ idea:18, leao:'neon-rosa' } },
  { nome:'espacial-feed-caixas',   foto:F('loja-caixas'),    q:{ idea:17, leao:'neon-azul', m2:'Pro Max', corn:'Azul, Vinho', zoom:'120', py:'4' } },
  { nome:'espacial-reels-azul',    foto:F('ip15pro-azul'),   q:{ idea:17, fmt:'reels', tag:'Lançamento', leao:'neon-ciano', m1:'iPhone 15', m2:'Pro', corn:'Titânio Azul' } },
  { nome:'vitrine-story-novo',      foto:F('loja-caixas'),   q:{ idea:14, leao:'neon-azul', m2:'Pro Max', corn:'Azul, Vinho', shade:'85' } },
  { nome:'vitrine-feed-novo-cores', foto:F('loja-caixas'),   q:{ idea:15, leao:'neon-rosa', m1:'iPhone 17', corn:'Azul, Vinho' } },
  { nome:'vitrine-story-semi',      foto:F('ip15pro-cinza'), q:{ idea:16, leao:'neon-ciano', m1:'iPhone 15', m2:'Pro', corn:'Preto' } },
  { nome:'produto-feed-novo',      foto:F('ip15pro-cinza'),  q:{ idea:9, leao:'neon-rosa',  m1:'iPhone 15', m2:'Pro', gb:'256 GB', corn:'Titânio Preto', preco:'7.999', parc:'10x de R$ 849' } },
  { nome:'produto-feed-semi',      foto:F('ip14pro-roxo-b'), q:{ idea:10, leao:'neon-roxo', m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo', bat:'92', preco:'4.299', parc:'10x de R$ 459' } },
  { nome:'destaque-bateria',       foto:F('ip14pro-roxo-a'),  q:{ idea:0, leao:'neon-ciano', m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo', shade:'65' } },
  { nome:'dica-gb',                foto:F('ip15pro-azul'),   q:{ idea:1, leao:'neon-azul', shade:'62' } },
  { nome:'dica-checklist',         foto:F('ip15pro-caixa'),  q:{ idea:3, leao:'neon-verde', shade:'62' } },
  { nome:'produto-story-novo',     foto:F('ip15pro-azul'),   q:{ idea:9, fmt:'story', leao:'neon-laranja', m1:'iPhone 15', m2:'Pro', gb:'256 GB', corn:'Titânio Azul', preco:'7.999', parc:'10x de R$ 849' } },
  { nome:'destaque-reels-mito',    foto:F('tres-iphones'),   q:{ idea:11, leao:'neon-rosa', m1:'iPhone 15', m2:'Pro', gb:'128 GB', corn:'Azul', shade:'60' } },
  { nome:'dica-story-bateria',     foto:F('ip15pro-cinza'),  q:{ idea:4, leao:'neon-ciano', shade:'60' } },
  { nome:'produto-reels-unboxing', foto:F('ip15pro-caixa'),  q:{ idea:8, leao:'neon-verde', m1:'iPhone 15', m2:'Pro', gb:'256 GB', corn:'Titânio Preto' } },
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1700, height:1000 } });
const filtro = process.argv[2];
for (const e of exemplos.filter(x => !filtro || x.nome.includes(filtro))) {
  await page.goto('file://' + path.join(dir, 'index.html') + '?' + new URLSearchParams(e.q));
  await page.evaluate(() => document.fonts.ready);
  if (e.foto) { await page.setInputFiles('#foto', e.foto); await page.waitForSelector('#photoBox img'); }
  await page.waitForTimeout(500);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  await dl.saveAs(path.join(dir, 'exemplos', e.nome + '.png'));
  console.log('ok', e.nome);
}
await browser.close();
