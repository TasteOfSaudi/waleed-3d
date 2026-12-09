import type { Builder } from './builder';
import type { MatKey } from './materials';

/** Date palm: segmented, gently curved trunk with leaf-base rings, a crown of real fronds, dry skirt and date clusters. */
export function palm(b: Builder, x: number, y: number, z: number, h = 1.6, opts: { dates?: boolean; lean?: number } = {}) {
  const r = b.r;
  const lean = opts.lean ?? r.range(-0.12, 0.12);
  const dir = r.range(0, Math.PI * 2);
  const segs = 7;
  let px = 0, pz = 0;
  b.push(x, y, z, dir);
  for (let i = 0; i < segs; i++) {
    const t = i / segs;
    const sh = h / segs;
    const off = lean * t * t * h;
    const rad = 0.07 - t * 0.018;
    b.add('taper', 'bark', [off, sh * (i + 0.5), 0], [rad * 2, sh * 1.02, rad * 2], [0, 0, -lean * t * 1.4], r.range(0.9, 1.05));
    px = off; pz = 0;
  }
  const top = h;
  // crown
  const n = 15;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + r.range(-0.15, 0.15);
    const pitch = r.range(-0.55, 0.35) - (i % 3 === 0 ? 0.35 : 0);
    const len = r.range(0.75, 1.0) * h * 0.5;
    b.push(px, top, pz, a, 1, 0, pitch);
    b.add('frond', 'frond', [0, 0, 0], [len, len * 0.9, len * 0.9], [0, 0, 0], r.range(0.85, 1.1));
    b.pop();
  }
  // dry hanging fronds under the crown
  for (let i = 0; i < 6; i++) {
    const a = r.range(0, Math.PI * 2);
    b.push(px, top - 0.05, pz, a, 1, 0, -1.25);
    b.add('frond', 'frondDry', [0, 0, 0], [h * 0.3, h * 0.25, h * 0.25], [0, 0, 0], r.range(0.8, 1.05));
    b.pop();
  }
  b.add('sphere', 'bark', [px, top, pz], [0.2, 0.16, 0.2]);
  if (opts.dates ?? r.chance(0.5)) {
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + 0.4;
      b.add('blobLow', 'dates', [px + Math.cos(a) * 0.14, top - 0.14, pz + Math.sin(a) * 0.14], [0.09, 0.16, 0.09], [0, 0, 0], r.range(0.85, 1.1));
    }
  }
  b.pop();
}

/** Olive tree: twisted multi-stem trunk with clustered silvery canopy. */
export function olive(b: Builder, x: number, y: number, z: number, s = 0.6) {
  const r = b.r;
  b.push(x, y, z, r.range(0, 6.28), s);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * 6.28 + r.range(0, 1);
    b.add('taper', 'woodDark', [Math.cos(a) * 0.08, 0.35, Math.sin(a) * 0.08], [0.09, 0.75, 0.09], [Math.sin(a) * 0.35, 0, Math.cos(a) * 0.35]);
  }
  for (let i = 0; i < 7; i++) {
    const a = r.range(0, 6.28), d = r.range(0.05, 0.4);
    b.add('blob', 'leafOlive', [Math.cos(a) * d, r.range(0.75, 1.05), Math.sin(a) * d], [r.range(0.35, 0.5), r.range(0.28, 0.38), r.range(0.35, 0.5)], [0, r() * 6, 0], r.range(0.85, 1.1));
  }
  b.pop();
}

/** Juniper / acacia style mountain tree. */
export function mountainTree(b: Builder, x: number, y: number, z: number, s = 0.5, m: MatKey = 'leafJuniper') {
  const r = b.r;
  b.push(x, y, z, r.range(0, 6.28), s);
  b.add('taper', 'woodDark', [0, 0.3, 0], [0.08, 0.6, 0.08]);
  for (let i = 0; i < 5; i++) b.add('blob', m, [r.range(-0.2, 0.2), r.range(0.55, 0.95), r.range(-0.2, 0.2)], [r.range(0.35, 0.5), r.range(0.3, 0.45), r.range(0.35, 0.5)], [0, r() * 6, 0], r.range(0.8, 1.1));
  b.pop();
}

export function shrub(b: Builder, x: number, y: number, z: number, s = 0.18, m: MatKey = 'leaf') {
  const r = b.r;
  b.add('blobLow', m, [x, y + s * 0.3, z], [s * r.range(0.8, 1.3), s * r.range(0.6, 0.9), s * r.range(0.8, 1.3)], [0, r() * 6, 0], r.range(0.8, 1.15));
}

export function rock(b: Builder, x: number, y: number, z: number, s = 0.3, m: MatKey = 'rock') {
  const r = b.r;
  b.add(r.pick(['rock0', 'rock1', 'rock2'] as const), m, [x, y + s * 0.2, z], [s * r.range(0.8, 1.4), s * r.range(0.5, 0.9), s * r.range(0.8, 1.3)], [r() * 0.4, r() * 6, r() * 0.4], r.range(0.85, 1.1));
}

/** Row crops on a terrace or farm plot. */
export function cropRows(b: Builder, x0: number, z0: number, w: number, d: number, ground: (x: number, z: number) => number, m: MatKey = 'crop', gap = 0.16) {
  const r = b.r;
  for (let x = x0; x < x0 + w; x += gap) for (let z = z0; z < z0 + d; z += gap * 0.7) {
    const s = r.range(0.06, 0.1);
    b.add('blobLow', m, [x + r.range(-0.02, 0.02), ground(x, z) + s * 0.25, z], [s, s * 0.7, s], [0, r() * 6, 0], r.range(0.85, 1.15));
  }
}
