// @ts-check
import { box, cyl, ball } from '../lowpoly.js';
import { hash, put } from './common.js';

// Furniture and rooms for filming indoors. A room (room-office, room-bank, room-restaurant, room-hotel, room-shop) is a floor
// and three walls — open at the front (+z) and at the top, so the camera and the sun get in — furnished with the pieces below.
// Metres, the floor's top at y = 0.15 (FLOOR), the pieces' base at y = 0, their front +z.

/** @typedef {import('./kinds.js').PropKind} PropKind */

export const FLOOR = 0.15;
const WOOD = '#9a6b43', DARK = '#3d4650';

/** @param {string} [color] */
const desk = (color = WOOD) => [
  box(1.5, 0.06, 0.75, color, [0, 0.74, 0]), box(0.06, 0.72, 0.7, '#6e4a2e', [-0.7, 0.36, 0]), box(0.06, 0.72, 0.7, '#6e4a2e', [0.7, 0.36, 0]),
  box(0.5, 0.32, 0.03, '#222831', [0, 1.05, -0.15]), box(0.5, 0.28, 0.01, '#6fb3e0', [0, 1.05, -0.13]), cyl(0.04, 0.05, 0.14, DARK, [0, 0.84, -0.15], undefined, 6),
  box(0.42, 0.02, 0.15, '#cfd3d8', [0, 0.78, 0.12]), box(0.25, 0.02, 0.2, '#fbf4e2', [0.5, 0.78, 0.1], { ry: 0.2 }),
];
/** @param {string} [color] */
const chair = (color = '#3f6fa0') => [
  cyl(0.28, 0.28, 0.07, color, [0, 0.5, 0], undefined, 8), box(0.48, 0.5, 0.06, color, [0, 0.82, -0.25], { rx: -0.1 }), cyl(0.04, 0.04, 0.4, DARK, [0, 0.27, 0], undefined, 5), cyl(0.28, 0.28, 0.04, DARK, [0, 0.04, 0], undefined, 5),
];
const bookshelf = (/** @type {number} */ w = 1.4, h = 2.0) => {
  const parts = [box(w, h, 0.35, '#7a5236', [0, h / 2, -0.02]), box(w - 0.1, h - 0.1, 0.05, '#4a3422', [0, h / 2, -0.17])];
  const cols = ['#d9534f', '#4aa3df', '#f5c542', '#7bc95a', '#c677d1', '#e8e4d8'];
  for (let r = 0; r < Math.floor(h / 0.4); r++) {
    parts.push(box(w - 0.06, 0.04, 0.34, '#8a6240', [0, 0.1 + r * 0.4, 0.02]));
    for (let i = 0; i < Math.floor((w - 0.2) / 0.11); i++) parts.push(box(0.08, 0.26 + hash(r, i) * 0.08, 0.22, cols[(r * 7 + i) % 6], [-w / 2 + 0.15 + i * 0.11, 0.26 + r * 0.4, 0.04]));
  }
  return parts;
};
const plant = (/** @type {number} */ h = 1.2) => [cyl(0.22, 0.17, 0.35, '#b5653b', [0, 0.17, 0], undefined, 8), cyl(0.04, 0.04, h * 0.5, '#4a7a3a', [0, 0.35 + h * 0.25, 0], undefined, 4), ball(0.4, '#5f9e4a', [0, 0.35 + h * 0.6, 0], { sy: 1.2 }, 1), ball(0.28, '#78ad4d', [0.25, 0.35 + h * 0.45, 0.1], undefined, 1)];
const sofa = (/** @type {string} */ c = '#b5655b') => [box(2.0, 0.4, 0.85, c, [0, 0.3, 0]), box(2.0, 0.55, 0.2, c, [0, 0.72, -0.32]), box(0.2, 0.55, 0.85, c, [-0.95, 0.5, 0]), box(0.2, 0.55, 0.85, c, [0.95, 0.5, 0]), box(0.7, 0.1, 0.55, '#f3e6c8', [-0.4, 0.55, 0.05])];
const table = (/** @type {number} */ r = 0.55, color = '#f3ead7') => [cyl(r, r, 0.06, color, [0, 0.74, 0], undefined, 12), cyl(0.06, 0.08, 0.72, '#6e4a2e', [0, 0.37, 0], undefined, 6), cyl(0.3, 0.3, 0.04, '#6e4a2e', [0, 0.03, 0], undefined, 8)];
const stool = (/** @type {string} */ c = '#c8453a') => [cyl(0.22, 0.22, 0.07, c, [0, 0.46, 0], undefined, 8), cyl(0.04, 0.04, 0.44, DARK, [0, 0.22, 0], undefined, 5)];
const counter = (/** @type {number} */ w = 3, color = WOOD, top = '#e8e0d0') => [box(w, 1.0, 0.7, color, [0, 0.5, 0]), box(w + 0.1, 0.07, 0.85, top, [0, 1.03, 0.05])];
const register = () => [box(0.4, 0.2, 0.35, '#3d4650', [0, 1.17, 0]), box(0.3, 0.16, 0.02, '#6fb3e0', [0, 1.35, -0.1], { rx: -0.4 }), box(0.3, 0.1, 0.3, '#2c333a', [0.5, 1.12, 0.05])];
const atm = () => [box(0.8, 1.9, 0.7, '#e9eef2', [0, 0.95, 0]), box(0.55, 0.4, 0.04, '#222831', [0, 1.45, 0.36]), box(0.5, 0.35, 0.01, '#6fd08c', [0, 1.45, 0.38]), box(0.5, 0.12, 0.2, '#6e7a85', [0, 1.05, 0.4], { rx: 0.3 }), box(0.3, 0.06, 0.03, '#222831', [0, 0.85, 0.36]), box(0.8, 0.25, 0.7, '#2f6fa8', [0, 1.85, 0])];
const bed = (/** @type {string} */ c = '#d9e4f0') => [box(1.6, 0.35, 2.1, '#6e4a2e', [0, 0.2, 0]), box(1.5, 0.22, 2.0, c, [0, 0.5, 0.02]), box(1.7, 1.0, 0.1, '#5a3b2a', [0, 0.65, -1.05]), box(0.6, 0.14, 0.38, '#ffffff', [-0.38, 0.68, -0.75]), box(0.6, 0.14, 0.38, '#ffffff', [0.38, 0.68, -0.75]), box(1.5, 0.05, 0.75, '#4a7fb5', [0, 0.63, 0.5])];
const lampTable = () => [box(0.5, 0.5, 0.4, WOOD, [0, 0.25, 0]), cyl(0.04, 0.05, 0.3, '#d4af37', [0, 0.65, 0], undefined, 6), cyl(0.12, 0.2, 0.22, '#f6e7b8', [0, 0.9, 0], undefined, 8)];
const wardrobe = () => [box(1.4, 2.1, 0.6, '#8a6240', [0, 1.05, 0]), box(0.02, 1.9, 0.02, '#4a3422', [0, 1.05, 0.31]), box(0.06, 0.2, 0.04, '#d4af37', [-0.1, 1.05, 0.32]), box(0.06, 0.2, 0.04, '#d4af37', [0.1, 1.05, 0.32])];
const rack = () => {
  const parts = [cyl(0.03, 0.03, 1.7, DARK, [-0.9, 0.85, 0], undefined, 5), cyl(0.03, 0.03, 1.7, DARK, [0.9, 0.85, 0], undefined, 5), cyl(0.025, 0.025, 1.8, '#9aa3ab', [0, 1.55, 0], { rz: Math.PI / 2 }, 5)];
  const cols = ['#d9534f', '#4aa3df', '#f5c542', '#7bc95a', '#c677d1', '#ffffff', '#2c3a45'];
  for (let i = 0; i < 7; i++) parts.push(box(0.1, 0.8, 0.45, cols[i], [-0.75 + i * 0.25, 1.1, 0]));
  return parts;
};
const shelf = (/** @type {number} */ w = 1.6) => {
  const parts = [box(w, 1.8, 0.4, '#d8cfbd', [0, 0.9, 0]), box(w - 0.1, 1.7, 0.05, '#bdb3a0', [0, 0.9, -0.18])];
  const cols = ['#e8553d', '#f5c542', '#4aa3df', '#7bc95a', '#c677d1'];
  for (let r = 0; r < 4; r++) {
    parts.push(box(w - 0.04, 0.04, 0.4, '#bdb3a0', [0, 0.1 + r * 0.45, 0.01]));
    for (let i = 0; i < Math.floor((w - 0.2) / 0.22); i++) parts.push(box(0.17, 0.26, 0.2, cols[(r + i) % 5], [-w / 2 + 0.2 + i * 0.22, 0.26 + r * 0.45, 0.06]));
  }
  return parts;
};
const board = (/** @type {string} */ c = '#2f3b36') => [box(1.4, 0.9, 0.06, '#8a6240', [0, 1.5, 0]), box(1.28, 0.78, 0.04, c, [0, 1.5, 0.02]), cyl(0.03, 0.03, 0.6, '#8a6240', [-0.5, 0.6, -0.05], undefined, 4), cyl(0.03, 0.03, 0.6, '#8a6240', [0.5, 0.6, -0.05], undefined, 4)];
const teller = () => [...counter(3.4, '#6b5a43', '#d8cfbd'), box(3.4, 0.9, 0.05, '#bfe3f0', [0, 1.55, -0.1]), box(0.7, 0.3, 0.03, '#3d4650', [-0.5, 1.3, -0.1]), box(0.7, 0.3, 0.03, '#3d4650', [0.7, 1.3, -0.1])];
const vault = () => [cyl(1.0, 1.0, 0.35, '#8a9096', [0, 1.3, 0], { rx: Math.PI / 2 }, 20), cyl(0.7, 0.7, 0.4, '#a7adb3', [0, 1.3, 0.05], { rx: Math.PI / 2 }, 16), cyl(0.15, 0.15, 0.5, '#d4af37', [0, 1.3, 0.1], { rx: Math.PI / 2 }, 8), box(2.4, 2.6, 0.2, '#5d636a', [0, 1.3, -0.3])];


/** A piece as a prop kind of its own. @param {string} name @param {number} radius @param {(o: any) => any[]} build @param {PropKind['box']} [boxOf] @param {PropKind['size']} [size] @returns {PropKind} */
const piece = (name, radius, build, boxOf, size) => ({ name, radius, build, box: boxOf, size });

/** The floor and the three walls, `w` × `d` × `h`, with a window or two in the back wall. */
function room(w, d, h, floor, wall, trim = '#f4efe4') {
  const parts = [
    box(w + 0.4, FLOOR, d + 0.2, floor, [0, FLOOR / 2, -0.1]),
    box(w + 0.4, h, 0.2, wall, [0, FLOOR + h / 2, -d / 2 - 0.1]),
    box(0.2, h, d, wall, [-w / 2 - 0.1, FLOOR + h / 2, 0]), box(0.2, h, d, wall, [w / 2 + 0.1, FLOOR + h / 2, 0]),
    box(w, 0.12, 0.05, trim, [0, FLOOR + 0.06, -d / 2 + 0.03]),
  ];
  return parts;
}
/** A window in the back wall, `x` along it. @param {number} x @param {number} d @param {number} [ww] */
const backWindow = (x, d, ww = 1.8) => [box(ww + 0.2, 1.5, 0.08, '#f4efe4', [x, FLOOR + 1.9, -d / 2 + 0.03]), box(ww, 1.3, 0.06, '#9ed3ee', [x, FLOOR + 1.9, -d / 2 + 0.05]), box(0.05, 1.3, 0.07, '#f4efe4', [x, FLOOR + 1.9, -d / 2 + 0.06])];
/** Where each piece stands: [piece, x, z, turn]. @param {any[][]} list */
const furnish = (list) => list.flatMap(([build, x, z, ry = 0, y = FLOOR]) => put(build(), x, y, z, ry));

// The walls of a 14 × 10 room (back and sides; the front is open): the floor is for walking.
/** @type {() => [number, number, number, number][]} */
const ROOM_WALLS = () => [[0, -5.1, 14.4, 0.2], [-7.1, 0, 0.2, 10], [7.1, 0, 0.2, 10]];

/** @type {Record<string, PropKind>} */
export const INTERIOR = {
  desk: piece('Bàn làm việc', 1.0, () => desk(), () => [1.6, 0.8], [['desk', 0.78]]),
  chair: piece('Ghế xoay', 0.4, () => chair(), undefined, [['chair', 0.5]]),
  bookshelf: piece('Tủ sách', 0.9, () => bookshelf(), () => [1.4, 0.4]),
  plant: piece('Chậu cây', 0.4, () => plant()),
  sofa: piece('Ghế sofa', 1.2, () => sofa(), () => [2.0, 0.9]),
  table: piece('Bàn tròn', 0.7, () => table()),
  counter: piece('Quầy', 1.6, () => counter(), () => [3, 0.8]),
  atm: piece('Máy ATM', 0.6, () => atm(), () => [0.8, 0.7]),
  bed: piece('Giường', 1.3, () => bed(), () => [1.7, 2.1]),
  wardrobe: piece('Tủ quần áo', 0.9, () => wardrobe(), () => [1.4, 0.6]),
  rack: piece('Giá treo quần áo', 1.0, () => rack(), () => [1.9, 0.5]),

  'room-office': {
    name: 'Văn phòng (phim trường)', radius: 8, size: [['storey', 3.6], ['desk', 0.78], ['chair', 0.5]], box: () => [14, 10], walk: ROOM_WALLS,
    build: () => [
      ...room(14, 10, 3.6, '#c9c3b8', '#e8ecef'), ...backWindow(-3.8, 10, 2.6), ...backWindow(3.8, 10, 2.6),
      ...furnish([
        [desk, -4, -1.6], [chair, -4, -0.7, Math.PI], [desk, -0.6, -1.6], [chair, -0.6, -0.7, Math.PI], [desk, 3, -1.6], [chair, 3, -0.7, Math.PI],
        [() => bookshelf(2.2), 5.7, -4.4, 0], [() => bookshelf(1.4, 1.8), -6, -4.5, 0], [plant, -6.2, 3], [plant, 6.2, 3], [() => table(0.7, '#e9e4d8'), 3.5, 2.6], [() => chair('#c8453a'), 2.6, 2.6, 1.5], [() => chair('#c8453a'), 4.4, 2.6, -1.5],
        [() => board('#f4f4f0'), -2, -4.8], [() => sofa('#4f7f9c'), -4.5, 3.2, Math.PI],
      ]),
    ],
  },
  'room-bank': {
    name: 'Ngân hàng (phim trường)', radius: 8, size: [['storey', 3.8]], box: () => [14, 10], walk: ROOM_WALLS,
    build: () => [
      ...room(14, 10, 3.8, '#d6cdb8', '#efe7d6'), ...backWindow(5.2, 10, 1.6),
      ...furnish([
        [teller, -2, -1.3], [register, -3, -1.3, 0, FLOOR], [() => chair('#c8453a'), -3.2, -2.3, 0], [() => chair('#c8453a'), -0.8, -2.3, 0],
        [vault, -5, -4.6], [atm, 5.8, -4.3], [atm, 4.8, -4.3], [() => sofa('#2f6fa8'), 4.2, 2.8, Math.PI], [plant, -6.2, 3.4], [plant, 6.4, 0], [() => board('#1f4f7a'), 2, -4.8],
        [() => table(0.45, '#e9e4d8'), 5.6, 2.2],
      ]),
    ],
  },
  'room-restaurant': {
    name: 'Nhà hàng (phim trường)', radius: 8, size: [['storey', 3.6]], box: () => [14, 10], walk: ROOM_WALLS,
    build: () => {
      const sets = [];
      for (const [x, z] of [[-3.8, 0.8], [0, 0.8], [3.8, 0.8], [-3.8, 3.6], [0, 3.6], [3.8, 3.6]]) {
        sets.push([() => table(0.6, '#fbf4e2'), x, z], [() => stool('#c8453a'), x - 0.85, z, 0], [() => stool('#c8453a'), x + 0.85, z, 0]);
      }
      return [
        ...room(14, 10, 3.6, '#a9825a', '#f1d9a8'), ...backWindow(3.6, 10, 2.2),
        ...furnish([
          [() => counter(5, '#7a5236', '#e8e0d0'), -3.6, -3.7], [() => shelf(2.4), -3.6, -4.55], [register, -5, -3.7], [() => board('#2f3b36'), 3.4, -4.8], [() => stool('#6e4a2e'), -5.2, -2.7], [() => stool('#6e4a2e'), -3.6, -2.7], [() => stool('#6e4a2e'), -2.0, -2.7],
          [plant, 6.4, -4.2], [plant, -6.4, 4], ...sets,
        ]),
      ];
    },
  },
  'room-hotel': {
    name: 'Phòng khách sạn (phim trường)', radius: 8, size: [['storey', 3.4]], box: () => [14, 10], walk: ROOM_WALLS,
    build: () => [
      ...room(14, 10, 3.4, '#8f7b6a', '#efe3d1'), ...backWindow(-4.5, 10, 2.4), ...backWindow(4.5, 10, 1.4),
      ...furnish([
        [bed, -0.2, -3.6], [lampTable, -1.9, -4.4], [lampTable, 1.5, -4.4], [wardrobe, 6.0, -4.4, 0], [() => sofa('#b5655b'), -4.6, 2.8, Math.PI], [() => table(0.5, '#e9e4d8'), -4.6, 0.8],
        [desk, 4.8, 1.0, Math.PI / 2], [() => chair('#c8453a'), 3.8, 1.0, -Math.PI / 2], [plant, 6.2, 4], [plant, -6.2, -4], [() => board('#f4f4f0'), 3.4, -4.8],
      ]),
    ],
  },
  'room-shop': {
    name: 'Cửa hàng (phim trường)', radius: 8, size: [['storey', 3.6]], box: () => [14, 10], walk: ROOM_WALLS,
    build: () => [
      ...room(14, 10, 3.6, '#c9bfa6', '#f4ead7'),
      ...furnish([
        [() => shelf(2.4), -4.2, -4.5], [() => shelf(2.4), -1.4, -4.5], [() => shelf(2.4), 1.4, -4.5], [() => shelf(2.4), 4.2, -4.5],
        [() => counter(3.4, '#c8453a', '#fbf4e2'), 4.8, 0.2, -Math.PI / 2], [register, 4.8, 0.9, -Math.PI / 2, FLOOR],
        [rack, -4.8, 0.5], [rack, -4.8, 2.9], [() => shelf(1.4), -6.4, 1.8, Math.PI / 2], [() => table(0.7, '#fbf4e2'), 0, 1.8], [() => stool('#f5c542'), -1.2, 3.8], [plant, 6.2, 4],
      ]),
    ],
  },
};
