import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createGround, stepAvatar, startPoint, WALK_SPEED } from '../../src/world/stroll.js';
import { WATER_Y } from '../../src/config.js';

// A made-up world: flat ground at 1, a lake west of x = -100, the track along z = 0 with a level
// crossing at (50, 0), a tunnel hill east of x = 200, a landmark plaza of ±10 around (0, 200).
const src = {
  size: 600,
  k: 1,
  site: {
    walkHeight: (x) => (x < -100 ? WATER_Y - 2 : 1),
    colliders: [
      { x: 0, z: 100, r: 2 },
      { x: 40, z: 100, w: 4, d: 2, rot: Math.PI / 6 },
      { x: 10.1, z: 50, w: 0.2, d: 40, rot: 0 }, // a wall to slide along
      { x: 5, z: 60, w: 0.3, d: 10, rot: 0 }, // a thin wall
    ],
    tunnel: { footprint: (x, z) => x > 200 && Math.abs(z) < 30 },
  },
  track: { distanceTo: (x, z) => Math.abs(z) },
  buildings: [{ x: 80, z: 80, length: 10, width: 6, angle: 0.4, foot: 1, height: 8 }],
  landmarks: [{ plaza: [{ x: -10, z: 190 }, { x: 10, z: 190 }, { x: 10, z: 210 }, { x: -10, z: 210 }], walkHeight: () => 3 }],
  crossings: [[50, 0]],
};
const g = createGround(src);
const at = (x, z) => new THREE.Vector3(x, 1, z);

describe('walking ground', () => {
  it('stands on dry ground at walkHeight', () => expect(g.canStand(0, 50)).toBe(1));
  it('keeps out of water', () => {
    expect(g.canStand(-150, 50)).toBeNull();
    expect(g.canStand(-99, 50)).toBe(1);
  });
  it('keeps inside the diorama', () => expect(g.canStand(299.9, 0)).toBeNull());
  it('blocks circles, rotated boxes', () => {
    expect(g.canStand(0, 101)).toBeNull();
    expect(g.canStand(0, 102.31)).toBe(1);
    expect(g.canStand(40, 100)).toBeNull();
  });
  it('blocks buildings from world.buildings without adding colliders', () => {
    const n = src.site.colliders.length;
    const g2 = createGround(src);
    expect(g2.canStand(80, 80)).toBeNull();
    expect(src.site.colliders.length).toBe(n);
  });
  it('keeps off the rails except at a level crossing', () => {
    expect(g.canStand(0, 0.5)).toBeNull();
    expect(g.canStand(50, 0.5)).toBe(1);
  });
  it('keeps out of the tunnel', () => expect(g.canStand(220, 10)).toBeNull());
  it('refuses a step higher than CLIMB × k', () => {
    expect(g.canStand(0, 50, 0.4)).toBeNull();
    expect(g.canStand(0, 50, 0.6)).toBe(1);
  });
  it('uses the landmark paving only inside its plaza', () => {
    expect(g.canStand(0, 200)).toBe(3);
    expect(g.canStand(0, 220)).toBe(1);
  });
  it('slides along a wall instead of stopping', () => {
    const p = at(9, 50);
    stepAvatar(g, p, 1, 1, 1);
    expect(p.x).toBeLessThan(9.71);
    expect(p.z).toBeGreaterThan(50.5);
  });
  it('does not tunnel through a thin wall with a big dt', () => {
    const p = at(4, 60);
    stepAvatar(g, p, 3, 0, 0.5);
    expect(p.x).toBeLessThan(5 - 0.15 - 0.3 + 1e-6);
  });
  it('walks at the speed of the scale', () => {
    const g6 = createGround({ ...src, k: 0.6 });
    const p = at(0, 40);
    const s = stepAvatar(g6, p, WALK_SPEED * 0.6, 0, 1);
    expect(s).toBeCloseTo(0.84, 2);
  });
  it('startPoint finds dry free ground near a blocked spot', () => {
    const p = startPoint(g, [{ x: 0, z: 100 }]);
    expect(g.canStand(p.x, p.z)).not.toBeNull();
    expect(Math.hypot(p.x, p.z - 100)).toBeLessThan(10);
  });
  it('segmentBlocked sees a building between two points', () => {
    expect(g.segmentBlocked(at(60, 80), at(100, 80))).toBe(true);
    expect(g.segmentBlocked(at(60, 120), at(100, 120))).toBe(false);
  });
});

describe('props that are not walls', () => {
  const make = (colliders, walkBlocks) => createGround({ ...src, site: { ...src.site, colliders }, walkBlocks });
  it('a collider marked for walking through does not block', () => {
    const solid = make([{ x: 0, z: 100, w: 20, d: 20, rot: 0 }]);
    const open = make([{ x: 0, z: 100, w: 20, d: 20, rot: 0, walk: 'open' }, { x: 40, z: 100, w: 20, d: 20, rot: 0, walk: 'hollow' }]);
    expect(solid.canStand(0, 100)).toBeNull();
    expect(open.canStand(0, 100)).toBe(1);
    expect(open.canStand(40, 100)).toBe(1);
  });
  it('a walkBlocks box blocks, with a segment test', () => {
    const wb = make([], [{ x: 0, z: 100, w: 4, d: 4, rot: 0, y0: 1, y1: 30 }]);
    expect(wb.canStand(0, 100)).toBeNull();
    expect(wb.canStand(0, 104)).toBe(1);
    expect(wb.segmentBlocked(at(0, 90), at(0, 110))).toBe(true);
  });
});
