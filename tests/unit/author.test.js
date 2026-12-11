import { describe, expect, it } from 'vitest';
import { World, featureRng } from '../../src/World.js';
import { authorPerson } from '../../src/features/host.js';
import { Walker } from '../../src/world/walker.js';
import { mulberry32 } from '../../src/utils.js';

// The author (features/host.js): one look, on the NGHINH PHONG square and as the stroll avatar (src/app/walk.js).
const colours = (p) => Array.from(p.mesh.geometry.attributes.color.array);

describe('the author', () => {
  it('featureRng matches World.rngFor for an id', () => {
    const a = featureRng(1310, 'host');
    const b = World.prototype.rngFor.call({ cfg: { seed: 1310 }, streams: new Map() }, { id: 'host' });
    expect(Array.from({ length: 5 }, a)).toEqual(Array.from({ length: 5 }, b));
  });
  it('authorPerson is the same person every time', () => {
    const p = authorPerson(), q = authorPerson();
    expect(colours(p)).toEqual(colours(q));
    expect(p.carry).toBe('laptop');
    expect(p.grin).toBeDefined();
  });
  it('a Walker wears the person it is given', () => {
    const p = authorPerson();
    const w = new Walker(mulberry32(1), () => 0, { person: p });
    expect(w.person).toBe(p);
    expect(w.group).toBe(p.group);
  });
});
