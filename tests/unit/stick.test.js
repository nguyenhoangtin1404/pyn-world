import { describe, expect, it } from 'vitest';
import { keysVector, stickVector, toWorld } from '../../src/app/stick.js';

describe('stick', () => {
  it('keys: W forward, D right, diagonal normalised', () => { expect(keysVector(new Set(['KeyW']))).toEqual({ x: 0, z: 1, run: false }); const d = keysVector(new Set(['KeyW', 'KeyD'])); expect(Math.hypot(d.x, d.z)).toBeCloseTo(1); });
  it('keys: arrows work and Shift runs', () => expect(keysVector(new Set(['ArrowLeft', 'ShiftLeft']))).toEqual({ x: -1, z: 0, run: true }));
  it('stick: centre and dead zone are still', () => { expect(stickVector(0, 0, 60)).toEqual({ x: 0, z: 0, run: false }); expect(stickVector(5, 0, 60)).toEqual({ x: 0, z: 0, run: false }); });
  it('stick: up is forward, clamped, runs near the rim', () => { const v = stickVector(0, -200, 60); expect(v.z).toBeCloseTo(1); expect(v.run).toBe(true); expect(stickVector(0, -30, 60).run).toBe(false); });
  it('toWorld: yaw 90° and forward goes +x', () => { const w = toWorld({ x: 0, z: 1, run: false }, Math.PI / 2); expect(w.vx).toBeCloseTo(1); expect(w.vz).toBeCloseTo(0); });
  it('toWorld: yaw 0, right goes -x', () => expect(toWorld({ x: 1, z: 0, run: false }, 0).vx).toBeCloseTo(-1));
});
