// @ts-check
import * as THREE from 'three';
import { box } from '../lowpoly.js';

// What the prop files share: moving a built part list into a frame of its own (so a room can be
// furnished with the builders of its furniture), a deterministic hash for variety by number, and
// rows of windows.

const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0);

/**
 * Moves parts (built at the origin) to (x, y, z), turned by ry about y and scaled by s; returns them.
 * @param {THREE.BufferGeometry[]} parts @param {number} x @param {number} y @param {number} z @param {number} [ry] @param {number} [s]
 */
export function put(parts, x, y, z, ry = 0, s = 1) {
  M.compose(new THREE.Vector3(x, y, z), Q.setFromAxisAngle(UP, ry), new THREE.Vector3(s, s, s));
  for (const g of parts) g.applyMatrix4(M);
  return parts;
}

/** A number in [0, 1) from two numbers: always the same for the same ones (no rng: a block of a city is the same every build). @param {number} n @param {number} k */
export function hash(n, k = 0) {
  const x = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/** @template T @param {T[]} list @param {number} n @param {number} k */
export const pick = (list, n, k = 0) => list[Math.floor(hash(n, k) * list.length) % list.length];

/**
 * Windows on the front (+z) and the two sides of a box w × d, `floors` of them `fh` apart from y0.
 * @param {{ w: number, d: number, floors: number, fh: number, y0?: number, color?: string, size?: [number, number], gap?: number, sides?: boolean }} o
 */
export function windows({ w, d, floors, fh, y0 = 0, color = '#6f9fc2', size = [0.9, 1.25], gap = 2.4, sides = true }) {
  const parts = [];
  const cols = Math.max(1, Math.floor(w / gap)), rows = Math.max(1, Math.floor(d / gap));
  for (let f = 0; f < floors; f++) {
    const y = y0 + f * fh + fh * 0.55;
    for (let c = 0; c < cols; c++) parts.push(box(size[0], size[1], 0.06, color, [(c + 0.5 - cols / 2) * (w / cols), y, d / 2 + 0.02]));
    if (sides) for (let c = 0; c < rows; c++) for (const sx of [-1, 1]) parts.push(box(0.06, size[1], size[0], color, [sx * (w / 2 + 0.02), y, (c + 0.5 - rows / 2) * (d / rows)]));
  }
  return parts;
}
