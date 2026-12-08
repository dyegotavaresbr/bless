// Grava a arte quadro a quadro (relógio falso = sem travadas).
// Uso:
//   node record.mjs --still=4.5            → saida/promo-feed.png   (feed 1080x1350)
//   node record.mjs --still=4.5 --story    → saida/promo-story.png  (story 1080x1920)
//   node record.mjs 8 --story              → saida/promo-reel.mp4   (reel/story animado)
import { chromium } from 'playwright';
import { createServer } from 'node:http';
import { readFile, mkdir, rm } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { execFileSync } from 'node:child_process';

const DIR = new URL('.', import.meta.url).pathname;
const args = process.argv.slice(2);
const SECONDS = Number(args.find(a => !a.startsWith('--')) ?? 8);
const STILL = args.find(a => a.startsWith('--still='))?.split('=')[1];
const STORY = args.includes('--story');
const [VW, VH] = STORY ? [1080, 1920] : [1080, 1350];
const FPS = 30;
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2' };

const server = createServer(async (req, res) => {
  try { const p = join(DIR, decodeURIComponent(req.url.split('?')[0]).replace(/^\/$/, '/index.html')); res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); res.end(await readFile(p)); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const url = `http://localhost:${server.address().port}/index.html?record${STORY ? '&story' : ''}`;

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: VW, height: VH }, deviceScaleFactor: 1 });
page.on('console', m => m.type() === 'error' && console.error('[page]', m.text()));
page.on('pageerror', e => console.error('[page]', e.message));
await page.clock.install({ time: 0 });
await page.goto(url);
await page.waitForFunction(() => window.__started === true, null, { timeout: 120000 });
const now = await page.evaluate(() => Date.now());
await page.clock.pauseAt(now + 1000);
await page.evaluate(() => window.__go());

const out = join(DIR, 'saida'); await mkdir(out, { recursive: true });
const post = page.locator('#post');

if (STILL) {
  await page.clock.runFor(Math.round(Number(STILL) * 1000));
  await page.evaluate(() => window.__render());
  await post.screenshot({ path: join(out, STORY ? 'promo-story.png' : 'promo-feed.png') });
} else {
  const frames = join(DIR, 'frames'); await rm(frames, { recursive: true, force: true }); await mkdir(frames);
  let elapsed = 0;
  for (let i = 0; i < SECONDS * FPS; i++) {
    const target = Math.round(((i + 1) * 1000) / FPS);
    await page.clock.runFor(target - elapsed); elapsed = target;
    await page.evaluate(() => window.__render());
    await post.screenshot({ path: join(frames, `f${String(i).padStart(4, '0')}.png`) });
    if (i % 30 === 0) process.stdout.write(`${i / FPS}s `);
  }
  const name = STORY ? 'promo-reel.mp4' : 'promo-feed.mp4';
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', join(frames, 'f%04d.png'),
    '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(out, name)]);
  console.log('\nok →', join(out, name));
}
await browser.close(); server.close();
