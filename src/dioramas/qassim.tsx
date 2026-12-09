import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm } from '../three/random';
import { najdiBlock, taperedTower, wall } from '../three/architecture';
import { palm, cropRows } from '../three/nature';

/** Qassim — heritage mud village with winding shaded lanes, a guest majlis and date-palm farms. */
const height = (x: number, z: number) => (fbm(x * 0.9, z * 0.9) - 0.5) * 0.12 + (fbm(x * 3, z * 3) - 0.5) * 0.03;
const sand = hex('#d4b483'), mud = hex('#bf9467'), farm = hex('#7f7a44');

export const qassim: DioramaDef = {
  seed: 31,
  size: 8,
  height,
  color: (x, z) => {
    let c = mix(sand, mud, fbm(x * 2, z * 2));
    if (x > 0.9 || z > 1.1) c = mix(c, farm, 0.55 + fbm(x * 4, z * 4) * 0.4);
    return c;
  },
  strata: ['#b8915f', '#caa473', '#a37e52'],
  build: (b, g) => {
    const r = b.r;
    // village: blocks along winding lanes
    for (let row = 0; row < 6; row++) {
      const z = -3.3 + row * 0.66;
      const shift = Math.sin(row * 1.7) * 0.22;
      for (let x = -3.3 + shift; x < 0.6; x += r.range(0.56, 0.7)) {
        if (r.chance(0.1)) continue;
        najdiBlock(b, x, g(x, z), z, 0, r.range(0.44, 0.58), r.range(0.42, 0.54), r.range(0.38, 0.7), { mat: r.chance(0.5) ? 'mudLight' : 'mud' });
      }
    }
    // mosque minaret (square, tapering)
    taperedTower(b, -1.6, g(-1.6, -1.1), -1.1, 0.28, 1.45, 'mudLight');
    wall(b, -3.6, 0.75, 0.7, 0.75, g, 0.26, 'mud');
    // outdoor majlis: low wall, benches and carpet
    const mx = -1.3, mz = 1.9, y = g(mx, mz);
    wall(b, mx - 0.8, mz - 0.45, mx + 0.8, mz - 0.45, g, 0.16, 'mudLight', false);
    wall(b, mx - 0.8, mz - 0.45, mx - 0.8, mz + 0.4, g, 0.16, 'mudLight', false);
    wall(b, mx + 0.8, mz - 0.45, mx + 0.8, mz + 0.4, g, 0.16, 'mudLight', false);
    b.slab('shutterRed', mx, y + 0.005, mz, 1.3, 0.012, 0.65, 'box', 0.8);
    for (const [bx, bz, w, d] of [[mx, mz - 0.33, 1.4, 0.16], [mx - 0.68, mz, 0.16, 0.6], [mx + 0.68, mz, 0.16, 0.6]] as const) b.slab('weave', bx, y, bz, w, 0.07, d, 'rboxSoft');
    b.add('cyl', 'gold', [mx, y + 0.06, mz], [0.06, 0.1, 0.06]);
    b.add('cone', 'gold', [mx, y + 0.14, mz], [0.05, 0.06, 0.05]);
    // palm farm in neat rows with irrigation furrows
    for (let x = 1.1; x < 3.8; x += 0.52) for (let z = -3.5; z < 1.0; z += 0.55) palm(b, x + r.range(-0.06, 0.06), g(x, z) - 0.02, z, r.range(1.0, 1.4), { lean: r.range(-0.05, 0.05) });
    cropRows(b, 1.1, 1.5, 2.6, 2.2, g);
    for (let x = -3.6; x < 3.8; x += 0.7) palm(b, x, g(x, 3.6) - 0.02, 3.6, r.range(0.7, 0.95));
    cropRows(b, -0.4, 1.2, 1.3, 1.3, g);
  },
  sun: { pos: [5, 9, 6], color: '#ffeacd', intensity: 2.5 },
  sky: '#fff3df',
  groundLight: '#a88c62',
  camera: { pos: [8.2, 7.2, 10.4], target: [0, 0.3, 0] },
  hotspots: [[-2.2, 1.1, -1.4], [-1.3, 0.6, 1.9]],
};
