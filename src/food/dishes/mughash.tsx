import { useMemo } from 'react';
import { Instances, Sufrah, Surface, Vessel, lump } from '../kit';
import { geo } from '../../three/geometries';
import { disc, pod, scatter } from '../parts';

/** Jazan — Mughash: lamb and vegetables slow-cooked in a carved soapstone pot that gives the dish its name. */
const Y = 0.38, R = 0.78;
const stew = (r: number) => Y + 0.03 * (1 - r * r);
const on = (r: { range: (a: number, b: number) => number; (): number }, lift: number, max = 0.85): [number, number, number] => {
  const a = r() * 6.28, rr = Math.sqrt(r()) * max;
  return [Math.cos(a) * rr * R, stew(rr) + lift, Math.sin(a) * rr * R];
};
export default function Mughash() {
  const okra = useMemo(() => scatter(2, 12, (r) => ({ p: on(r, 0.015), s: [0.06, 0.2, 0.06], r: [Math.PI / 2 + r.range(-0.3, 0.3), 0, r() * 6], t: r.range(0.85, 1.1) })), []);
  const zuc = useMemo(() => scatter(3, 7, (r) => ({ p: on(r, 0.01), s: [0.14, 0.045, 0.14], r: [r.range(-0.6, 0.6), 0, r.range(-0.6, 0.6)] })), []);
  const potato = useMemo(() => scatter(4, 8, (r) => { const s = r.range(0.1, 0.14); return { p: on(r, 0.02), s: [s, s, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.9, 1.05) }; }), []);
  const meat = useMemo(() => scatter(5, 7, (r) => { const s = r.range(0.15, 0.2); return { p: on(r, 0.025), s: [s, s * 0.75, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.85, 1.05) }; }), []);
  const tomato = useMemo(() => scatter(6, 5, (r) => { const s = r.range(0.1, 0.13); return { p: on(r, 0.015), s: [s, s * 0.7, s], r: [r() * 3, r() * 3, r() * 3] }; }), []);
  return (
    <group>
      <Sufrah R={1.4} />
      <Vessel kind="pot" R={0.92} H={0.5} m="stonePot" handles />
      <Surface R={R} profile={stew} m="stewOrange" amp={0.02} freq={5} seed={3} />
      <Instances g={pod()} m="okra" items={okra} />
      <Instances g={disc()} m="zucchiniFlesh" items={zuc} />
      <Instances g={geo.rboxSoft()} m="potato" items={potato} />
      <Instances g={lump(91, 0.35)} m="meat" items={meat} />
      <Instances g={lump(92, 0.2)} m="tomato" items={tomato} />
    </group>
  );
}
