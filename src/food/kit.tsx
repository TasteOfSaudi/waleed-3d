import { useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { mat, type MatKey } from '../three/materials';
import { fbm, rng } from '../three/random';
import { geo } from '../three/geometries';
import { mergeVertices } from 'three-stdlib';

/** ---------- Vessels: real lathe-turned profiles ---------- */

type BowlKind = 'bowl' | 'deep' | 'plate' | 'platter' | 'pot' | 'cup' | 'tray';

function bowlProfile(kind: BowlKind, R: number, H: number) {
  const pts: THREE.Vector2[] = [];
  const t = Math.max(0.025, R * 0.035);
  const shape: Record<BowlKind, { foot: number; floor: number; belly: number }> = {
    bowl: { foot: 0.45, floor: 0.12, belly: 0.55 },
    deep: { foot: 0.42, floor: 0.08, belly: 0.75 },
    plate: { foot: 0.55, floor: 0.4, belly: 0.25 },
    platter: { foot: 0.6, floor: 0.55, belly: 0.2 },
    pot: { foot: 0.7, floor: 0.06, belly: 0.95 },
    cup: { foot: 0.6, floor: 0.06, belly: 0.9 },
    tray: { foot: 0.9, floor: 0.85, belly: 0.1 },
  };
  const s = shape[kind];
  const footR = R * s.foot, fh = H * 0.06;
  pts.push(new THREE.Vector2(0.0001, 0), new THREE.Vector2(footR, 0), new THREE.Vector2(footR, fh));
  // outer wall: from foot out to the belly then up to the rim
  for (let i = 0; i <= 16; i++) {
    const u = i / 16;
    const r = footR + (R - footR) * Math.pow(Math.sin((u * Math.PI) / 2), 1 - s.belly * 0.6) * (kind === 'pot' ? 1 + 0.08 * Math.sin(u * Math.PI) : 1);
    pts.push(new THREE.Vector2(r, fh + (H - fh) * u));
  }
  // rounded rim lip
  pts.push(new THREE.Vector2(R + t * 0.3, H + t * 0.35), new THREE.Vector2(R - t * 0.6, H + t * 0.4));
  // inner wall back down
  for (let i = 16; i >= 0; i--) {
    const u = i / 16;
    const r = Math.max(0.0001, footR * 0.9 + (R - t - footR * 0.9) * Math.pow(Math.sin((u * Math.PI) / 2), 1 - s.belly * 0.6) * (kind === 'pot' ? 1 + 0.08 * Math.sin(u * Math.PI) : 1));
    pts.push(new THREE.Vector2(r, fh + t + (H - fh - t) * u));
  }
  pts.push(new THREE.Vector2(0.0001, fh + t));
  return pts;
}

export function Vessel({ kind, R, H, m, rim, y = 0, handles = false }: { kind: BowlKind; R: number; H: number; m: MatKey; rim?: THREE.Material; y?: number; handles?: boolean }) {
  const g = useMemo(() => new THREE.LatheGeometry(bowlProfile(kind, R, H), 72), [kind, R, H]);
  return (
    <group position={[0, y, 0]}>
      <mesh geometry={g} material={mat(m)} castShadow receiveShadow />
      {rim && (
        <mesh position={[0, H * 0.82, 0]}>
          <cylinderGeometry args={[R * 1.005, R * 0.97, H * 0.16, 72, 1, true]} />
          <primitive object={rim} attach="material" />
        </mesh>
      )}
      {handles && [-1, 1].map((s) => (
        <mesh key={s} position={[s * R * 1.02, H * 0.78, 0]} rotation={[0, 0, s * 0.2]} castShadow material={mat(m)}>
          <torusGeometry args={[H * 0.16, H * 0.05, 10, 20, Math.PI]} />
        </mesh>
      ))}
    </group>
  );
}

/** ---------- Food surfaces: radial height fields (mounds, breads, stews) ---------- */

export function Surface({ R, profile, m, y = 0, amp = 0.02, freq = 6, seed = 1, rings = 48, seg = 96, sx = 1, sz = 1 }: {
  R: number; profile: (r: number, a: number) => number; m: MatKey; y?: number; amp?: number; freq?: number; seed?: number; rings?: number; seg?: number; sx?: number; sz?: number;
}) {
  const g = useMemo(() => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    pos.push(0, profile(0, 0) + (fbm(seed, seed) - 0.5) * amp, 0); uv.push(0.5, 0.5);
    for (let i = 1; i <= rings; i++) {
      const rr = (i / rings) * R;
      for (let j = 0; j < seg; j++) {
        const a = (j / seg) * Math.PI * 2;
        const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
        const n = (fbm(x * freq + seed, z * freq - seed) - 0.5) * amp * (1 - Math.pow(i / rings, 6));
        pos.push(x * sx, profile(rr / R, a) + n, z * sz);
        uv.push(0.5 + x / (2 * R), 0.5 + z / (2 * R));
      }
    }
    for (let j = 0; j < seg; j++) idx.push(0, 1 + ((j + 1) % seg), 1 + j);
    for (let i = 1; i < rings; i++) for (let j = 0; j < seg; j++) {
      const a = 1 + (i - 1) * seg + j, b = 1 + (i - 1) * seg + ((j + 1) % seg);
      const c = 1 + i * seg + j, d = 1 + i * seg + ((j + 1) % seg);
      idx.push(a, b, d, a, d, c);
    }
    const geom = new THREE.BufferGeometry();
    geom.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geom.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geom.setIndex(idx);
    geom.computeVertexNormals();
    return geom;
  }, [R, profile, amp, freq, seed, rings, seg, sx, sz]);
  return <mesh geometry={g} material={mat(m)} position={[0, y, 0]} castShadow receiveShadow />;
}

/** Dome profile helper: h·(1 - r^p)^q */
export const dome = (h: number, p = 2, q = 0.6) => (r: number) => h * Math.pow(Math.max(0, 1 - Math.pow(r, p)), q);

/** ---------- Instanced ingredients ---------- */

export type Inst = { p: [number, number, number]; s: [number, number, number]; r: [number, number, number]; t?: number };

export function Instances({ g, m, items }: { g: THREE.BufferGeometry; m: MatKey; items: Inst[] }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const o = new THREE.Object3D(), c = new THREE.Color();
    items.forEach((it, i) => {
      o.position.set(...it.p); o.rotation.set(...it.r); o.scale.set(...it.s); o.updateMatrix();
      ref.current.setMatrixAt(i, o.matrix);
      c.setScalar(it.t ?? 1); ref.current.setColorAt(i, c);
    });
    ref.current.instanceMatrix.needsUpdate = true;
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true;
    ref.current.computeBoundingSphere();
  }, [items]);
  return <instancedMesh ref={ref} args={[g, mat(m), items.length]} castShadow receiveShadow />;
}

/** Thousands of individual rice grains laid on a mound surface, each with its own orientation. */
export function RiceGrains({ R, profile, m, count = 2600, seed = 3, y = 0, size = 0.016, tintRange = [0.85, 1.05] }: {
  R: number; profile: (r: number) => number; m: MatKey; count?: number; seed?: number; y?: number; size?: number; tintRange?: [number, number];
}) {
  const items = useMemo(() => {
    const r = rng(seed);
    return Array.from({ length: count }, () => {
      const rr = Math.sqrt(r()) * R * 0.97, a = r() * Math.PI * 2;
      const x = Math.cos(a) * rr, z = Math.sin(a) * rr;
      return { p: [x, y + profile(rr / R) + size * 0.4, z] as [number, number, number], s: [size, size, size] as [number, number, number], r: [r() * 3, r() * 6, r() * 3] as [number, number, number], t: r.range(tintRange[0], tintRange[1]) };
    });
  }, [R, profile, count, seed, y, size, tintRange]);
  return <Instances g={geo.grain()} m={m} items={items} />;
}

/** Flattened lens helper so pools stay thin regardless of radius. */
export function Lens({ R, y, m, h = 0.02, x = 0, z = 0, sx = 1, sz = 1 }: { R: number; y: number; m: MatKey; h?: number; x?: number; z?: number; sx?: number; sz?: number }) {
  return (
    <mesh position={[x, y, z]} scale={[R * sx, h, R * sz]} receiveShadow>
      <sphereGeometry args={[1, 48, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <primitive object={mat(m)} attach="material" />
    </mesh>
  );
}

/** Woven palm-leaf mat (sufrah) under a dish. */
export function Sufrah({ R = 1.35 }: { R?: number }) {
  return (
    <mesh position={[0, -0.012, 0]} receiveShadow>
      <cylinderGeometry args={[R, R, 0.02, 96]} />
      <primitive object={mat('weave')} attach="material" />
    </mesh>
  );
}

/** Deterministic irregular blob geometries for meat, dates, dough and vegetables. */
const blobCache = new Map<string, THREE.BufferGeometry>();
export function lump(seed: number, rough = 0.35, detail = 3) {
  const k = `${seed}-${rough}-${detail}`;
  let g = blobCache.get(k);
  if (!g) {
    g = mergeVertices(new THREE.IcosahedronGeometry(0.5, detail).deleteAttribute('normal').deleteAttribute('uv'));
    const p = g.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i);
      const n = fbm(v.x * 3 + seed, v.y * 3 + v.z * 2 - seed) - 0.5;
      v.multiplyScalar(1 + n * rough * 2);
      p.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    blobCache.set(k, g);
  }
  return g;
}
