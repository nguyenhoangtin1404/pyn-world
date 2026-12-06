"""Babble voices in the spirit of Animal Crossing: every syllable a short sung blip whose vowel and pitch
follow the Vietnamese syllable (its main vowel and its tone), made from scratch by additive synthesis.
A voice profile per species: base pitch, formant scale, and its own sound for special words
(a cat says "meo" as a real meow, a dog's "gâu" is a bark). Add a profile to VOICES for a new animal."""
import numpy as np

from vn import contour, parse

SR = 44100
FORMANTS = {'a': (1000, 1600), 'ă': (950, 1600), 'â': (800, 1600), 'e': (700, 2300), 'ê': (560, 2500), 'i': (380, 2900),
            'y': (380, 2900), 'o': (650, 1100), 'ô': (520, 1000), 'ơ': (620, 1500), 'u': (400, 950), 'ư': (420, 1600)}


def blip(dur, f0, fmt, amp=1.0, nasal=False, noisy=None, dip=False, rng=None, vibrato=0.012):
    """One voiced sound. f0(x), fmt(x) -> (F1, F2): functions of x = 0…1 over the sound."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    x = t / dur
    f = f0(x) * (1 + vibrato * np.sin(2 * np.pi * 7 * t))
    phase = 2 * np.pi * np.cumsum(f) / SR
    F1, F2 = fmt(x)
    out = np.zeros(n)
    for k in range(1, 16):
        fk = k * f
        a = np.exp(-((fk - F1) / 260) ** 2) + 0.6 * np.exp(-((fk - F2) / 380) ** 2) + 0.05 / np.sqrt(k)
        out += np.where(fk < 9000, a, 0) * np.sin(k * phase)
    env = np.minimum(1, t / 0.01) * np.minimum(1, (dur - t) / 0.03)
    if nasal:
        env *= np.where(x < 0.22, 0.45 + 2.5 * x, 1)
    if dip:  # ngã: the voice breaks in the middle
        env *= 1 - 0.7 * np.exp(-((x - 0.47) / 0.07) ** 2)
    out *= env * amp
    if noisy:
        m = int(noisy * SR)
        nz = (rng or np.random.default_rng()).normal(0, 1, m)
        out[:m] += np.diff(nz, prepend=0) * np.linspace(1, 0, m) ** 2 * 0.35
    return out


def meow(f_base, fs, rng):
    f0 = lambda x: f_base * np.interp(x, [0, 0.4, 1], [0.85, 1.32, 0.92])
    fmt = lambda x: (np.interp(x, [0, 0.15, 0.45, 1], [300, 380, 950, 430]) * fs, np.interp(x, [0, 0.15, 0.45, 1], [1200, 2900, 1700, 900]) * fs)
    return 0.34, blip(0.34, f0, fmt, 1.1, nasal=True, rng=rng)


def bark(f_base, fs, rng):
    f0 = lambda x: f_base * np.interp(x, [0, 0.2, 1], [1.1, 1.25, 0.7])
    fmt = lambda x: (np.full_like(x, 900 * fs), np.full_like(x, 1500 * fs))
    return 0.2, blip(0.2, f0, fmt, 1.3, noisy=0.03, rng=rng, vibrato=0.04)


VOICES = {
    # base pitch (Hz), formant scale, special words → sound
    'cat': {'f0': 560, 'fs': 1.0, 'special': {'meo': meow}},
    'dog': {'f0': 380, 'fs': 0.9, 'special': {'gâu': bark}},
    'default': {'f0': 450, 'fs': 1.0, 'special': {}},
}


def syllable(word, voice, mood, rng):
    """-> (duration, signal, pause after) for one written word."""
    v = VOICES.get(voice, VOICES['default'])
    s = parse(word)
    f_base = v['f0'] * mood * rng.uniform(0.94, 1.08)
    for key, make in v['special'].items():
        if s['base'].startswith(key):
            d, sig = make(f_base, v['fs'], rng)
            return d, sig, s['pause']
    d = 0.13 * (0.75 if s['tone'] == 'nang' else 1) * rng.uniform(0.92, 1.1)
    F1, F2 = FORMANTS[s['nucleus']]
    sig = blip(d, lambda x: f_base * contour(s['tone'], x), lambda x: (np.full_like(x, F1 * v['fs']), np.full_like(x, F2 * v['fs'])),
               nasal=s['onset'] == 'nasal', noisy={'noisy': 0.03, 'plosive': 0.012}.get(s['onset']), dip=s['tone'] == 'nga', rng=rng)
    return d, sig, s['pause']
