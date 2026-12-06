"""Sound of a scene: python3 tools/video/audio/mix.py <scene.json> <out dir>
-> <out>/audio.wav (voices + music + effects) and <out>/timeline.json (when each syllable is said: lip sync
and the text box). Needs numpy. Same scene + same seed = the same file."""
import json
import os
import sys
import wave

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np  # noqa: E402

from sfx import SFX, music_bed  # noqa: E402
from voices import SR, syllable  # noqa: E402

GAP = 0.035  # between syllables


def main(scene_path, out):
    scene = json.load(open(scene_path, encoding='utf8'))
    rng = np.random.default_rng(scene.get('seed', 11))
    end = scene['end']
    track = np.zeros(int(end * SR) + SR)

    def put(sig, t, gain=1.0):
        i = int(t * SR)
        track[i:i + len(sig)] += sig[: max(0, len(track) - i)] * gain

    voice_of = {c['id']: c.get('voice', c['species']) for c in scene['cast']}
    pitch_of = {c['id']: c.get('pitch', 1.0) for c in scene['cast']}  # a baby higher, a grandparent lower
    syl = []
    for bi, b in enumerate(scene['beats']):
        t = b['t0'] + b.get('delay', 0.18)
        for wi, word in enumerate(b.get('line', '').split()):
            d, sig, pause = syllable(word, voice_of[b['who']], b.get('mood', 1.0) * pitch_of[b['who']], rng)
            put(sig, t, 0.5)
            syl.append({'t': round(t, 4), 'd': round(d, 4), 'beat': bi, 'wi': wi})
            t += d + GAP + pause
        if t > b['t1'] + 0.05:
            sys.exit(f"beat {bi} ({b['line']}): the line needs {t - b['t0']:.2f} s, the beat lasts {b['t1'] - b['t0']:.2f} s")
    track /= max(1e-9, np.abs(track).max()) * 1.25

    audio = scene.get('audio', {})
    track += music_bed(audio.get('music', []), len(track)) * audio.get('musicGain', 0.55)
    for cue in audio.get('sfx', []):
        put(SFX[cue['name']](rng), cue['t'], cue.get('gain', 1.0))

    wet = np.zeros_like(track)  # a little room
    for dly, g in ((0.031, 0.25), (0.047, 0.18), (0.071, 0.12)):
        k = int(dly * SR)
        wet[k:] += track[:-k] * g
    track = (track + wet)[: int(end * SR)]
    track = np.tanh(track / np.abs(track).max() * 1.2) * 0.85

    os.makedirs(out, exist_ok=True)
    with wave.open(os.path.join(out, 'audio.wav'), 'wb') as f:
        f.setnchannels(2)
        f.setsampwidth(2)
        f.setframerate(SR)
        f.writeframes((np.repeat(track[:, None], 2, axis=1) * 32767).astype(np.int16).tobytes())
    json.dump({'scene': scene['id'], 'end': end, 'syl': syl}, open(os.path.join(out, 'timeline.json'), 'w'), indent=1)
    print(f'audio {end} s, {len(syl)} syllables -> {out}')


if __name__ == '__main__':
    main(*sys.argv[1:3])
