// @ts-check
import * as THREE from 'three';
import { WATER_Y } from '../config.js';

// Where a walking avatar may stand and how it steps: pure rules, no rendering. Nothing here is
// registered in the world (no colliders added, no rng used).

export const WALK_SPEED = 1.4;
export const RUN_SPEED = 3;
export const RADIUS = 0.3;
/** Rise per unit of the slope that leads up to the end of a raised floor (world/stroll.js decks). */
export const DECK_GRADE = 0.8;
/** How far beyond its end the slope up to a raised floor may run (× k). */
export const DECK_REACH = 8;
export const CLIMB = 0.5;

const CELL = 16;

/**
 * @param {import('../World.js').World} world
 * @returns {import('../types').GroundSource}
 */
export function sourceOf(world) {
  return {
    size: world.cfg.size,
    k: world.scale.props,
    site: world.site,
    track: world.track,
    buildings: world.buildings,
    walkBlocks: world.walkBlocks,
    walkDecks: world.walkDecks,
    landmarks: world.landmarks,
    // `p` is the world [x, z] of the road's centre line where it meets the rails (findLevelCrossings).
    crossings: world.roads.flatMap((r) => r.crossings ?? []).map((c) => c.p),
  };
}

/** Is (x, z) inside the polygon? @param {{ x: number, z: number }[]} poly */
function inside(poly, x, z) {
  let in_ = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const a = poly[i], b = poly[j];
    if ((a.z > z) !== (b.z > z) && x < ((b.x - a.x) * (z - a.z)) / (b.z - a.z) + a.x) in_ = !in_;
  }
  return in_;
}

/**
 * @param {import('../types').GroundSource} src
 * @returns {import('../types').Ground}
 */
export function createGround(src) {
  const { size, k, site, track, landmarks, crossings } = src;
  const r = RADIUS * k;
  /** @type {import('../types').WalkBox[]} */
  const blocks = src.buildings.map((b) => ({ x: b.x, z: b.z, w: b.length, d: b.width, rot: b.angle, y0: b.foot, y1: b.foot + b.height }));

  // Grid of cells holding what may be in the way: circles and boxes (colliders and buildings).
  /** @type {Map<number, any[]>} */
  const grid = new Map();
  const key = (i, j) => i * 100003 + j;
  const put = (/** @type {any} */ o, /** @type {number} */ reach) => {
    const i0 = Math.floor((o.x - reach) / CELL), i1 = Math.floor((o.x + reach) / CELL);
    const j0 = Math.floor((o.z - reach) / CELL), j1 = Math.floor((o.z + reach) / CELL);
    for (let i = i0; i <= i1; i++) {
      for (let j = j0; j <= j1; j++) {
        const kk = key(i, j);
        const cell = grid.get(kk);
        if (cell) cell.push(o);
        else grid.set(kk, [o]);
      }
    }
  };
  // (A collider marked `walk` — features/props.js — is not a wall for a walker: its walkBlocks are.)
  for (const c of site.colliders) if (!c.walk) put(c, (c.r !== undefined ? c.r : Math.hypot(c.w, c.d) / 2) + r);
  for (const b of [...blocks, ...(src.walkBlocks ?? [])]) put(b, Math.hypot(b.w, b.d) / 2 + r);

  // Is (x, z) within `o` grown by the avatar's radius? Boxes: local frame as NavGrid.rasterize.
  const hits = (/** @type {any} */ o, /** @type {number} */ x, /** @type {number} */ z) => {
    const dx = x - o.x, dz = z - o.z;
    if (o.r !== undefined) return Math.hypot(dx, dz) < o.r + r;
    const c = Math.cos(o.rot), s = Math.sin(o.rot);
    return Math.abs(dx * c - dz * s) < o.w / 2 + r && Math.abs(dx * s + dz * c) < o.d / 2 + r;
  };

  /** @param {number} x @param {number} z */
  const groundAt = (x, z) => {
    let h = site.walkHeight(x, z);
    for (const l of landmarks) {
      if (l.plaza && l.walkHeight && inside(l.plaza, x, z)) h = Math.max(h, l.walkHeight(x, z));
    }
    return h;
  };
  // A raised floor (landing stage, monkey bridge) is walked at its height, over water too. Beyond each end (its
  // local x) a slope at DECK_GRADE leads down to dry ground, if it meets dry ground within DECK_REACH: an end left
  // over the water is the end of the walk. Beside a floor: the ground, so a step too high to take.
  const decks = (src.walkDecks ?? []).map((o) => {
    const c = Math.cos(o.rot), s = Math.sin(o.rot);
    const ramp = [-1, 1].map((side) => {
      for (let t = 0; t <= DECK_REACH * k; t += 0.25 * k) {
        const lx = side * (o.w / 2 + t), y = o.y - t * DECK_GRADE;
        if (y < WATER_Y + 0.05) return 0;
        if (y <= groundAt(o.x + lx * c, o.z - lx * s)) return t;
      }
      return 0;
    });
    return { ...o, c, s, ramp };
  });
  /** @param {number} x @param {number} z */
  const heightAt = (x, z) => {
    let h = groundAt(x, z);
    for (const o of decks) {
      const dx = x - o.x, dz = z - o.z, lx = dx * o.c - dz * o.s;
      if (Math.abs(dx * o.s + dz * o.c) > o.d / 2) continue;
      const out = Math.abs(lx) - o.w / 2;
      if (out <= 0) h = Math.max(h, o.y);
      else if (out <= o.ramp[lx < 0 ? 0 : 1]) h = Math.max(h, o.y - out * DECK_GRADE);
    }
    return h;
  };

  /** @param {number} x @param {number} z @param {number} [fromY] */
  const canStand = (x, z, fromY) => {
    const lim = size / 2 - r;
    if (Math.abs(x) > lim || Math.abs(z) > lim) return null;
    const h = heightAt(x, z);
    if (h < WATER_Y + 0.05) return null;
    if (site.tunnel?.footprint(x, z, 0)) return null;
    if (track.distanceTo(x, z, 2 * k) < 1.2 * k && !crossings.some((p) => Math.hypot(x - p[0], z - p[1]) < 4 * k)) return null;
    const cell = grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL)));
    if (cell) for (const o of cell) if (hits(o, x, z)) return null;
    if (fromY !== undefined && Math.abs(h - fromY) > CLIMB * k) return null;
    return h;
  };

  /** @param {THREE.Vector3} a @param {THREE.Vector3} b */
  const segmentBlocked = (a, b) => {
    const len = Math.hypot(b.x - a.x, b.z - a.z);
    const n = Math.max(1, Math.ceil(len / 0.5));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t, y = a.y + (b.y - a.y) * t;
      for (const o of grid.get(key(Math.floor(x / CELL), Math.floor(z / CELL))) ?? []) {
        if (o.y1 === undefined || y < o.y0 || y > o.y1) continue;
        const dx = x - o.x, dz = z - o.z, c = Math.cos(o.rot), s = Math.sin(o.rot);
        if (Math.abs(dx * c - dz * s) < o.w / 2 && Math.abs(dx * s + dz * c) < o.d / 2) return true;
      }
    }
    return false;
  };

  return { k, blocks, heightAt, canStand, segmentBlocked };
}

/**
 * Move `pos` by velocity (vx, vz) for dt, in sub-steps of at most half the avatar's radius; a step
 * that cannot be taken slides along x, then along z, then stays. Writes pos.y; returns the distance
 * walked.
 * @param {import('../types').Ground} ground @param {THREE.Vector3} pos
 * @param {number} vx @param {number} vz @param {number} dt
 */
export function stepAvatar(ground, pos, vx, vz, dt) {
  const total = Math.hypot(vx, vz) * dt;
  const n = Math.max(1, Math.ceil(total / ((RADIUS * ground.k) / 2)));
  const dx = (vx * dt) / n, dz = (vz * dt) / n;
  let walked = 0;
  for (let i = 0; i < n; i++) {
    for (const [sx, sz] of [[dx, dz], [dx, 0], [0, dz]]) {
      if (sx === 0 && sz === 0) continue;
      const h = ground.canStand(pos.x + sx, pos.z + sz, pos.y);
      if (h === null) continue;
      pos.set(pos.x + sx, h, pos.z + sz);
      walked += Math.hypot(sx, sz);
      break;
    }
  }
  return walked;
}

/**
 * The first place one can stand: around each candidate in turn (a spiral of step k out to 50k), at
 * last around (0, 0) as far as 400k (a city of solid blocks may leave only its edge).
 * @param {import('../types').Ground} ground
 * @param {({ x: number, z: number } | null | undefined)[]} candidates
 */
export function startPoint(ground, candidates) {
  const { k } = ground;
  const centre = { x: 0, z: 0 };
  for (const c of [...candidates, centre]) {
    if (!c) continue;
    const reach = c === centre ? 400 : 50;
    for (let ring = 0; ring <= reach; ring++) {
      // Walk the square ring of Chebyshev radius `ring` (a spiral outwards).
      for (let i = -ring; i <= ring; i++) {
        for (let j = -ring; j <= ring; j += Math.abs(i) === ring ? 1 : Math.max(1, 2 * ring)) {
          const x = c.x + i * k, z = c.z + j * k;
          const h = ground.canStand(x, z);
          if (h !== null) return new THREE.Vector3(x, h, z);
        }
      }
    }
  }
  return new THREE.Vector3(0, ground.heightAt(0, 0), 0);
}
