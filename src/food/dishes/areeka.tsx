import { useMemo } from 'react';
import * as THREE from 'three';
import { Instances, Lens, Sufrah, Surface, Vessel, lump, type Inst } from '../kit';
import { mat } from '../../three/materials';
import { rng } from '../../three/random';

/** Asir — Areeka: kneaded whole-wheat dough shaped into a mound with a well of ghee and honey, ringed with dates. */
const R = 0.74, FLOOR = 0.1;
const mound = (r: number) => {
  const body = 0.42 * Math.pow(Math.max(0, 1 - Math.pow(r, 2.4)), 0.55);
  const well = 0.16 * Math.exp(-Math.pow(r / 0.3, 2));
  const ridge = 0.03 * Math.exp(-Math.pow((r - 0.4) / 0.08, 2));
  return FLOOR + body - well + ridge;
};

function HoneyDrizzle() {
  const g = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 120; i++) {
      const t = i / 120;
      const a = t * Math.PI * 4.4;
      const rr = 0.3 + t * 0.32 + Math.sin(t * 30) * 0.015;
      pts.push(new THREE.Vector3(Math.cos(a) * rr * R, mound(rr) + 0.012, Math.sin(a) * rr * R));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 300, 0.011, 8, false);
  }, []);
  return <mesh geometry={g} material={mat('honey')} castShadow />;
}

export default function Areeka() {
  const dates = useMemo<Inst[]>(() => {
    const r = rng(4);
    return Array.from({ length: 9 }, (_, i) => {
      const a = (i / 9) * Math.PI * 2 + r.range(-0.1, 0.1);
      const rr = 0.68 + r.range(-0.03, 0.03);
      return { p: [Math.cos(a) * rr * R, mound(rr) + 0.045, Math.sin(a) * rr * R], s: [0.1, 0.085, 0.18], r: [r.range(-0.3, 0.3), -a + Math.PI / 2, r.range(-0.25, 0.25)], t: r.range(0.85, 1.1) };
    });
  }, []);
  const crumbs = useMemo<Inst[]>(() => {
    const r = rng(9);
    return Array.from({ length: 40 }, () => {
      const a = r() * 6.28, rr = r.range(0.45, 0.95);
      const s = r.range(0.015, 0.035);
      return { p: [Math.cos(a) * rr * R, mound(Math.min(rr, 0.99)) + 0.005, Math.sin(a) * rr * R], s: [s, s * 0.7, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.8, 1.1) };
    });
  }, []);
  return (
    <group>
      <Sufrah R={1.4} />
      <Vessel kind="platter" R={1.02} H={0.13} m="clayDark" />
      <Surface R={R} profile={mound} m="doughDark" amp={0.05} freq={5} seed={2} />
      <Lens R={0.2} y={mound(0) - 0.005} m="ghee" h={0.055} />
      <HoneyDrizzle />
      <Instances g={lump(3, 0.12)} m="dateFruit" items={dates} />
      <Instances g={lump(7, 0.4, 2)} m="doughDark" items={crumbs} />
    </group>
  );
}
