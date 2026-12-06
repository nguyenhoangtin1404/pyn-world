"""Sound effects and a plucked music bed, all synthesized (no samples). SFX[name](rng) -> signal."""
import numpy as np

SR = 44100
NOTE = lambda m: 440 * 2 ** ((m - 69) / 12)
CHORDS = {'C': [60, 64, 67, 72], 'F': [57, 60, 65, 69], 'G': [55, 59, 62, 67], 'Am': [57, 60, 64, 69],
          'Dm': [50, 57, 62, 65], 'Em': [52, 59, 64, 67]}


def sweep(f0, f1, dur, decay=6, amp=0.4, vib=0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = np.geomspace(f0, f1, n) * (1 + vib * np.sin(2 * np.pi * 14 * t))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * decay) * np.minimum(1, t / 0.003) * amp


def pluck(freq, dur=0.9, amp=1.0):
    t = np.arange(int(dur * SR)) / SR
    s = sum(np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (3 + 2.5 * k)) / k ** 1.4 for k in range(1, 8))
    return s * np.minimum(1, t / 0.004) * amp


def noise_band(dur, centre, width, rng, amp=0.5):
    n = int(dur * SR)
    spec = np.fft.rfft(rng.normal(0, 1, n))
    spec *= np.exp(-((np.fft.rfftfreq(n, 1 / SR) - centre) / width) ** 2)
    s = np.fft.irfft(spec, n)
    return s / np.abs(s).max() * np.sin(np.pi * np.linspace(0, 1, n)) ** 1.5 * amp


def seq(parts):
    """[(offset s, signal), …] -> one signal."""
    out = np.zeros(int(max(o * SR + len(s) for o, s in parts)))
    for o, s in parts:
        i = int(o * SR)
        out[i:i + len(s)] += s
    return out


SFX = {
    'sparkle': lambda rng: seq([(i * 0.1, sweep(f, f, 0.6, 7, 0.18)) for i, f in enumerate((1568, 2093, 2637, 3136))]),
    'whoosh': lambda rng: noise_band(1.0, 900, 700, rng, 0.55),
    'pop': lambda rng: sweep(700, 1600, 0.25, 8, 0.35),
    'stomp': lambda rng: sweep(110, 55, 0.25, 14, 0.6),
    'boing': lambda rng: sweep(320, 520, 0.7, 4.5, 0.5, vib=0.18) + np.pad(rng.normal(0, 1, 1500) * np.exp(-np.arange(1500) / 200) * 0.4, (0, int(0.7 * SR) - 1500)),
    'tweets': lambda rng: seq([(k * 0.25, sweep(2600 + 200 * (k % 2), 3600, 0.12, 12, 0.15)) for k in range(4)]),
    'cheer': lambda rng: seq([(k * 0.09, pluck(NOTE(m), 0.8, 0.35)) for k, m in enumerate((72, 76, 79, 84))]),
}


def music_bed(cues, length):
    """cues: [{chord, t0, t1, step?, amp?, pattern?}] -> arpeggiated plucks with a bass note every 6 steps."""
    out = np.zeros(length)
    for c in cues:
        notes, step, amp = CHORDS[c['chord']], c.get('step', 0.235), c.get('amp', 0.16)
        pattern = c.get('pattern', [0, 2, 1, 3, 2, 1])
        t, i = c['t0'], 0
        while t < c['t1'] - 0.05:
            j = int(t * SR)
            for s in [pluck(NOTE(notes[pattern[i % len(pattern)]]), amp=amp)] + ([pluck(NOTE(notes[0] - 12), 1.2, amp * 1.2)] if i % 6 == 0 else []):
                out[j:j + len(s)] += s[: max(0, length - j)]
            t += step
            i += 1
    return out
