import type { Builder } from '../three/builder';
import type { MatKey } from '../three/materials';

type Face = { nz: number; len: number; cx: number; cz: number; ry: number };
export function faces(w: number, d: number): Face[] {
  return [
    { nz: 1, len: w, cx: 0, cz: d / 2, ry: 0 },
    { nz: -1, len: w, cx: 0, cz: -d / 2, ry: Math.PI },
    { nz: 0, len: d, cx: w / 2, cz: 0, ry: Math.PI / 2 },
    { nz: 0, len: d, cx: -w / 2, cz: 0, ry: -Math.PI / 2 },
  ];
}

/** Mosque minaret: square base, cylindrical tiers with balconies, conical cap and finial. */
export function minaret(b: Builder, x: number, y: number, z: number, h: number, s = 0.16, m: MatKey = 'marble', cap: MatKey = 'marbleGrey') {
  b.push(x, y, z);
  b.slab(m, 0, -0.1, 0, s * 1.3, h * 0.32 + 0.1, s * 1.3, 'box');
  for (const f of faces(s * 1.3, s * 1.3)) b.in(f.cx, 0, f.cz, f.ry, () => b.add('arch', 'opening', [0, h * 0.14, 0], [s * 0.4, h * 0.12, 0.012]));
  let y0 = h * 0.32;
  const tiers = 3;
  for (let i = 0; i < tiers; i++) {
    const th = (h * 0.5) / tiers, rad = s * (1 - i * 0.12);
    b.add('cyl', m, [0, y0 + th / 2, 0], [rad, th, rad]);
    b.add('cyl', cap, [0, y0 + th, 0], [rad * 1.4, 0.022, rad * 1.4]);
    y0 += th;
  }
  b.add('cyl', m, [0, y0 + h * 0.05, 0], [s * 0.6, h * 0.1, s * 0.6]);
  b.add('cone', cap, [0, y0 + h * 0.16, 0], [s * 0.7, h * 0.12, s * 0.7]);
  b.add('sphere', 'gold', [0, y0 + h * 0.235, 0], [0.028, 0.028, 0.028]);
  b.add('cylLow', 'gold', [0, y0 + h * 0.26, 0], [0.008, 0.05, 0.008]);
  b.pop();
}

/** Arcade wall between two points with real arched openings and optional small domes on top. */
export function arcade(b: Builder, x1: number, z1: number, x2: number, z2: number, y: number, h: number, m: MatKey, opts: { dome?: MatKey; depth?: number; tint?: number } = {}) {
  const len = Math.hypot(x2 - x1, z2 - z1), ry = Math.atan2(-(z2 - z1), x2 - x1);
  const n = Math.max(1, Math.round(len / (h * 0.75)));
  const mw = len / n, dp = opts.depth ?? 0.1;
  b.push((x1 + x2) / 2, y, (z1 + z2) / 2, ry);
  b.slab(m, 0, 0, 0, len, h, dp, 'box', opts.tint ?? 1);
  for (let i = 0; i < n; i++) {
    const cx = -len / 2 + mw * (i + 0.5);
    b.add('arch', 'opening', [cx, 0, 0], [mw * 0.62, h * 0.74, dp + 0.012]);
    if (opts.dome) b.add('dome', opts.dome, [cx, h, 0], [mw * 0.78, mw * 0.5, dp * 1.4]);
  }
  b.pop();
}

/** Plaza shade umbrella (open). */
export function umbrella(b: Builder, x: number, y: number, z: number, s = 0.3) {
  b.add('cylLow', 'marbleGrey', [x, y + s * 0.45, z], [0.022, s * 0.9, 0.022]);
  b.add('cone', 'marble', [x, y + s * 0.98, z], [s * 1.15, s * 0.16, s * 1.15]);
}

/** Al-Baha / Thee Ain stone house: grey slate walls in courses, small timber-lintelled windows, parapet. */
export function stoneHouse(b: Builder, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number) {
  const r = b.r, fh = 0.26, H = floors * fh;
  b.push(x, y, z, ry);
  b.slab('stoneGrey', 0, -0.4, 0, w, H + 0.4, d, 'rbox', r.range(0.8, 1.05));
  for (let i = 1; i < floors; i++) b.slab('stoneDark', 0, i * fh - 0.012, 0, w + 0.014, 0.022, d + 0.014);
  for (const f of faces(w, d)) {
    b.push(f.cx, 0, f.cz, f.ry);
    const n = Math.max(1, Math.round(f.len / 0.24));
    for (let fl = 0; fl < floors; fl++) for (let k = 0; k < n; k++) {
      const wx = (k - (n - 1) / 2) * (f.len / n);
      if (fl === 0 && f.nz === 1 && k === Math.floor(n / 2)) { b.slab('woodDark', wx, 0, 0.01, 0.1, 0.19, 0.03); b.slab('wood', wx, 0.19, 0.012, 0.14, 0.02, 0.03); continue; }
      if (r.chance(0.35)) continue;
      b.slab('opening', wx, fl * fh + 0.1, 0.012, 0.05, 0.07, 0.03);
      b.slab('wood', wx, fl * fh + 0.17, 0.014, 0.085, 0.016, 0.03);
    }
    b.slab('stoneDark', 0, H, 0, f.len + 0.02, 0.07, 0.05, 'box', r.range(0.85, 1));
    b.pop();
  }
  b.pop();
}

/** Farasan coastal coral-stone house: white gypsum, carved plaster bands and panels, blue-painted windows. */
export function coastalHouse(b: Builder, x: number, y: number, z: number, ry: number, w: number, d: number, h: number, rich = false) {
  const r = b.r;
  b.push(x, y, z, ry);
  b.slab('gypsum', 0, -0.3, 0, w, h + 0.3, d, 'rbox', r.range(0.92, 1.03));
  for (const f of faces(w, d)) {
    b.push(f.cx, 0, f.cz, f.ry);
    // carved band under the parapet: a row of small relief triangles and a moulding
    const m = Math.max(3, Math.round(f.len / 0.06));
    for (let k = 0; k < m; k++) b.add('triVent', 'gypsum', [(k - (m - 1) / 2) * (f.len / m), h - 0.09, 0.006], [f.len / m * 0.75, 0.045, 0.012], [0, 0, 0], 0.8);
    b.slab('gypsum', 0, h - 0.04, 0.01, f.len + 0.01, 0.018, 0.03, 'box', 0.88);
    const n = Math.max(1, Math.round(f.len / 0.26));
    for (let k = 0; k < n; k++) {
      const wx = (k - (n - 1) / 2) * (f.len / n);
      if (f.nz === 1 && k === Math.floor(n / 2)) { b.slab('tealPaint', wx, 0, 0.012, 0.11, 0.2, 0.03); b.add('arch', 'gypsum', [wx, 0.2, 0.01], [0.13, 0.07, 0.03], [0, 0, 0], 0.85); continue; }
      b.slab('shutterBlue', wx, 0.08, 0.012, 0.085, 0.12, 0.03);
      b.slab('opening', wx, 0.095, 0.022, 0.05, 0.09, 0.02);
      if (h > 0.45) { b.slab('shutterBlue', wx, h * 0.55, 0.012, 0.085, 0.12, 0.03); b.slab('opening', wx, h * 0.55 + 0.015, 0.022, 0.05, 0.09, 0.02); }
      if (rich) {
        // carved rosette panels between the windows (Rifai house)
        for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) b.add('sphere', 'gypsum', [wx + (f.len / n) / 2 - 0.02 - i * 0.03, 0.12 + j * 0.06, 0.008], [0.024, 0.024, 0.012], [0, 0, 0], 0.8);
        b.slab('gypsum', wx, 0.24, 0.01, 0.16, 0.05, 0.02, 'box', 0.78);
      }
    }
    const c = Math.max(2, Math.round(f.len / 0.1));
    for (let k = 0; k < c; k++) b.add('stepMerlon', 'gypsum', [(k - (c - 1) / 2) * (f.len / c), h, 0], [f.len / c * 0.55, 0.07, 0.04]);
    b.pop();
  }
  b.pop();
}

/** Najran mud tower house: horizontal courses (madamik) tapering upward, lime-washed top band, crenellations and window frames. */
export function najranHouse(b: Builder, x: number, y: number, z: number, ry: number, w: number, d: number, floors: number) {
  const r = b.r, ch = 0.1, perFloor = 3, courses = floors * perFloor, H = courses * ch;
  b.push(x, y, z, ry);
  b.slab('stoneWarm', 0, -0.35, 0, w + 0.04, 0.42, d + 0.04, 'rbox', r.range(0.85, 1));
  const sAt = (yy: number) => 1 - (yy / H) * 0.16;
  for (let i = 0; i < courses; i++) {
    const s = sAt(i * ch + ch / 2);
    b.slab('mudRed', 0, i * ch, 0, w * s, ch + 0.006, d * s, 'rbox', (i % 2 ? 0.9 : 1) * r.range(0.95, 1.04));
  }
  for (let fl = 0; fl < floors; fl++) {
    const wy = fl * perFloor * ch + 0.11, s = sAt(wy);
    for (const f of faces(w * s, d * s)) {
      b.push(f.cx, 0, f.cz, f.ry);
      const n = Math.max(1, Math.round(f.len / 0.22));
      for (let k = 0; k < n; k++) {
        if (r.chance(0.25)) continue;
        const wx = (k - (n - 1) / 2) * (f.len / n);
        b.slab('lime', wx, wy - 0.012, 0.01, 0.08, 0.1, 0.02);
        b.slab('opening', wx, wy, 0.018, 0.045, 0.07, 0.02);
      }
      b.pop();
    }
  }
  const s = sAt(H);
  b.slab('lime', 0, H - 0.09, 0, w * s + 0.012, 0.1, d * s + 0.012, 'box');
  for (const f of faces(w * s, d * s)) {
    b.push(f.cx, 0, f.cz, f.ry);
    const c = Math.max(2, Math.round(f.len / 0.09));
    for (let k = 0; k < c; k++) b.add('merlon', 'lime', [(k - (c - 1) / 2) * (f.len / c), H, -0.015], [f.len / c * 0.6, 0.08, 0.035]);
    b.pop();
  }
  b.pop();
}

/** Wooden dhow resting on the water. */
export function dhow(b: Builder, x: number, y: number, z: number, ry: number, L = 0.9) {
  b.push(x, y, z, ry);
  for (let i = -5; i <= 5; i++) {
    const t = i / 5.5, wd = L * 0.3 * (1 - t * t);
    b.slab('wood', i * (L / 11), -0.05 + Math.abs(t) * Math.abs(t) * 0.06, 0, L / 11 + 0.004, 0.11, wd, 'rbox');
    b.slab('tealPaint', i * (L / 11), 0.04 + Math.abs(t) * Math.abs(t) * 0.06, 0, L / 11 + 0.006, 0.02, wd + 0.008);
  }
  b.slab('woodDark', 0, 0.02, 0, L * 0.7, 0.02, L * 0.18);
  b.add('cylLow', 'woodDark', [L * 0.08, 0.4, 0], [0.025, 0.75, 0.025], [0, 0, -0.12]);
  b.pop();
}
