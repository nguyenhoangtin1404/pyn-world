// @ts-check
import { defineWorld } from './define.js';

// A stage for filming (tools/video): no map, no railway, no river — a flat lawn 140 m across with a set on
// it, ringed by soft hills, and nothing that moves (no people, cars, birds: the video's cast is the only
// life). The set is made of props (features/props.js, world/props/kinds.js): a plaza with a fountain, benches
// and lamps, a market row with bunting, a camp with a fire and tents, a garden with an arch and flowerbeds,
// a farm corner. Each place has an `id` → world.anchors (x, y, z, ry: the way a cast faces the camera), which
// a scene asks for (tools/video/scenes/studio-*.js: `place(W)`) — so a scene is set by name, and moving the
// set moves the scene with it. More of the set = more entries in `items`; a new kind of thing = one entry in
// world/props/kinds.js. Open it with ?world=studio.
const PLAZA = [0, 0], MARKET = [0, -34], CAMP = [-46, 14], GARDEN = [44, 12], FARM = [30, -44];

export default defineWorld({
  id: 'studio',
  name: 'STUDIO',
  tagline: 'PHIM TRƯỜNG',
  icon: '🎬',
  snow: false,
  seed: 2026,
  size: 300,
  terrain: { hills: 1.2, rim: [110, 150], mountains: [14, 14], offset: [31, -17] },
  pads: [{ x: 0, z: 0, r: 80, h: 2.5 }], // the lawn: dead flat, so a cast stands and a camera tracks without bumps
  stops: [],
  features: [
    {
      id: 'props',
      clear: [{ center: PLAZA, r: 22 }, { center: MARKET, r: 24 }, { center: CAMP, r: 20 }, { center: GARDEN, r: 20 }, { center: FARM, r: 22 }], // lawn round each place
      items: [
        // Plaza: fountain, a ring of benches facing it, lamps outside them, flowerbeds between.
        { id: 'plaza', at: [0, 14], ry: 0 }, // where scenes on the plaza stand: in front of the fountain, facing the camera at +z
        { kind: 'fountain', id: 'fountain', at: PLAZA, color: '#c9c2b4' },
        { kind: 'bench', ring: { center: PLAZA, r: 8, count: 6, from: 0.5, to: Math.PI * 1.5 + 0.5, face: 'in' } },
        { kind: 'flowerbed', ring: { center: PLAZA, r: 5.6, count: 4, from: 0.4, face: 'out' }, accent: '#ff8fb1' },
        { kind: 'lamp', ring: { center: PLAZA, r: 12, count: 8, face: 'in' } },
        // Market: stalls side by side, bunting overhead, crates and a signpost.
        { id: 'market', at: [MARKET[0], MARKET[1] + 8], ry: 0 },
        { kind: 'stall', row: { from: [MARKET[0] - 14, MARKET[1]], to: [MARKET[0] + 14, MARKET[1]], count: 5 }, ry: 0, color: '#d9534f' },
        { kind: 'bunting', row: { from: [MARKET[0] - 16, MARKET[1] + 5], to: [MARKET[0] + 16, MARKET[1] + 5] } },
        { kind: 'crates', at: [MARKET[0] - 19, MARKET[1] + 1], ry: 0.3 },
        { kind: 'crates', at: [MARKET[0] + 17, MARKET[1] - 1], ry: -0.5 },
        { kind: 'crates', at: [MARKET[0] + 3, MARKET[1] - 4], ry: 0.1 }, // behind the stalls: the set's front stays open for the cast
        { kind: 'signpost', at: [MARKET[0] + 18, MARKET[1] + 8], ry: 0.6 },
        // Camp: a fire with tents and a picnic table round it.
        { id: 'camp', at: [CAMP[0] + 7, CAMP[1] + 6], ry: 0.5 },
        { kind: 'campfire', id: 'fire', at: CAMP },
        { kind: 'tent', ring: { center: CAMP, r: 10, count: 3, from: 3.4, to: 5.6, face: 'in' }, color: '#e8a33d' },
        { kind: 'picnic', at: [CAMP[0] + 8, CAMP[1] - 3], ry: 1.2 },
        { kind: 'rock', scatter: { center: CAMP, r: 16, count: 5, gap: 4 } },
        // Garden: an arch over the path, hedges either side, flowerbeds, a bench.
        { id: 'garden', at: [GARDEN[0], GARDEN[1] + 7], ry: -0.4 },
        { kind: 'arch', id: 'arch', at: GARDEN, ry: 0 },
        { kind: 'hedge', row: { from: [GARDEN[0] - 14, GARDEN[1] - 2], to: [GARDEN[0] - 2, GARDEN[1] - 2] } },
        { kind: 'hedge', row: { from: [GARDEN[0] + 2, GARDEN[1] - 2], to: [GARDEN[0] + 14, GARDEN[1] - 2] } },
        { kind: 'flowerbed', ring: { center: GARDEN, r: 7, count: 5, from: 0.3, to: 2.9, face: 'out' }, accent: '#b69cff' },
        { kind: 'bush', scatter: { center: GARDEN, r: 16, count: 8, gap: 3 }, accent: '#ffd36e' },
        // Farm corner: a well, hay, a picket fence.
        { id: 'farm', at: [FARM[0] - 6, FARM[1] + 7], ry: 0.3 },
        { kind: 'well', at: FARM },
        { kind: 'haystack', scatter: { center: [FARM[0] + 8, FARM[1] - 4], r: 7, count: 3, gap: 4 } },
        { kind: 'fence', row: { from: [FARM[0] - 14, FARM[1] - 10], to: [FARM[0] + 18, FARM[1] - 10] } },
      ],
    },
    { id: 'trees', count: 110, flowers: 500, rocks: 25 },
    { id: 'clouds', count: 10 },
  ],
});
