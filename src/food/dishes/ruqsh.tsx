import { useMemo } from 'react';
import { Instances, Sufrah, Surface, Vessel, lump } from '../kit';
import { geo } from '../../three/geometries';
import { disc, scatter } from '../parts';

/** Najran — Ruqsh: paper-thin wheat bread torn into a wooden bowl and soaked with a lamb and vegetable stew. */
const R = 0.8;
const top = (r: number) => 0.2 + 0.1 * (1 - r * r);
const sauce = (r: number) => 0.24 + 0.09 * (1 - r * r);
export default function Ruqsh() {
  const sheets = useMemo(() => scatter(2, 26, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.82;
    return { p: [Math.cos(a) * rr * R, top(rr) + r.range(0, 0.02), Math.sin(a) * rr * R], s: [r.range(0.26, 0.36), 0.014, r.range(0.2, 0.3)], r: [r.range(-0.35, 0.35), r() * 6, r.range(-0.35, 0.35)], t: r.range(0.88, 1.06) };
  }), []);
  const meat = useMemo(() => scatter(3, 7, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.5, s = r.range(0.15, 0.2);
    return { p: [Math.cos(a) * rr * R, sauce(rr) + 0.03, Math.sin(a) * rr * R], s: [s, s * 0.75, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.85, 1.05) };
  }), []);
  const potato = useMemo(() => scatter(4, 6, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.55, s = r.range(0.09, 0.12);
    return { p: [Math.cos(a) * rr * R, sauce(rr) + 0.03, Math.sin(a) * rr * R], s: [s, s, s], r: [r() * 3, r() * 3, r() * 3] };
  }), []);
  const carrot = useMemo(() => scatter(5, 9, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.6;
    return { p: [Math.cos(a) * rr * R, sauce(rr) + 0.02, Math.sin(a) * rr * R], s: [0.07, 0.03, 0.07], r: [r.range(-0.5, 0.5), 0, r.range(-0.5, 0.5)] };
  }), []);
  return (
    <group>
      <Sufrah R={1.45} />
      <Vessel kind="bowl" R={1.0} H={0.3} m="woodBowl" />
      <Instances g={geo.rboxSoft()} m="doughPale" items={sheets} />
      <group scale={[0.62, 1, 0.62]}>
        <Surface R={R} profile={sauce} m="stewRed" amp={0.03} freq={6} seed={11} />
      </group>
      <Instances g={lump(101, 0.35)} m="meat" items={meat} />
      <Instances g={geo.rboxSoft()} m="potato" items={potato} />
      <Instances g={disc()} m="carrot" items={carrot} />
    </group>
  );
}
