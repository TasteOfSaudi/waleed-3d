import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three-stdlib';
import { mergeVertices } from 'three-stdlib';
import { noise2, rng } from './random';

/** Shared unit geometries, created once and reused by every instanced mesh. */
const cache = new Map<string, THREE.BufferGeometry>();
const once = (k: string, f: () => THREE.BufferGeometry) => {
  let g = cache.get(k);
  if (!g) { g = f(); cache.set(k, g); }
  return g;
};

function displace(g: THREE.BufferGeometry, amt: number, freq: number, seed: number) {
  g = mergeVertices(g.deleteAttribute('normal').deleteAttribute('uv'));
  const p = g.attributes.position as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    const n = noise2(v.x * freq + seed, v.y * freq + v.z * freq * 0.7 + seed * 2) - 0.5;
    v.multiplyScalar(1 + n * amt);
    p.setXYZ(i, v.x, v.y, v.z);
  }
  g.computeVertexNormals();
  return g;
}

/** Triangular merlon / pointed crenellation, base on y=0, 1 unit tall. */
function prism(points: [number, number][]) {
  const s = new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false });
  g.translate(0, 0, -0.5);
  return g;
}

/** A palm frond: a drooping rachis with paired leaflets, built as real geometry. */
function frondGeometry() {
  const pos: number[] = [];
  const N = 16;
  const r = rng(99);
  const at = (t: number) => new THREE.Vector3(t, 0.35 * t - 0.75 * t * t, 0);
  for (let i = 1; i < N; i++) {
    const t = i / N;
    const p = at(t);
    const len = 0.32 * Math.sin(Math.PI * Math.min(1, t * 1.15)) + 0.04;
    for (const side of [-1, 1]) {
      const dir = new THREE.Vector3(0.35, -0.25 - r() * 0.15, side).normalize();
      const tip = p.clone().addScaledVector(dir, len);
      const w = 0.018;
      const a = at(t - 0.5 / N), b = at(t + 0.5 / N);
      pos.push(a.x, a.y + w, a.z, b.x, b.y, b.z, tip.x, tip.y, tip.z);
    }
  }
  // rachis
  for (let i = 0; i < N; i++) {
    const a = at(i / N), b = at((i + 1) / N), w = 0.012 * (1 - i / N) + 0.003;
    pos.push(a.x, a.y, -w, b.x, b.y, -w, b.x, b.y, w, a.x, a.y, -w, b.x, b.y, w, a.x, a.y, w);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  const uv: number[] = [];
  for (let i = 0; i < pos.length / 3; i++) uv.push(pos[i * 3], pos[i * 3 + 2] + 0.5);
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.computeVertexNormals();
  return g;
}

/** Arched opening (riwaq arcades, mosque windows): width 1, height 1, depth 1. */
function archGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.5, 0); s.lineTo(0.5, 0); s.lineTo(0.5, 0.5);
  s.absarc(0, 0.5, 0.5, 0, Math.PI, false);
  s.lineTo(-0.5, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 10 });
  g.translate(0, 0, -0.5);
  g.scale(1, 1 / 1, 1);
  return g;
}

export const geo = {
  box: () => once('box', () => new THREE.BoxGeometry(1, 1, 1)),
  rbox: () => once('rbox', () => new RoundedBoxGeometry(1, 1, 1, 2, 0.05)),
  rboxSoft: () => once('rboxSoft', () => new RoundedBoxGeometry(1, 1, 1, 3, 0.18)),
  cyl: () => once('cyl', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 16)),
  cylLow: () => once('cylLow', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 8)),
  taper: () => once('taper', () => new THREE.CylinderGeometry(0.4, 0.5, 1, 10)),
  cone: () => once('cone', () => new THREE.ConeGeometry(0.5, 1, 16)),
  sphere: () => once('sphere', () => new THREE.SphereGeometry(0.5, 16, 12)),
  dome: () => once('dome', () => new THREE.SphereGeometry(0.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2)),
  merlon: () => once('merlon', () => prism([[-0.5, 0], [0.5, 0], [0, 1]])),
  stepMerlon: () => once('stepMerlon', () => prism([[-0.5, 0], [0.5, 0], [0.5, 0.35], [0.3, 0.35], [0.3, 0.7], [0.1, 0.7], [0.1, 1], [-0.1, 1], [-0.1, 0.7], [-0.3, 0.7], [-0.3, 0.35], [-0.5, 0.35]])),
  triVent: () => once('triVent', () => prism([[-0.5, 0], [0.5, 0], [0, 0.9]])),
  arch: () => once('arch', archGeometry),
  frond: () => once('frond', frondGeometry),
  rock0: () => once('rock0', () => displace(new THREE.IcosahedronGeometry(0.5, 2), 0.55, 2.2, 1)),
  rock1: () => once('rock1', () => displace(new THREE.IcosahedronGeometry(0.5, 2), 0.7, 1.7, 5)),
  rock2: () => once('rock2', () => displace(new THREE.DodecahedronGeometry(0.5, 1), 0.45, 2.8, 9)),
  blob: () => once('blob', () => displace(new THREE.IcosahedronGeometry(0.5, 3), 0.35, 3.5, 3)),
  blobLow: () => once('blobLow', () => displace(new THREE.IcosahedronGeometry(0.5, 2), 0.3, 3, 7)),
  grain: () => once('grain', () => new THREE.CapsuleGeometry(0.5, 1.6, 2, 6)),
} as const;
export type GeoKey = keyof typeof geo;
