// One command, scene → MP4: node tools/video/make.mjs <scene> [--workers 3] [--frames 0,90,180] [--out dir]
//  1. audio/mix.py: voices, music, effects → audio.wav + timeline.json (syllable times)
//  2. a Vite dev server (unless BASE is set), render.mjs in `workers` browsers on frame ranges
//  3. post.py on the frames (one process per CPU), 4. ffmpeg: final/*.png + audio.wav → <scene>.mp4
// --frames: only these frames (previews: final/f_NNNN.png, no video). Output: .cache/video/<scene>/.
// Needs python3 with numpy + Pillow, ffmpeg. SOFTWARE=1 / CHROMIUM_PATH: see render.mjs.
import { spawn } from 'node:child_process';
import { createServer } from 'vite';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolveCast } from './characters/index.js';
import { cpus } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const scene = args[0];
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i > 0 ? args[i + 1] : dflt;
};
if (!scene) {
  console.error('usage: node tools/video/make.mjs <scene> [--workers 3] [--frames 0,90] [--out dir]');
  process.exit(1);
}
const HERE = fileURLToPath(new URL('.', import.meta.url));
const ROOT = join(HERE, '../..');
const script = resolveCast(JSON.parse(readFileSync(join(HERE, 'scenes', `${scene}.json`), 'utf8')));
const out = opt('out', join(ROOT, '.cache/video', scene));
mkdirSync(out, { recursive: true });
const sceneJson = join(out, 'scene.json'); // the cast's presets resolved (voice, pitch, name) for mix.py and post.py
writeFileSync(sceneJson, JSON.stringify(script, null, 1));
const workers = Number(opt('workers', 3));
const only = opt('frames', null);
const fps = script.fps ?? 30;
const total = Math.round(script.end * fps);

const run = (cmd, argv, env = {}) =>
  new Promise((ok, fail) => {
    const p = spawn(cmd, argv, { stdio: 'inherit', cwd: ROOT, env: { ...process.env, ...env } });
    p.on('exit', (code) => (code === 0 ? ok() : fail(new Error(`${cmd} ${argv.join(' ')} → exit ${code}`))));
  });
const ranges = (n, parts) => Array.from({ length: parts }, (_, i) => [Math.floor((n * i) / parts), Math.floor((n * (i + 1)) / parts)]).filter(([a, b]) => b > a);

console.time('video');
await run('python3', [join(HERE, 'audio/mix.py'), sceneJson, out]);

let server = null;
const env = {};
if (!process.env.BASE) {
  // no live reload: editing a file during a render must not reload the page under the renderer
  server = await createServer({ root: ROOT, server: { port: 5299, hmr: false, watch: null }, logLevel: 'error' });
  await server.listen(); // the next free port if 5299 is taken
  env.BASE = server.resolvedUrls.local[0].replace(/\/$/, '');
}
try {
  const render = join(HERE, 'render.mjs');
  if (only) await run('node', [render, scene, out, only], env);
  else await Promise.all(ranges(total, workers).map(([a, b]) => run('node', [render, scene, out, String(a), String(b)], env)));
} finally {
  await server?.close();
}

const post = join(HERE, 'post.py');
if (only) {
  await Promise.all(only.split(',').map((f) => run('python3', [post, sceneJson, out, f, String(Number(f) + 1)])));
  console.log(`previews: ${join(out, 'final')}`);
} else {
  await Promise.all(ranges(total, Math.max(1, cpus().length)).map(([a, b]) => run('python3', [post, sceneJson, out, String(a), String(b)])));
  const mp4 = join(out, `${scene}.mp4`);
  await run('ffmpeg', ['-v', 'error', '-y', '-framerate', String(fps), '-i', join(out, 'final/f_%04d.png'), '-i', join(out, 'audio.wav'),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'slow', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', mp4]);
  console.log(`video: ${mp4}`);
}
console.timeEnd('video');
