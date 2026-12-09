import { useMemo } from 'react';
import { Instances, Lens, lump } from '../kit';
import { RiceDish, onSurface, riceProfile, scatter } from '../parts';

/** Northern Borders — Mulayhiya: rice and lamb drenched in melted dried yoghurt (aqit) and ghee, scattered with parsley. */
const R = 0.82, prof = riceProfile(0.3);
export default function Mulayhiya() {
  const meat = useMemo(() => scatter(5, 7, (r, i) => {
    const a = (i / 7) * Math.PI * 2 + r.range(-0.2, 0.2), rr = i === 6 ? 0 : r.range(0.25, 0.5);
    const s = r.range(0.2, 0.28);
    return { p: onSurface(prof, R, rr, a, 0.06), s: [s, s * 0.7, s * 0.9], r: [r() * 0.4, r() * 6, r() * 0.4], t: r.range(0.85, 1.05) };
  }), []);
  const parsley = useMemo(() => scatter(9, 120, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.9, s = r.range(0.018, 0.035);
    return { p: onSurface(prof, R, rr, a, 0.012), s: [s, s * 0.4, s], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.8, 1.2) };
  }), []);
  return (
    <group>
      <RiceDish rice="rice" seed={3} />
      <Instances g={lump(11, 0.38)} m="meat" items={meat} />
      {/* the aqit sauce pools over the top and runs down the sides */}
      <Lens R={0.42} y={prof(0) - 0.01} m="sauceWhite" h={0.05} sx={1.1} sz={0.9} />
      {[0.4, 2.2, 4.1].map((a, i) => { const [x, y, z] = onSurface(prof, R, 0.62, a, -0.015); return <Lens key={i} R={0.17} x={x} y={y} z={z} m="sauceWhite" h={0.03} sx={1.3} />; })}
      <Lens R={0.12} y={prof(0) + 0.03} m="ghee" h={0.02} />
      <Instances g={lump(2, 0.6, 1)} m="parsley" items={parsley} />
    </group>
  );
}
