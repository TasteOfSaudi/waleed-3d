import { useMemo } from 'react';
import * as THREE from 'three';
import { Sufrah, Surface, Vessel } from '../kit';
import { mat } from '../../three/materials';
import { Part, halfDisc } from '../parts';

/** Qassim — Kleija: round cardamom-scented wheat cookies, stamped with a traditional rosette, filled with date paste. */
const CR = 0.22, CH = 0.075;
const stamp = (r: number, a: number) => {
  const petals = Math.cos(a * 8) > 0.55 && r > 0.3 && r < 0.78 ? 0.012 : 0;
  const ringLine = Math.abs(r - 0.86) < 0.04 ? -0.01 : 0;
  const centre = r < 0.18 ? 0.01 : 0;
  return CH + 0.012 * (1 - Math.pow(r, 6)) + petals + ringLine + centre;
};
function Cookie({ x, z, ry = 0, tilt = 0 }: { x: number; z: number; ry?: number; tilt?: number }) {
  return (
    <group position={[x, 0.06, z]} rotation={[tilt, ry, 0]}>
      <mesh position={[0, CH / 2, 0]} castShadow receiveShadow material={mat('cookie')}>
        <cylinderGeometry args={[CR, CR * 1.03, CH, 48]} />
      </mesh>
      <group scale={[CR, 1, CR]}>
        <Surface R={1} profile={stamp} m="cookie" amp={0.008} freq={3} seed={Math.round(x * 10 + z)} rings={40} seg={96} />
      </group>
    </group>
  );
}
export default function Kleija() {
  const ring = useMemo(() => Array.from({ length: 7 }, (_, i) => ({ a: (i / 7) * Math.PI * 2, ry: i * 0.7 })), []);
  const half = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  return (
    <group>
      <Sufrah R={1.4} />
      <Vessel kind="tray" R={1.08} H={0.06} m="metal" />
      <Cookie x={0} z={0} />
      {ring.map(({ a, ry }, i) => <Cookie key={i} x={Math.cos(a) * 0.55} z={Math.sin(a) * 0.55} ry={ry} />)}
      {/* a broken cookie showing the date-paste filling */}
      <group position={[0.85, 0.06, 0.55]} rotation={[0, -0.6, 0]}>
        <Part g={halfDisc()} m="cookie" p={[0, CH / 2, 0]} s={[CR * 2, CH, CR * 2]} />
        <mesh geometry={half} material={mat('datePaste')} position={[0, CH / 2, 0.001]} scale={[CR * 1.7, CH * 0.45, 0.006]} />
      </group>
    </group>
  );
}
