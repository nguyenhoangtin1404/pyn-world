import { describe, expect, it } from 'vitest';
import { PROPS } from '../../src/world/props/kinds.js';
import { placements } from '../../src/features/props.js';

describe('prop kinds', () => {
  for (const [id, kind] of Object.entries(PROPS)) {
    it(`${id} builds parts and has a radius`, () => {
      expect(kind.radius).toBeGreaterThan(0);
      expect(kind.name).toBeTruthy();
      const parts = kind.build({ length: 3 });
      expect(parts.length).toBeGreaterThan(0);
      for (const g of parts) expect(g.attributes.color).toBeTruthy(); // vertex-coloured: one shared material
    });
  }
});

describe('placements', () => {
  const rng = (() => { let s = 1; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })();
  it('a row of a stretch kind is laid end to end along the line', () => {
    const p = placements({ kind: 'fence', row: { from: [0, 0], to: [12, 0] } }, rng, 1);
    expect(p.length).toBe(4);
    expect(p.map((q) => q.x)).toEqual([1.5, 4.5, 7.5, 10.5]);
    expect(p.every((q) => Math.abs(q.length - 3) < 1e-9 && q.ry === 0)).toBe(true);
  });
  it('a ring faces in or out', () => {
    const [a] = placements({ kind: 'bench', ring: { center: [0, 0], r: 5, count: 4, face: 'in' } }, rng, 1);
    expect(a.x).toBeCloseTo(5);
    expect(Math.sin(a.ry)).toBeCloseTo(-1); // facing −x, back to the centre's other side
  });
  it('a scatter keeps its gap and stays inside', () => {
    const p = placements({ kind: 'rock', scatter: { center: [10, 10], r: 8, count: 6, gap: 3 } }, rng, 1);
    expect(p.length).toBe(6);
    for (const q of p) expect(Math.hypot(q.x - 10, q.z - 10)).toBeLessThanOrEqual(8);
    for (let i = 0; i < p.length; i++) for (let j = i + 1; j < p.length; j++) expect(Math.hypot(p[i].x - p[j].x, p[i].z - p[j].z)).toBeGreaterThanOrEqual(3);
  });
  it('an item needs somewhere to go', () => {
    expect(() => placements({ kind: 'bench' }, rng, 1)).toThrow(/cần at/);
  });
});
