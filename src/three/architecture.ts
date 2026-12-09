import type { Builder } from './builder';
import type { MatKey } from './materials';

/**
 * Reusable architectural parts. Every building is assembled from walls with real thickness,
 * recessed openings, protruding frames, parapets and roof details, not single boxes.
 */

type Face = { nx: number; nz: number; len: number; cx: number; cz: number; ry: number };
function faces(w: number, d: number): Face[] {
  return [
    { nx: 0, nz: 1, len: w, cx: 0, cz: d / 2, ry: 0 },
    { nx: 0, nz: -1, len: w, cx: 0, cz: -d / 2, ry: Math.PI },
    { nx: 1, nz: 0, len: d, cx: w / 2, cz: 0, ry: Math.PI / 2 },
    { nx: -1, nz: 0, len: d, cx: -w / 2, cz: 0, ry: -Math.PI / 2 },
  ];
}

/** Rijal Almaa tower house: dark coursed stone, white quartz bands, framed colourful windows, pointed white crenellations. */
export function asirTower(b: Builder, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number, seed = 0) {
  const r = b.r;
  const fh = 0.3, H = floors * fh + 0.06;
  b.push(x, y, z, ry);
  b.slab('stoneDark', 0, -0.4, 0, w, H + 0.4, d, 'rbox', r.range(0.85, 1.05));
  const paints: MatKey[] = ['shutterGreen', 'shutterRed', 'shutterBlue', 'shutterYellow'];
  const paint = paints[(seed + Math.floor(r() * 4)) % 4];
  for (const f of faces(w, d)) {
    b.push(f.cx, 0, f.cz, f.ry);
    // quartz bands at floor lines and corner quoins
    for (let i = 1; i <= floors; i++) b.slab('quartz', 0, i * fh - 0.015, 0.008, f.len + 0.012, 0.03, 0.03, 'box', r.range(0.9, 1));
    for (const s of [-1, 1]) for (let i = 0; i < floors * 2; i++) if (i % 2 === 0) b.slab('quartz', s * (f.len / 2 - 0.015), i * fh / 2 + 0.05, 0.006, 0.035, 0.05, 0.03);
    // windows
    const n = Math.max(1, Math.round(f.len / 0.24));
    for (let fl = 0; fl < floors; fl++) {
      for (let k = 0; k < n; k++) {
        if (fl === 0 && k === Math.floor(n / 2) && f.nz === 1) {
          // ground-floor door with white surround
          b.slab('quartz', 0, -0.01, 0.012, 0.14, 0.23, 0.03);
          b.slab('woodDark', 0, 0, 0.02, 0.1, 0.2, 0.03);
          continue;
        }
        if (r.chance(0.12)) continue;
        const wx = (k - (n - 1) / 2) * (f.len / n);
        const wy = fl * fh + 0.1;
        b.slab('quartz', wx, wy - 0.012, 0.012, 0.095, 0.12, 0.03);
        b.slab('opening', wx, wy, 0.02, 0.06, 0.085, 0.03);
        b.slab(paint, wx - 0.017, wy, 0.034, 0.024, 0.085, 0.01, 'box', r.range(0.9, 1.1));
        b.slab(paint, wx + 0.017, wy, 0.034, 0.024, 0.085, 0.01, 'box', r.range(0.9, 1.1));
        // small triangular light above
        b.add('merlon', 'quartz', [wx, wy + 0.1, 0.018], [0.05, 0.035, 0.02]);
      }
    }
    // pointed white crenellations
    const m = Math.max(2, Math.round(f.len / 0.11));
    for (let k = 0; k < m; k++) {
      const mx = (k - (m - 1) / 2) * (f.len / m);
      b.add('merlon', 'quartz', [mx, H, -0.02], [f.len / m * 0.7, 0.09, 0.04]);
    }
    b.pop();
  }
  b.slab('lime', 0, H - 0.02, 0, w + 0.03, 0.035, d + 0.03);
  b.pop();
}

/** Najdi mud-brick building: battered walls, stepped crenellations, triangular vents, wooden doors and rafters. */
export function najdiBlock(b: Builder, x: number, y: number, z: number, ry: number, w: number, d: number, h: number, opts: { mat?: MatKey; tower?: boolean } = {}) {
  const r = b.r;
  const m = opts.mat ?? 'mud';
  b.push(x, y, z, ry);
  b.slab(m, 0, -0.3, 0, w, h + 0.3, d, 'rbox', r.range(0.9, 1.05));
  // plinth course (stone base)
  b.slab('stoneWarm', 0, -0.3, 0, w + 0.03, 0.38, d + 0.03, 'rbox', r.range(0.9, 1));
  for (const f of faces(w, d)) {
    b.push(f.cx, 0, f.cz, f.ry);
    // triangular vents rows under the parapet
    const n = Math.max(1, Math.round(f.len / 0.16));
    for (let k = 0; k < n; k++) {
      const vx = (k - (n - 1) / 2) * (f.len / n);
      b.add('triVent', 'opening', [vx, h - 0.16, 0.004], [0.05, 0.05, 0.02]);
      if (h > 0.6 && k % 2 === 0) b.add('triVent', 'opening', [vx, h * 0.5, 0.004], [0.045, 0.045, 0.02]);
    }
    // timber rafters (protruding palm trunks) at roof line
    for (let k = 0; k < n; k += 2) b.add('cylLow', 'wood', [(k - (n - 1) / 2) * (f.len / n), h - 0.28, 0.03], [0.02, 0.07, 0.02], [Math.PI / 2, 0, 0]);
    // stepped crenellations
    const c = Math.max(2, Math.round(f.len / 0.13));
    for (let k = 0; k < c; k++) b.add('stepMerlon', m, [(k - (c - 1) / 2) * (f.len / c), h, 0], [f.len / c * 0.55, 0.11, 0.05], [0, 0, 0], r.range(0.9, 1.05));
    // painted wooden door on one face
    if (f.nz === 1 && !opts.tower) {
      b.slab('woodDark', 0, 0, 0.012, 0.13, 0.24, 0.03);
      b.slab('lime', 0, 0.24, 0.012, 0.17, 0.025, 0.03);
    }
    b.pop();
  }
  b.slab(m, 0, h - 0.04, 0, w - 0.06, 0.04, d - 0.06, 'box', 0.85);
  b.pop();
}

/** Tall tapering watch tower (Turaif, Najran, Al-Jouf). Built from stacked courses that narrow upward. */
export function taperedTower(b: Builder, x: number, y: number, z: number, base: number, h: number, m: MatKey = 'mud', opts: { round?: boolean; whiteTop?: boolean } = {}) {
  const r = b.r;
  const courses = Math.round(h / 0.12);
  for (let i = 0; i < courses; i++) {
    const t = i / courses;
    const s = base * (1 - t * 0.32);
    const g = opts.round ? 'taper' : 'rbox';
    b.add(g, m, [x, y + (i + 0.5) * (h / courses) - 0.2, z], [s, h / courses + 0.004, s], [0, 0, 0], 0.92 + (i % 2) * 0.05 + r.range(-0.02, 0.02));
  }
  const top = y + h - 0.2;
  const s = base * 0.68;
  const cm: MatKey = opts.whiteTop ? 'lime' : m;
  for (let k = 0; k < 4; k++) {
    const a = (k * Math.PI) / 2;
    for (let j = -1; j <= 1; j++) b.add('stepMerlon', cm, [x + Math.sin(a) * s / 2 + Math.cos(a) * j * s / 3, top, z + Math.cos(a) * s / 2 - Math.sin(a) * j * s / 3], [s / 3 * 0.6, 0.1, 0.04], [0, a, 0]);
  }
  for (let i = 1; i < courses - 1; i += 3) {
    const t = i / courses;
    const sz = base * (1 - t * 0.32);
    b.add('triVent', 'opening', [x, y + i * (h / courses) - 0.2, z + sz / 2 + 0.003], [0.045, 0.045, 0.02]);
  }
}

/** Enclosure / boundary wall with real thickness and optional crenellation. */
export function wall(b: Builder, x1: number, z1: number, x2: number, z2: number, ground: (x: number, z: number) => number, h = 0.25, m: MatKey = 'mud', merlons = true) {
  const len = Math.hypot(x2 - x1, z2 - z1);
  const ry = Math.atan2(-(z2 - z1), x2 - x1);
  const segs = Math.max(1, Math.round(len / 0.3));
  for (let i = 0; i < segs; i++) {
    const t = (i + 0.5) / segs;
    const x = x1 + (x2 - x1) * t, z = z1 + (z2 - z1) * t;
    const y = ground(x, z);
    b.push(x, y, z, ry);
    b.slab(m, 0, -0.15, 0, len / segs + 0.01, h + 0.15, 0.07, 'rbox', b.r.range(0.9, 1.05));
    if (merlons) b.add('stepMerlon', m, [0, h, 0], [0.09, 0.07, 0.07]);
    b.pop();
  }
}

/** Dry-stone terrace retaining wall following a contour. */
export function terraceWall(b: Builder, pts: [number, number][], ground: (x: number, z: number) => number, h = 0.12, m: MatKey = 'stoneGrey') {
  for (let i = 0; i < pts.length - 1; i++) {
    const [x1, z1] = pts[i], [x2, z2] = pts[i + 1];
    const len = Math.hypot(x2 - x1, z2 - z1);
    const ry = Math.atan2(-(z2 - z1), x2 - x1);
    const x = (x1 + x2) / 2, z = (z1 + z2) / 2;
    b.push(x, ground(x, z) - h, z, ry);
    b.slab(m, 0, 0, 0, len + 0.02, h + 0.02, 0.06, 'rbox', b.r.range(0.85, 1.05));
    b.pop();
  }
}
