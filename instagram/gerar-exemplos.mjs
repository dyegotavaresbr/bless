// Gera PNGs de exemplo usando o próprio editor (via botão "Baixar PNG").
// Uso: node gerar-exemplos.mjs   (precisa do Playwright instalado)
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
const dir = path.dirname(fileURLToPath(import.meta.url));
const exemplos = [
  { fmt:'feed',  cond:'novo' },
  { fmt:'feed',  cond:'semi', m1:'iPhone 14', m2:'Pro', cor:'Roxo-profundo', gb:'128 GB', bat:'89', preco:'4.299', parc:'12x de R$ 399' },
  { fmt:'story', cond:'novo' },
  { fmt:'story', cond:'semi', m1:'iPhone 13', m2:'', cor:'Meia-noite', gb:'128 GB', bat:'86', preco:'2.799', parc:'12x de R$ 259' },
  { fmt:'reels', cond:'novo', eyebrow:'Chegou na Bless', tag:'Unboxing' },
  { fmt:'reels', cond:'semi', m1:'iPhone 15', m2:'seminovo vale a pena?', eyebrow:'Responde a Bless', tag:'Dica', preco:'', parc:'' },
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1600, height:1000 } });
for (const e of exemplos) {
  await page.goto('file://' + path.join(dir, 'index.html') + '?' + new URLSearchParams(e));
  await page.evaluate(() => document.fonts.ready);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  const nome = `${e.fmt}-${e.cond}${e.m1 ? '-' + e.m1.toLowerCase().replace(/\s+/g,'') : ''}.png`;
  await dl.saveAs(path.join(dir, 'exemplos', nome));
  console.log('ok', nome);
}
await browser.close();
