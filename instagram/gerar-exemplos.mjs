// Gera PNGs de exemplo usando o próprio editor (botão "Baixar PNG").
// Uso: node gerar-exemplos.mjs   (precisa do Playwright)
// As fotos em assets/teste/ são só de teste. Troque por fotos reais dos aparelhos.
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const RECORTE = path.join(dir, 'assets/teste/recorte-teste.png');
const FOTO = path.join(dir, 'assets/teste/foto-teste.jpg');
const exemplos = [
  { nome:'produto-feed-novo',      foto:RECORTE, q:{ idea:9, leao:'neon-rosa', m1:'iPhone 14', m2:'Pro Max', gb:'256 GB', corn:'Roxo-profundo', preco:'7.499', parc:'10x de R$ 799' } },
  { nome:'produto-feed-semi-foto', foto:FOTO,    q:{ idea:10, leao:'neon-roxo', m1:'iPhone 13', m2:'', gb:'128 GB', corn:'Rosa', bat:'92', preco:'2.799', parc:'10x de R$ 299' } },
  { nome:'destaque-bateria',       foto:RECORTE, q:{ idea:0, leao:'neon-ciano', m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo' } },
  { nome:'dica-gb',                foto:RECORTE, q:{ idea:1, leao:'neon-azul' } },
  { nome:'dica-checklist',         foto:FOTO,    q:{ idea:3, leao:'neon-verde' } },
  { nome:'produto-story-novo',     foto:RECORTE, q:{ idea:9, fmt:'story', leao:'neon-laranja', m1:'iPhone 16', m2:'Pro Max', gb:'256 GB', corn:'Titânio Deserto', preco:'8.499', parc:'10x de R$ 899' } },
  { nome:'destaque-reels-mito',    foto:FOTO,    q:{ idea:11, leao:'neon-rosa', m1:'iPhone 15', m2:'', gb:'128 GB', corn:'Azul' } },
  { nome:'dica-story-bateria',     foto:RECORTE, q:{ idea:4, leao:'neon-ciano' } },
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1700, height:1000 } });
for (const e of exemplos) {
  await page.goto('file://' + path.join(dir, 'index.html') + '?' + new URLSearchParams(e.q));
  await page.evaluate(() => document.fonts.ready);
  await page.setInputFiles('#foto', e.foto);
  await page.waitForSelector('#photoBox img');
  await page.waitForTimeout(500);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  await dl.saveAs(path.join(dir, 'exemplos', e.nome + '.png'));
  console.log('ok', e.nome);
}
await browser.close();
