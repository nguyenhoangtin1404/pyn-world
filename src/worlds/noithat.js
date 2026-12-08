// @ts-check
import { defineWorld } from './define.js';

// Indoor sets for filming (tools/video): five rooms side by side on a flat lawn, each a floor and three walls, open at the
// front and the top so the camera and the sun get in, furnished — an office, a bank (tellers, a vault, cash machines), a
// restaurant (tables, a counter), a hotel room (a bed, a wardrobe), a shop (shelves, racks, a till). Places for a scene, by
// name (world.anchors), inside each room near its front: van-phong, ngan-hang, nha-hang, khach-san, cua-hang. A new room =
// a kind in world/props/interior.js (`room-…`) and an entry below. Open it with ?world=noithat.
const ROOMS = /** @type {const} */ ([['van-phong', 'room-office'], ['ngan-hang', 'room-bank'], ['nha-hang', 'room-restaurant'], ['khach-san', 'room-hotel'], ['cua-hang', 'room-shop']]);
const GAP = 24;

export default defineWorld({
  id: 'noithat',
  name: 'NỘI THẤT',
  tagline: 'PHIM TRƯỜNG NỘI THẤT',
  icon: '🎬',
  snow: false,
  seed: 777,
  size: 200,
  heights: (x, z) => 2.5 + Math.max(0, Math.hypot(x, z) - 85) * 0.15,
  stops: [],
  features: [
    {
      id: 'props',
      items: ROOMS.flatMap(([id, kind], i) => {
        const x = (i - 2) * GAP;
        return [{ kind, at: [x, 0], ry: 0 }, { id, at: [x + 1, 1], ry: 0 }];
      }),
    },
    { id: 'clouds', count: 8 },
  ],
});
