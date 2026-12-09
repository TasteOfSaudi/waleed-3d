import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { najdiBlock, taperedTower, wall } from '../three/architecture';
import { palm, rock, shrub } from '../three/nature';

/** Hail — A'arif fort crowning a hill in the town, with the granite ranges of Aja behind. */
const FX = 0.6, FZ = -0.1;
const height = (x: number, z: number) => {
  const hill = Math.min(1.1, 1.45 * Math.exp(-(Math.pow(x - FX, 2) + Math.pow(z - FZ, 2)) / 1.1));
  const mtn = smooth(-1.7, -3.5, z) * (1.1 + fbm(x * 0.55 + 2, z * 0.55) * 1.7);
  return hill + mtn + (fbm(x * 2.2, z * 2.2) - 0.5) * 0.1;
};
const sand = hex('#cfa978'), granite = hex('#8c5a43'), graniteDark = hex('#6a4334');

export const hail: DioramaDef = {
  seed: 41,
  size: 8,
  height,
  color: (x, z, h, s) => {
    let c = mix(sand, hex('#b98d5e'), fbm(x * 2, z * 2));
    c = mix(c, mix(granite, graniteDark, fbm(x * 3, z * 3)), smooth(0.25, 0.55, s) * 0.8 + smooth(1.2, 2.2, h) * 0.6);
    return c;
  },
  strata: ['#9a6a4b', '#b4825b', '#7f573e'],
  build: (b, g) => {
    const r = b.r;
    const top = g(FX, FZ);
    const hw = 0.62;
    const flat = () => top - 0.02;
    wall(b, FX - hw, FZ - hw, FX + hw, FZ - hw, flat, 0.36);
    wall(b, FX + hw, FZ - hw, FX + hw, FZ + hw, flat, 0.36);
    wall(b, FX + hw, FZ + hw, FX - hw, FZ + hw, flat, 0.36);
    wall(b, FX - hw, FZ + hw, FX - hw, FZ - hw, flat, 0.36);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) taperedTower(b, FX + sx * hw, top, FZ + sz * hw, 0.3, 0.85, 'mud', { round: true });
    taperedTower(b, FX + 0.15, top, FZ - 0.15, 0.42, 1.35);
    najdiBlock(b, FX - 0.25, top, FZ + 0.2, 0, 0.42, 0.36, 0.42);
    // town at the foot of the hill
    for (let i = 0; i < 40; i++) {
      const a = r.range(0, Math.PI * 2), d = r.range(1.65, 3.2);
      const x = FX + Math.cos(a) * d, z = FZ + Math.sin(a) * d * 0.9;
      if (z < -1.5 || Math.abs(x) > 3.5 || z > 3.5) continue;
      najdiBlock(b, x, g(x, z), z, 0, r.range(0.42, 0.6), r.range(0.4, 0.52), r.range(0.36, 0.6));
    }
    for (let i = 0; i < 26; i++) { const x = r.range(-3.6, -1.3), z = r.range(1.4, 3.6); palm(b, x, g(x, z), z, r.range(0.9, 1.25)); }
    // granite boulders on the mountain flanks and the fort hill
    for (let i = 0; i < 80; i++) {
      const x = r.range(-3.8, 3.8), z = r.range(-3.8, -1.2);
      rock(b, x, g(x, z) - 0.06, z, r.range(0.12, 0.32), r.chance(0.5) ? 'rock' : 'rockDark');
    }
    for (let i = 0; i < 26; i++) { const a = r.range(0, 6.28), d = r.range(0.85, 1.3); const x = FX + Math.cos(a) * d, z = FZ + Math.sin(a) * d; rock(b, x, g(x, z) - 0.05, z, r.range(0.12, 0.28), 'rockDark'); }
    for (let i = 0; i < 50; i++) { const x = r.range(-3.8, 3.8), z = r.range(-1.5, 3.8); shrub(b, x, g(x, z), z, r.range(0.05, 0.1), 'shrubDry'); }
  },
  sun: { pos: [7, 8, 3], color: '#ffe2bd', intensity: 2.6 },
  sky: '#fff1dc',
  groundLight: '#9c7553',
  camera: { pos: [8.4, 7.2, 10.4], target: [0, 0.8, -0.2] },
  hotspots: [[FX, 2.55, FZ], [-2.4, 2.6, -3.0]],
};
