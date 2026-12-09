import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { palm, rock } from '../three/nature';

/** Eastern Province — Al-Ahsa oasis: Jabal Al-Qarah's eroded limestone mesa and caves beside a sea of date palms and a spring. */
const qarah = (x: number, z: number) => {
  const edge = x + 0.9 + (fbm(x * 1.2, z * 1.2) - 0.5) * 1.1 + Math.sin(z * 2.2) * 0.25;
  return smooth(0.15, -0.45, edge);
};
const SX = 1.7, SZ = 2.5;
const height = (x: number, z: number) => {
  const q = qarah(x, z);
  const top = 1.55 + (fbm(x * 1.5, z * 1.5) - 0.5) * 0.25;
  const fissure = 0.45 * Math.exp(-Math.pow(z - 0.1 - Math.sin(x * 3) * 0.1, 2) / 0.01) * q;
  const spring = -0.25 * Math.exp(-(Math.pow(x - SX, 2) / 0.35 + Math.pow(z - SZ, 2) / 0.15));
  return q * top - fissure + spring + (fbm(x * 3, z * 3) - 0.5) * 0.04;
};
const lime = hex('#e0c9a0'), limeDark = hex('#b8996f'), oasis = hex('#6d7a3a'), soil = hex('#b8a072');

export const eastern: DioramaDef = {
  seed: 131,
  size: 8,
  height,
  color: (x, z, h, s) => {
    const q = qarah(x, z);
    if (q > 0.2) {
      const band = Math.sin(h * 22 + fbm(x * 2, z * 2) * 3) * 0.5 + 0.5;
      return mix(mix(lime, limeDark, band * 0.6), hex('#9c7c55'), smooth(0.4, 0.8, s) * 0.5);
    }
    return mix(soil, oasis, 0.55 + fbm(x * 3, z * 3) * 0.4);
  },
  strata: ['#c8ad82', '#dcc49a', '#b0946a'],
  water: { level: -0.1, x: SX, z: SZ, w: 1.4, d: 0.9, color: '#3fa7a8' },
  build: (b, g) => {
    const r = b.r;
    // eroded limestone towers along the mesa rim
    for (let i = 0; i < 45; i++) {
      const z = r.range(-3.7, 3.7), x = -0.9 - r.range(0.0, 0.6) - Math.sin(z * 2.2) * 0.25;
      if (qarah(x, z) < 0.3) continue;
      const h = g(x, z);
      for (let k = 0; k < 4; k++) b.add('rboxSoft', 'rockPale', [x, h - 0.6 + k * 0.32, z], [r.range(0.22, 0.38), 0.34, r.range(0.22, 0.38)], [0, r() * 6, 0], 0.9 + (k % 2) * 0.08);
    }
    // cave mouths at the foot of the cliffs
    for (let i = 0; i < 7; i++) {
      const z = -3 + i * 0.95, x = -0.55 - Math.sin(z * 2.2) * 0.25;
      b.add('arch', 'opening', [x, g(x + 0.2, z) - 0.02, z], [0.22, 0.28, 0.14], [0, Math.PI / 2, 0]);
    }
    // the sea of palms
    for (let x = -0.3; x <= 3.7; x += 0.52) for (let z = -3.7; z <= 3.7; z += 0.5) {
      if (Math.hypot((x - SX) / 0.9, (z - SZ) / 0.6) < 1.1) continue;
      if (r.chance(0.08)) continue;
      const px = x + r.range(-0.14, 0.14), pz = z + r.range(-0.14, 0.14);
      if (qarah(px, pz) > 0.1) continue;
      palm(b, px, g(px, pz) - 0.02, pz, r.range(0.85, 1.3));
    }
    for (let i = 0; i < 40; i++) { const x = r.range(-3.8, -0.8), z = r.range(-3.8, 3.8); if (qarah(x, z) < 0.6) continue; rock(b, x, g(x, z) - 0.05, z, r.range(0.1, 0.25), 'rockPale'); }
  },
  sun: { pos: [6, 9, 5], color: '#ffe8c6', intensity: 2.6 },
  sky: '#fff4e3',
  groundLight: '#a4915f',
  camera: { pos: [8.4, 7.2, 10.4], target: [0, 0.5, 0] },
  hotspots: [[-2.4, 2.0, 0.2], [1.4, 1.6, -1.4]],
};
