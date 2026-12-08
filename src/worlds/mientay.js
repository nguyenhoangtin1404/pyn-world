// @ts-check
import { defineWorld } from './define.js';

// Miền Tây sông nước: the Mekong delta. A flat green plain cut by a wide river and a net of canals, stilt houses and
// coconut palms along the banks, monkey bridges, landing stages, rice fields, and boats on the water — sampans and a
// floating market (chợ nổi) of boats hung with fruit. Made of props (features/props.js) on ground and rivers drawn in
// the recipe: no map data, no railway, nothing that moves but the film's cast. Places for a scene, by name
// (world.anchors): `ben-song` (a landing stage), `cho-noi` (a market boat), `nha-san` (in front of a stilt house).
// Open it with ?world=mientay.
const SONG = [[-210, -80], [-120, -100], [-30, -70], [60, -95], [150, -70], [210, -90]]; // the big river
const KENH_A = [[-60, -75], [-70, -20], [-55, 40], [-80, 100], [-75, 210]]; // canals off it
const KENH_B = [[70, -88], [85, -30], [65, 30], [90, 100], [80, 210]];
const NOI = [[-62, 10], [0, 25], [40, 15], [75, 0]]; // the canal joining the two

export default defineWorld({
  id: 'mientay',
  name: 'MIỀN TÂY',
  tagline: 'SÔNG NƯỚC MIỀN TÂY',
  icon: '🛶',
  snow: false,
  seed: 9505,
  size: 400,
  // The delta is flat and just above the water: a slow swell is all there is.
  heights: (x, z) => 1.0 + 0.22 * Math.sin(x * 0.05) * Math.cos(z * 0.043),
  rivers: [
    { id: 'song-lon', name: 'Sông Tiền', width: 64, points: /** @type {[number, number][]} */ (SONG) },
    { id: 'kenh-a', name: 'Kênh A', width: 14, points: /** @type {[number, number][]} */ (KENH_A) },
    { id: 'kenh-b', name: 'Kênh B', width: 14, points: /** @type {[number, number][]} */ (KENH_B) },
    { id: 'kenh-noi', name: 'Kênh nối', width: 10, points: /** @type {[number, number][]} */ (NOI) },
  ],
  stops: [],
  features: [
    {
      id: 'props',
      items: [
        // Named places first (their lawns stay clear).
        { id: 'nha-san', at: [-30, 31], ry: Math.PI },
        { kind: 'stilthouse', at: [-30, 39], ry: Math.PI, n: 1 },
        { kind: 'dock', id: 'ben-song', at: [-30, -41], ry: Math.PI / 2, y: 0.2 },
        { kind: 'marketboat', id: 'cho-noi', at: [58, -92], ry: 0, on: 'water', n: 0 },
        // The market: more boats round it, sampans among them.
        { kind: 'marketboat', scatter: { center: [60, -92], r: 34, count: 7, gap: 11 }, on: 'water' },
        { kind: 'boat', scatter: { center: [-30, -85], r: 45, count: 7, gap: 7 }, on: 'water' },
        // Stilt houses along the canals, facing the water.
        { kind: 'stilthouse', row: { path: KENH_A, every: 24, offset: 17, face: 'line' }, on: 'land' },
        { kind: 'stilthouse', row: { path: KENH_A, every: 28, offset: -17, face: 'line' }, on: 'land' },
        { kind: 'stilthouse', row: { path: KENH_B, every: 24, offset: 17, face: 'line' }, on: 'land' },
        { kind: 'stilthouse', row: { path: KENH_B, every: 30, offset: -17, face: 'line' }, on: 'land' },
        { kind: 'hut', row: { path: NOI, every: 30, offset: 13, face: 'line' }, on: 'land' },
        // Monkey bridges over the canals, sampans moored under them.
        { kind: 'monkeybridge', at: [-62, 10], ry: 0, y: 1.3, length: 16 },
        { kind: 'monkeybridge', at: [76, 60], ry: 0, y: 1.3, length: 16 },
        { kind: 'monkeybridge', at: [-70, 80], ry: 0, y: 1.3, length: 16 },
        { kind: 'boat', row: { path: KENH_A, every: 34, offset: 0, face: 'along' }, on: 'water' },
        { kind: 'boat', row: { path: KENH_B, every: 40, offset: 0, face: 'along' }, on: 'water' },
        // Palms on the banks, nipa at the water's edge.
        { kind: 'coconut', row: { path: KENH_A, every: 7, offset: 11 }, on: 'land' },
        { kind: 'coconut', row: { path: KENH_A, every: 9, offset: -11 }, on: 'land' },
        { kind: 'coconut', row: { path: KENH_B, every: 7, offset: 11 }, on: 'land' },
        { kind: 'coconut', row: { path: KENH_B, every: 9, offset: -11 }, on: 'land' },
        { kind: 'coconut', row: { path: NOI, every: 8, offset: 9 }, on: 'land' },
        { kind: 'nipa', row: { path: SONG, every: 8, offset: 33 }, on: 'land' },
        { kind: 'nipa', row: { path: SONG, every: 8, offset: -33 }, on: 'land' },
        { kind: 'nipa', row: { path: KENH_A, every: 9, offset: 8 }, on: 'land' },
        { kind: 'nipa', row: { path: KENH_B, every: 9, offset: -8 }, on: 'land' },
        { kind: 'banana', scatter: { center: [0, 110], r: 110, count: 40, gap: 4 }, on: 'land' },
        { kind: 'bamboo', scatter: { center: [0, 110], r: 110, count: 12, gap: 8 }, on: 'land' },
        // Rice fields on the open ground.
        { kind: 'paddy', scatter: { center: [0, 110], r: 100, count: 16, gap: 14 }, on: 'land' },
        { kind: 'scarecrow', scatter: { center: [0, 110], r: 100, count: 5, gap: 20 }, on: 'land' },
      ],
    },
    { id: 'clouds', count: 14 },
  ],
});
