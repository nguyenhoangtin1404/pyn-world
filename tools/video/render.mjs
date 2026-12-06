// Render frames of a scene: node tools/video/render.mjs <scene> <dir> <from> <to> | <f1,f2,…>
// Needs a dev server (BASE, default http://localhost:5173) and <dir>/timeline.json (audio/mix.py).
// Writes <dir>/frames/raw_NNNN.png (the picture) and mask_NNNN.png (the cast alone on green, for depth
// of field). Time is stepped by hand — the page's own loop is paused — so frames don't depend on how fast
// the machine is. SOFTWARE=1: SwiftShader (no GPU); CHROMIUM_PATH: a browser other than Playwright's.
import { chromium } from '@playwright/test';
import { mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const [scene, dir, a, b] = process.argv.slice(2);
if (!scene || !dir || a == null) {
  console.error('usage: node tools/video/render.mjs <scene> <dir> <from> <to> | <f1,f2,…>');
  process.exit(1);
}
const BASE = process.env.BASE ?? 'http://localhost:5173';
const script = JSON.parse(readFileSync(new URL(`./scenes/${scene}.json`, import.meta.url), 'utf8'));
const timeline = JSON.parse(readFileSync(join(dir, 'timeline.json'), 'utf8'));
const frames = a.includes(',') ? a.split(',').map(Number) : Array.from({ length: Number(b) - Number(a) }, (_, i) => Number(a) + i);
const GPU = process.env.SOFTWARE ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu', '--ignore-gpu-blocklist'];
mkdirSync(join(dir, 'frames'), { recursive: true });

const browser = await chromium.launch({ args: GPU, executablePath: process.env.CHROMIUM_PATH || undefined });
// 540 × 960 CSS px at 2× = 1080 × 1920 (vertical video)
const page = await browser.newPage({ viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 });
page.on('pageerror', (e) => console.error('page:', e.message));
await page.goto(`${BASE}/?world=${script.world}&clock=fast`);
await page.waitForFunction((id) => window.__pyn?.W?.cfg.id === id && document.getElementById('loading').classList.contains('done'), script.world, { timeout: 300_000 });
await page.addStyleTag({ content: '#hud-top, #panel, #toast, #credits, .toast { display: none !important }' });
await page.evaluate(async ([id, tl]) => {
  const { prepare } = await import('/tools/video/stage.js');
  window.__video = await prepare(id, tl);
}, [scene, timeline]);

const draw = () => page.evaluate(() => { const { W, post, camera } = window.__pyn; post.render(W.scene, camera); });
const fps = script.fps ?? 30;
for (const f of frames) {
  const n = String(f).padStart(4, '0');
  await page.evaluate((t) => window.__video.frame(t), f / fps);
  await draw();
  await page.screenshot({ path: join(dir, 'frames', `raw_${n}.png`) });
  await page.evaluate(() => window.__video.mask(true));
  await draw();
  await page.screenshot({ path: join(dir, 'frames', `mask_${n}.png`) });
  await page.evaluate(() => window.__video.mask(false));
  if (f % 30 === 0) console.log(`${scene}: frame ${f}`);
}
await browser.close();
