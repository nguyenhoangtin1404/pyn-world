// Picture of characters without a world (tools/video/lookbook.js): node tools/video/lookbook.mjs <spec.json> <out.png>
// Starts its own Vite dev server unless BASE is given. SOFTWARE=1 / CHROMIUM_PATH as in render.mjs.
import { chromium } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { createServer } from 'vite';

const [specPath, out] = process.argv.slice(2);
if (!specPath || !out) {
  console.error('usage: node tools/video/lookbook.mjs <spec.json> <out.png>');
  process.exit(1);
}
const spec = JSON.stringify(JSON.parse(readFileSync(specPath, 'utf8'))); // compact: it goes in the URL
let base = process.env.BASE, server = null;
if (!base) {
  server = await createServer({ server: { port: 5298, strictPort: false, hmr: false, watch: null }, logLevel: 'error' });
  await server.listen();
  base = server.resolvedUrls.local[0].replace(/\/$/, '');
}
const GPU = process.env.SOFTWARE ? ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : ['--enable-gpu', '--ignore-gpu-blocklist'];
const browser = await chromium.launch({ args: GPU, executablePath: process.env.CHROMIUM_PATH || undefined });
const page = await browser.newPage({ deviceScaleFactor: 1, viewport: { width: 1600, height: 1200 } });
let failed = false;
page.on('pageerror', (e) => { failed = true; console.error('page:', e.message); });
await page.goto(`${base}/tools/video/lookbook.html?spec=${encodeURIComponent(spec)}`);
await page.waitForFunction(() => window.__lookbookDone || null, null, { timeout: 120_000 }).catch(() => { failed = true; });
if (!failed) await page.locator('#grid').screenshot({ path: out });
await browser.close();
await server?.close();
if (failed) process.exit(1);
console.log(out);
