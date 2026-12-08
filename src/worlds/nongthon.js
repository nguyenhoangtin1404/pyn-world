// @ts-check
import { defineWorld } from './define.js';

// The countryside (nông thôn): a village of tiled farmhouses round a well and a barn, a dirt track through green rice
// fields, haystacks, bamboo, banana and scarecrows, hills and trees all round and some sheep. Props (features/props.js) on rolling
// ground — a flat village green among low hills. Places for a scene, by name (world.anchors): `nha-nong` (in front of a
// farmhouse), `gieng` (the well), `canh-dong` (the track by the fields). Open it with ?world=nongthon.
const TRACK = [[-190, 40], [-120, 30], [-50, 24], [0, 24], [60, 14], [130, 22], [190, 10]];

export default defineWorld({
  id: 'nongthon',
  name: 'NÔNG THÔN',
  tagline: 'LÀNG QUÊ',
  icon: '🌾',
  snow: false,
  seed: 4417,
  size: 400,
  terrain: { hills: 3, rim: [150, 215], mountains: [26, 22], offset: [12, -8] },
  pads: [{ x: 0, z: 0, r: 52, h: 2.6 }], // the village green
  stops: [],
  features: [
    {
      id: 'props',
      clear: [{ center: [0, 0], r: 36 }],
      items: [
        { id: 'nha-nong', at: [-14, 4], ry: 0 },
        { kind: 'farmhouse', at: [-14, -6], ry: 0, color: '#f1e6d0' },
        { kind: 'farmhouse', at: [14, -10], ry: -0.4, color: '#f5e2b8', accent: '#a9553b' },
        { kind: 'farmhouse', at: [-30, -22], ry: 0.5, color: '#e6efe0', accent: '#8a5a44' },
        { kind: 'barn', at: [8, -30], ry: 0.2 },
        { kind: 'well', id: 'gieng', at: [0, 6] },
        { kind: 'haystack', scatter: { center: [20, -24], r: 12, count: 4, gap: 5 } },
        { kind: 'fence', row: { from: [-40, 16], to: [-6, 16] } },
        { kind: 'fence', row: { from: [10, 16], to: [40, 16] } },
        { kind: 'bench', at: [-6, 9], ry: 0.2 },
        { kind: 'dirtroad', row: { path: TRACK, every: 10 } },
        { id: 'canh-dong', at: [62, 24], ry: 0 },
        { kind: 'paddy', scatter: { center: [0, 20], r: 150, count: 26, gap: 13 }, on: 'land' },
        { kind: 'scarecrow', scatter: { center: [0, 20], r: 150, count: 6, gap: 24 }, on: 'land' },
        { kind: 'bamboo', scatter: { center: [0, 0], r: 150, count: 12, gap: 10 }, on: 'land' },
        { kind: 'banana', scatter: { center: [0, 0], r: 60, count: 14, gap: 5 }, on: 'land' },
        { kind: 'coconut', scatter: { center: [0, 0], r: 70, count: 8, gap: 8 }, on: 'land' },
        { kind: 'hut', scatter: { center: [0, 40], r: 140, count: 4, gap: 30 }, on: 'land' },
      ],
    },
    { id: 'trees', count: 140, flowers: 500, rocks: 30 },
    { id: 'sheep', flocks: 2 },
    { id: 'clouds', count: 14 },
  ],
});
