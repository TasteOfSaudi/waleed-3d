import { useMemo } from 'react';
import * as THREE from 'three';
import { RiceGrains, Sufrah, Surface, Vessel, type Inst } from './kit';
import { mat, type MatKey } from '../three/materials';
import { rng } from '../three/random';

export type Rng = ReturnType<typeof rng>;
export type V3 = [number, number, number];

/** Deterministic list of instances. */
export function scatter(seed: number, n: number, f: (r: Rng, i: number) => Inst | null): Inst[] {
  const r = rng(seed);
  const out: Inst[] = [];
  for (let i = 0; i < n; i++) { const it = f(r, i); if (it) out.push(it); }
  return out;
}

/** Rice mound height profile: base + h·(1-r²)^0.6 (r normalised 0..1). */
export const riceProfile = (h: number, base = 0.07) => (r: number) => base + h * Math.pow(Math.max(0, 1 - r * r), 0.6);

/** Point on a radial profile surface at normalised radius rr and angle a. */
export const onSurface = (prof: (r: number) => number, R: number, rr: number, a: number, lift = 0): V3 => [Math.cos(a) * rr * R, prof(Math.min(rr, 1)) + lift, Math.sin(a) * rr * R];

/** Serving platter with a rice mound made of a shaded surface plus thousands of individual instanced grains. */
export function RiceDish({ rice, plate = 'metal', R = 0.82, h = 0.3, grains = 2400, seed = 1 }: { rice: MatKey; plate?: MatKey; R?: number; h?: number; grains?: number; seed?: number }) {
  const prof = useMemo(() => riceProfile(h), [h]);
  return (
    <group>
      <Sufrah R={1.45} />
      <Vessel kind="platter" R={R + 0.25} H={0.1} m={plate} />
      <Surface R={R} profile={prof} m={rice} amp={0.03} freq={9} seed={seed} />
      <RiceGrains R={R} profile={prof} m={rice} count={grains} seed={seed + 1} />
    </group>
  );
}

/** Generic mesh with a cached material. */
export function Part({ g, m, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1] }: { g: THREE.BufferGeometry; m: MatKey; p?: V3; r?: V3; s?: V3 }) {
  return <mesh geometry={g} material={mat(m)} position={p} rotation={r} scale={s} castShadow receiveShadow />;
}

const geoCache = new Map<string, THREE.BufferGeometry>();
export function cached<T extends THREE.BufferGeometry>(key: string, make: () => T): T {
  let g = geoCache.get(key) as T | undefined;
  if (!g) { g = make(); geoCache.set(key, g); }
  return g;
}
export const disc = () => cached('disc', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 28));
export const halfDisc = () => cached('halfDisc', () => new THREE.CylinderGeometry(0.5, 0.5, 1, 20, 1, false, 0, Math.PI));
export const wedge = () => cached('wedge', () => new THREE.SphereGeometry(0.5, 16, 10, 0, Math.PI, 0, Math.PI / 2));
export const ring = () => cached('ring', () => new THREE.TorusGeometry(0.5, 0.18, 8, 20));
export const pod = () => cached('pod', () => new THREE.CylinderGeometry(0.22, 0.5, 1, 6).translate(0, 0.5, 0));
