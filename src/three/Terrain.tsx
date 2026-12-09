import { useMemo } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { grainTex } from './textures';

export type HeightFn = (x: number, z: number) => number;
export type ColorFn = (x: number, z: number, h: number, slope: number) => [number, number, number];

/**
 * Terrain block of a museum diorama: a displaced top surface with vertex colours by height and
 * slope, earth "cut" skirts showing strata on all four sides, and a walnut plinth with brass trim.
 */
export function Terrain({ size, seg = 140, height, color, strata = ['#8a6a4a', '#a7835c', '#6f5438'], base = -0.9 }: {
  size: number; seg?: number; height: HeightFn; color: ColorFn; strata?: string[]; base?: number;
}) {
  const { top, skirt } = useMemo(() => {
    const half = size / 2;
    const g = new THREE.PlaneGeometry(size, size, seg, seg);
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    g.computeVertexNormals();
    const n = g.attributes.normal as THREE.BufferAttribute;
    const cols = new Float32Array(p.count * 3);
    for (let i = 0; i < p.count; i++) {
      const [r, gg, bb] = color(p.getX(i), p.getZ(i), p.getY(i), 1 - n.getY(i));
      cols[i * 3] = r; cols[i * 3 + 1] = gg; cols[i * 3 + 2] = bb;
    }
    g.setAttribute('color', new THREE.BufferAttribute(cols, 3));

    // skirts: four vertical strips from the terrain edge down to the base, coloured in strata bands
    const pos: number[] = [], col: number[] = [];
    const sc = strata.map((c) => new THREE.Color(c));
    const edge = (fx: (t: number) => [number, number], flip: boolean) => {
      const N = seg;
      for (let i = 0; i < N; i++) {
        const [x1, z1] = fx(i / N), [x2, z2] = fx((i + 1) / N);
        const y1 = height(x1, z1), y2 = height(x2, z2);
        const bands = [y1, y2];
        // split each column into strata layers
        const L = sc.length;
        for (let k = 0; k < L; k++) {
          const ta = k / L, tb = (k + 1) / L;
          const a1 = y1 + (base - y1) * ta, b1 = y1 + (base - y1) * tb;
          const a2 = y2 + (base - y2) * ta, b2 = y2 + (base - y2) * tb;
          const quad = [[x1, a1, z1], [x2, a2, z2], [x2, b2, z2], [x1, a1, z1], [x2, b2, z2], [x1, b1, z1]];
          if (flip) quad.reverse();
          for (const q of quad) { pos.push(q[0], q[1], q[2]); const c = sc[k]; const j = 0.94 + ((i * 7 + k * 3) % 5) * 0.02; col.push(c.r * j, c.g * j, c.b * j); }
        }
        void bands;
      }
    };
    edge((t) => [-half + t * size, half], false);
    edge((t) => [half - t * size, -half], false);
    edge((t) => [half, half - t * size], false);
    edge((t) => [-half, -half + t * size], false);
    const s = new THREE.BufferGeometry();
    s.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    s.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    s.computeVertexNormals();
    return { top: g, skirt: s };
  }, [size, seg, height, color, strata, base]);

  const topMat = useMemo(() => {
    const t = grainTex().clone();
    t.repeat.set(size * 1.5, size * 1.5);
    t.needsUpdate = true;
    return new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, map: t });
  }, [size]);

  return (
    <group>
      <mesh geometry={top} material={topMat} receiveShadow castShadow />
      <mesh geometry={skirt} receiveShadow>
        <meshStandardMaterial vertexColors roughness={1} side={THREE.DoubleSide} />
      </mesh>
      {/* walnut plinth with a thin brass line, like an exhibition model base */}
      <mesh position={[0, base - 0.22, 0]} receiveShadow castShadow>
        <boxGeometry args={[size + 0.5, 0.44, size + 0.5]} />
        <meshStandardMaterial color="#3a2a1f" roughness={0.45} metalness={0.05} />
      </mesh>
      <mesh position={[0, base - 0.005, 0]}>
        <boxGeometry args={[size + 0.34, 0.02, size + 0.34]} />
        <meshStandardMaterial color="#c4a477" roughness={0.3} metalness={0.8} />
      </mesh>
      <mesh position={[0, base - 0.46, 0]}>
        <boxGeometry args={[size + 0.7, 0.06, size + 0.7]} />
        <meshStandardMaterial color="#2b1f17" roughness={0.6} />
      </mesh>
    </group>
  );
}

/** Turquoise water surface with gentle animated swell (Jazan coast, Al-Ahsa springs). */
export function Water({ size, level, x = 0, z = 0, color = '#3fb2b8', w, d, still = false }: { size: number; level: number; x?: number; z?: number; color?: string; w?: number; d?: number; still?: boolean }) {
  const geom = useMemo(() => new THREE.PlaneGeometry(w ?? size, d ?? size, 48, 48).rotateX(-Math.PI / 2), [size, w, d]);
  const base = useMemo(() => Float32Array.from(geom.attributes.position.array), [geom]);
  useFrame(({ clock }) => {
    if (still) return;
    const p = geom.attributes.position as THREE.BufferAttribute;
    const t = clock.elapsedTime;
    for (let i = 0; i < p.count; i++) {
      const bx = base[i * 3], bz = base[i * 3 + 2];
      p.setY(i, Math.sin(bx * 3 + t * 0.9) * 0.012 + Math.cos(bz * 4 - t * 0.7) * 0.01);
    }
    p.needsUpdate = true;
    geom.computeVertexNormals();
  });
  return (
    <mesh geometry={geom} position={[x, level, z]} receiveShadow>
      <meshPhysicalMaterial color={color} roughness={0.06} metalness={0} clearcoat={1} transmission={0.2} thickness={0.5} transparent opacity={0.86} />
    </mesh>
  );
}

/** Soft drifting mist sprites for mountain regions. */
export function Mist({ count = 14, area = 7, y = [1.2, 2.4], seed = 1, still = false }: { count?: number; area?: number; y?: [number, number]; seed?: number; still?: boolean }) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d')!;
    const gr = g.createRadialGradient(64, 64, 4, 64, 64, 62);
    gr.addColorStop(0, 'rgba(255,255,255,0.55)');
    gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    return new THREE.CanvasTexture(c);
  }, []);
  const items = useMemo(() => {
    let s = seed;
    const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    return Array.from({ length: count }, () => ({ x: (r() - 0.5) * area, y: y[0] + r() * (y[1] - y[0]), z: (r() - 0.5) * area - 1, s: 1.6 + r() * 2.2, v: 0.04 + r() * 0.06 }));
  }, [count, area, y, seed]);
  const refs = useMemo(() => [] as THREE.Sprite[], []);
  useFrame((_, dt) => {
    if (still) return;
    refs.forEach((sp, i) => {
      if (!sp) return;
      sp.position.x += items[i].v * dt;
      if (sp.position.x > area / 2 + 1) sp.position.x = -area / 2 - 1;
    });
  });
  return (
    <group>
      {items.map((it, i) => (
        <sprite key={i} ref={(n) => { if (n) refs[i] = n; }} position={[it.x, it.y, it.z]} scale={[it.s * 1.6, it.s, 1]}>
          <spriteMaterial map={tex} transparent depthWrite={false} opacity={0.75} />
        </sprite>
      ))}
    </group>
  );
}
