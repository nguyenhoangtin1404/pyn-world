// @ts-check
import { ball, box, cone, cyl } from '../lowpoly.js';
import { BLOCKS, BUILDINGS } from './buildings.js';
import { INTERIOR } from './interior.js';
import { RURAL } from './rural.js';

// The props a world can be dressed with (features/props.js): benches, lamp posts, fences, market stalls, a
// fountain… Each is modelled in metres, base at y = 0, its front towards +z (an `along` one — a fence, a
// hedge — has its length along x), and drawn at the world's prop scale. Adding one = one entry here:
//   { name, radius, along?, size?, build(o) → parts, box? }
// `radius`: metres of ground it takes (trees keep off, people walk round it); `along`: it is a stretch of
// `o.length` metres that rows (features/props.js) lay end to end; `build(o)`: its parts (the helpers of
// world/lowpoly.js), `o` being the item's options ({ color, accent, length, … }); `box: [w, d]`: collide as
// a box (w along x) rather than a circle; `walk`: for a walker (stroll mode) its collider is not a wall: 'open' = nothing blocks, or a function giving the
// boxes [x, z, w, d] (metres, its own frame) that do (a city block's lots, a room's walls); `size: [[kind, metres], …]`: what it measures, for the scale audit (world/scale.js SIZES). Everything is static: it all goes into the world's batch.

/**
 * @typedef {{ color?: string, accent?: string, length: number, [option: string]: any }} PropOptions
 * @typedef {{ name: string, radius: number, along?: boolean, size?: [kind: import('../scale.js').SizeKind, metres: number][], box?: (o: PropOptions) => [number, number], walk?: 'open' | ((o: PropOptions) => [x: number, z: number, w: number, d: number][]), deck?: (o: PropOptions) => [x: number, z: number, w: number, d: number, top: number][], build(o: PropOptions): any[] }} PropKind
 */

const WOOD = '#9a6b43', DARK_WOOD = '#6e4a2e', STONE = '#b8b2a6', LEAF = '#5f9e4a';
const lerp = (a, b, t) => a + (b - a) * t;

/** @type {Record<string, PropKind>} */
const BASE = {
  bench: {
    name: 'Ghế dài', radius: 1.1, size: [['bench', 0.95]],
    build: ({ color = WOOD }) => [
      box(1.6, 0.08, 0.5, color, [0, 0.46, 0]),
      box(1.6, 0.45, 0.06, color, [0, 0.78, -0.22], { rx: -0.12 }),
      box(0.08, 0.46, 0.46, DARK_WOOD, [-0.7, 0.23, 0]),
      box(0.08, 0.46, 0.46, DARK_WOOD, [0.7, 0.23, 0]),
    ],
  },
  lamp: {
    name: 'Cột đèn', radius: 0.4, size: [['lamp', 3.7]],
    build: ({ color = '#3d4650', accent = '#fff2c0' }) => [
      cyl(0.09, 0.12, 0.25, color, [0, 0.12, 0]),
      cyl(0.04, 0.07, 3.4, color, [0, 1.9, 0], undefined, 6),
      box(0.5, 0.05, 0.05, color, [0.2, 3.55, 0]),
      ball(0.2, accent, [0.42, 3.5, 0], undefined, 1),
    ],
  },
  fence: {
    name: 'Hàng rào', radius: 0.3, along: true,
    box: ({ length }) => [length, 0.2],
    build: ({ color = '#e9dcc3', length }) => {
      const parts = [box(length, 0.06, 0.05, color, [0, 0.35, 0]), box(length, 0.06, 0.05, color, [0, 0.75, 0])];
      const n = Math.max(2, Math.round(length / 0.5) + 1);
      for (let i = 0; i < n; i++) parts.push(box(0.08, 0.95, 0.06, color, [lerp(-length / 2, length / 2, i / (n - 1)), 0.48, 0]));
      return parts;
    },
  },
  hedge: {
    name: 'Hàng cây xén', radius: 0.5, along: true,
    box: ({ length }) => [length, 0.8],
    build: ({ color = LEAF, length }) => {
      const parts = [box(length, 0.9, 0.7, color, [0, 0.45, 0])];
      const n = Math.max(1, Math.round(length / 0.8));
      for (let i = 0; i < n; i++) parts.push(ball(0.45, color, [lerp(-length / 2 + 0.4, length / 2 - 0.4, n === 1 ? 0.5 : i / (n - 1)), 1.0, 0], { sx: 1.1, sy: 0.7 }));
      return parts;
    },
  },
  crates: {
    name: 'Chồng thùng gỗ', radius: 0.9,
    build: ({ color = WOOD }) => [
      box(0.8, 0.6, 0.8, color, [0, 0.3, 0]),
      box(0.7, 0.55, 0.7, DARK_WOOD, [0.75, 0.275, 0.2], { ry: 0.4 }),
      box(0.65, 0.55, 0.65, color, [0.1, 0.875, 0.05], { ry: 0.25 }),
    ],
  },
  stall: {
    name: 'Quầy chợ', radius: 1.6, box: () => [2.4, 1.6],
    build: ({ color = '#d9534f', accent = '#fbf4e2' }) => {
      const parts = [
        box(2.2, 0.9, 0.9, WOOD, [0, 0.45, 0.2]),
        box(2.3, 0.06, 1.0, DARK_WOOD, [0, 0.93, 0.2]),
        ...[-1.1, 1.1].flatMap((x) => [box(0.07, 2.3, 0.07, DARK_WOOD, [x, 1.15, -0.25]), box(0.07, 1.9, 0.07, DARK_WOOD, [x, 0.95, 0.65])]),
        box(2.1, 1.1, 0.05, '#c9b99a', [0, 1.6, -0.27]),
      ];
      for (let i = 0; i < 6; i++) parts.push(box(0.4, 0.05, 1.5, i % 2 ? accent : color, [-1.0 + i * 0.4, 2.12, 0.2], { rx: 0.16 }));
      parts.push(box(0.5, 0.2, 0.4, '#ffb347', [-0.6, 1.07, 0.2]), ball(0.17, '#d9534f', [0.2, 1.1, 0.2]), ball(0.17, '#9bd45b', [0.55, 1.1, 0.25]));
      return parts;
    },
  },
  tent: {
    name: 'Lều', radius: 1.8,
    build: ({ color = '#e8a33d', accent = '#fbf4e2' }) => [
      cone(2.1, 1.9, color, [0, 0.95, 0], { ry: Math.PI / 4 }, 4),
      box(0.5, 1.0, 0.04, accent, [0, 0.5, 1.28], { rx: -0.05 }),
      cyl(0.03, 0.03, 0.5, DARK_WOOD, [0, 2.1, 0], undefined, 5),
    ],
  },
  fountain: {
    name: 'Đài phun nước', radius: 2.2,
    build: ({ color = STONE }) => [
      cyl(2.0, 2.1, 0.55, color, [0, 0.27, 0], undefined, 14),
      cyl(1.75, 1.75, 0.08, '#7fd0e8', [0, 0.52, 0], undefined, 14),
      cyl(0.18, 0.28, 1.4, color, [0, 1.2, 0], undefined, 8),
      cyl(0.8, 0.35, 0.22, color, [0, 1.75, 0], undefined, 12),
      cyl(0.62, 0.62, 0.06, '#7fd0e8', [0, 1.84, 0], undefined, 12),
      ball(0.16, '#cfeef7', [0, 2.05, 0], undefined, 1),
    ],
  },
  well: {
    name: 'Giếng', radius: 1.0,
    build: ({ color = STONE }) => [
      cyl(0.75, 0.8, 0.8, color, [0, 0.4, 0], undefined, 10),
      cyl(0.55, 0.55, 0.06, '#3a5160', [0, 0.78, 0], undefined, 10),
      box(0.08, 1.6, 0.08, DARK_WOOD, [-0.7, 1.2, 0]), box(0.08, 1.6, 0.08, DARK_WOOD, [0.7, 1.2, 0]),
      cone(1.1, 0.6, '#a9553b', [0, 2.3, 0], { ry: Math.PI / 4 }, 4),
    ],
  },
  signpost: {
    name: 'Biển chỉ đường', radius: 0.4,
    build: ({ color = WOOD, accent = '#fbf4e2' }) => [
      cyl(0.06, 0.07, 2.2, DARK_WOOD, [0, 1.1, 0], undefined, 6),
      box(1.0, 0.28, 0.05, color, [0.35, 1.9, 0.05], { ry: 0.15 }),
      box(0.9, 0.26, 0.05, accent, [-0.3, 1.5, 0.05], { ry: -0.2 }),
    ],
  },
  haystack: {
    name: 'Đống rơm', radius: 1.4,
    build: ({ color = '#e2c15f' }) => [cyl(1.2, 1.3, 1.1, color, [0, 0.55, 0], undefined, 9), cone(1.2, 1.0, color, [0, 1.6, 0], undefined, 9)],
  },
  campfire: {
    name: 'Đống lửa trại', radius: 0.9,
    build: () => {
      const parts = [cone(0.3, 0.8, '#ff9a3c', [0, 0.5, 0], undefined, 6), cone(0.16, 0.55, '#ffd36e', [0, 0.45, 0], undefined, 5)];
      for (let i = 0; i < 7; i++) {
        const a = (i / 7) * Math.PI * 2;
        parts.push(ball(0.16, '#8c8478', [Math.cos(a) * 0.6, 0.12, Math.sin(a) * 0.6], { sy: 0.8 }, 0));
      }
      parts.push(cyl(0.07, 0.07, 0.9, DARK_WOOD, [0, 0.18, 0], { rz: Math.PI / 2, ry: 0.5 }, 5), cyl(0.07, 0.07, 0.9, DARK_WOOD, [0, 0.2, 0], { rz: Math.PI / 2, ry: -0.6 }, 5));
      return parts;
    },
  },
  picnic: {
    name: 'Bàn ghế dã ngoại', radius: 1.7, box: () => [2.0, 2.0],
    build: ({ color = WOOD }) => [
      box(1.7, 0.07, 0.8, color, [0, 0.78, 0]),
      box(0.1, 0.78, 0.7, DARK_WOOD, [-0.7, 0.39, 0]), box(0.1, 0.78, 0.7, DARK_WOOD, [0.7, 0.39, 0]),
      box(1.7, 0.06, 0.3, color, [0, 0.46, 0.7]), box(1.7, 0.06, 0.3, color, [0, 0.46, -0.7]),
    ],
  },
  arch: {
    name: 'Cổng vòm hoa', radius: 1.3,
    build: ({ color = '#f4f0e6', accent = '#ff8fb1' }) => {
      const parts = [box(0.1, 2.5, 0.1, color, [-0.9, 1.25, 0]), box(0.1, 2.5, 0.1, color, [0.9, 1.25, 0])];
      for (let i = 0; i < 13; i++) {
        const a = (i / 12) * Math.PI;
        parts.push(ball(0.13, i % 3 ? LEAF : accent, [Math.cos(a) * 0.9, 2.5 + Math.sin(a) * 0.55, 0.02], undefined, 0));
      }
      return parts;
    },
  },
  bunting: {
    name: 'Dây cờ', radius: 0.3, along: true,
    build: ({ length, colors = ['#e8553d', '#f5c542', '#4aa3df', '#7bc95a', '#c677d1'] }) => {
      const parts = [cyl(0.04, 0.05, 3.2, DARK_WOOD, [-length / 2, 1.6, 0], undefined, 5), cyl(0.04, 0.05, 3.2, DARK_WOOD, [length / 2, 1.6, 0], undefined, 5)];
      const n = Math.max(3, Math.round(length / 0.45));
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) / n, sag = Math.sin(t * Math.PI) * 0.35;
        parts.push(cone(0.16, 0.34, colors[i % colors.length], [lerp(-length / 2, length / 2, t), 3.05 - sag, 0], { rz: Math.PI, sz: 0.25 }, 3));
      }
      return parts;
    },
  },
  bush: {
    name: 'Bụi cây', radius: 0.8,
    build: ({ color = LEAF, accent }) => {
      const parts = [ball(0.7, color, [0, 0.55, 0], { sy: 0.8 }), ball(0.5, color, [0.5, 0.4, 0.15], { sy: 0.8 }), ball(0.45, color, [-0.45, 0.38, -0.1], { sy: 0.8 })];
      if (accent) for (const [x, y, z] of [[0.2, 0.95, 0.3], [-0.3, 0.8, 0.35], [0.5, 0.65, -0.3]]) parts.push(ball(0.09, accent, [x, y, z], undefined, 0));
      return parts;
    },
  },
  flowerbed: {
    name: 'Bồn hoa', radius: 1.3,
    build: ({ color = '#6b4a35', accent = '#ff8fb1' }) => {
      const parts = [cyl(1.15, 1.2, 0.25, '#b8b2a6', [0, 0.12, 0], undefined, 10), cyl(1.0, 1.0, 0.1, color, [0, 0.26, 0], undefined, 10)];
      const palette = [accent, '#ffd36e', '#ffffff', '#b69cff'];
      for (let i = 0; i < 11; i++) {
        const a = i * 2.4, r = 0.15 + 0.7 * ((i * 0.37) % 1);
        parts.push(ball(0.12, palette[i % palette.length], [Math.cos(a) * r, 0.42, Math.sin(a) * r], undefined, 0));
      }
      return parts;
    },
  },
  rock: {
    name: 'Tảng đá', radius: 1.0,
    build: ({ color = '#a79d90' }) => [ball(0.85, color, [0, 0.4, 0], { sy: 0.65, sx: 1.2 }, 0), ball(0.45, '#978d80', [0.7, 0.2, 0.3], { sy: 0.7 }, 0)],
  },
};

/** Every prop there is: the garden and street furniture above, buildings and city blocks (buildings.js), the countryside and the Mekong delta (rural.js), furniture and rooms (interior.js). */
export const PROPS = { ...BASE, ...BUILDINGS, ...BLOCKS, ...RURAL, ...INTERIOR };

/** Every prop kind's id. */
export const PROP_IDS = Object.keys(PROPS);
