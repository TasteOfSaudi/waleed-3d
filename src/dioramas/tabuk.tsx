import type { DioramaDef } from './types';
import { hex, mix } from './types';
import { fbm, smooth } from '../three/random';
import { palm, rock, shrub } from '../three/nature';

/** Tabuk — Wadi Al-Disah: a sandstone canyon with towering wind-carved pillars over a palm-lined stream. */
const height = (x: number, z: number) => {
  const wiggle = Math.sin(z * 0.8) * 0.35;
  const ax = Math.abs(x - wiggle);
  const cliff = smooth(1.45, 2.05, ax + (fbm(x, z * 1.5) - 0.5) * 0.6) * (2.1 + fbm(x * 0.6 + 5, z * 0.6) * 1.3);
  const terrace = Math.floor(cliff / 0.45) * 0.45 + smooth(0.75, 1, (cliff / 0.45) % 1) * 0.45;
  const stream = -0.07 * Math.exp(-Math.pow(x - wiggle, 2) / 0.03);
  return terrace + stream + (fbm(x * 2.5, z * 2.5) - 0.5) * 0.05;
};
const bands = ['#c2734a', '#d79560', '#b05f3d', '#e2ac78', '#a85a3a'].map(hex);
const floorC = hex('#d6a877'), green = hex('#6e7d3b');

export const tabuk: DioramaDef = {
  seed: 71,
  size: 8,
  height,
  color: (x, z, h, s) => {
    const wig = Math.sin(z * 0.8) * 0.35;
    if (h < 0.15) return mix(floorC, green, smooth(0.5, 0.1, Math.abs(x - wig)) * 0.8);
    const k = Math.floor((h + fbm(x * 2, z * 2) * 0.2) * 6) % bands.length;
    return mix(bands[k], hex('#8e4a30'), s * 0.3);
  },
  strata: ['#b8663f', '#d08a57', '#a5583a', '#c98055'],
  water: { level: -0.04, x: 0, z: 0, w: 0.36, d: 8, color: '#5aa7a2' },
  build: (b, g) => {
    const r = b.r;
    // free-standing sandstone pillars (hoodoos) built from stacked, eroded blocks
    const pillars: [number, number, number][] = [[0.85, -1.4, 2.3], [-0.8, -2.6, 2.0], [0.95, 1.2, 1.7], [-0.75, 0.1, 1.5], [0.6, -3.2, 2.5]];
    for (const [px, pz, ph] of pillars) {
      const y0 = g(px, pz) - 0.1, n = Math.round(ph / 0.16);
      for (let i = 0; i < n; i++) {
        const t = i / n;
        const w = 0.5 * (1 - 0.35 * Math.sin(t * Math.PI * 0.9)) * (t > 0.85 ? 1.15 : 1) + r.range(-0.04, 0.04);
        b.add('rboxSoft', 'sandstone', [px + r.range(-0.02, 0.02), y0 + i * 0.16 + 0.08, pz], [w, 0.17, w * r.range(0.8, 1)], [0, r() * 6, 0], [0.92, 1.05, 0.86][i % 3]);
      }
    }
    // palms and reeds along the stream
    for (let i = 0; i < 46; i++) {
      const z = r.range(-3.7, 3.7), side = r.chance(0.5) ? 1 : -1, x = Math.sin(z * 0.8) * 0.35 + side * r.range(0.28, 0.75);
      palm(b, x, g(x, z) - 0.02, z, r.range(0.8, 1.25));
    }
    for (let i = 0; i < 120; i++) {
      const z = r.range(-3.8, 3.8), x = Math.sin(z * 0.8) * 0.35 + r.range(-0.9, 0.9);
      shrub(b, x, g(x, z), z, r.range(0.06, 0.12), r.chance(0.6) ? 'leaf' : 'leafDark');
    }
    for (let i = 0; i < 50; i++) { const z = r.range(-3.8, 3.8), x = Math.sin(z * 0.8) * 0.35 + r.range(-1.2, 1.2); rock(b, x, g(x, z) - 0.04, z, r.range(0.08, 0.22), 'sandstone'); }
  },
  sun: { pos: [5, 9, 6], color: '#ffe2c0', intensity: 2.6 },
  sky: '#fff0dd',
  groundLight: '#b97a52',
  camera: { pos: [1.2, 8.6, 10.6], target: [0, 0.4, -0.4] },
  hotspots: [[0.85, 2.6, -1.4], [-0.5, 0.9, 2.2]],
};
