import { useMemo } from 'react';
import { Instances, Sufrah, Surface, Vessel, lump } from '../kit';
import { geo } from '../../three/geometries';
import { disc, scatter } from '../parts';

/** Riyadh — Marqooq: thin sheets of wheat dough simmered in a lamb and vegetable stew with black lime. */
const Y = 0.25, R = 0.86;
const stew = (r: number) => Y + 0.025 * (1 - r * r);
export default function Marqooq() {
  const dough = useMemo(() => scatter(2, 16, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.62;
    return { p: [Math.cos(a) * rr * R, stew(rr) + 0.012, Math.sin(a) * rr * R], s: [r.range(0.22, 0.32), 0.022, r.range(0.18, 0.26)], r: [r.range(-0.25, 0.25), r() * 6, r.range(-0.25, 0.25)], t: r.range(0.92, 1.05) };
  }), []);
  const zucchini = useMemo(() => scatter(3, 9, (r) => {
    const a = r() * 6.28, rr = r.range(0.2, 0.8);
    return { p: [Math.cos(a) * rr * R, stew(rr) + 0.01, Math.sin(a) * rr * R], s: [0.13, 0.04, 0.13], r: [r.range(-0.5, 0.5), 0, r.range(-0.5, 0.5)] };
  }), []);
  const meat = useMemo(() => scatter(4, 8, (r) => {
    const a = r() * 6.28, rr = r.range(0.1, 0.75), s = r.range(0.14, 0.2);
    return { p: [Math.cos(a) * rr * R, stew(rr) + 0.02, Math.sin(a) * rr * R], s: [s, s * 0.75, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.85, 1.05) };
  }), []);
  const veg = useMemo(() => scatter(5, 10, (r) => {
    const a = r() * 6.28, rr = r.range(0.1, 0.8), s = r.range(0.09, 0.13);
    return { p: [Math.cos(a) * rr * R, stew(rr) + 0.015, Math.sin(a) * rr * R], s: [s, s * 0.8, s], r: [r() * 3, r() * 3, r() * 3] };
  }), []);
  const loomi = useMemo(() => scatter(6, 3, (r) => {
    const a = r() * 6.28, rr = r.range(0.3, 0.7);
    return { p: [Math.cos(a) * rr * R, stew(rr) + 0.03, Math.sin(a) * rr * R], s: [0.08, 0.075, 0.08], r: [r() * 3, 0, r() * 3] };
  }), []);
  return (
    <group>
      <Sufrah R={1.4} />
      <Vessel kind="bowl" R={1.0} H={0.36} m="clay" />
      <Surface R={R} profile={stew} m="stewRed" amp={0.02} freq={5} seed={8} />
      <Instances g={geo.rboxSoft()} m="doughPale" items={dough} />
      <Instances g={disc()} m="zucchiniFlesh" items={zucchini} />
      <Instances g={lump(61, 0.35)} m="meat" items={meat} />
      <Instances g={lump(62, 0.3)} m="eggplant" items={veg.slice(0, 5)} />
      <Instances g={lump(63, 0.25)} m="tomato" items={veg.slice(5)} />
      <Instances g={lump(64, 0.15)} m="woodDark" items={loomi} />
    </group>
  );
}
