// @ts-check
import { defineWorld } from './define.js';

// A modern city: a grid of 5 × 5 blocks, 60 m each (world/props/buildings.js `cityblock`: street, pavement, four
// buildings, lamps, trees) — shophouses and shops at the edge, offices, hotels and skyscrapers towards the middle, a park
// at its heart. One block is hand-set with the places a story needs: a bank, an office, a hotel, a restaurant, and
// another with a shop. Places for a scene, by name (world.anchors), each on the pavement in front of its building, `ry`
// towards the street where the camera stands: ngan-hang, van-phong, khach-san, nha-hang, cua-hang, cong-vien.
// Open it with ?world=thanhpho.
const STEP = 60;
/** @type {Record<string, any>[]} */
const blocks = [];
let n = 0;
for (let j = -2; j <= 2; j++) {
  for (let i = -2; i <= 2; i++) {
    const at = [i * STEP, j * STEP];
    const tall = Math.max(0, 1 - Math.hypot(i, j) / 3); // the middle of town is the tallest
    n++;
    if (i === 0 && j === 0) blocks.push({ kind: 'park', at, n });
    else if (i === 1 && j === 0) blocks.push({ kind: 'cityblock', at, n, set: ['bank', 'office', 'hotel', 'restaurant'] });
    else if (i === -1 && j === 0) blocks.push({ kind: 'cityblock', at, n, set: ['shop', 'restaurant', 'shophouse', 'bank'] });
    else blocks.push({ kind: 'cityblock', at, n, tall });
  }
}
// In front of a building (kinds' q0 −x/+z, q1 +x/+z, q2 −x/−z, q3 +x/−z of block (1, 0)): on the pavement, the street beyond.
const bx = STEP;

export default defineWorld({
  id: 'thanhpho',
  name: 'THÀNH PHỐ',
  tagline: 'PHỐ THỊ',
  icon: '🏙',
  snow: false,
  seed: 2811,
  size: 400,
  // Level under the city, rising to hills beyond it.
  heights: (x, z) => 2.5 + Math.max(0, Math.hypot(x, z) - 190) * 0.18,
  stops: [],
  features: [
    {
      id: 'props',
      items: [
        ...blocks,
        { id: 'ngan-hang', at: [bx - 12, 25.5], ry: 0 },
        { id: 'van-phong', at: [bx + 12, 25.5], ry: 0 },
        { id: 'khach-san', at: [bx - 12, -25.5], ry: Math.PI },
        { id: 'nha-hang', at: [bx + 12, -25.5], ry: Math.PI },
        { id: 'cua-hang', at: [-bx - 12, 25.5], ry: 0 },
        { id: 'cong-vien', at: [0, 10], ry: 0 },
      ],
    },
    { id: 'clouds', count: 12 },
  ],
});
