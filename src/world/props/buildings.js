// @ts-check
import { ball, box, cyl, prism } from '../lowpoly.js';
import { hash, pick, put, windows } from './common.js';

// Buildings (outside): an office tower, a bank, a restaurant, a hotel, a shop, a shophouse, a skyscraper, and a
// block of a city (street, pavement, four of them, lamps and trees). Metres; the front is +z, the base y = 0.
// Options: floors, color, accent (an awning, a sign), w, d; `n` and `set` for a block.

/** @typedef {import('./kinds.js').PropKind} PropKind */

const GLASS = '#5b8fb9', DARK = '#3d4650', GOLD = '#d4af37';

/** A striped awning w wide, projecting out `out` from (0, y, z). @param {number} w @param {number} y @param {number} z @param {string} a @param {string} b @param {number} [out] */
function awning(w, y, z, a, b, out = 1.3) {
  const n = Math.max(2, Math.round(w / 0.45));
  return Array.from({ length: n }, (_, i) => box(w / n, 0.06, out, i % 2 ? b : a, [(i + 0.5 - n / 2) * (w / n), y, z + out / 2], { rx: 0.22 }));
}

/** The door of a building: a frame and a leaf, at the front. */
const door = (/** @type {number} */ x, /** @type {number} */ z, color = '#6e4a2e', w = 1.2, h = 2.2) => [box(w + 0.2, h + 0.1, 0.08, DARK, [x, h / 2, z]), box(w, h, 0.1, color, [x, h / 2, z + 0.02])];

/** @type {Record<string, PropKind>} */
export const BUILDINGS = {
  office: {
    name: 'Tòa văn phòng', radius: 9, box: ({ w = 14, d = 14 }) => [w, d],
    build: ({ w = 14, d = 14, floors = 12, color = '#aebfcf', accent = GLASS }) => {
      const fh = 3.4, h = floors * fh, parts = [box(w, h, d, color, [0, h / 2, 0]), box(w + 1, 1.2, d + 1, DARK, [0, 0.6, 0])];
      for (let f = 0; f < floors; f++) parts.push(box(w + 0.12, 1.7, d + 0.12, accent, [0, f * fh + 2.0, 0]));
      parts.push(box(w * 0.6, 2.4, d * 0.6, '#9aa3ab', [0, h + 1.2, 0]), cyl(0.08, 0.12, 5, DARK, [0, h + 4.9, 0], undefined, 5), ...door(0, d / 2, '#2c3a45', 2.2, 2.6));
      parts.push(box(w * 0.5, 0.5, 0.3, DARK, [0, 3.4, d / 2 + 0.3]), box(2.2, 0.15, 1.4, DARK, [0, 3.0, d / 2 + 0.7]));
      return parts;
    },
  },
  skyscraper: {
    name: 'Nhà chọc trời', radius: 10, box: ({ w = 16, d = 16 }) => [w, d],
    build: ({ w = 16, d = 16, floors = 28, color = '#8fa6bb', accent = '#3e6f99' }) => {
      const fh = 3.6, tiers = [[1, 0.55], [0.8, 0.3], [0.55, 0.15]], parts = [];
      let y = 0;
      for (const [k, share] of tiers) {
        const h = floors * fh * share;
        parts.push(box(w * k, h, d * k, color, [0, y + h / 2, 0]));
        for (let i = 0; i < Math.round(h / 3.6); i++) parts.push(box(w * k + 0.1, 1.9, d * k + 0.1, accent, [0, y + i * 3.6 + 2.2, 0]));
        y += h;
      }
      parts.push(cyl(0.1, 0.18, 9, DARK, [0, y + 4.5, 0], undefined, 5), ball(0.35, '#ff5b4a', [0, y + 9, 0], undefined, 0), ...door(0, d / 2, '#2c3a45', 2.4, 2.8));
      return parts;
    },
  },
  bank: {
    name: 'Ngân hàng', radius: 9, box: ({ w = 16, d = 12 }) => [w, d],
    build: ({ w = 16, d = 12, color = '#ede4d3', accent = GOLD }) => {
      const h = 7.5, parts = [
        box(w + 2, 0.5, d + 2, '#a8a39a', [0, 0.25, 0]), box(w + 1.4, 0.3, d + 1.4, '#bdb8ae', [0, 0.65, 0]),
        box(w, h, d, color, [0, 0.8 + h / 2, 0]),
        box(w + 1, 0.6, d + 1, '#d8cfbd', [0, 0.8 + h + 0.3, 0]),
        prism(w + 1.4, 2.6, d + 1.4, '#cfc6b4', [0, 0.8 + h + 0.6, 0]),
        box(w * 0.55, 0.9, 0.25, accent, [0, 0.8 + h - 0.8, d / 2 + 0.15]), // the sign band
        ...door(0, d / 2, '#3b2a1c', 2.2, 3),
      ];
      const n = 6;
      for (let i = 0; i < n; i++) parts.push(cyl(0.45, 0.5, h - 0.6, '#f5efe2', [(i - (n - 1) / 2) * (w / (n + 0.6)), 0.8 + (h - 0.6) / 2, d / 2 + 1.1], undefined, 10));
      parts.push(box(w, 0.35, 2.6, '#d8cfbd', [0, 0.8 + h - 0.45, d / 2 + 1.1]), ball(0.7, accent, [0, 0.8 + h + 0.9 + 1.6, d / 2 + 0.2], undefined, 1));
      for (const sx of [-1, 1]) parts.push(...windows({ w: 3.2, d: 1, floors: 1, fh: 4.6, y0: 1.4, color: '#7ea7c5', size: [1.0, 2.0], gap: 3.2, sides: false }).map((g) => g.translate(sx * w * 0.36, 0, 0)));
      return parts;
    },
  },
  restaurant: {
    name: 'Nhà hàng', radius: 7, box: ({ w = 11, d = 9 }) => [w, d],
    build: ({ w = 11, d = 9, color = '#f1d9a8', accent = '#c8453a' }) => {
      const parts = [
        box(w, 3.2, d, color, [0, 1.6, 0]), box(w, 3, d, color, [0, 4.7, 0]),
        prism(w + 1.2, 2.4, d + 1.2, '#b5523b', [0, 6.2, 0]),
        ...awning(w - 1.5, 3.1, d / 2, accent, '#fbf4e2', 1.6),
        ...door(w * 0.18, d / 2, '#6e4a2e', 1.3, 2.3),
        box(w * 0.4, 1.7, 0.08, '#9fd3e6', [-w * 0.18, 1.5, d / 2 + 0.03]),
        ...windows({ w, d, floors: 1, fh: 3, y0: 3.2, color: '#8fc3d8', gap: 2.6 }),
        box(w * 0.5, 0.7, 0.14, accent, [0, 3.4, d / 2 + 0.5]), // the name board
      ];
      for (const x of [-w * 0.38, -w * 0.12, w * 0.12, w * 0.38]) parts.push(cyl(0.02, 0.02, 0.4, DARK, [x, 2.75, d / 2 + 1.0], undefined, 4), ball(0.22, '#e8372c', [x, 2.45, d / 2 + 1.0], { sy: 1.3 }, 1));
      parts.push(box(0.9, 1.5, 0.08, '#3a3a3a', [w / 2 - 1, 1.1, d / 2 + 1.4], { ry: -0.3 }), box(0.7, 0.9, 0.04, '#fbf4e2', [w / 2 - 1, 1.2, d / 2 + 1.46], { ry: -0.3 })); // the menu board
      return parts;
    },
  },
  hotel: {
    name: 'Khách sạn', radius: 11, box: ({ w = 18, d = 11 }) => [w, d],
    build: ({ w = 18, d = 11, floors = 8, color = '#eadfcb', accent = '#2f6fa8' }) => {
      const fh = 3.2, h = floors * fh, parts = [
        box(w, h, d, color, [0, h / 2, 0]),
        box(w + 0.6, 0.5, d + 0.6, '#d3c7b0', [0, h + 0.25, 0]),
        box(w * 0.5, 1.6, 0.5, accent, [0, h + 1.3, d / 2 - 0.5]), // the sign on the roof
        box(5, 0.25, 3.4, accent, [0, 3.4, d / 2 + 1.7]), ...[-2.2, 2.2].map((x) => cyl(0.12, 0.12, 3.3, '#e9e4d8', [x, 1.7, d / 2 + 3.1], undefined, 6)),
        ...door(0, d / 2, '#2c3a45', 2.4, 2.6),
      ];
      parts.push(...windows({ w, d, floors: floors - 1, fh, y0: fh, color: '#6f9fc2', gap: 2.6 }));
      for (let f = 1; f < floors; f++) for (const x of [-w * 0.32, 0, w * 0.32]) parts.push(box(2.2, 0.12, 1.0, '#cfc3ab', [x, f * fh + 0.1, d / 2 + 0.5]), box(2.2, 0.8, 0.05, '#a99d86', [x, f * fh + 0.55, d / 2 + 1.0]));
      return parts;
    },
  },
  shop: {
    name: 'Cửa hàng', radius: 6, box: ({ w = 8, d = 7 }) => [w, d],
    build: ({ w = 8, d = 7, color = '#f4ead7', accent = '#e5554f' }) => [
      box(w, 4, d, color, [0, 2, 0]), box(w + 0.4, 0.4, d + 0.4, '#8a8478', [0, 4.2, 0]),
      box(w * 0.7, 2.2, 0.08, '#9fd3e6', [-w * 0.1, 1.6, d / 2 + 0.03]),
      ...door(w * 0.33, d / 2, '#3b6ea0', 1.1, 2.2),
      ...awning(w - 0.6, 3.2, d / 2, accent, '#fbf4e2', 1.4),
      box(w * 0.6, 0.9, 0.2, accent, [0, 4.8, d / 2 - 0.2]), // the sign board above the roof line
      box(w * 0.5, 0.5, 0.05, '#fbf4e2', [0, 4.8, d / 2 - 0.08]),
      box(0.8, 0.9, 0.7, '#c9a46a', [-w / 2 + 0.8, 0.45, d / 2 + 0.8]), ball(0.28, '#e63946', [-w / 2 + 0.7, 1.05, d / 2 + 0.8]),
    ],
  },
  shophouse: {
    name: 'Nhà phố', radius: 4, box: ({ w = 4.6, d = 11 }) => [w, d],
    build: ({ w = 4.6, d = 11, floors = 3, color, n = 0 }) => {
      const c = color ?? pick(['#f2c9a0', '#cfe0c3', '#f4e4a6', '#e9b8b0', '#c3d6e6', '#f0dcc8'], n, 1), fh = 3.3, h = floors * fh;
      const parts = [box(w, h, d, c, [0, h / 2, 0]), box(w + 0.3, 0.3, d + 0.3, '#8a8478', [0, h + 0.15, 0]), box(1.6, 1.0, 1.4, '#8fa3b0', [w / 2 - 1.1, h + 0.8, -d / 4]), cyl(0.7, 0.7, 1.3, '#8fa3b0', [-w / 4, h + 0.95, -d / 4], undefined, 8)];
      for (let f = 1; f < floors; f++) parts.push(box(w * 0.7, 1.5, 0.06, '#6f9fc2', [0, f * fh + 1.5, d / 2 + 0.02]), box(w * 0.9, 0.12, 0.9, '#a99d86', [0, f * fh + 0.2, d / 2 + 0.45]), box(w * 0.9, 0.7, 0.05, '#7d7566', [0, f * fh + 0.55, d / 2 + 0.88]));
      parts.push(box(w * 0.85, 2.3, 0.08, '#8fb4c6', [0, 1.3, d / 2 + 0.03]), ...awning(w * 0.85, 2.9, d / 2, '#e5554f', '#fbf4e2', 0.9));
      return parts;
    },
  },
};

// A block of a city, 60 m square: asphalt all over with dashes down the middle of the street round it, a pavement square
// inside, a building in each quarter (or `set`: four kinds by name), lamps at the corners, a tree here and there.
// `tall` (0..1) lifts the buildings of the middle of town. Everything about it follows from `n`: the same every build.
const LOT = { office: 14, bank: 16, hotel: 18, restaurant: 11, shop: 8, shophouse: 4.6, skyscraper: 16 };
const LOT_D = { office: 14, bank: 12, hotel: 11, restaurant: 9, shop: 7, shophouse: 11, skyscraper: 16 };
const TOWN = ['shophouse', 'shop', 'office', 'restaurant', 'hotel', 'bank'];

/** The four lots of a city block: what stands in each quarter and where (one place, so `build` and `walk` agree). @param {number} n @param {string[] | undefined} set @param {number} tall */
function lots(n, set, tall) {
  /** @type {[number, number][]} */
  const quarters = [[-1, 1], [1, 1], [-1, -1], [1, -1]];
  return quarters.map(([qx, qz], q) => {
    const kind = set?.[q] ?? (hash(n, q) < tall * 0.7 ? pick(['skyscraper', 'office', 'hotel'], n, q + 9) : pick(TOWN, n, q + 3));
    const w = LOT[kind] ?? 10, d = LOT_D[kind] ?? 10, out = 24 - d / 2 - 1.5;
    const x = qx * (kind === 'shophouse' ? 8 : 12), z = qz * out, floors = Math.round(kind === 'skyscraper' ? 20 + hash(n, q + 20) * 14 + tall * 10 : kind === 'office' ? 6 + hash(n, q + 30) * 8 + tall * 6 : kind === 'hotel' ? 5 + hash(n, q + 40) * 5 : 3);
    return { kind, x, z, floors, w, d, qz };
  });
}

/** Where a park's 14 trees stand (shared by its drawing and what blocks a walker). @param {number} n */
const parkTrees = (n) =>
  Array.from({ length: 14 }, (_, i) => {
    const a = hash(n, i) * 6.28, r = 12 + hash(n, i + 5) * 10;
    return [Math.cos(a) * r, Math.sin(a) * r];
  });
/** A park's four benches: [x, z, ry]. */
const PARK_BENCHES = [[3.2, 8, 1.57], [-3.2, -8, -1.57], [8, 3.2, 3.14], [-8, -3.2, 0]];

/** @type {Record<string, PropKind>} */
export const BLOCKS = {
  cityblock: {
    name: 'Khối phố', radius: 30, box: () => [60, 60],
    // Only the lots (and the shophouses beside a shophouse) stand in the way: the street ring, the pavement and the lamps are for walking.
    walk: ({ n = 0, set, tall = 0 }) => lots(n, set, tall).flatMap(({ kind, x, z, w, d }) => /** @type {[number, number, number, number][]} */ ([[x, z, w, d], ...(kind === 'shophouse' ? [-1, 1].map((dx) => [x + dx * 4.7, z, 4.6, 11]) : [])])), size: [['storey', 3.4], ['lamp', 3.7], ['door', 2.3]],
    build: ({ n = 0, set, tall = 0 }) => {
      const parts = [box(60, 0.12, 60, '#4b4e54', [0, 0.06, 0]), box(48, 0.2, 48, '#bdb7a9', [0, 0.1, 0]), box(48.6, 0.16, 48.6, '#8d887c', [0, 0.08, 0])];
      for (let i = 0; i < 12; i++) for (const sz of [-1, 1]) parts.push(box(2, 0.02, 0.25, '#e9e6dc', [-27.5 + i * 5, 0.13, sz * 30]), box(0.25, 0.02, 2, '#e9e6dc', [sz * 30, 0.13, -27.5 + i * 5]));
      lots(n, set, tall).forEach(({ kind, x, z, floors, w, d, qz }, q) => {
        const o = { floors, n: n * 4 + q, w, d, length: 0 };
        const built = BUILDINGS[kind].build(o);
        parts.push(...put(built, x, 0.2, z, qz > 0 ? 0 : Math.PI));
        if (kind === 'shophouse') for (const dx of [-1, 1]) parts.push(...put(BUILDINGS.shophouse.build({ floors: 3, n: n * 4 + q + 7 + dx, length: 0 }), x + dx * 4.7, 0.2, z, qz > 0 ? 0 : Math.PI));
      });
      for (const [x, z] of [[-23, -23], [23, -23], [-23, 23], [23, 23], [0, 23.5], [0, -23.5], [23.5, 0], [-23.5, 0]]) {
        parts.push(cyl(0.05, 0.08, 3.4, DARK, [x, 1.9, z], undefined, 6), ball(0.2, '#fff2c0', [x, 3.7, z], undefined, 1));
        const tx = x + (x === 0 ? 3.5 : 0), tz = z + (x === 0 ? 0 : 3.5);
        if (hash(n, x * 3 + z) < 0.55) parts.push(cyl(0.12, 0.16, 1.7, '#7a5236', [tx, 1.05, tz], undefined, 5), ball(1.1, pick(['#5f9e4a', '#78ad4d', '#4f8f45'], n, x + z), [tx, 2.7, tz], undefined, 1));
      }
      return parts;
    },
  },
  park: {
    name: 'Công viên phố', radius: 30, box: () => [60, 60],
    // The fountain pool (a square inside its round rim), the tree trunks and the benches; the lawn and paths are open.
    walk: ({ n = 0 }) => /** @type {[number, number, number, number][]} */ ([
      [0, 0, 16, 16],
      ...parkTrees(n).map(([x, z]) => [x, z, 0.7, 0.7]),
      ...PARK_BENCHES.map(([x, z, ry]) => (Math.abs(Math.sin(ry)) > 0.5 ? [x, z, 0.7, 1.7] : [x, z, 1.7, 0.7])),
    ]),
    build: ({ n = 0 }) => {
      const parts = [box(60, 0.12, 60, '#4b4e54', [0, 0.06, 0]), box(48, 0.2, 48, '#7fb35a', [0, 0.1, 0]), cyl(9, 9.3, 0.25, '#7fd0e8', [0, 0.2, 0], undefined, 16), cyl(9.8, 9.8, 0.3, '#b8b2a6', [0, 0.15, 0], undefined, 16)];
      parkTrees(n).forEach(([x, z], i) => parts.push(cyl(0.18, 0.25, 2.4, '#7a5236', [x, 1.4, z], undefined, 5), ball(1.9, pick(['#5f9e4a', '#78ad4d', '#4f8f45', '#e0a64a'], n, i), [x, 3.8, z], undefined, 1)));
      parts.push(box(2.4, 0.1, 48, '#d9cfb8', [0, 0.22, 0]), box(48, 0.1, 2.4, '#d9cfb8', [0, 0.23, 0]));
      for (const [x, z, ry] of PARK_BENCHES) parts.push(...put([box(1.6, 0.08, 0.5, '#9a6b43', [0, 0.46, 0]), box(1.6, 0.45, 0.06, '#9a6b43', [0, 0.78, -0.22])], x, 0.2, z, ry));
      for (let i = 0; i < 12; i++) for (const sz of [-1, 1]) parts.push(box(2, 0.02, 0.25, '#e9e6dc', [-27.5 + i * 5, 0.13, sz * 30]), box(0.25, 0.02, 2, '#e9e6dc', [sz * 30, 0.13, -27.5 + i * 5]));
      return parts;
    },
  },
};
