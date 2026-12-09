import * as THREE from 'three';
import { rng } from './random';

/** Procedural canvas textures (no image files): stone courses, mud plaster, palm bark, bread crust… */
const cache = new Map<string, THREE.CanvasTexture>();

function make(key: string, size: number, draw: (g: CanvasRenderingContext2D, s: number) => void) {
  const hit = cache.get(key);
  if (hit) return hit;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d')!;
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  cache.set(key, t);
  return t;
}

function speckle(g: CanvasRenderingContext2D, s: number, n: number, alpha: number, seed: number, light = false) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) {
    const v = light ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},${r() * alpha})`;
    const w = r() * 2.2 + 0.5;
    g.fillRect(r() * s, r() * s, w, w);
  }
}

/** Irregular coursed stone (Asir, Al-Baha, Al-Jouf). Grey-scale, tinted by material colour. */
export const stoneTex = () =>
  make('stone', 512, (g, s) => {
    const r = rng(7);
    g.fillStyle = '#6b6b6b'; g.fillRect(0, 0, s, s);
    let y = 0;
    while (y < s) {
      const h = 22 + r() * 26;
      let x = -r() * 40;
      while (x < s) {
        const w = 30 + r() * 70;
        const v = 150 + r() * 90;
        g.fillStyle = `rgb(${v},${v * 0.98},${v * 0.95})`;
        g.beginPath();
        const j = () => (r() - 0.5) * 5;
        g.moveTo(x + 3 + j(), y + 3 + j()); g.lineTo(x + w - 3 + j(), y + 3 + j());
        g.lineTo(x + w - 3 + j(), y + h - 3 + j()); g.lineTo(x + 3 + j(), y + h - 3 + j());
        g.closePath(); g.fill();
        x += w;
      }
      y += h;
    }
    speckle(g, s, 9000, 0.25, 3);
    speckle(g, s, 3000, 0.18, 4, true);
  });

/** Hand-smoothed mud plaster with straw flecks and faint horizontal courses (Najdi, Najran, Qassim). */
export const mudTex = () =>
  make('mud', 512, (g, s) => {
    const r = rng(11);
    g.fillStyle = '#d9d9d9'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 260; i++) {
      const v = 200 + r() * 55;
      g.fillStyle = `rgba(${v},${v},${v},0.35)`;
      g.beginPath(); g.ellipse(r() * s, r() * s, 10 + r() * 40, 6 + r() * 20, r() * 3, 0, 7); g.fill();
    }
    g.strokeStyle = 'rgba(0,0,0,0.07)'; g.lineWidth = 2;
    for (let y = 0; y < s; y += 64) { g.beginPath(); g.moveTo(0, y + r() * 4); g.lineTo(s, y + r() * 4); g.stroke(); }
    g.strokeStyle = 'rgba(60,40,10,0.25)'; g.lineWidth = 1;
    for (let i = 0; i < 380; i++) { const x = r() * s, y = r() * s, a = r() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke(); }
    speckle(g, s, 8000, 0.12, 5);
  });

/** Fine sand / earth grain for terrain-adjacent surfaces. */
export const grainTex = () =>
  make('grain', 256, (g, s) => {
    g.fillStyle = '#dcdcdc'; g.fillRect(0, 0, s, s);
    speckle(g, s, 6000, 0.22, 9);
    speckle(g, s, 2000, 0.2, 10, true);
  });

/** Palm trunk with leaf-base rings. */
export const barkTex = () =>
  make('bark', 256, (g, s) => {
    const r = rng(13);
    g.fillStyle = '#8a8a8a'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 16) {
      g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, s, 4);
      for (let x = 0; x < s; x += 22) {
        g.fillStyle = `rgba(255,255,255,${0.08 + r() * 0.1})`;
        g.beginPath(); g.moveTo(x, y + 4); g.lineTo(x + 11, y + 14); g.lineTo(x + 22, y + 4); g.fill();
      }
    }
    speckle(g, s, 2500, 0.3, 14);
  });

/** Carved gypsum ornament (Farasan coastal houses). */
export const gypsumTex = () =>
  make('gypsum', 256, (g, s) => {
    g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(0,0,0,0.28)'; g.lineWidth = 3;
    const c = s / 4;
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      const x = i * c + c / 2, y = j * c + c / 2;
      g.beginPath(); g.arc(x, y, c * 0.32, 0, 7); g.stroke();
      g.beginPath(); g.moveTo(x - c / 2, y); g.lineTo(x, y - c / 2); g.lineTo(x + c / 2, y); g.lineTo(x, y + c / 2); g.closePath(); g.stroke();
    }
    speckle(g, s, 1500, 0.15, 21);
  });

/** Bread crust / toasted dough with char spots. */
export const crustTex = () =>
  make('crust', 512, (g, s) => {
    const r = rng(31);
    g.fillStyle = '#e8e8e8'; g.fillRect(0, 0, s, s);
    for (let i = 0; i < 420; i++) {
      const v = 120 + r() * 100;
      g.fillStyle = `rgba(${v},${v},${v},${0.15 + r() * 0.3})`;
      g.beginPath(); g.ellipse(r() * s, r() * s, 3 + r() * 16, 3 + r() * 12, r() * 3, 0, 7); g.fill();
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = `rgba(30,20,10,${0.35 + r() * 0.4})`;
      g.beginPath(); g.ellipse(r() * s, r() * s, 1 + r() * 6, 1 + r() * 4, r() * 3, 0, 7); g.fill();
    }
    speckle(g, s, 5000, 0.18, 32);
  });

/** Leaf veins for vine leaves and palm fronds. */
export const leafTex = () =>
  make('leaf', 256, (g, s) => {
    g.fillStyle = '#cfcfcf'; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(255,255,255,0.45)'; g.lineWidth = 3;
    for (let i = 0; i < s; i += 28) { g.beginPath(); g.moveTo(0, i); g.quadraticCurveTo(s / 2, i - 30, s, i + 10); g.stroke(); }
    speckle(g, s, 3000, 0.18, 41);
  });

/** Woven palm-leaf mat (sufrah) used under breads and dates. */
export const weaveTex = () =>
  make('weave', 256, (g, s) => {
    const step = 16;
    for (let y = 0; y < s; y += step) for (let x = 0; x < s; x += step) {
      const odd = ((x + y) / step) % 2;
      g.fillStyle = odd ? '#c9c9c9' : '#a9a9a9'; g.fillRect(x, y, step, step);
      g.fillStyle = 'rgba(0,0,0,0.18)';
      if (odd) g.fillRect(x, y + step - 2, step, 2); else g.fillRect(x + step - 2, y, 2, step);
    }
    speckle(g, s, 1500, 0.2, 51);
  });

/** Painted rim band for glazed serving bowls. */
export const bandTex = (key: string, colors: string[]) =>
  make('band-' + key, 512, (g, s) => {
    g.fillStyle = colors[0]; g.fillRect(0, 0, s, s);
    const n = 16;
    for (let i = 0; i < n; i++) {
      const x = (i / n) * s;
      g.fillStyle = colors[1];
      g.beginPath(); g.moveTo(x, s * 0.35); g.lineTo(x + s / n / 2, s * 0.15); g.lineTo(x + s / n, s * 0.35); g.fill();
      g.fillStyle = colors[2] ?? colors[1];
      g.beginPath(); g.arc(x + s / n / 2, s * 0.62, s / n / 5, 0, 7); g.fill();
    }
    g.fillStyle = colors[1]; g.fillRect(0, s * 0.42, s, s * 0.04); g.fillRect(0, s * 0.82, s, s * 0.04);
  });
