import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { palm, mountainTree } from '../three/nature';
import { coastalHouse, dhow } from './parts';

/** Jazan — Farasan Islands: white coral-stone houses with carved plaster (Al-Rifai house), blue windows, mangroves and a turquoise sea. */
const shore = (x: number) => 1.0 + Math.sin(x * 0.9) * 0.35;
const height = (x: number, z: number) => {
  const land = smooth(shore(x) + 0.55, shore(x) - 0.4, z);
  return -0.28 + land * (0.42 + (fbm(x * 1.2, z * 1.2) - 0.5) * 0.12) + (fbm(x * 5, z * 5) - 0.5) * 0.015;
};
const sand = hex('#efdcb4'), wet = hex('#cdb48a'), seabed = hex('#9fd1c5');

export const jazan: DioramaDef = {
  seed: 111,
  size: 8,
  height,
  color: (x, z, h) => {
    if (h < -0.05) return mix(seabed, hex('#6fb6b0'), smooth(-0.05, -0.26, h));
    return mix(mix(sand, hex('#e2c99c'), fbm(x * 3, z * 3)), wet, smooth(0.08, -0.04, h));
  },
  strata: ['#d1b88c', '#e3cfa6', '#bfa47a'],
  water: { level: -0.04, color: '#2fb3b5' },
  build: (b, g) => {
    const r = b.r;
    // Al-Rifai house: larger, richly carved
    coastalHouse(b, -0.6, g(-0.6, -0.8), -0.8, 0, 1.25, 0.8, 0.62, true);
    // neighbourhood of coral-stone houses
    for (let x = -3.2; x <= 3.2; x += 0.78) for (let z = -3.3; z <= 0.1; z += 0.72) {
      if (Math.abs(x + 0.6) < 0.95 && Math.abs(z + 0.8) < 0.65) continue;
      if (z > shore(x) - 0.7 || r.chance(0.15)) continue;
      const px = x + r.range(-0.07, 0.07), pz = z + r.range(-0.06, 0.06);
      coastalHouse(b, px, g(px, pz), pz, r.range(-0.05, 0.05), r.range(0.46, 0.62), r.range(0.42, 0.54), r.range(0.34, 0.6));
    }
    for (let i = 0; i < 24; i++) { const x = r.range(-3.7, 3.7), z = r.range(-3.7, shore(x) - 0.5); palm(b, x, g(x, z), z, r.range(0.85, 1.25)); }
    // mangroves at the waterline (stilt roots + dense canopy)
    for (let i = 0; i < 46; i++) {
      const x = r.range(-3.8, 3.8), z = shore(x) + r.range(0.05, 0.45);
      const y = -0.06;
      for (let k = 0; k < 4; k++) b.add('cylLow', 'woodDark', [x + Math.cos(k * 1.6) * 0.05, y + 0.06, z + Math.sin(k * 1.6) * 0.05], [0.015, 0.14, 0.015], [Math.sin(k * 1.6) * 0.4, 0, -Math.cos(k * 1.6) * 0.4]);
      mountainTree(b, x, y + 0.02, z, r.range(0.2, 0.3), 'leafDark');
    }
    // traditional dhows on the water
    dhow(b, 1.6, -0.02, 2.6, 0.4, 1.0);
    dhow(b, -1.9, -0.02, 3.0, -0.3, 0.8);
    dhow(b, 0.2, -0.02, 3.3, 1.2, 0.7);
  },
  sun: { pos: [6, 9, 6], color: '#fff3dd', intensity: 2.7 },
  sky: '#f2fbff',
  groundLight: '#b9cfc4',
  camera: { pos: [7.4, 6.8, 10.2], target: [0, 0.1, 0] },
  hotspots: [[-0.6, 1.0, -0.4], [1.0, 0.8, 0.05]],
};
