// Simula carrosséis informativos da linha Premium.
// Uso: node simulacao/gerar-carrossel.mjs → simulacao/carrossel-*.png
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
const dir = path.dirname(fileURLToPath(import.meta.url)), root = path.join(dir, '..');
const carrosseis = [
  { nome:'bateria', idea:31, n:7, foto:path.join(root, 'assets/fotos/pro-fundo-preto.jpg'), legenda:'Saúde da bateria do iPhone: o que significa, onde ver e quando se preocupar. Salve para consultar antes de comprar o seu.' },
  { nome:'gb',      idea:32, n:6, foto:null, legenda:'128, 256 ou 512 GB? Arraste e descubra qual combina com você.' },
];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1700, height:1000 } });
const embed = fs.readFileSync(path.join(root, 'assets/embed.js'), 'utf8');
const A = JSON.parse(embed.slice(embed.indexOf('{'), embed.indexOf(';\n')));
for (const c of carrosseis) {
  const out = path.join(dir, 'carrossel-' + c.nome); fs.mkdirSync(out, { recursive:true });
  const files = [];
  for (let i = 1; i <= c.n; i++) {
    await page.goto('file://' + path.join(root, 'index.html') + '?' + new URLSearchParams({ idea:c.idea, carI:i }));
    await page.evaluate(() => document.fonts.ready);
    if (c.foto) { await page.setInputFiles('#foto', c.foto); await page.waitForSelector('#photoBox img', { state:'attached' }); }
    await page.waitForTimeout(350);
    const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
    const f = path.join(out, `slide-${String(i).padStart(2, '0')}.png`); await dl.saveAs(f); files.push(f);
  }
  const b64 = f => 'data:image/png;base64,' + fs.readFileSync(f).toString('base64');
  const p = await browser.newPage({ viewport:{ width:200 * c.n + 40, height:300 }, deviceScaleFactor:2 });
  // tira: slides colados, mostrando a linha contínua
  await p.setContent(`<html><body style="margin:0;background:#111;padding:20px;display:flex;gap:0">${files.map(f => `<img src="${b64(f)}" style="width:200px;height:250px;display:block;box-shadow:inset 0 0 0 1px #222">`).join('')}</body></html>`);
  await p.screenshot({ path:path.join(dir, `carrossel-${c.nome}-tira.png`), fullPage:true });
  // post no feed
  await p.setViewportSize({ width:430, height:800 });
  await p.setContent(`<html><head><style>${A.fontcss}body{margin:0;background:#000;color:#f5f5f5;font-family:Inter;width:430px}
   .h{display:flex;align-items:center;gap:10px;padding:10px 12px;font-size:14px;font-weight:600}.h b{width:32px;height:32px;border-radius:50%;border:1.5px solid #8B46FF;background:#0b0a10 url(${A.leao_white}) center/62% no-repeat}
   .h span{margin-left:auto;font-size:18px}.ct{position:relative}.ct img{width:430px;height:537px;display:block}.cnt{position:absolute;top:12px;right:12px;background:rgba(0,0,0,.6);border-radius:99px;padding:4px 9px;font-size:12px}
   .ac{display:flex;gap:16px;padding:10px 12px;font-size:22px}.dots{position:absolute;left:0;right:0;bottom:-26px;display:flex;justify-content:center;gap:4px}.dots i{width:6px;height:6px;border-radius:50%;background:#555}.dots i.on{background:#8B46FF}
   .cap{padding:4px 12px 16px;font-size:13.5px;line-height:1.45}.cap b{font-weight:600}.cap small{color:#888;display:block;margin-top:6px}</style></head><body>
   <div class="h"><b></b>compreinabless<span>···</span></div>
   <div class="ct"><img src="${b64(files[0])}"><div class="cnt">1/${c.n}</div><div class="dots">${files.map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div></div>
   <div class="ac"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#f5f5f5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/></svg><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#f5f5f5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.4-4.5A8.5 8.5 0 1 1 20.5 12z"/></svg><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#f5f5f5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M21.5 3 10 14.5M21.5 3l-7 18-4.5-6.5L3 10z"/></svg><span style="margin-left:auto"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="#f5f5f5" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="M6 3h12v18l-6-4-6 4z"/></svg></span></div>
   <div class="cap"><b>compreinabless</b> ${c.legenda}<small>simulação</small></div></body></html>`);
  await p.screenshot({ path:path.join(dir, `carrossel-${c.nome}-feed.png`), fullPage:true });
  await p.close();
  console.log('ok', c.nome);
}
await browser.close();
