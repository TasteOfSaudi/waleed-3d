import { useMemo } from 'react';
import { Instances, lump } from '../kit';
import { geo } from '../../three/geometries';
import { RiceDish, onSurface, riceProfile, scatter } from '../parts';

/** Madinah — Madini rice: saffron-tinted rice with tender lamb, whole green chillies, fried onion and cardamom. */
const R = 0.82, prof = riceProfile(0.3);
export default function Madini() {
  const lamb = useMemo(() => scatter(3, 5, (r, i) => {
    const a = (i / 5) * Math.PI * 2, rr = i === 0 ? 0.05 : 0.42;
    const s = r.range(0.28, 0.36);
    return { p: onSurface(prof, R, rr, a, 0.08), s: [s, s * 0.72, s * 0.85], r: [r() * 0.3, r() * 6, r() * 0.3], t: r.range(0.85, 1.05) };
  }), []);
  const chillies = useMemo(() => scatter(6, 8, (r, i) => {
    const a = (i / 8) * Math.PI * 2 + 0.3, rr = 0.72;
    return { p: onSurface(prof, R, rr, a, 0.035), s: [0.035, 0.07, 0.035], r: [Math.PI / 2, 0, -a + r.range(-0.3, 0.3)], t: r.range(0.85, 1.1) };
  }), []);
  const onions = useMemo(() => scatter(8, 140, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85, s = r.range(0.012, 0.02);
    return { p: onSurface(prof, R, rr, a, 0.014), s: [s, s * 2.2, s], r: [r() * 3, r() * 6, r() * 3], t: r.range(0.7, 1.15) };
  }), []);
  const cardamom = useMemo(() => scatter(14, 18, (r) => {
    const a = r() * 6.28, rr = r.range(0.2, 0.9), s = 0.02;
    return { p: onSurface(prof, R, rr, a, 0.015), s: [s, s * 1.4, s], r: [r() * 3, r() * 6, r() * 3] };
  }), []);
  return (
    <group>
      <RiceDish rice="riceYellow" seed={13} />
      <Instances g={lump(31, 0.32)} m="meat" items={lamb} />
      <Instances g={geo.grain()} m="pepperGreen" items={chillies} />
      <Instances g={geo.grain()} m="onionFried" items={onions} />
      <Instances g={geo.grain()} m="cardamom" items={cardamom} />
    </group>
  );
}
