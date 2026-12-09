import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { asirTower } from '../three/architecture';
import { mountainTree, rock, shrub } from '../three/nature';

const STEP = 0.3;
function height(x: number, z: number) {
  const t = smooth(2.3, -2.7, z);
  const slope = t * 1.15 + (fbm(x * 0.6 + 3, z * 0.6) - 0.5) * 0.25 * t;
  const f = slope / STEP, k = Math.floor(f);
  const stepped = (k + smooth(0.78, 1, f - k)) * STEP;
  const ridge = smooth(-1.4, -3.9, z) * (1.5 + fbm(x * 0.45 + 7, z * 0.45) * 2.2);
  const sides = smooth(2.4, 3.9, Math.abs(x)) * (0.6 + fbm(x * 0.7, z * 0.7 + 4) * 1.5) * smooth(3.2, 0, z);
  const plaza = z > 2.35 ? 0 : 1;
  return stepped * plaza + ridge + sides + (fbm(x * 2.2, z * 2.2) - 0.5) * 0.05;
}

const grass = hex('#6a8a3e'), grassDark = hex('#3d5c2b'), rockC = hex('#6f6456'), riser = hex('#8c8579'), paving = hex('#9d968a'), soil = hex('#7c6a4d');

export const asir: DioramaDef = {
  seed: 11,
  size: 8,
  height,
  color: (x, z, h, s) => {
    if (z > 2.35) return mix(paving, soil, fbm(x * 3, z * 3) * 0.4);
    let c = mix(grass, grassDark, fbm(x * 1.3, z * 1.3) * 1.3 + h * 0.05);
    // terrace risers read as dry-stone walls; mountain crags as weathered granite
    const village = z > -1.9 && Math.abs(x) < 3.2;
    c = mix(c, village ? riser : rockC, smooth(village ? 0.3 : 0.38, village ? 0.5 : 0.62, s));
    return c;
  },
  strata: ['#6b5a45', '#7d6a52', '#5c4b39', '#6f5d48'],
  build: (b, ground) => {
    const r = b.r;
    // dense tower-house cluster on the terraces
    const spots: [number, number, number, number, number][] = [];
    for (let row = 0; row < 5; row++) {
      const z = 1.75 - row * 0.78;
      const n = 6 - (row > 2 ? 1 : 0);
      for (let i = 0; i < n; i++) {
        const x = -2.4 + i * (4.8 / (n - 1)) + r.range(-0.22, 0.22) + (row % 2) * 0.3;
        if (Math.abs(x) > 2.6) continue;
        const w = r.range(0.42, 0.8), d = r.range(0.42, 0.66);
        const floors = Math.round(r.range(2.6, 6.8) - row * 0.35);
        spots.push([x, z + r.range(-0.12, 0.12), w, d, Math.max(3, floors)]);
      }
    }
    spots.forEach(([x, z, w, d, fl], i) => {
      const g = Math.min(ground(x - w / 2, z + d / 2), ground(x + w / 2, z + d / 2), ground(x, z));
      asirTower(b, x, g, z, r.range(-0.18, 0.18), w, d, fl, i);
      // lower annex leaning on some towers, as in the clustered village
      if (r.chance(0.45)) asirTower(b, x + (w / 2 + 0.17) * (r.chance(0.5) ? 1 : -1), g, z + 0.05, 0, 0.34, d * 0.8, Math.max(2, fl - 2), i + 3);
    });
    // plaza stone steps (amphitheatre in front of the village)
    for (let k = 0; k < 4; k++) b.slab('stoneGrey', -2.2, ground(-2.2, 3.3) - 0.2 + k * 0.08, 3.5 - k * 0.22, 2.6 - k * 0.15, 0.2, 0.22, 'rbox', 0.95);
    // juniper woodland on the mountain, shrubs on terraces
    for (let i = 0; i < 420; i++) {
      const x = r.range(-3.85, 3.85), z = r.range(-3.85, 1.2);
      const h = ground(x, z);
      const nearVillage = Math.abs(x) < 2.8 && z > -1.7;
      if (nearVillage && r.chance(0.85)) continue;
      if (h > 0.9 || !nearVillage) mountainTree(b, x, h - 0.02, z, r.range(0.28, 0.48), r.chance(0.7) ? 'leafJuniper' : 'leafDark');
    }
    for (let i = 0; i < 160; i++) {
      const x = r.range(-3.8, 3.8), z = r.range(-2, 2.2);
      shrub(b, x, ground(x, z), z, r.range(0.08, 0.16), r.chance(0.5) ? 'leaf' : 'leafDark');
    }
    for (let i = 0; i < 40; i++) {
      const x = r.range(-3.8, 3.8), z = r.range(-3.8, 3.8);
      rock(b, x, ground(x, z) - 0.05, z, r.range(0.12, 0.3), 'rockDark');
    }
  },
  mist: true,
  sun: { pos: [6, 9, 5], color: '#fff0d8', intensity: 2.4 },
  sky: '#f4f7ff',
  groundLight: '#7d8f63',
  camera: { pos: [9.4, 7.6, 12.4], target: [0, 0.7, 0] },
  hotspots: [[-1.9, 2.2, 0.9], [2.6, 3.4, -3.2]],
};
