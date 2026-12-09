import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { rock } from '../three/nature';
import { arcade, minaret, umbrella } from './parts';

/**
 * Madinah — Al-Masjid an-Nabawi with the Green Dome, modelled respectfully, with no markers or
 * interactive elements on the mosque. Simplified massing: ten minarets, roof domes, the Green Dome
 * over the south-east of the original mosque, and the shade umbrellas of the surrounding plazas.
 */
const height = (x: number, z: number) => {
  const uhud = smooth(-3.0, -3.9, z) * (0.9 + fbm(x * 0.6, z * 0.6) * 1.8);
  return uhud + (fbm(x * 5, z * 5) - 0.5) * 0.004;
};
const marble = hex('#f3efe7'), line = hex('#d8d0c2'), mtn = hex('#5e4f45');

export const madinah: DioramaDef = {
  seed: 91,
  size: 8,
  height,
  color: (x, z, h) => {
    const grid = Math.abs(Math.sin(x * 7)) < 0.06 || Math.abs(Math.sin(z * 7)) < 0.06;
    return mix(grid ? mix(marble, line, 0.7) : marble, mtn, smooth(0.06, 0.4, h));
  },
  strata: ['#857464', '#9d8b78', '#6f5f51'],
  build: (b, g) => {
    const r = b.r;
    const X = 1.9, Z0 = -1.75, Z1 = 1.1, H = 0.44, cz = (Z0 + Z1) / 2;
    // prayer hall with arcaded façades on all sides
    b.slab('marble', 0, -0.2, cz, X * 2, H + 0.2, Z1 - Z0, 'box', 0.97);
    const d = 0.05;
    arcade(b, -X - d, Z1 + d, X + d, Z1 + d, 0, H, 'marble', { depth: 0.04 });
    arcade(b, X + d, Z0 - d, X + d, Z1 + d, 0, H, 'marble', { depth: 0.04 });
    arcade(b, -X - d, Z0 - d, -X - d, Z1 + d, 0, H, 'marble', { depth: 0.04 });
    arcade(b, -X - d, Z0 - d, X + d, Z0 - d, 0, H, 'marble', { depth: 0.04 });
    b.slab('marbleGrey', 0, H, cz, X * 2 + 0.12, 0.035, Z1 - Z0 + 0.12);
    // grid of roof domes
    for (let x = -1.65; x <= 1.66; x += 0.33) for (let z = Z0 + 0.25; z <= Z1 - 0.2; z += 0.33) {
      if (Math.hypot(x - 0.55, z - 0.62) < 0.42) continue;
      b.slab('marbleGrey', x, H + 0.03, z, 0.22, 0.03, 0.22);
      b.add('dome', 'domeSilver', [x, H + 0.06, z], [0.2, 0.16, 0.2], [0, 0, 0], r.range(0.95, 1.02));
    }
    // the Green Dome on its drum, with finial
    const gx = 0.55, gz = 0.62, gy = H + 0.03;
    b.add('cyl', 'marble', [gx, gy + 0.04, gz], [0.56, 0.08, 0.56]);
    b.add('cyl', 'greenDome', [gx, gy + 0.17, gz], [0.46, 0.2, 0.46]);
    b.add('dome', 'greenDome', [gx, gy + 0.27, gz], [0.48, 0.62, 0.48]);
    b.add('sphere', 'gold', [gx, gy + 0.6, gz], [0.04, 0.04, 0.04]);
    b.add('cylLow', 'gold', [gx, gy + 0.65, gz], [0.012, 0.09, 0.012]);
    // ten minarets
    const mins: [number, number, number][] = [[-X, Z0, 2.0], [X, Z0, 2.0], [X, Z1, 2.0], [-X, Z1, 2.0], [-0.55, Z0, 1.8], [0.55, Z0, 1.8], [-X, cz, 1.8], [X, cz, 1.8], [-0.95, Z1, 1.55], [1.05, Z1, 1.55]];
    for (const [x, z, h] of mins) minaret(b, x, 0, z, h, 0.15);
    // plaza shade umbrellas
    for (let x = 2.35; x <= 3.45; x += 0.42) for (let z = -2.6; z <= 2.9; z += 0.42) { umbrella(b, x, 0, z, 0.3); umbrella(b, -x, 0, z, 0.3); }
    for (let x = -1.75; x <= 1.8; x += 0.44) for (let z = 1.6; z <= 3.3; z += 0.44) umbrella(b, x, 0, z, 0.3);
    // Mount Uhud beyond
    for (let i = 0; i < 24; i++) { const x = r.range(-3.8, 3.8), z = r.range(-3.85, -3.15); rock(b, x, g(x, z) - 0.08, z, r.range(0.12, 0.26), 'rockDark'); }
  },
  sun: { pos: [5, 10, 6], color: '#fff3e2', intensity: 2.5 },
  sky: '#fbf7ef',
  groundLight: '#d7cfbf',
  camera: { pos: [6.8, 6.6, 8.6], target: [0, 0.3, -0.2] },
  hotspots: [],
};
