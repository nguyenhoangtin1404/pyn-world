// Records the narrated tour of Tháp Nghinh Phong locally with VieNeu-TTS v3 Turbo (48 kHz, offline),
// one MP3 per stop, into public/tour/nghinh-phong-<id>.mp3 — the files the tour plays (see voice.mjs
// for Edge TTS and voice-vbee.mjs for Vbee).
//
// Requirements:
//   pip install vieneu
//   ffmpeg on PATH (to encode the 48 kHz WAV output to MP3)
//
// Usage:
//   node tools/tour/voice-vieneu.mjs [voice] [outDir]
//   # Defaults: voice="Minh Quân" (or VIENEU_VOICE), outDir="public/tour" (or VIENEU_OUT)
//   # Optional env:
//   #   PYTHON=path/to/python     (e.g. a virtualenv python)
//   #   VIENEU_DEVICE=cpu|auto    (default: cpu -> torch-free ONNX Runtime)
//   #   VIENEU_LANG=vi            (default: vi)
//   #   VIENEU_BITRATE=128k       (default: 128k)
//
// Example (test without overwriting existing MP3s):
//   node tools/tour/voice-vieneu.mjs "Minh Quân" public/tour-vieneu
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, join } from 'node:path';
import { tourAudio, tourWords } from '../../src/landmarks/nghinh-phong-tour.js';

const voice = process.argv[2] ?? process.env.VIENEU_VOICE ?? 'Minh Quân';
const outDir = process.argv[3] ?? process.env.VIENEU_OUT ?? 'public/tour';
const lang = process.env.VIENEU_LANG ?? 'vi';
const device = process.env.VIENEU_DEVICE ?? 'cpu';
const bitrate = process.env.VIENEU_BITRATE ?? '128k';
const python = process.env.PYTHON ?? 'python';

const only = (process.env.VIENEU_ONLY ?? '').split(',').map((s) => s.trim()).filter(Boolean);

// Pronunciation tweaks applied ONLY to the audio synthesis input (subtitles in nghinh-phong-tour.js
// stay unchanged). Extend this map whenever a brand/foreign name is misread.
const PRONUNCIATION_FIXES = [
  ['HUNI architectes', 'Huni Achitech'],
];

const applyFixes = (text) =>
  PRONUNCIATION_FIXES.reduce((acc, [from, to]) => acc.replaceAll(from, to), text);

const items = tourWords(lang)
  .filter(({ id }) => only.length === 0 || only.includes(id))
  .map(({ id, say }) => ({
    id,
    say,
    ttsText: applyFixes(say),
    out: join(outDir, basename(tourAudio(id))),
  }));

mkdirSync(outDir, { recursive: true });
const workDir = mkdtempSync(join(tmpdir(), 'vieneu-tour-'));

const jobs = items.map((item) => ({
  ...item,
  wav: join(workDir, `${item.id}.wav`),
}));

const pyScript = [
  'import json, sys, time',
  'from vieneu import Vieneu',
  'cfg = json.loads(sys.stdin.read())',
  'device = cfg["device"]',
  'voice = cfg["voice"]',
  'jobs = cfg["jobs"]',
  'kwargs = {"mode": "v3turbo", "device": device}',
  'if device == "cpu":',
  '    kwargs["backend"] = "onnx"',
  't0 = time.time()',
  'tts = Vieneu(**kwargs)',
  'print(f"Loaded VieNeu-TTS v3 Turbo ({device}) in {time.time() - t0:.1f}s", flush=True)',
  'for job in jobs:',
  '    ts = time.time()',
  '    audio = tts.infer(job["ttsText"], voice=voice)',
  '    tts.save(audio, job["wav"])',
  '    print(f"[wav] {job[\'id\']}: {time.time() - ts:.1f}s", flush=True)',
  'tts.close()',
].join('\n');

try {
  execFileSync(python, ['-c', pyScript], {
    input: JSON.stringify({ device, voice, jobs }),
    stdio: ['pipe', 'inherit', 'inherit'],
  });

  for (const job of jobs) {
    execFileSync(
      'ffmpeg',
      ['-y', '-loglevel', 'error', '-i', job.wav, '-codec:a', 'libmp3lame', '-b:a', bitrate, job.out],
      { stdio: 'inherit' },
    );
    console.log(`${job.out}: ${job.say.slice(0, 60)}…`);
  }
} finally {
  rmSync(workDir, { recursive: true, force: true });
}
