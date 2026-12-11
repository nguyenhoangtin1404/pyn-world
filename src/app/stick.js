// @ts-check

// Keys and the virtual stick turned into a walking direction. Pure functions, no DOM: the caller reads the
// keys and the pointer, these say which way a walker should go (in the camera's frame, then in the world's).

/** @typedef {import('../types').WalkInput} WalkInput */

// A dead zone at the centre of the stick, and the length from which a push counts as a run.
const DEAD = 0.1;
const RUN_AT = 0.9;

/** @param {number} v  Turns -0 into 0 so the results compare equal to 0. */
const clean = (v) => v || 0;

/**
 * The keys held, as a direction. Opposite keys cancel; diagonals are normalised to length 1.
 * @param {Set<string>} keys
 * @returns {WalkInput}
 */
export function keysVector(keys) {
  let x = 0;
  let z = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) z += 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) z -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
  const len = Math.hypot(x, z);
  if (len > 0) {
    x /= len;
    z /= len;
  }
  const run = keys.has('ShiftLeft') || keys.has('ShiftRight');
  return { x: clean(x), z: clean(z), run };
}

/**
 * The virtual stick, pushed (dx, dy) pixels from its centre. `dy` is screen-down positive, so up is forward.
 * @param {number} dx
 * @param {number} dy
 * @param {number} radius
 * @returns {WalkInput}
 */
export function stickVector(dx, dy, radius) {
  let x = dx / radius;
  let z = -dy / radius;
  const len = Math.hypot(x, z);
  if (len < DEAD) return { x: 0, z: 0, run: false };
  if (len > 1) {
    x /= len;
    z /= len;
  }
  const clamped = Math.min(len, 1);
  return { x: clean(x), z: clean(z), run: clamped >= RUN_AT };
}

/**
 * Turn a camera-relative direction into world x/z. `yaw` is the direction the camera looks, as `atan2(dx, dz)`
 * (the same convention as Walker.heading): yaw 0 looks along +z.
 * @param {WalkInput} input
 * @param {number} yaw
 * @returns {{ vx: number, vz: number }}
 */
export function toWorld(input, yaw) {
  const fx = Math.sin(yaw);
  const fz = Math.cos(yaw);
  const rx = -Math.cos(yaw);
  const rz = Math.sin(yaw);
  return {
    vx: input.x * rx + input.z * fx,
    vz: input.x * rz + input.z * fz,
  };
}
