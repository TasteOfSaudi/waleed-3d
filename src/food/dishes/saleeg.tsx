import { useMemo } from 'react';
import { Instances, Lens, RiceGrains, Sufrah, Surface, Vessel, lump } from '../kit';
import { onSurface, riceProfile, scatter } from '../parts';

/** Makkah — Saleeg: rice slow-cooked in chicken broth and milk to a creamy texture, topped with roast chicken and ghee. */
const R = 0.86, prof = riceProfile(0.16, 0.12);
export default function Saleeg() {
  const chicken = useMemo(() => scatter(6, 4, (r, i) => {
    const a = (i / 4) * Math.PI * 2 + 0.5, rr = 0.36;
    return { p: onSurface(prof, R, rr, a, 0.07), s: [0.42, 0.22, 0.3], r: [0, -a + r.range(-0.2, 0.2), 0], t: r.range(0.9, 1.05) };
  }), []);
  return (
    <group>
      <Sufrah R={1.45} />
      <Vessel kind="plate" R={1.08} H={0.16} m="ceramic" />
      {/* creamy body: smooth, glossy surface with only some grains standing proud */}
      <Surface R={R} profile={prof} m="riceCream" amp={0.035} freq={4} seed={5} />
      <RiceGrains R={R} profile={(r) => prof(r) - 0.012} m="riceCream" count={900} seed={6} />
      <Instances g={lump(41, 0.22)} m="chicken" items={chicken} />
      <Lens R={0.2} y={prof(0) - 0.006} m="ghee" h={0.03} />
      {[1.2, 3.0, 5.0].map((a, i) => { const [x, y, z] = onSurface(prof, R, 0.7, a, -0.01); return <Lens key={i} R={0.1} x={x} y={y} z={z} m="ghee" h={0.015} sx={1.4} />; })}
    </group>
  );
}
