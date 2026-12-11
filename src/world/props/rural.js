// @ts-check
import { ball, box, cone, cyl, prism, slab } from '../lowpoly.js';
import { hash } from './common.js';

// The countryside and the Mekong delta (miền Tây sông nước): stilt houses over a canal, boats (a sampan, a floating-market
// boat hung with its wares), a landing stage, a monkey bridge, coconut and banana palms, nipa, bamboo, a rice paddy, a farmhouse,
// a barn, a dirt track, a scarecrow. Metres; the front is +z, the base y = 0 (a boat: its waterline; a bridge: its deck's
// underside is at 0 and its piles go down 5 m). Options: color, accent, w, d, length, n.

/** @typedef {import('./kinds.js').PropKind} PropKind */

const THATCH = '#c9a24d', TIN = '#8895a0', PLANK = '#9a6b43', DARK_WOOD = '#6e4a2e', GREEN = '#5f9e4a', BAMBOO = '#a8b45a';

/** A hull: a boat's outline, `len` long (along x), `wide` across, `h` high, the bow at +x. */
function hull(len, wide, h, color, y = 0) {
  const a = len / 2, b = wide / 2;
  const outline = [[-a, -b * 0.8], [-a * 0.2, -b], [a * 0.7, -b * 0.8], [a, 0], [a * 0.7, b * 0.8], [-a * 0.2, b], [-a, b * 0.8]];
  const g = slab(/** @type {[number, number][]} */ (outline), y, y + h, color);
  return g;
}

/** @type {Record<string, PropKind>} */
export const RURAL = {
  stilthouse: {
    name: 'Nhà sàn miền Tây', radius: 5, size: [['storey', 2.5], ['door', 1.7]], box: ({ w = 6, d = 5 }) => [w, d],
    build: ({ w = 6, d = 5, color = PLANK, accent = THATCH, n = 0 }) => {
      const roof = n % 2 ? TIN : accent, lift = 1.5, parts = [box(w + 0.6, 0.2, d + 0.6, DARK_WOOD, [0, lift, 0])];
      for (const x of [-w / 2, 0, w / 2]) for (const z of [-d / 2, d / 2]) parts.push(cyl(0.12, 0.14, lift + 0.4, DARK_WOOD, [x, (lift + 0.4) / 2 - 0.4, z], undefined, 6));
      parts.push(box(w, 2.3, d, color, [0, lift + 0.1 + 1.15, 0]), prism(w + 1.8, 1.9, d + 1.2, roof, [0, lift + 2.4, 0]));
      parts.push(box(1.0, 1.7, 0.08, '#4a3422', [w * 0.2, lift + 1.0, d / 2 + 0.02]), box(1.1, 0.9, 0.06, '#d9c9a0', [-w * 0.22, lift + 1.4, d / 2 + 0.02]));
      for (let i = 0; i < 5; i++) parts.push(box(0.9, 0.08, 0.3, DARK_WOOD, [w * 0.2, lift - 0.2 - i * 0.28, d / 2 + 0.5 + i * 0.3]));
      parts.push(box(w + 0.6, 0.08, 1.2, PLANK, [0, lift + 0.05, d / 2 + 0.6]), cyl(0.05, 0.05, 1.0, DARK_WOOD, [-w / 2, lift + 0.6, d / 2 + 1.1], undefined, 4));
      return parts;
    },
  },
  hut: {
    name: 'Chòi lá', radius: 2.5, box: () => [3.2, 3.2],
    build: () => [
      ...[[-1.2, -1.2], [1.2, -1.2], [-1.2, 1.2], [1.2, 1.2]].map(([x, z]) => cyl(0.08, 0.1, 2.6, DARK_WOOD, [x, 1.3, z], undefined, 5)),
      box(3, 0.12, 3, PLANK, [0, 1.0, 0]), cone(2.6, 1.8, THATCH, [0, 3.4, 0], { ry: Math.PI / 4 }, 4),
    ],
  },
  farmhouse: {
    name: 'Nhà ngói nông thôn', radius: 6, size: [['storey', 3.0], ['door', 2.2]], box: ({ w = 8, d = 6 }) => [w, d],
    build: ({ w = 8, d = 6, color = '#f1e6d0', accent = '#b5523b' }) => [
      box(w + 0.3, 0.35, d + 0.3, '#a8a39a', [0, 0.17, 0]), box(w, 3, d, color, [0, 1.85, 0]),
      prism(w + 1.2, 2.5, d + 1.4, accent, [0, 3.35, 0], { sx: 1 }),
      box(0.8, 1.6, 0.8, '#8a6f5a', [w * 0.28, 5.0, -d * 0.15]),
      box(1.2, 2.2, 0.1, '#6e4a2e', [-w * 0.2, 1.45, d / 2 + 0.02]), box(1.4, 1.1, 0.06, '#8fb4c6', [w * 0.2, 2.0, d / 2 + 0.02]), box(1.6, 0.1, 0.1, '#6e4a2e', [w * 0.2, 1.4, d / 2 + 0.06]),
      box(w, 0.12, 1.6, '#c9bfa6', [0, 0.4, d / 2 + 0.8]),
    ],
  },
  barn: {
    name: 'Kho thóc', radius: 7, box: () => [10, 7],
    build: ({ color = '#b0472f', accent = '#f4ecdd' }) => [
      box(10, 3.2, 7, color, [0, 1.6, 0]), prism(10.8, 3, 7.8, '#6e6e72', [0, 3.2, 0]),
      box(3, 2.8, 0.1, '#7a2f20', [0, 1.4, 3.52]), box(3.2, 0.15, 0.12, accent, [0, 2.85, 3.56]),
      box(0.15, 2.9, 0.12, accent, [-1.5, 1.45, 3.56]), box(0.15, 2.9, 0.12, accent, [1.5, 1.45, 3.56]),
      box(1.2, 1.0, 0.1, '#3d2a22', [0, 4.1, 3.9]),
    ],
  },
  coconut: {
    name: 'Cây dừa', radius: 0.7, size: [['tree', 9]],
    build: ({ n = 0 }) => {
      const lean = (hash(n, 1) - 0.5) * 0.5, parts = [];
      const segs = 7;
      for (let i = 0; i < segs; i++) {
        const t = i / segs, x = lean * t * t * 4;
        parts.push(cyl(0.2 - t * 0.06, 0.24 - t * 0.06, 1.3, '#8a6f55', [x, 0.65 + i * 1.2, 0], { rz: -lean * 0.4 }, 6));
      }
      const top = [lean * 4 * ((segs - 0.5) / segs) ** 2, segs * 1.2 + 0.2, 0];
      for (let f = 0; f < 8; f++) {
        const a = (f / 8) * Math.PI * 2 + hash(n, f) * 0.4;
        parts.push(box(0.35, 0.06, 3.0, f % 2 ? '#4f8f45' : GREEN, [top[0] + Math.sin(a) * 1.4, top[1] - 0.2, Math.cos(a) * 1.4], { ry: a, rx: 0.55 }));
      }
      for (let c = 0; c < 4; c++) parts.push(ball(0.2, '#7a9a3a', [top[0] + Math.cos(c * 1.6) * 0.3, top[1] - 0.45, Math.sin(c * 1.6) * 0.3], undefined, 0));
      return parts;
    },
  },
  banana: {
    name: 'Cây chuối', radius: 0.8,
    build: ({ n = 0 }) => {
      const parts = [cyl(0.2, 0.28, 2.2, '#b9d27e', [0, 1.1, 0], undefined, 6)];
      for (let f = 0; f < 6; f++) {
        const a = (f / 6) * Math.PI * 2 + hash(n, f);
        parts.push(box(0.9, 0.05, 2.2, f % 2 ? '#7dba4a' : '#6aa83f', [Math.sin(a) * 0.9, 2.3, Math.cos(a) * 0.9], { ry: a, rx: 0.4 }));
      }
      parts.push(ball(0.22, '#e3d34a', [0.3, 1.6, 0.1], { sy: 1.8 }, 0));
      return parts;
    },
  },
  nipa: {
    name: 'Dừa nước', radius: 1.0,
    build: ({ n = 0 }) => Array.from({ length: 9 }, (_, f) => {
      const a = (f / 9) * Math.PI * 2 + hash(n, f), h = 1.8 + hash(n, f + 4);
      return box(0.25, 0.05, h * 1.5, f % 2 ? '#5a9a3e' : '#4a8a36', [Math.sin(a) * 0.5, h * 0.55, Math.cos(a) * 0.5], { ry: a, rx: 0.9 });
    }),
  },
  bamboo: {
    name: 'Bụi tre', radius: 1.4,
    build: ({ n = 0 }) => {
      const parts = [];
      for (let i = 0; i < 9; i++) {
        const a = hash(n, i) * 6.28, r = 0.2 + hash(n, i + 9) * 0.8, h = 5 + hash(n, i + 20) * 3;
        parts.push(cyl(0.05, 0.07, h, BAMBOO, [Math.cos(a) * r, h / 2, Math.sin(a) * r], { rz: (hash(n, i + 30) - 0.5) * 0.2 }, 5), ball(0.7, i % 2 ? '#7fb04a' : '#6a9c3e', [Math.cos(a) * r, h - 0.4, Math.sin(a) * r], { sy: 0.6 }, 0));
      }
      return parts;
    },
  },
  paddy: {
    name: 'Ruộng lúa', radius: 6, walk: 'open', box: ({ w = 12, d = 12 }) => [w, d],
    build: ({ w = 12, d = 12, color = '#86b94a', accent = '#d9b84a', n = 0 }) => {
      const parts = [box(w, 0.22, d, '#6b5a3c', [0, 0.04, 0]), box(w - 0.7, 0.1, d - 0.7, '#8fb87a', [0, 0.16, 0])];
      const tuft = n % 3 === 0 ? accent : color, nx = Math.round(w / 1.2), nz = Math.round(d / 1.2);
      for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) parts.push(cone(0.28, 0.7, hash(n, i * 31 + j) < 0.2 ? '#7fb04a' : tuft, [(i + 0.5 - nx / 2) * (w / nx) * 0.94, 0.5, (j + 0.5 - nz / 2) * (d / nz) * 0.94], undefined, 4));
      return parts;
    },
  },
  scarecrow: {
    name: 'Bù nhìn', radius: 0.6,
    build: () => [cyl(0.05, 0.06, 2.0, DARK_WOOD, [0, 1.0, 0], undefined, 5), box(1.4, 0.07, 0.07, DARK_WOOD, [0, 1.55, 0]), box(0.5, 0.7, 0.3, '#3f8fd9', [0, 1.35, 0]), ball(0.22, '#e8c88a', [0, 1.95, 0]), cone(0.45, 0.35, '#c9a24d', [0, 2.25, 0], undefined, 8), cyl(0.5, 0.5, 0.04, '#c9a24d', [0, 2.1, 0], undefined, 8)],
  },
  dirtroad: {
    name: 'Đường đất', radius: 0.5, along: true, walk: 'open', box: () => [0.01, 0.01],
    build: ({ length, width = 4, color = '#b99b6b' }) => [box(length + 0.2, 0.08, width, color, [0, 0.02, 0]), box(length + 0.2, 0.09, 0.6, '#a58a5c', [0, 0.03, -width * 0.18]), box(length + 0.2, 0.09, 0.6, '#a58a5c', [0, 0.03, width * 0.18])],
  },
  // ---- on the water
  boat: {
    name: 'Xuồng ba lá', radius: 2.2, size: [['boat', 4.6]], box: () => [4.6, 1.5],
    build: ({ color = '#4f7f9c', accent = THATCH, n = 0 }) => [
      hull(4.6, 1.3, 0.5, color, -0.15), hull(4.1, 1.0, 0.1, '#c9b48a', 0.3),
      ...(n % 2 ? [box(1.8, 0.08, 1.3, accent, [-0.5, 1.15, 0], { rz: 0.04 }), cyl(0.04, 0.04, 0.9, DARK_WOOD, [-1.3, 0.75, 0.45], undefined, 4), cyl(0.04, 0.04, 0.9, DARK_WOOD, [-1.3, 0.75, -0.45], undefined, 4)] : []),
      cyl(0.03, 0.03, 2.2, DARK_WOOD, [1.2, 0.6, 0.7], { rz: 1.2, ry: 0.3 }, 4),
    ],
  },
  marketboat: {
    name: 'Ghe bán hàng chợ nổi', radius: 3.2, box: () => [7, 2.4],
    build: ({ color = '#3f7d7a', accent = '#e8553d', n = 0 }) => {
      const wares = ['#f0a830', '#7cc243', '#e8553d', '#f2d64a', '#b44fa0'];
      const parts = [hull(7, 2.2, 0.8, color, -0.3), hull(6.4, 1.8, 0.1, '#c9b48a', 0.45), box(2.6, 1.6, 1.6, '#e7d8b8', [-2.3, 1.35, 0]), prism(3.2, 1.0, 2.0, accent, [-2.3, 2.15, 0]), box(0.06, 0.8, 1.2, '#7ea7c5', [-0.96, 1.4, 0])];
      for (let i = 0; i < 7; i++) parts.push(ball(0.3, wares[(i + n) % 5], [2.0 + (i % 3) * 0.45, 0.75 + Math.floor(i / 3) * 0.45, ((i * 7) % 3 - 1) * 0.4], undefined, 1)); // (the middle of the deck stays clear: a cast stands there)
      parts.push(cyl(0.05, 0.06, 4.6, DARK_WOOD, [3.2, 2.3, 0], undefined, 5), cyl(0.02, 0.02, 1.2, DARK_WOOD, [3.2, 4.4, 0], { rz: 1.57 }, 4)); // the pole the wares are hung from
      for (let i = 0; i < 5; i++) parts.push(cyl(0.01, 0.01, 0.5, DARK_WOOD, [3.2, 4.1 - i * 0.55, 0], undefined, 3), ball(0.26, wares[(i + n + 2) % 5], [3.2 + (i % 2 ? 0.2 : -0.2), 3.8 - i * 0.55, 0], undefined, 1));
      return parts;
    },
  },
  dock: {
    name: 'Bến sông', radius: 3.5, walk: 'open', box: () => [6, 3],
    deck: () => [[0, 0, 6, 2.6, 1.0]], // the planks (top at 1.0), walked out over the water
    build: () => {
      const parts = [box(6, 0.18, 2.6, PLANK, [0, 0.9, 0])];
      for (let i = 0; i < 12; i++) parts.push(box(0.04, 0.2, 2.6, DARK_WOOD, [-2.75 + i * 0.5, 0.92, 0]));
      for (const x of [-2.6, 0, 2.6]) for (const z of [-1.1, 1.1]) parts.push(cyl(0.12, 0.14, 3.2, DARK_WOOD, [x, -0.7, z], undefined, 6));
      parts.push(cyl(0.04, 0.04, 1.0, DARK_WOOD, [-2.9, 1.5, 1.2], undefined, 4), cyl(0.04, 0.04, 1.0, DARK_WOOD, [2.9, 1.5, 1.2], undefined, 4), box(5.8, 0.05, 0.05, DARK_WOOD, [0, 1.9, 1.2]));
      return parts;
    },
  },
  monkeybridge: {
    name: 'Cầu khỉ', radius: 0.6, along: true, walk: 'open', box: ({ length }) => [length, 0.6],
    deck: ({ length }) => [[0, 0, length, 0.6, 0.2]], // the bamboo pole one walks along (top at 0.2)
    build: ({ length }) => {
      const parts = [cyl(0.1, 0.1, length, '#a8b45a', [0, 0.1, 0], { rz: Math.PI / 2 }, 5), cyl(0.04, 0.04, length, '#a8b45a', [0, 1.1, 0.35], { rz: Math.PI / 2 }, 4)];
      const n = Math.max(2, Math.round(length / 2.2));
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5 - n / 2) * (length / n);
        parts.push(cyl(0.05, 0.05, 6, '#8a7a4a', [x, -2.6, 0.2], { rx: 0.14 }, 4), cyl(0.05, 0.05, 6, '#8a7a4a', [x, -2.6, -0.2], { rx: -0.14 }, 4), cyl(0.03, 0.03, 1.0, '#a8b45a', [x, 0.6, 0.35], undefined, 4));
      }
      return parts;
    },
  },
};
