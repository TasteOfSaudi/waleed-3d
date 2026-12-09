import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { palm, cropRows, mountainTree, rock, shrub } from '../three/nature';
import { stoneHouse } from './parts';

/** Al-Baha — Thee Ain: grey stone houses on a pale marble outcrop above a spring and stepped farm terraces. */
const HX = 0.7, HZ = -0.9;
const height = (x: number, z: number) => {
  const hill = 1.35 * Math.exp(-(Math.pow(x - HX, 2) / 1.1 + Math.pow(z - HZ, 2) / 0.8));
  const valley = smooth(0.4, 3.6, z);
  const base = 0.75 * (1 - valley) + smooth(-1.2, -3.8, z) * (1.2 + fbm(x * 0.5, z * 0.5) * 1.8);
  const terr = Math.floor(base / 0.18) * 0.18 + smooth(0.8, 1, (base / 0.18) % 1) * 0.18;
  return Math.max(hill + 0.25, terr) + (fbm(x * 2.5, z * 2.5) - 0.5) * 0.05;
};
const marbleRock = hex('#d9d3c6'), green = hex('#5f8038'), dark = hex('#3f5d2b'), riser = hex('#8a8172');

export const baha: DioramaDef = {
  seed: 101,
  size: 8,
  height,
  color: (x, z, h, s) => {
    const onHill = Math.exp(-(Math.pow(x - HX, 2) / 1.1 + Math.pow(z - HZ, 2) / 0.8)) > 0.42;
    if (onHill) return mix(marbleRock, hex('#b9b2a5'), fbm(x * 4, z * 4));
    return mix(mix(green, dark, fbm(x * 1.6, z * 1.6) * 1.2), riser, smooth(0.3, 0.55, s));
  },
  strata: ['#7d6e5a', '#958470', '#6b5d4b'],
  water: { level: 0.03, x: -1.3, z: 2.75, w: 3.2, d: 0.16, color: '#4e9fa0' },
  build: (b, g) => {
    const r = b.r;
    // village crowning the outcrop
    for (let i = 0; i < 26; i++) {
      const a = r.range(0, Math.PI * 2), d = Math.sqrt(r()) * 0.95;
      const x = HX + Math.cos(a) * d * 1.2, z = HZ + Math.sin(a) * d;
      const w = r.range(0.34, 0.52), dd = r.range(0.32, 0.46);
      const y = Math.min(g(x - w / 2, z + dd / 2), g(x + w / 2, z + dd / 2), g(x, z));
      stoneHouse(b, x, y, z, r.range(-0.3, 0.3), w, dd, Math.round(r.range(2, 4.4)));
    }
    // banana-and-palm farm by the spring, crops on terraces
    for (let i = 0; i < 40; i++) { const x = r.range(-3.7, 0.2), z = r.range(2.05, 3.7); palm(b, x, g(x, z) - 0.02, z, r.range(0.75, 1.15)); }
    for (let i = 0; i < 60; i++) { const x = r.range(-3.6, 3.6), z = r.range(2.1, 3.7); shrub(b, x, g(x, z), z, r.range(0.1, 0.18), 'leaf'); }
    cropRows(b, 1.4, 0.9, 2.2, 1.2, g);
    cropRows(b, -3.6, 0.4, 2.2, 1.3, g);
    // juniper on the high slopes, boulders
    for (let i = 0; i < 120; i++) { const x = r.range(-3.8, 3.8), z = r.range(-3.8, -1.6); if (Math.hypot(x - HX, z - HZ) < 1.4) continue; mountainTree(b, x, g(x, z) - 0.02, z, r.range(0.25, 0.42)); }
    for (let i = 0; i < 30; i++) { const a = r.range(0, 6.28), d = r.range(1.1, 1.6); const x = HX + Math.cos(a) * d, z = HZ + Math.sin(a) * d * 0.8; rock(b, x, g(x, z) - 0.05, z, r.range(0.15, 0.3), 'rockPale'); }
  },
  mist: true,
  sun: { pos: [6, 9, 5], color: '#fff0d8', intensity: 2.4 },
  sky: '#f4f7ff',
  groundLight: '#7f8e66',
  camera: { pos: [8.6, 7.4, 10.6], target: [0, 0.9, -0.2] },
  hotspots: [[HX, 2.4, HZ], [-1.3, 0.7, 2.7]],
};
