import { useMemo } from 'react';
import { Instances, lump } from '../kit';
import { geo } from '../../three/geometries';
import { RiceDish, onSurface, riceProfile, scatter } from '../parts';

/** Eastern Province — Hasawi rice: the oasis's native red rice with chicken, browned onion and toasted almonds. */
const R = 0.82, prof = riceProfile(0.3);
export default function Hasawi() {
  const chicken = useMemo(() => scatter(16, 4, (r, i) => {
    const a = (i / 4) * Math.PI * 2 + 0.2, rr = 0.34;
    return { p: onSurface(prof, R, rr, a, 0.08), s: [0.38, 0.22, 0.28], r: [r.range(-0.2, 0.2), -a, r.range(-0.2, 0.2)], t: r.range(0.85, 1.05) };
  }), []);
  const onions = useMemo(() => scatter(18, 150, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85, s = r.range(0.012, 0.02);
    return { p: onSurface(prof, R, rr, a, 0.014), s: [s, s * 2.2, s], r: [r() * 3, r() * 6, r() * 3], t: r.range(0.7, 1.15) };
  }), []);
  const almonds = useMemo(() => scatter(19, 34, (r) => {
    const a = r() * 6.28, rr = r.range(0.05, 0.75);
    return { p: onSurface(prof, R, rr, a, 0.02), s: [0.035, 0.016, 0.022], r: [0, r() * 6, 0], t: r.range(0.9, 1.1) };
  }), []);
  return (
    <group>
      <RiceDish rice="riceRed" seed={17} />
      <Instances g={lump(51, 0.22)} m="chicken" items={chicken} />
      <Instances g={geo.grain()} m="onionFried" items={onions} />
      <Instances g={lump(3, 0.1, 2)} m="nuts" items={almonds} />
    </group>
  );
}
