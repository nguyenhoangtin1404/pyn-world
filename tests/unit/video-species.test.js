import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SPECIES } from '../../tools/video/species/index.js';

const voices = readFileSync(new URL('../../tools/video/audio/voices.py', import.meta.url), 'utf8');

describe('video species', () => {
  it('gives every species what toon/rig.js and the voice need', () => {
    for (const [id, sp] of Object.entries(SPECIES)) {
      const s = sp.variant ? sp.variant({}) : sp; // a cat: its default look
      expect(s.id, id).toBe(id);
      for (const k of ['fur', 'furDark', 'muzzle', 'inner', 'paw', 'legs']) expect(s.colors[k], `${id}.colors.${k}`).toMatch(/^#[0-9a-f]{6}$/i);
      expect(s.head.radius, id).toBeGreaterThan(0.15);
      expect(s.head.scale, id).toHaveLength(3);
      expect(typeof s.paintBase, id).toBe('function');
      expect(voices, `voice ${s.voice} of ${id} in audio/voices.py VOICES`).toContain(`'${s.voice}': {`);
      if (s.tail?.points) expect(s.tail.points.length, id).toBeGreaterThanOrEqual(2);
      if (s.tail?.ball) expect(s.tail.at, id).toHaveLength(3);
    }
  });
});
