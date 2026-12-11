// @ts-check
import { WATER_Y } from '../config.js';
import { PROPS } from '../world/props/kinds.js';

// Dresses a world with props (world/props/kinds.js: bench, lamp, fence, stall, fountain…) laid by hand or by rule.
// Option `items` is a list of entries, each one of
//   { kind, at: [x, z], ry?, s?, id?, …options }                       one prop (`s`: a size on top of the world's)
//   { kind, row: { from: [x, z], to: [x, z], count? | every? }, … }    along a line (a stretch kind — a fence — end to end)
//   { kind, ring: { center: [x, z], r, count, from?, to?, face? }, … } round a circle ('in' | 'out' | a fixed ry)
//   { kind, scatter: { center: [x, z], r, count, gap? }, … }           at random (the feature's own rng), `gap` apart
//   { kind, row: { path: [[x, z], …], every, offset?, face? }, … }     along a bent line (a canal, a street), `offset` metres to
//                                                                      its left (negative: right), `face`: 'line' | 'away' | 'along'
// Any item may say `on: 'land' | 'water'` (the others are skipped — a house is never put in a canal; a scatter looks elsewhere,
// and keeps clear of what is already there) and `y` (a height of its own: a boat's waterline, a bridge's deck, not the ground's).
// Each prop's builder also gets `n`: which of the item's places it is (so a block of a city can vary by number).
// `kind` may be left out when there is an `id`: just a named place. Any other field (color, accent, length…) goes to
// the prop's builder. Sizes are metres × world.scale.props. An item with an `id` is registered in `world.anchors`
// — { x, y, z, ry } on the drawn ground — which a film scene (tools/video) asks for its set instead of hard-coded numbers.
// Option `clear: [{ center: [x, z], r }]` keeps trees, flowers and rocks off a stretch of lawn (metres), so a set has room round it.
// Props are static (one mesh per material in world.batch), keep trees off (site.obstacles) and block people.

/** @typedef {{ kind?: string, id?: string, at?: [number, number], ry?: number, s?: number, row?: any, ring?: any, scatter?: any, [option: string]: any }} PropItem */

/**
 * The places an item comes to, as { x, z, ry, length? }.
 * @param {PropItem} item @param {() => number} rng @param {number} metre world units in a metre of a prop
 * @param {(x: number, z: number) => boolean} [ok] where a scatter may put one
 * @returns {{ x: number, z: number, ry: number, length?: number }[]}
 */
export function placements(item, rng, metre, ok = () => true) {
  const { row, ring, scatter, at } = item;
  const kind = item.kind ? PROPS[item.kind] : null;
  if (row?.path) {
    const pts = row.path, offset = (row.offset ?? 0) * metre, face = row.face ?? 'line', along = !!kind?.along;
    const every = (row.every ?? 4) * metre, side = Math.sign(offset) || 1;
    const lens = pts.slice(1).map(([bx, bz], i) => Math.hypot(bx - pts[i][0], bz - pts[i][1]));
    const total = lens.reduce((a, b) => a + b, 0);
    const out = [];
    for (let d = every / 2, i = 0, start = 0; d <= total; d += every) {
      while (i < lens.length - 1 && d > start + lens[i]) start += lens[i++];
      if (!(lens[i] > 0)) continue;
      const [ax, az] = pts[i], [bx, bz] = pts[i + 1], t = (d - start) / lens[i];
      const dx = (bx - ax) / lens[i], dz = (bz - az) / lens[i], nx = -dz, nz = dx; // n: to the left of the way along
      const fx = (face === 'away' ? 1 : -1) * nx * side, fz = (face === 'away' ? 1 : -1) * nz * side;
      out.push({
        x: ax + (bx - ax) * t + nx * offset, z: az + (bz - az) * t + nz * offset,
        ry: along || face === 'along' ? Math.atan2(-dz, dx) : typeof face === 'number' ? face : Math.atan2(fx, fz),
        length: along ? every / metre : undefined,
      });
    }
    return out;
  }
  if (row) {
    const [x0, z0] = row.from, [x1, z1] = row.to, len = Math.hypot(x1 - x0, z1 - z0);
    if (!(len > 0)) throw new Error('props: một hàng cần hai đầu khác nhau (row.from ≠ row.to)');
    const along = !!kind?.along;
    const n = Math.max(1, row.count ?? Math.round(len / (row.every ?? (along ? 3 * metre : 4 * metre))));
    const ry = Math.atan2(-(z1 - z0), x1 - x0); // local +x along the row
    return Array.from({ length: n }, (_, i) => {
      const t = along ? (i + 0.5) / n : n === 1 ? 0.5 : i / (n - 1);
      return { x: x0 + (x1 - x0) * t, z: z0 + (z1 - z0) * t, ry: along ? ry : item.ry ?? ry + Math.PI / 2, length: along ? len / n / metre : undefined };
    });
  }
  if (ring) {
    const [cx, cz] = ring.center, a0 = ring.from ?? 0, a1 = ring.to ?? Math.PI * 2;
    const full = Math.abs(a1 - a0 - Math.PI * 2) < 1e-6;
    return Array.from({ length: ring.count }, (_, i) => {
      const a = a0 + ((a1 - a0) * i) / (full ? ring.count : Math.max(1, ring.count - 1));
      const out = [Math.cos(a), Math.sin(a)];
      const face = ring.face ?? 'in';
      const ry = typeof face === 'number' ? face : face === 'in' ? Math.atan2(-out[0], -out[1]) : Math.atan2(out[0], out[1]);
      return { x: cx + out[0] * ring.r, z: cz + out[1] * ring.r, ry };
    });
  }
  if (scatter) {
    const [cx, cz] = scatter.center, gap = (scatter.gap ?? 0) * metre;
    const got = [];
    for (let tries = 0; got.length < scatter.count && tries < scatter.count * 40; tries++) {
      const a = rng() * Math.PI * 2, d = Math.sqrt(rng()) * scatter.r;
      const x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d;
      if (got.some((p) => Math.hypot(p.x - x, p.z - z) < gap)) continue;
      if (!ok(x, z)) continue;
      got.push({ x, z, ry: rng() * Math.PI * 2 });
    }
    return got;
  }
  if (!at) throw new Error(`props: "${item.kind ?? item.id}" cần at, row, ring hoặc scatter`);
  return [{ x: at[0], z: at[1], ry: item.ry ?? 0 }];
}

/** @type {import('../types').Feature} */
export default {
  label: 'Đang bày đồ vật',
  build(world, { rng, items = [], clear = [] }) {
    const { batch, site } = world;
    const P = world.scale.props;
    for (const { center, r } of clear) site.obstacles.push([center[0], center[1], r * P]);
    const ground = world.terrain.meshHeightAt ?? world.heightAt;
    const wet = (/** @type {number} */ h) => h < WATER_Y + 0.9; // under water, or a bank too low to stand on
    for (const [n, item] of /** @type {PropItem[]} */ (items).entries()) {
      const kind = item.kind ? PROPS[item.kind] : null;
      if (item.kind && !kind) throw new Error(`props: không có đồ vật "${item.kind}" (${Object.keys(PROPS).join(', ')})`);
      if (!kind && !item.id) throw new Error(`props: mục #${n} cần kind hoặc id`);
      const { kind: _k, row: _r, ring: _g, scatter: _s, at: _a, id, ry: _y, s = 1, on, y: yFixed, ...options } = item;
      const r = (kind?.radius ?? 0.5) * P * s;
      const fits = (/** @type {number} */ x, /** @type {number} */ z) => {
        const h = ground(x, z);
        return on === 'land' ? !wet(h) : on === 'water' ? h < WATER_Y - 0.3 : true;
      };
      // A scatter also keeps clear of what is there already (props before it, `clear`ed lawns).
      const free = (/** @type {number} */ x, /** @type {number} */ z) => fits(x, z) && !site.obstacles.some(([ox, oz, or]) => Math.hypot(ox - x, oz - z) < or + r);
      const where = placements(item, rng, P * s, free).filter((p) => fits(p.x, p.z));
      where.forEach((p, i) => {
        const y = yFixed ?? (on === 'water' ? WATER_Y + 0.05 : ground(p.x, p.z));
        if (id) world.anchors[where.length > 1 ? `${id}.${i}` : id] = { x: p.x, y, z: p.z, ry: p.ry };
        if (!kind) return;
        const o = { ...options, n: options.n ?? i, length: p.length ?? options.length ?? 3 };
        batch.at(p.x, y, p.z, p.ry, P * s).add(kind.build(o));
        for (const [what, metres] of kind.size ?? []) world.scale.note(what, metres * P * s, 'props');
        site.obstacles.push([p.x, p.z, r + 1]);
        // `walk` marks a collider a walker may ignore (stroll mode, world/stroll.js): the walls that do stand in the way are walkBlocks.
        const walk = kind.walk === 'open' ? 'open' : kind.walk ? 'hollow' : undefined;
        if (kind.box) {
          const [w, d] = kind.box(o);
          site.colliders.push({ x: p.x, z: p.z, w: w * P * s, d: d * P * s, rot: p.ry, ...(walk && { walk }) });
        } else site.colliders.push({ x: p.x, z: p.z, r, ...(walk && { walk }) });
        if (typeof kind.walk === 'function') {
          const S = P * s, c = Math.cos(p.ry), sn = Math.sin(p.ry);
          for (const [bx, bz, w, d] of kind.walk(o)) world.walkBlocks.push({ x: p.x + (bx * c + bz * sn) * S, z: p.z + (-bx * sn + bz * c) * S, w: w * S, d: d * S, rot: p.ry, y0: y, y1: y + 30 * S });
        }
        if (kind.deck) {
          const S = P * s, c = Math.cos(p.ry), sn = Math.sin(p.ry);
          for (const [bx, bz, w, d, top] of kind.deck(o)) world.walkDecks.push({ x: p.x + (bx * c + bz * sn) * S, z: p.z + (-bx * sn + bz * c) * S, w: w * S, d: d * S, rot: p.ry, y: y + top * S });
        }
      });
    }
    return undefined;
  },
};
