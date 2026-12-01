// Simula o perfil @compreinabless com a linha Premium.
// Uso: node simulacao/gerar-simulacao.mjs  → simulacao/perfil.png e simulacao/stories.png
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';
const dir = path.dirname(fileURLToPath(import.meta.url)), root = path.join(dir, '..');
const F = n => path.join(root, 'assets/fotos', n + '.jpg');
const posts = [
  { n:'01-seminovo-14pro',  foto:F('ip14pro-roxo-b'),       q:{ idea:20, fmt:'feed', m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo', bat:'89', ciclos:'412', gar:'Garantia Bless', preco:'4.299', parc:'12x de R$ 399' } },
  { n:'02-cliente',         foto:F('loja-caixas'),          q:{ idea:24 } },
  { n:'03-novo-16pro',      foto:F('pro-fundo-preto'),      q:{ idea:19, m1:'iPhone 16', m2:'Pro', corn:'Titânio Branco' } },
  { n:'04-curiosidade',     foto:F('frente-parede-escura'), q:{ idea:26 } },
  { n:'05-lista-seminovos', foto:null,                      q:{ idea:25, fmt:'feed' } },
  { n:'06-seminovo-15pro',  foto:F('ip15pro-azul'),         q:{ idea:20, fmt:'feed', m1:'iPhone 15', m2:'Pro', gb:'256 GB', corn:'Titânio Azul', bat:'93', ciclos:'201', gar:'Garantia Bless', preco:'5.199', parc:'12x de R$ 479' } },
  { n:'07-macbook',         foto:F('macbooks-mesa'),        q:{ idea:28 } },
  { n:'08-beneficios',      foto:null,                      q:{ idea:21 } },
  { n:'09-natal',           foto:null,                      q:{ idea:27 } },
  { n:'10-novo-caixa',      foto:F('ip15pro-caixa'),        q:{ idea:19, m1:'iPhone 15', m2:'Pro', corn:'Titânio Natural' } },
  { n:'11-ambiente',        foto:F('macbooks-loja'),        q:{ idea:23 } },
  { n:'12-marca',           foto:null,                      q:{ idea:22 } },
];
const stories = [
  { n:'s0-vitrine-novo', foto:F('loja-caixas'), q:{ idea:29, m2:'Pro Max', corn:'Azul, Vinho' } },
  { n:'s0-vitrine-semi', foto:F('ip14pro-roxo-b'), q:{ idea:30, m1:'iPhone 14', m2:'Pro', gb:'128 GB', corn:'Roxo-profundo', bat:'89', ciclos:'412', gar:'Garantia Bless de 3 meses', preco:'4.299' } },
  { n:'s1-seminovo', foto:F('frente-parede-escura'), q:{ idea:20 } },
  { n:'s2-lista',    foto:null,                      q:{ idea:25 } },
  { n:'s3-cliente',  foto:F('loja-caixas'),          q:{ idea:24, fmt:'story' } },
];
const out = path.join(dir, 'posts'); fs.mkdirSync(out, { recursive:true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport:{ width:1700, height:1000 } });
for (const e of [...posts, ...stories]) {
  await page.goto('file://' + path.join(root, 'index.html') + '?' + new URLSearchParams(e.q));
  await page.evaluate(() => document.fonts.ready);
  if (e.foto) { await page.setInputFiles('#foto', e.foto); await page.waitForSelector('#photoBox img'); }
  await page.waitForTimeout(400);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#dl')]);
  await dl.saveAs(path.join(out, e.n + '.png'));
  console.log('ok', e.n);
}
// perfil
const shot = async (file, html, w, h) => {
  const p = await browser.newPage({ viewport:{ width:w, height:h }, deviceScaleFactor:2 });
  await p.setContent(html, { waitUntil:'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
  await p.screenshot({ path:path.join(dir, file), fullPage:true }); await p.close(); console.log('ok', file);
};
const embed = fs.readFileSync(path.join(root, 'assets/embed.js'), 'utf8');
const A = JSON.parse(embed.slice(embed.indexOf('{'), embed.indexOf(';\n')));
const img = n => 'data:image/png;base64,' + fs.readFileSync(path.join(out, n + '.png')).toString('base64');
const ICON = {
  seminovos:'<rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M10 5.5h4"/>',
  novos:'<path d="m12 2.5 8.5 4.5v10L12 21.5 3.5 17V7z"/><path d="m3.7 7 8.3 4.5L20.3 7M12 11.5v10"/>',
  clientes:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  garantia:'<path d="M12 2.5 4.5 5.5v6c0 4.8 3.2 8.9 7.5 10 4.3-1.1 7.5-5.2 7.5-10v-6z"/><path d="m8.6 12.1 2.4 2.4 4.6-4.8"/>',
  loja:'<path d="M12 21.5s7-6.1 7-11.8a7 7 0 1 0-14 0c0 5.7 7 11.8 7 11.8z"/><circle cx="12" cy="9.7" r="2.6"/>'
};
const hl = Object.entries(ICON).map(([k, p]) => `<div class="hl"><div class="hc"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${p}</svg></div><span>${k[0].toUpperCase() + k.slice(1)}</span></div>`).join('');
const base = `<style>${A.fontcss}*{box-sizing:border-box;margin:0;padding:0}body{background:#000;font-family:Inter,sans-serif;color:#F5F5F5}</style>`;
await shot('perfil.png', `<!DOCTYPE html><html><head>${base}<style>
 body{width:430px}
 .bar{display:flex;justify-content:space-between;align-items:center;padding:14px 16px 6px;font-weight:700;font-size:20px}
 .bar small{font-size:13px;font-weight:500;color:#aaa}
 .top{display:flex;align-items:center;gap:22px;padding:10px 16px}
 .av{width:88px;height:88px;border-radius:50%;padding:3px;background:conic-gradient(#8B46FF,#E0C3FF,#8B46FF,#4A1FB0,#8B46FF)}
 .av div{width:100%;height:100%;border-radius:50%;background:radial-gradient(circle at 50% 30%,#1d1a26,#060509);border:3px solid #000;display:flex;align-items:center;justify-content:center}
 .av img{width:56%}
 .nm{font-weight:600;font-size:15px}
 .cat{font-size:13px;color:#a8a8a8;margin-top:2px}
 .bio{padding:4px 16px 0;font-size:14px;line-height:1.45}
 .bio a{color:#C7B3FF}
 .btns{display:grid;grid-template-columns:1fr 1fr;gap:8px;padding:14px 16px}
 .btns div{background:#262626;border-radius:9px;text-align:center;padding:8px;font-weight:600;font-size:14px}
 .btns .f{background:#8B46FF}
 .hls{display:flex;gap:16px;padding:6px 16px 14px;overflow:hidden}
 .hl{display:flex;flex-direction:column;align-items:center;gap:6px;font-size:12px;width:66px}
 .hc{width:64px;height:64px;border-radius:50%;border:1.5px solid #555;padding:3px}
 .hc svg{width:100%;height:100%;padding:15px;border-radius:50%;background:radial-gradient(circle at 50% 30%,#2a2340,#0b0a10);box-shadow:inset 0 0 0 1px rgba(139,70,255,.5)}
 .tabs{display:flex;border-top:1px solid #262626}
 .tabs div{flex:1;text-align:center;padding:10px 0;font-size:12px;color:#888}
 .tabs .on{color:#fff;border-bottom:1.5px solid #fff}
 .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:2px}
 .grid div{aspect-ratio:3/4;overflow:hidden;background:#111}
 .grid img{width:100%;height:100%;object-fit:cover}
 </style></head><body>
 <div class="bar">compreinabless <small>simulação</small></div>
 <div class="top"><div class="av"><div><img src="${A.leao_white}" style="filter:grayscale(1) brightness(1.1)"></div></div>
   <div><div class="nm">Bless Multimarcas</div><div class="cat">Loja de eletrônicos</div></div></div>
 <div class="bio">Tecnologia de alto padrão<br>iPhones novos e seminovos com garantia<br>Bateria informada · até 12x · entrega para todo o Brasil<br><a>Chame no direct ↓</a></div>
 <div class="btns"><div class="f">Seguir</div><div>Mensagem</div></div>
 <div class="hls">${hl}</div>
 <div class="tabs"><div class="on">▦ Posts</div><div>▶ Reels</div><div>◎ Marcados</div></div>
 <div class="grid">${posts.map(p => `<div><img src="${img(p.n)}"></div>`).join('')}</div>
 </body></html>`, 430, 900);
await shot('stories.png', `<!DOCTYPE html><html><head>${base}<style>
 body{display:flex;flex-wrap:wrap;gap:28px;padding:28px;background:#111;width:1130px}
 .ph{width:340px;height:589px;border-radius:40px;background:#000;padding:10px;box-shadow:0 0 0 2px #333}
 .sc{position:relative;width:100%;height:100%;border-radius:30px;overflow:hidden}
 .sc>img{width:100%;height:100%;object-fit:cover}
 .pg{position:absolute;top:10px;left:10px;right:10px;display:flex;gap:4px}
 .pg i{flex:1;height:2.5px;border-radius:2px;background:rgba(255,255,255,.35)}
 .pg i.on{background:#fff}
 .hd{position:absolute;top:22px;left:12px;display:flex;align-items:center;gap:8px;font-size:12px;font-weight:600}
 .hd b{width:28px;height:28px;border-radius:50%;background:#0b0a10 center/62% no-repeat;border:1.5px solid #8B46FF}
 .hd span{color:#ddd;font-weight:400}
 .rp{position:absolute;bottom:14px;left:12px;right:12px;display:flex;gap:10px;align-items:center}
 .rp div{flex:1;border:1px solid rgba(255,255,255,.6);border-radius:99px;padding:9px 14px;font-size:12px;color:#eee}
 .rp i{font-style:normal;font-size:18px}
 </style></head><body>
 ${stories.map((s, i) => `<div class="ph"><div class="sc"><img src="${img(s.n)}"><div class="pg">${stories.map((_, j) => `<i class="${j <= i ? 'on' : ''}"></i>`).join('')}</div><div class="hd"><b style="background-image:url(${A.leao_white})"></b>compreinabless <span>${i + 1}h</span></div><div class="rp"><div>Enviar mensagem</div><i>♡</i><i>➤</i></div></div></div>`).join('')}
 </body></html>`, 1130, 700);
await browser.close();
