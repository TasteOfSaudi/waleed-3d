import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { geo, type GeoKey } from './geometries';
import { mat, type MatKey } from './materials';
import { rng } from './random';

type V3 = [number, number, number];

/**
 * Scene builder: procedural code adds parts in local coordinates (with a transform stack);
 * every (geometry, material) pair becomes ONE instanced mesh, so a village of hundreds of
 * windows, merlons, stones and palm fronds costs only a few draw calls.
 */
export class Builder {
  parts = new Map<string, { g: GeoKey; m: MatKey; mats: THREE.Matrix4[]; tints: number[] }>();
  private stack: THREE.Matrix4[] = [new THREE.Matrix4()];
  private tmp = new THREE.Matrix4();
  private q = new THREE.Quaternion();
  private e = new THREE.Euler();
  readonly r: ReturnType<typeof rng>;

  constructor(seed = 1) { this.r = rng(seed); }

  get top() { return this.stack[this.stack.length - 1]; }

  /** Enter a local frame: translate, rotate about Y, uniform scale. */
  push(x: number, y: number, z: number, ry = 0, s = 1, rx = 0, rz = 0) {
    this.e.set(rx, ry, rz);
    this.q.setFromEuler(this.e);
    this.tmp.compose(new THREE.Vector3(x, y, z), this.q, new THREE.Vector3(s, s, s));
    this.stack.push(this.top.clone().multiply(this.tmp));
    return this;
  }
  pop() { if (this.stack.length > 1) this.stack.pop(); return this; }
  in(x: number, y: number, z: number, ry: number, fn: () => void, s = 1) { this.push(x, y, z, ry, s); fn(); this.pop(); }

  /** Add a part centred at p, sized s, rotated r (radians, XYZ). tint ~1 varies brightness. */
  add(g: GeoKey, m: MatKey, p: V3, s: V3, r: V3 = [0, 0, 0], tint = 1) {
    const key = g + '|' + m;
    let part = this.parts.get(key);
    if (!part) { part = { g, m, mats: [], tints: [] }; this.parts.set(key, part); }
    this.e.set(r[0], r[1], r[2]);
    this.q.setFromEuler(this.e);
    const local = new THREE.Matrix4().compose(new THREE.Vector3(...p), this.q, new THREE.Vector3(...s));
    part.mats.push(this.top.clone().multiply(local));
    part.tints.push(tint);
    return this;
  }
  /** Box resting on y (bottom face at y). */
  slab(m: MatKey, x: number, y: number, z: number, w: number, h: number, d: number, g: GeoKey = 'box', tint = 1) {
    return this.add(g, m, [x, y + h / 2, z], [w, h, d], [0, 0, 0], tint);
  }
  count() { let n = 0; this.parts.forEach((p) => (n += p.mats.length)); return n; }
}

function Part({ g, m, mats, tints, shadows }: { g: GeoKey; m: MatKey; mats: THREE.Matrix4[]; tints: number[]; shadows: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const geometry = useMemo(() => geo[g](), [g]);
  const material = useMemo(() => mat(m), [m]);
  useLayoutEffect(() => {
    const im = ref.current;
    const c = new THREE.Color();
    mats.forEach((mx, i) => {
      im.setMatrixAt(i, mx);
      c.setScalar(tints[i]);
      im.setColorAt(i, c);
    });
    im.instanceMatrix.needsUpdate = true;
    if (im.instanceColor) im.instanceColor.needsUpdate = true;
    im.computeBoundingSphere();
  }, [mats, tints]);
  const transparent = (material as THREE.MeshPhysicalMaterial).transparent;
  return <instancedMesh ref={ref} args={[geometry, material, mats.length]} castShadow={shadows && !transparent} receiveShadow frustumCulled={false} />;
}

export function BuiltMeshes({ builder, shadows = true }: { builder: Builder; shadows?: boolean }) {
  const parts = useMemo(() => [...builder.parts.values()], [builder]);
  useEffect(() => () => undefined, []);
  return (
    <group>
      {parts.map((p) => <Part key={p.g + p.m} {...p} shadows={shadows} />)}
    </group>
  );
}
