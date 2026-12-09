import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { wall } from '../three/architecture';
import { rock, shrub } from '../three/nature';

/** Northern Borders — Darb Zubaydah: a stone-lined rainwater reservoir and ruined caravan station in open desert. */
const PX = -0.9, PZ = 0.3, PH = 0.85;
const inPool = (x: number, z: number) => Math.abs(x - PX) < PH && Math.abs(z - PZ) < PH;
const height = (x: number, z: number) => {
  const dunes = smooth(-1.6, -3.6, z) * 0.35 * (0.5 + 0.5 * Math.sin(x * 1.4 + fbm(x, z) * 3));
  if (inPool(x, z)) return -0.36;
  return dunes + (fbm(x * 1.2, z * 1.2) - 0.5) * 0.1 + (fbm(x * 5, z * 5) - 0.5) * 0.02;
};
const sand = hex('#dcc196'), sand2 = hex('#c9a874'), gravel = hex('#a8916d');

export const northern: DioramaDef = {
  seed: 61,
  size: 8,
  height,
  color: (x, z, h) => {
    if (inPool(x, z)) return hex('#8d7b60');
    return mix(mix(sand, sand2, fbm(x * 1.8, z * 1.8)), gravel, smooth(0.55, 0.75, fbm(x * 4, z * 4)) * 0.5 - h * 0.2);
  },
  strata: ['#c4a679', '#d6ba8b', '#ad9068'],
  water: { level: -0.2, x: PX, z: PZ, w: PH * 2, d: PH * 2, color: '#5d9ea0' },
  build: (b, g) => {
    const r = b.r;
    const bottom = () => -0.4;
    const e = PH + 0.035;
    wall(b, PX - e, PZ - e, PX + e, PZ - e, bottom, 0.46, 'stoneWarm', false);
    wall(b, PX + e, PZ - e, PX + e, PZ + e, bottom, 0.46, 'stoneWarm', false);
    wall(b, PX + e, PZ + e, PX - e, PZ + e, bottom, 0.46, 'stoneWarm', false);
    wall(b, PX - e, PZ + e, PX - e, PZ - e, bottom, 0.46, 'stoneWarm', false);
    // stairs descending into the reservoir
    for (let k = 0; k < 6; k++) b.slab('stoneWarm', PX + 0.2, -0.4, PZ + PH - 0.08 - k * 0.09, 0.42, 0.42 - k * 0.07, 0.1, 'rbox', 0.9 + (k % 2) * 0.06);
    // settling tank beside the pool
    for (const [x1, z1, x2, z2] of [[0.15, -0.05, 0.75, -0.05], [0.75, -0.05, 0.75, 0.55], [0.75, 0.55, 0.15, 0.55]] as const) wall(b, x1, z1, x2, z2, g, 0.14, 'stoneWarm', false);
    // ruined caravan station: rooms around a courtyard, walls at broken heights
    const SX = 1.9, SZ = -1.2;
    const rooms: [number, number, number, number][] = [[-0.9, -0.7, 0.9, -0.7], [0.9, -0.7, 0.9, 0.7], [0.9, 0.7, 0.2, 0.7], [-0.2, 0.7, -0.9, 0.7], [-0.9, 0.7, -0.9, -0.7], [-0.9, -0.2, -0.4, -0.2], [0.4, -0.7, 0.4, -0.25], [0.4, 0.25, 0.9, 0.25]];
    for (const [x1, z1, x2, z2] of rooms) wall(b, SX + x1, SZ + z1, SX + x2, SZ + z2, g, r.range(0.12, 0.32), 'stoneWarm', false);
    for (let i = 0; i < 40; i++) { const x = SX + r.range(-1.1, 1.1), z = SZ + r.range(-0.9, 0.9); rock(b, x, g(x, z) - 0.03, z, r.range(0.06, 0.12), 'stoneWarm'); }
    // waymark cairns along the pilgrim road
    for (let i = 0; i < 6; i++) { const x = -3.4 + i * 1.2, z = 2.6 + Math.sin(i) * 0.2; for (let k = 0; k < 3; k++) rock(b, x, g(x, z) + k * 0.07, z, 0.16 - k * 0.035, 'stoneWarm'); }
    for (let i = 0; i < 120; i++) { const x = r.range(-3.8, 3.8), z = r.range(-3.8, 3.8); if (inPool(x, z)) continue; shrub(b, x, g(x, z), z, r.range(0.05, 0.11), 'shrubDry'); }
    for (let i = 0; i < 30; i++) { const x = r.range(-3.8, 3.8), z = r.range(-3.8, 3.8); if (inPool(x, z)) continue; rock(b, x, g(x, z) - 0.04, z, r.range(0.08, 0.2), 'rockPale'); }
  },
  sun: { pos: [7, 8, 4], color: '#ffe6c4', intensity: 2.7 },
  sky: '#fdf4e4',
  groundLight: '#b89c72',
  camera: { pos: [6.2, 6.2, 7.8], target: [0, 0, 0] },
  hotspots: [[PX, 0.5, PZ], [1.9, 0.8, -1.2]],
};
