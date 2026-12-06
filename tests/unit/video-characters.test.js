import { describe, expect, it } from 'vitest';
import { CHARACTERS, castMember, resolveCast } from '../../tools/video/characters/index.js';
import { BODIES, bodyOf } from '../../tools/video/toon/bodies.js';
import { SPECIES } from '../../tools/video/species/index.js';
import { OUTFITS } from '../../tools/video/outfits/index.js';
import { ACCESSORIES } from '../../tools/video/accessories/index.js';
import { checkScript } from '../../tools/video/acting.js';
import { EXPRESSIONS } from '../../tools/video/toon/face.js';

const NAMES = { expressions: Object.keys(EXPRESSIONS), outfits: Object.keys(OUTFITS), accessories: Object.keys(ACCESSORIES) };

describe('video character library', () => {
  it('builds every preset from parts that exist', () => {
    for (const [id, p] of Object.entries(CHARACTERS)) {
      expect(Object.hasOwn(SPECIES, p.species), id).toBe(true);
      expect(Object.hasOwn(BODIES, p.body ?? 'normal'), `${id} body ${p.body}`).toBe(true);
      expect(p.pitch, id).toBeGreaterThan(0.6);
      expect(p.pitch, id).toBeLessThan(1.6);
      expect(p.name, id).toBeTruthy();
      const sp = SPECIES[p.species];
      if (sp.variant) expect(() => sp.variant(p.look), `${id} look`).not.toThrow();
      const script = { cast: [{ id: 'x', preset: id }], beats: [], camera: [[0]], end: 1 };
      expect(checkScript(resolveCast(script), NAMES), id).toEqual([]);
    }
  });

  it('lets a cast entry override its preset field by field', () => {
    const c = castMember({ id: 'ong', preset: 'ong-meo', look: { eyes: 'blue' }, outfit: { color: '#123456' }, pitch: 0.7 });
    expect(c.look).toEqual({ ...CHARACTERS['ong-meo'].look, eyes: 'blue' });
    expect(c.outfit).toEqual({ id: 'cardigan', color: '#123456' });
    expect(c.pitch).toBe(0.7);
    expect(c.body).toBe('elder');
    expect(castMember({ id: 'a', species: 'dog' })).toEqual({ id: 'a', species: 'dog' });
    expect(() => castMember({ id: 'a', preset: 'toString' })).toThrow(/unknown preset "toString"/);
  });

  it('names a wrong body or cat look', () => {
    expect(bodyOf(undefined)).toBe(BODIES.normal);
    expect(bodyOf({ W: 2 }).L).toBe(1);
    expect(() => bodyOf('giant')).toThrow(/giant/);
    const cat = SPECIES.cat;
    expect(() => cat.variant({ coat: 'plaid' })).toThrow(/coat "plaid"/);
    expect(() => cat.variant({ ears: 'floppy' })).toThrow(/ears "floppy"/);
    expect(() => cat.variant({ fur: 'bald' })).toThrow(/fur "bald"/);
    expect(cat.variant({ eyes: 'odd' }).face.iris).toHaveLength(2);
    expect(cat.variant({}).face.iris).toBeUndefined(); // the first cat, unchanged
  });
});
