// Gera PNGs de exemplo usando o próprio editor (via botão "Baixar PNG").
// Uso: node gerar-exemplos.mjs   (precisa do Playwright instalado)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const exemplos = [
  { style:'vitrine',   fmt:'feed',  cond:'novo', leao:'neon-rosa', m1:'iPhone 14', m2:'Pro Max', gb:'256GB', cor:'Preto | Dourado | Roxo', preco:'7.499', parc:'10x' },
  { style:'vitrine',   fmt:'feed',  cond:'semi', leao:'neon-roxo', m1:'iPhone 13', m2:'', gb:'128GB', cor:'Rosa', bat:'89', preco:'2.799', parc:'10x' },
  { style:'vitrine',   fmt:'story', cond:'novo', leao:'neon-ciano', m1:'iPhone 16', m2:'Pro Max', gb:'256GB', cor:'Titânio Deserto', preco:'8.499', parc:'10x' },
  { style:'vitrine',   fmt:'reels', cond:'novo', leao:'neon-azul', m1:'iPhone 16', m2:'Pro Max', tag:'Unboxing', preco:'' },
  { style:'editorial', fmt:'feed',  cond:'novo', leao:'neon-rosa' },
  { style:'editorial', fmt:'feed',  cond:'semi', leao:'rose', m1:'iPhone 14', m2:'Pro', cor:'Roxo-profundo', gb:'128 GB', bat:'89', preco:'4.299', parc:'12x de R$ 399' },
  { style:'editorial', fmt:'story', cond:'semi', leao:'neon-roxo', m1:'iPhone 13', m2:'', cor:'Meia-noite', gb:'128 GB', bat:'86', preco:'2.799', parc:'12x de R$ 259' },
  { style:'editorial', fmt:'reels', cond:'semi', leao:'neon-ciano', m1:'iPhone 15', m2:'seminovo vale a pena?', eyebrow:'Responde a Bless', tag:'Dica', preco:'', parc:'' },
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1600, height:1000 } });
for (const e of exemplos) {
  await page.goto('file://' + path.join(dir, 'index.html') + '?' + new URLSearchParams(e));
  await page.evaluate(() => document.fonts.ready);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  const nome = `${e.style}-${e.fmt}-${e.cond}-${e.leao}${e.m1 ? '-' + e.m1.toLowerCase().replace(/\s+/g,'') : ''}.png`;
  await dl.saveAs(path.join(dir, 'exemplos', nome));
  console.log('ok', nome);
}
await browser.close();
