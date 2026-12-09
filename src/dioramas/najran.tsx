import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { palm, rock, shrub } from '../three/nature';
import { wall } from '../three/architecture';
import { najranHouse } from './parts';

/** Najran — Al-Aan palace: multi-storey coursed-mud tower houses on a rocky hill above the palm groves of Wadi Najran. */
const HX = -0.5, HZ = -1.1;
const height = (x: number, z: number) => {
  const hill = Math.min(0.95, 1.25 * Math.exp(-(Math.pow(x - HX, 2) / 1.3 + Math.pow(z - HZ, 2) / 0.8)));
  const back = smooth(-2.4, -3.8, z) * (0.8 + fbm(x * 0.6, z * 0.6) * 1.6);
  const wadi = -0.08 * smooth(1.2, 2.2, z);
  return hill + back + wadi + (fbm(x * 2, z * 2) - 0.5) * 0.06;
};
const soil = hex('#c29a6c'), rockC = hex('#8f6a4c'), farm = hex('#6f7a3c');

export const najran: DioramaDef = {
  seed: 121,
  size: 8,
  height,
  color: (x, z, h, s) => {
    let c = mix(soil, hex('#b08559'), fbm(x * 2, z * 2));
    if (z > 1.3) c = mix(c, farm, 0.6 + fbm(x * 4, z * 4) * 0.3);
    return mix(c, rockC, smooth(0.25, 0.55, s));
  },
  strata: ['#a37a54', '#b98e62', '#8c6747'],
  build: (b, g) => {
    const r = b.r;
    // Al-Aan palace: a long line of tall towers on the crest
    const top = g(HX, HZ) - 0.02;
    for (let i = 0; i < 5; i++) najranHouse(b, HX - 0.9 + i * 0.44, top - Math.abs(i - 2) * 0.04, HZ + (i % 2) * 0.12, 0, 0.42, 0.5, 4 - Math.abs(i - 2) % 2);
    wall(b, HX - 1.25, HZ + 0.45, HX + 1.25, HZ + 0.45, () => top - 0.08, 0.22, 'mudRed');
    // village houses on the slopes
    for (let i = 0; i < 26; i++) {
      const x = r.range(-3.4, 3.4), z = r.range(-2.2, 1.0);
      if (Math.hypot(x - HX, (z - HZ) * 1.3) < 1.25) continue;
      const w = r.range(0.4, 0.55), d = r.range(0.38, 0.5);
      const y = Math.min(g(x - w / 2, z + d / 2), g(x + w / 2, z + d / 2), g(x, z));
      najranHouse(b, x, y, z, r.range(-0.15, 0.15), w, d, Math.round(r.range(2, 3.6)));
    }
    // palm and citrus groves of the wadi
    for (let i = 0; i < 70; i++) { const x = r.range(-3.7, 3.7), z = r.range(1.4, 3.7); palm(b, x, g(x, z) - 0.02, z, r.range(0.9, 1.35)); }
    for (let i = 0; i < 50; i++) { const x = r.range(-3.7, 3.7), z = r.range(1.2, 3.7); shrub(b, x, g(x, z), z, r.range(0.1, 0.16), 'leafDark'); }
    for (let i = 0; i < 70; i++) { const x = r.range(-3.8, 3.8), z = r.range(-3.8, -1.8); rock(b, x, g(x, z) - 0.06, z, r.range(0.15, 0.4), 'rock'); }
  },
  sun: { pos: [6, 9, 4], color: '#ffe6c4', intensity: 2.6 },
  sky: '#fff2df',
  groundLight: '#a4825d',
  camera: { pos: [8.2, 7.0, 10.2], target: [0, 0.7, -0.4] },
  hotspots: [[HX, 2.6, HZ], [-1.5, 1.3, 2.5]],
};
