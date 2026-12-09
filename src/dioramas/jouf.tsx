import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm } from '../three/random';
import { najdiBlock, taperedTower, wall } from '../three/architecture';
import { olive, rock } from '../three/nature';

/** Al-Jouf — Marid castle: stone foundations beneath tall mud walls on a mound, surrounded by olive groves. */
const CX = -0.3, CZ = -0.7;
const height = (x: number, z: number) => {
  const mound = Math.min(0.72, 0.95 * Math.exp(-(Math.pow(x - CX, 2) / 2.2 + Math.pow(z - CZ, 2) / 1.7)));
  return mound + (fbm(x * 1.4, z * 1.4) - 0.5) * 0.09;
};
const soil = hex('#c7a57c'), grove = hex('#9a8a5c');

export const jouf: DioramaDef = {
  seed: 51,
  size: 8,
  height,
  color: (x, z, h, s) => {
    let c = mix(soil, hex('#b38e63'), fbm(x * 2.5, z * 2.5));
    if (z > 1.1 || Math.abs(x) > 2.4) c = mix(c, grove, 0.45);
    return mix(c, hex('#8c7255'), s * 1.2);
  },
  strata: ['#a98a64', '#c0a077', '#8e7151'],
  build: (b, g) => {
    const r = b.r;
    const top = 0.68;
    // oval enclosure: dry-stone base course, mud wall above
    const pts: [number, number][] = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; pts.push([CX + Math.cos(a) * 1.25, CZ + Math.sin(a) * 0.85]); }
    for (let i = 0; i < pts.length; i++) {
      const [x1, z1] = pts[i], [x2, z2] = pts[(i + 1) % pts.length];
      wall(b, x1, z1, x2, z2, () => top - 0.05, 0.22, 'stoneOchre', false);
      wall(b, x1, z1, x2, z2, () => top + 0.17, 0.32, 'mud', true);
      taperedTower(b, x1, top - 0.02, z1, 0.3, 0.95, 'stoneOchre', { round: true });
    }
    // main keep
    taperedTower(b, CX + 0.35, top, CZ - 0.2, 0.5, 1.55, 'mud');
    taperedTower(b, CX + 0.35, top, CZ - 0.2, 0.56, 0.5, 'stoneOchre');
    najdiBlock(b, CX - 0.35, top, CZ + 0.1, 0, 0.5, 0.4, 0.38, { mat: 'mud' });
    // foundation boulders around the mound
    for (let i = 0; i < 34; i++) { const a = r.range(0, 6.28); const x = CX + Math.cos(a) * r.range(1.5, 1.9), z = CZ + Math.sin(a) * r.range(1.1, 1.45); rock(b, x, g(x, z) - 0.06, z, r.range(0.14, 0.28), 'stoneOchre'); }
    // olive groves in rows
    for (let x = -3.6; x <= 3.6; x += 0.62) for (let z = -3.6; z <= 3.6; z += 0.62) {
      const dx = (x - CX) / 2.2, dz = (z - CZ) / 1.75;
      if (dx * dx + dz * dz < 1) continue;
      if (r.chance(0.08)) continue;
      olive(b, x + r.range(-0.05, 0.05), g(x, z), z + r.range(-0.05, 0.05), r.range(0.42, 0.58));
    }
  },
  sun: { pos: [6, 9, 5], color: '#ffeacc', intensity: 2.5 },
  sky: '#fbf3e6',
  groundLight: '#9a8a62',
  camera: { pos: [8.2, 7.4, 10.2], target: [0, 0.5, -0.3] },
  hotspots: [[CX + 0.35, 2.4, CZ - 0.2], [CX, 0.8, CZ + 1.3]],
};
