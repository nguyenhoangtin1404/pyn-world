import { describe, expect, it } from 'vitest';
import { POSES, beatIndex, cameraAt, checkScript, entry, mouthOpen, poseAt, shakeAt } from '../../tools/video/acting.js';
import meoNonLa from '../../tools/video/scenes/meo-non-la.json';
import choMeo from '../../tools/video/scenes/cho-meo.json';
import aoDai from '../../tools/video/scenes/ao-dai.json';
import linhVat from '../../tools/video/scenes/linh-vat.json';
import vetTho from '../../tools/video/scenes/vet-tho.json';
import caoNgo from '../../tools/video/scenes/cao-ngo.json';
import giaDinhMeo from '../../tools/video/scenes/gia-dinh-meo.json';
import studioCho from '../../tools/video/scenes/studio-cho.json';
import vanPhong from '../../tools/video/scenes/van-phong.json';
import choNoi from '../../tools/video/scenes/cho-noi.json';
import { resolveCast } from '../../tools/video/characters/index.js';

const EXPRESSIONS = ['happy', 'love', 'smug', 'shock', 'angry', 'cry', 'dizzy', 'excited', 'laugh', 'shy', 'sleepy', 'sad', 'blank', 'cheeky'];
const NAMES = { expressions: EXPRESSIONS, outfits: ['shirt', 'ao-dai', 'dungarees', 'bare', 'tee', 'office', 'student', 'doctor', 'chef', 'police', 'teacher', 'athlete', 'artist', 'scientist', 'cardigan', 'onesie', 'hoodie', 'jacket', 'sweater', 'raincoat', 'pajamas', 'tuxedo', 'waiter', 'apron', 'hotel', 'farmer', 'ao-ba-ba', 'sundress', 'swimwear'],
  shoes: ['sneakers', 'boots', 'rain-boots', 'heels', 'sandals', 'flip-flops', 'loafers', 'slippers'],
  accessories: ['non-la', 'helmet', 'backpack', 'handbag', 'phone', 'glasses', 'goggles', 'chef-hat', 'police-cap', 'beret', 'headband', 'bow', 'pacifier', 'book', 'brush', 'flask', 'cane',
    'cap', 'beanie', 'straw-hat', 'top-hat', 'crown', 'cowboy-hat', 'bucket-hat', 'party-hat', 'headphones', 'sunglasses', 'flower-crown', 'scarf', 'khan-ran', 'bowtie', 'necklace', 'shoulder-bag', 'watch', 'umbrella'],
};
const beats = [
  { t0: 0, t1: 2, who: 'a', expr: 'happy', pose: 'wave', line: 'Meo meo!' },
  { t0: 0, t1: 3, who: 'b', expr: 'smug', pose: 'hip', line: '' },
  { t0: 2, t1: 4, who: 'a', expr: 'shock', pose: 'shock', line: 'Ơ!' },
];

describe('video wardrobe', () => {
  it('lists every shoe, outfit and accessory the tests know', async () => {
    const { SHOES } = await import('../../tools/video/outfits/shoes.js');
    const { OUTFITS } = await import('../../tools/video/outfits/index.js');
    const { ACCESSORIES } = await import('../../tools/video/accessories/index.js');
    expect(Object.keys(SHOES).sort()).toEqual([...NAMES.shoes].sort());
    expect(Object.keys(OUTFITS).sort()).toEqual([...NAMES.outfits].sort());
    expect(Object.keys(ACCESSORIES).sort()).toEqual([...NAMES.accessories].sort());
    const script = { cast: [{ id: 'a', outfit: { id: 'hoodie', shoes: 'clogs' } }], beats: [] };
    expect(checkScript(script, NAMES).join('\n')).toContain('unknown shoes "clogs"');
  });
});

describe('video acting', () => {
  it('finds the beat of each character', () => {
    expect(beatIndex(beats, 1, 'a')).toBe(0);
    expect(beatIndex(beats, 2.5, 'a')).toBe(2);
    expect(beatIndex(beats, 2.5, 'b')).toBe(1);
    expect(beatIndex(beats, 9, 'a')).toBe(2); // the last beat holds
    expect(beatIndex(beats, -1, 'a')).toBe(-1);
  });

  it('blends into a new pose without a jump', () => {
    const before = poseAt(beats, 2 - 1e-4, 'a'), after = poseAt(beats, 2 + 1e-4, 'a');
    for (const k of ['L', 'R', 'H']) after[k].forEach((v, i) => expect(v).toBeCloseTo(before[k][i], 2));
    const settled = poseAt(beats, 2.3, 'a');
    expect(settled.L).toEqual(POSES.shock(0.3).L);
  });

  it('opens the mouth only while a syllable of that beat is said', () => {
    const syl = [{ t: 0.2, d: 0.34, beat: 0 }, { t: 2.2, d: 0.13, beat: 2 }];
    expect(mouthOpen(syl, 0, 0.5)).toBe(true); // a long one (meow): open all along
    expect(mouthOpen(syl, 0, 0.6)).toBe(false);
    expect(mouthOpen(syl, 2, 2.25)).toBe(true);
    expect(mouthOpen(syl, 2, 2.32)).toBe(false); // short ones close before the end
    expect(mouthOpen(syl, 0, 2.25)).toBe(false); // another beat's syllable
  });

  it('eases the camera between keys and holds after the last', () => {
    const keys = [[0, 0, 3, 0.5, 1], [2, 1, 1, 0.5, 1]];
    expect(cameraAt(keys, 0)).toEqual(keys[0]);
    expect(cameraAt(keys, 1)[1]).toBeCloseTo(0.5);
    expect(cameraAt(keys, 5)).toEqual(keys[1]);
  });

  it('gives every pose all its parts at any time', () => {
    for (const [name, pose] of Object.entries(POSES)) {
      for (const u of [0, 0.37, 1.9, 7.3]) {
        const p = pose(u);
        for (const k of ['L', 'R', 'H']) expect(p[k].every(Number.isFinite), `${name} ${k} at ${u}`).toBe(true);
        expect(Number.isFinite(p.y) && Number.isFinite(p.z), name).toBe(true);
      }
    }
  });

  it('shakes only inside a shake window', () => {
    expect(shakeAt([[1, 0.2, 0.1]], 0.5)).toBe(0);
    expect(Math.abs(shakeAt([[1, 0.2, 0.1]], 1.01))).toBeGreaterThan(0);
    expect(shakeAt([[1, 0.2, 0.1]], 1.3)).toBe(0);
  });

  it('accepts the scenes in tools/video/scenes', () => {
    for (const s of [meoNonLa, choMeo, aoDai, linhVat, vetTho, caoNgo, giaDinhMeo, studioCho, vanPhong, choNoi]) expect(checkScript(resolveCast(s), NAMES)).toEqual([]);
  });

  it('looks up only the own entries of a table', () => {
    expect(entry(POSES, 'wave', 'pose')).toBe(POSES.wave);
    for (const name of ['constructor', 'toString', '__proto__', 'hasOwnProperty', 'moonwalk']) {
      expect(() => entry(POSES, name, 'pose')).toThrow(`unknown pose "${name}"`);
    }
    const script = { end: 2, cast: [{ id: 'a' }], beats: [{ t0: 0, t1: 1, who: 'a', expr: 'happy', pose: 'constructor' }], camera: [[0, 0, 3, 0.5, 1]] };
    expect(checkScript(script, NAMES).join('\n')).toContain('unknown pose "constructor"');
  });

  it('says what is wrong with a script', () => {
    const bad = {
      end: 3,
      cast: [{ id: 'a', outfit: { id: 'spacesuit' }, accessories: ['phone', { id: 'jetpack' }] }],
      beats: [
        { t0: 0, t1: 2, who: 'a', expr: 'grumpy', pose: 'moonwalk' },
        { t0: 1, t1: 4, who: 'z', expr: 'happy', pose: 'wave' },
        { t0: 1.5, t1: 2.5, who: 'a', expr: 'happy', pose: 'wave' },
      ],
      camera: [[1, 0, 3, 0.5, 1]],
    };
    const e = checkScript(bad, NAMES).join('\n');
    for (const m of ['unknown outfit "spacesuit"', 'unknown accessory "jetpack"', 'unknown expression "grumpy"', 'unknown pose "moonwalk"', 'unknown character "z"', 'ends after the scene', 'starts before the previous beat of a', 'first key must be at t = 0']) expect(e).toContain(m);
  });
});
