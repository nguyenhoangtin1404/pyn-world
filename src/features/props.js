// @ts-check
import { PROPS } from '../world/props/kinds.js';

// Dresses a world with props (world/props/kinds.js: bench, lamp, fence, stall, fountain…) laid by hand or by rule.
// Option `items` is a list of entries, each one of
//   { kind, at: [x, z], ry?, s?, id?, …options }                       one prop (`s`: a size on top of the world's)
//   { kind, row: { from: [x, z], to: [x, z], count? | every? }, … }    along a line (a stretch kind — a fence — end to end)
//   { kind, ring: { center: [x, z], r, count, from?, to?, face? }, … } round a circle ('in' | 'out' | a fixed ry)
//   { kind, scatter: { center: [x, z], r, count, gap? }, … }           at random (the feature's own rng), `gap` apart
// `kind` may be left out when there is an `id`: just a named place. Any other field (color, accent, length…) goes to
// the prop's builder. Sizes are metres × world.scale.props. An item with an `id` is registered in `world.anchors`
// — { x, y, z, ry } on the drawn ground — which a film scene (tools/video) asks for its set instead of hard-coded numbers.
// Option `clear: [{ center: [x, z], r }]` keeps trees, flowers and rocks off a stretch of lawn (metres), so a set has room round it.
// Props are static (one mesh per material in world.batch), keep trees off (site.obstacles) and block people.

/** @typedef {{ kind?: string, id?: string, at?: [number, number], ry?: number, s?: number, row?: any, ring?: any, scatter?: any, [option: string]: any }} PropItem */

/**
 * The places an item comes to, as { x, z, ry, length? }.
 * @param {PropItem} item @param {() => number} rng @param {number} metre world units in a metre of a prop
 * @returns {{ x: number, z: number, ry: number, length?: number }[]}
 */
export function placements(item, rng, metre) {
  const { row, ring, scatter, at } = item;
  const kind = item.kind ? PROPS[item.kind] : null;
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
    for (const [n, item] of /** @type {PropItem[]} */ (items).entries()) {
      const kind = item.kind ? PROPS[item.kind] : null;
      if (item.kind && !kind) throw new Error(`props: không có đồ vật "${item.kind}" (${Object.keys(PROPS).join(', ')})`);
      if (!kind && !item.id) throw new Error(`props: mục #${n} cần kind hoặc id`);
      const { kind: _k, row: _r, ring: _g, scatter: _s, at: _a, id, ry: _y, s = 1, ...options } = item;
      const where = placements(item, rng, P * s);
      where.forEach((p, i) => {
        const y = ground(p.x, p.z);
        if (id) world.anchors[where.length > 1 ? `${id}.${i}` : id] = { x: p.x, y, z: p.z, ry: p.ry };
        if (!kind) return;
        const o = { ...options, length: p.length ?? options.length ?? 3 };
        batch.at(p.x, y, p.z, p.ry, P * s).add(kind.build(o));
        if (kind.size) world.scale.note(kind.size[0], kind.size[1] * P * s, 'props');
        const r = kind.radius * P * s;
        site.obstacles.push([p.x, p.z, r + 1]);
        if (kind.box) {
          const [w, d] = kind.box(o);
          site.colliders.push({ x: p.x, z: p.z, w: w * P * s, d: d * P * s, rot: p.ry });
        } else site.colliders.push({ x: p.x, z: p.z, r });
      });
    }
    return undefined;
  },
};
