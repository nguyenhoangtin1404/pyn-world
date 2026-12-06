"""Vietnamese syllables for the babble voice: tone, main vowel, how the syllable starts."""
import unicodedata

TONES = {'́': 'sac', '̀': 'huyen', '̉': 'hoi', '̃': 'nga', '̣': 'nang'}
VOWELS = 'aăâeêoôơưuiy'  # most open first: the nucleus is the most open vowel of the syllable
NOISY = ('th', 'kh', 'ph', 'gi', 'ch', 'tr', 's', 'x', 'h')
PLOSIVE = ('t', 'c', 'k', 'đ', 'b', 'p', 'g', 'q')
NASAL = ('m', 'n')


def parse(word):
    """'Trời!' -> dict(base='trơi', tone='huyen', nucleus='ơ', onset='noisy'|'plosive'|'nasal'|None, pause=s)"""
    w = word.lower()
    core = w.strip('!?.,…')
    d = unicodedata.normalize('NFD', core)
    tone = next((TONES[ch] for ch in d if ch in TONES), 'ngang')
    base = unicodedata.normalize('NFC', ''.join(ch for ch in d if ch not in TONES))
    vowels = [ch for ch in base if ch in VOWELS]
    nucleus = min(vowels, key=VOWELS.index) if vowels else 'ơ'
    onset = 'noisy' if base.startswith(NOISY) else 'plosive' if base.startswith(PLOSIVE) else 'nasal' if base.startswith(NASAL) else None
    pause = 0.32 if w.endswith(('...', '…')) else 0.2 if w.endswith(('!', '?', '.')) else 0.14 if w.endswith(',') else 0.0
    return {'base': base, 'tone': tone, 'nucleus': nucleus, 'onset': onset, 'pause': pause}


def contour(tone, x):
    """Pitch multiplier over the syllable (x: 0…1 numpy array) for the 6 tones."""
    import numpy as np
    return {
        'ngang': np.ones_like(x),
        'sac': 1 + 0.28 * x ** 1.5,
        'huyen': 1 - 0.2 * x,
        'hoi': np.where(x < 0.6, 1 - 0.3 * x, 0.82 + 0.4 * (x - 0.6)),
        'nga': np.where(x < 0.45, 1 - 0.1 * x, 1.0 + 0.5 * (x - 0.45)),
        'nang': 0.95 - 0.25 * x,
    }[tone]
