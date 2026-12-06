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


def moo(f_base, fs, rng):  # buffalo: a long low "ò…"
    f0 = lambda x: f_base * np.interp(x, [0, 0.25, 0.8, 1], [0.9, 1.08, 0.95, 0.7])
    fmt = lambda x: (np.interp(x, [0, 0.5, 1], [450, 620, 400]) * fs, np.interp(x, [0, 0.5, 1], [800, 1050, 760]) * fs)
    return 0.5, blip(0.5, f0, fmt, 0.45, nasal=True, rng=rng, vibrato=0.02)  # low notes are loud: same level as a meow


def squeak(f_base, fs, rng):  # hamster: a short "chít!" up high
    f0 = lambda x: f_base * np.interp(x, [0, 0.5, 1], [1.0, 1.5, 1.3])
    fmt = lambda x: (np.full_like(x, 600 * fs), np.full_like(x, 3000 * fs))
    return 0.09, blip(0.09, f0, fmt, 0.9, rng=rng, vibrato=0.0)


def chirp(f_base, fs, rng):  # bird: two quick rising whistles
    one = lambda: blip(0.07, lambda x: f_base * (1 + 0.6 * x), lambda x: (np.full_like(x, 900 * fs), np.full_like(x, 2600 * fs)), 0.9, rng=rng, vibrato=0.0)
    gap = np.zeros(int(0.03 * SR))
    sig = np.concatenate([one(), gap, one()])
    return len(sig) / SR, sig


VOICES = {
    # base pitch (Hz), formant scale, special words → sound
    'cat': {'f0': 560, 'fs': 1.0, 'special': {'meo': meow}},
    'dog': {'f0': 380, 'fs': 0.9, 'special': {'gâu': bark}},
    'trau': {'f0': 230, 'fs': 0.8, 'special': {'o': moo}},  # "ò", "ọ" (alone) is a moo
    'saola': {'f0': 470, 'fs': 1.05, 'special': {}},
    'rabbit': {'f0': 640, 'fs': 1.1, 'special': {}},
    'hamster': {'f0': 760, 'fs': 1.2, 'special': {'chít': squeak}},
    'tibetan-fox': {'f0': 300, 'fs': 0.9, 'special': {}, 'flat': True},  # low and flat: tones barely move
    'parrot': {'f0': 820, 'fs': 1.25, 'special': {'chíp': chirp, 'chiếp': chirp}},
    'default': {'f0': 450, 'fs': 1.0, 'special': {}},
}


def syllable(word, voice, mood, rng):
    """-> (duration, signal, pause after) for one written word."""
    v = VOICES.get(voice, VOICES['default'])
    s = parse(word)
    f_base = v['f0'] * mood * rng.uniform(0.94, 1.08)
    word_base, plain = s['base'], word.lower().strip('!?.,…')
    for key, make in v['special'].items():
        # a short key ("o") must be the whole word; a longer one may start it ("meo" in "meooo")
        if word_base == key or (len(key) >= 3 and word_base.startswith(key)) or plain == key:
            d, sig = make(f_base, v['fs'], rng)
            return d, sig, s['pause']
    d = 0.13 * (0.75 if s['tone'] == 'nang' else 1) * rng.uniform(0.92, 1.1)
    F1, F2 = FORMANTS[s['nucleus']]
    k = 0.35 if v.get('flat') else 1.0  # a deadpan voice: a third of the tone's pitch movement
    sig = blip(d, lambda x: f_base * (1 + k * (contour(s['tone'], x) - 1)), lambda x: (np.full_like(x, F1 * v['fs']), np.full_like(x, F2 * v['fs'])),
               nasal=s['onset'] == 'nasal', noisy={'noisy': 0.03, 'plosive': 0.012}.get(s['onset']), dip=s['tone'] == 'nga', rng=rng)
    return d, sig, s['pause']
