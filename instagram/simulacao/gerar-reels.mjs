// Renderiza o Reels de unboxing (simulacao/reels/reels.html) em MP4 1080x1920, 30 fps.
// Uso: node simulacao/gerar-reels.mjs [arquivo.html] [nome-saida] [legenda]   (precisa de Playwright e ffmpeg)
// Ex.: node simulacao/gerar-reels.mjs reels-iphone18promax.html iphone18promax-reels "Legenda..."
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import { execFileSync } from 'child_process';
import path from 'path';
import fs from 'fs';
import os from 'os';
const dir = path.dirname(fileURLToPath(import.meta.url));
const FPS = 30, DUR = 15;
const HTML = process.argv[2] || 'reels.html', OUT = process.argv[3] || 'unboxing-reels';
const SUF = OUT === 'unboxing-reels' ? '' : '-' + OUT;
const LEGENDA = process.argv[4] || 'Chegou na Bless: unboxing do iPhone 16 Pro. Novo, lacrado e com garantia Apple ✨';
const tmp = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), 'reels-'));
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1080, height:1920 } });
await page.goto('file://' + path.join(dir, 'reels', HTML));
await page.evaluate(async () => { await document.fonts.ready; await window.ready; });
await page.waitForTimeout(300);
for (let i = 0; i < FPS * DUR; i++) {
  await page.evaluate(t => window.setT(t), i / FPS);
  await page.screenshot({ path:path.join(tmp, `f${String(i).padStart(4, '0')}.jpg`), type:'jpeg', quality:92 });
}
// capa e quadros-chave
for (const [n, t] of [['capa', 1.6], ['k1', 1.6], ['k2', 4.8], ['k3', 8.2], ['k4', 11.2], ['k5', 14.2]]) {
  await page.evaluate(t => window.setT(t), t);
  await page.screenshot({ path:path.join(dir, 'reels', n === 'capa' ? `capa${SUF}.png` : `${n}.png`) });
}
await browser.close();
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-preset', 'medium', '-movflags', '+faststart', path.join(dir, 'reels', OUT + '.mp4')]);
fs.rmSync(tmp, { recursive:true, force:true });
execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', '1', '-i', path.join(dir, 'reels', 'k%d.png'), '-vf', 'scale=360:-1,pad=iw+12:ih:0:0:color=0x111111,tile=5x1', '-frames:v', '1', '-q:v', '3', path.join(dir, 'reels', `quadros-chave${SUF}.jpg`)]);
console.log('ok', path.join(dir, 'reels', OUT + '.mp4'));

// visão no app (interface do Reels por cima de um quadro)
{
  const b2 = await chromium.launch();
  const p = await b2.newPage({ viewport:{ width:1260, height:760 }, deviceScaleFactor:2 });
  const embed = fs.readFileSync(path.join(dir, '..', 'assets/embed.js'), 'utf8');
  const A = JSON.parse(embed.slice(embed.indexOf('{'), embed.indexOf(';\n')));
  const b64 = f => 'data:image/png;base64,' + fs.readFileSync(path.join(dir, 'reels', f)).toString('base64');
  const sv = d => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
  const icons = [['<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.3a4.3 4.3 0 0 1 7.5 2.5C19.5 15.4 12 20 12 20z"/>', 'Curtir'], ['<path d="M20.5 12a8.5 8.5 0 0 1-12.3 7.6L3.5 21l1.4-4.5A8.5 8.5 0 1 1 20.5 12z"/>', 'Comentar'], ['<path d="M21.5 3 10 14.5M21.5 3l-7 18-4.5-6.5L3 10z"/>', 'Enviar'], ['<path d="M6 3h12v18l-6-4-6 4z"/>', '']];
  const phone = (f, i) => `<div class="ph"><div class="sc"><img src="${b64(f)}"><div class="top">Reels</div>
    <div class="side">${icons.map(([d, l]) => `<div>${sv(d)}<small>${l}</small></div>`).join('')}</div>
    <div class="bot"><div class="u"><b></b>compreinabless <span>Seguir</span></div><div class="c">${LEGENDA}</div><div class="au">♫ Áudio em alta · compreinabless</div></div></div></div>`;
  await p.setContent(`<html><head><style>${A.fontcss}body{margin:0;background:#111;display:flex;gap:30px;padding:30px;font-family:Inter;color:#fff}
   .ph{width:370px;height:700px;border-radius:44px;background:#000;padding:10px;box-shadow:0 0 0 2px #333}.sc{position:relative;width:350px;height:680px;border-radius:36px;overflow:hidden}
   .sc>img{width:100%;height:100%;object-fit:cover}.top{position:absolute;top:18px;left:18px;font-weight:700;font-size:18px}
   .side{position:absolute;right:10px;bottom:120px;display:flex;flex-direction:column;gap:18px;align-items:center}.side div{display:flex;flex-direction:column;align-items:center;font-size:10px;gap:3px}
   .bot{position:absolute;left:14px;right:60px;bottom:16px;font-size:12px}.u{display:flex;align-items:center;gap:8px;font-weight:600;font-size:13px}
   .u b{width:28px;height:28px;border-radius:50%;border:1.5px solid #8B46FF;background:#0b0a10 url(${A.leao_white}) center/62% no-repeat}
   .u span{border:1px solid #fff;border-radius:7px;padding:2px 8px;font-size:11px}.c{margin-top:8px;line-height:1.4}.au{margin-top:6px;opacity:.85}</style></head>
   <body>${['k1.png', 'k3.png', 'k5.png'].map(phone).join('')}</body></html>`);
  await p.screenshot({ path:path.join(dir, 'reels', `reels-no-app${SUF}.png`) });
  await b2.close();
  console.log('ok reels-no-app.png');
}
for (let i = 1; i <= 5; i++) fs.rmSync(path.join(dir, 'reels', `k${i}.png`), { force:true });
