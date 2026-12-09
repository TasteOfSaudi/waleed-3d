import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { rock } from '../three/nature';
import { arcade, minaret } from './parts';

/**
 * Makkah — Al-Masjid al-Haram and the Holy Kaaba, modelled respectfully and without any markers or
 * interactive elements on the sacred structures. Scale ≈ 0.026 units per metre around the Kaaba
 * (13.1 m high, ~12.9 × 11 m in plan); the surrounding buildings are simplified.
 */
const M = 0.026;
const KW = 11 * M, KD = 12.9 * M, KH = 13.1 * M;
const height = (x: number, z: number) => {
  const edge = smooth(3.05, 3.85, Math.max(Math.abs(x), Math.abs(z)));
  return edge * (0.7 + fbm(x * 0.7, z * 0.7) * 1.8) + (edge > 0 ? 0 : (fbm(x * 6, z * 6) - 0.5) * 0.004);
};
const marble = hex('#f4f1ea'), marbleLine = hex('#dcd6ca'), hills = hex('#6d5e52');

export const makkah: DioramaDef = {
  seed: 81,
  size: 8,
  height,
  color: (x, z, h) => {
    const rr = Math.hypot(x, z);
    let c = rr < 1.45 ? marble : mix(marble, marbleLine, (Math.abs(Math.sin(x * 9)) < 0.05 || Math.abs(Math.sin(z * 9)) < 0.05) ? 0.6 : 0.15);
    c = mix(c, hills, smooth(0.08, 0.5, h));
    return c;
  },
  strata: ['#8b7a6b', '#a39280', '#776656'],
  build: (b, g) => {
    const r = b.r;
    // the Kaaba: shadharwan base, kiswah, gold-embroidered hizam band, raised door, Black Stone frame
    b.slab('marbleGrey', 0, 0, 0, KW + 0.02, 0.012, KD + 0.02);
    b.slab('kiswah', 0, 0.01, 0, KW, KH, KD, 'box');
    b.slab('gold', 0, KH * 0.66, 0, KW + 0.004, 0.02, KD + 0.004, 'box', 0.9);
    b.slab('gold', KW / 2 + 0.002, 2.2 * M, KD * 0.22, 0.006, 3.1 * M, 1.9 * M, 'box');
    b.add('sphere', 'domeSilver', [KW / 2, 1.5 * M, KD / 2], [0.014, 0.018, 0.014]);
    // Hijr Ismail (al-Hatim): low semicircular marble wall on the north-west side
    const hz = -KD / 2;
    for (let i = 0; i <= 18; i++) {
      const a = 0.12 + (i / 18) * (Math.PI - 0.24);
      const x = Math.cos(a) * KW * 0.55, z = hz - Math.sin(a) * 8.4 * M;
      b.add('box', 'marble', [x, 0.018, z], [0.035, 1.3 * M, 0.022], [0, -a + Math.PI / 2, 0], 0.97);
    }
    // Maqam Ibrahim: small gilded enclosure facing the door
    b.add('cylLow', 'gold', [KW / 2 + 11 * M, 0.03, KD * 0.18], [0.035, 0.06, 0.035]);
    b.add('dome', 'gold', [KW / 2 + 11 * M, 0.06, KD * 0.18], [0.035, 0.03, 0.035]);
    // Ottoman portico with its many small domes around the mataf
    const ox = 1.55, oz = 1.75;
    const ring = (sx: number, sz: number, y: number, h: number, depth: number, dome?: 'marbleGrey') => {
      arcade(b, -sx, -sz, sx, -sz, y, h, 'marble', { dome, depth });
      arcade(b, sx, -sz, sx, sz, y, h, 'marble', { dome, depth });
      arcade(b, sx, sz, -sx, sz, y, h, 'marble', { dome, depth });
      arcade(b, -sx, sz, -sx, -sz, y, h, 'marble', { dome, depth });
    };
    ring(ox, oz, 0, 0.26, 0.2, 'marbleGrey');
    // later multi-storey arcaded buildings
    for (let k = 0; k < 3; k++) ring(2.35, 2.6, k * 0.34, 0.34 - k * 0.02, 0.5);
    b.slab('marbleGrey', 0, 1.0, -2.6, 4.75, 0.04, 0.52);
    b.slab('marbleGrey', 0, 1.0, 2.6, 4.75, 0.04, 0.52);
    b.slab('marbleGrey', -2.35, 1.0, 0, 0.52, 0.04, 5.25);
    b.slab('marbleGrey', 2.35, 1.0, 0, 0.52, 0.04, 5.25);
    // thirteen minarets
    const mins: [number, number][] = [[-2.35, -2.6], [2.35, -2.6], [2.35, 2.6], [-2.35, 2.6], [-0.38, -2.6], [0.38, -2.6], [-0.38, 2.6], [0.38, 2.6], [2.35, -0.4], [2.35, 0.4], [-2.35, -0.4], [-2.35, 0.4], [2.9, -3.05]];
    mins.forEach(([x, z], i) => minaret(b, x, i === 12 ? g(x, z) : 0, z, i < 4 ? 2.3 : 2.0, 0.17));
    // city and rocky mountains beyond
    for (let i = 0; i < 60; i++) {
      const x = r.range(-3.8, 3.8), z = r.range(-3.8, 3.8);
      if (Math.max(Math.abs(x), Math.abs(z)) < 3.15) continue;
      rock(b, x, g(x, z) - 0.08, z, r.range(0.2, 0.45), 'rockDark');
    }
    for (let i = 0; i < 40; i++) {
      const x = r.range(-3.7, 3.7), z = r.range(-3.7, 3.7);
      if (Math.max(Math.abs(x), Math.abs(z)) < 3.0) continue;
      b.slab(r.chance(0.6) ? 'stoneLight' : 'marble', x, g(x, z) - 0.2, z, r.range(0.25, 0.42), r.range(0.4, 0.9), r.range(0.25, 0.42), 'box', r.range(0.85, 1));
    }
  },
  sun: { pos: [5, 10, 6], color: '#fff3e2', intensity: 2.5 },
  sky: '#fbf7ef',
  groundLight: '#d9d1c2',
  camera: { pos: [6.0, 6.4, 7.6], target: [0, 0.3, 0] },
  hotspots: [],
};
