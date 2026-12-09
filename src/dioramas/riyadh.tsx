import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { najdiBlock, taperedTower, wall } from '../three/architecture';
import { palm, cropRows, shrub } from '../three/nature';

/** Riyadh — At-Turaif, Diriyah: Najdi mud-brick district on a plateau above the palm groves of Wadi Hanifa. */
const height = (x: number, z: number) => {
  const plateau = 0.62 * smooth(1.85, 1.15, z + (fbm(x * 0.8, 3) - 0.5) * 0.4);
  const wadi = -0.06 * Math.exp(-Math.pow(z - 2.8, 2) / 0.15);
  return plateau + wadi + (fbm(x * 1.6, z * 1.6) - 0.5) * 0.07;
};
const mudC = hex('#c9a173'), dust = hex('#b48a5c'), wadiC = hex('#8f8a55'), green = hex('#6f7f3f');

export const riyadh: DioramaDef = {
  seed: 21,
  size: 8,
  height,
  color: (x, z, h, s) => {
    let c = mix(mudC, dust, fbm(x * 2, z * 2) * 1.2);
    c = mix(c, hex('#8a6a48'), smooth(0.25, 0.6, s));
    if (z > 1.6) c = mix(c, mix(wadiC, green, fbm(x * 3, z * 3)), smooth(1.6, 2.2, z));
    return c;
  },
  strata: ['#a57d55', '#bd9465', '#8e6a47', '#b18a5f'],
  build: (b, g) => {
    const r = b.r;
    // Salwa palace complex
    najdiBlock(b, -0.6, g(-0.6, -1.4), -1.4, 0, 1.5, 1.1, 1.25);
    najdiBlock(b, 0.55, g(0.55, -1.6), -1.6, 0, 0.7, 0.8, 1.0);
    taperedTower(b, -1.45, g(-1.45, -0.9), -0.9, 0.36, 1.55);
    taperedTower(b, 0.95, g(0.95, -2.05), -2.05, 0.3, 1.35);
    // dense houses separated by narrow lanes
    for (let x = -3.2; x <= 3.2; x += 0.72) for (let z = -3.2; z <= 0.55; z += 0.66) {
      if (Math.abs(x + 0.2) < 1.4 && z > -2.2 && z < -0.6) continue;
      if (r.chance(0.12)) continue;
      const px = x + r.range(-0.07, 0.07), pz = z + r.range(-0.06, 0.06);
      najdiBlock(b, px, g(px, pz), pz, 0, r.range(0.5, 0.66), r.range(0.46, 0.58), r.range(0.42, 0.82), { mat: r.chance(0.3) ? 'mudLight' : 'mud' });
    }
    // fortification wall along the plateau edge with watch towers
    wall(b, -3.6, 1.0, 3.6, 1.0, g, 0.34);
    for (const x of [-3.4, -1.2, 1.1, 3.4]) taperedTower(b, x, g(x, 1), 1.0, 0.34, 1.05, 'mud', { round: true });
    // Wadi Hanifa palm groves and fields
    for (let i = 0; i < 48; i++) {
      const x = r.range(-3.7, 3.7), z = r.range(1.85, 3.75);
      palm(b, x, g(x, z) - 0.02, z, r.range(0.8, 1.15));
    }
    cropRows(b, -3.5, 2.05, 1.4, 1.2, g);
    cropRows(b, 1.6, 2.5, 1.5, 1.0, g);
    for (let i = 0; i < 60; i++) { const x = r.range(-3.8, 3.8), z = r.range(1.6, 3.8); shrub(b, x, g(x, z), z, r.range(0.07, 0.13), 'leafDark'); }
  },
  sun: { pos: [6, 9, 4], color: '#ffe8c8', intensity: 2.6 },
  sky: '#fff4e2',
  groundLight: '#a1825c',
  camera: { pos: [8.6, 7.4, 10.6], target: [0, 0.6, 0] },
  hotspots: [[-0.6, 1.7, -1.4], [-1.8, 1.4, 2.7]],
};
