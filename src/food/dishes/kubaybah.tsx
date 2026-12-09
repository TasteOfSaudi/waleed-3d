import { useMemo } from 'react';
import { Instances, Sufrah, Vessel, type Inst } from '../kit';
import { geo } from '../../three/geometries';
import { Part, disc, scatter } from '../parts';

/** Hail — Kubaybah: vine leaves rolled around rice and minced lamb, arranged in rings and served with lemon and tomato. */
export default function Kubaybah() {
  const rolls = useMemo(() => {
    const out: Inst[] = [];
    let seed = 1;
    const rr = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    // rolls laid radially in rings, the way they are arranged on the serving plate
    const layer = (y: number, rings: number[], twist: number) => {
      for (const R of rings) {
        const n = Math.max(1, Math.floor((2 * Math.PI * R) / 0.082));
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + twist;
          out.push({ p: [Math.cos(a) * R, y, Math.sin(a) * R], s: [0.07, 0.082, 0.07], r: [0, -a, Math.PI / 2], t: 0.82 + rr() * 0.28 });
        }
      }
    };
    layer(0.11, [0.68, 0.45, 0.22], 0);
    layer(0.175, [0.52, 0.3], 0.1);
    layer(0.24, [0.12], 0.3);
    return out;
  }, []);
  const lemons = useMemo(() => scatter(3, 6, (r, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.2;
    return { p: [Math.cos(a) * 0.82, 0.09, Math.sin(a) * 0.82], s: [0.15, 0.025, 0.15], r: [r.range(-0.2, 0.2), 0, 0.3] };
  }), []);
  return (
    <group>
      <Sufrah R={1.4} />
      <Vessel kind="plate" R={1.02} H={0.1} m="ceramic" />
      <Instances g={geo.grain()} m="vineLeaf" items={rolls} />
      <Instances g={disc()} m="lemonFlesh" items={lemons} />
      {[0.7, 2.8, 4.9].map((a, i) => <Part key={i} g={disc()} m="tomato" p={[Math.cos(a) * 0.86, 0.1, Math.sin(a) * 0.86]} r={[0.2, 0, -0.2]} s={[0.12, 0.03, 0.12]} />)}
    </group>
  );
}
