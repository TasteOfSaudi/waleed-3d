import { useMemo } from 'react';
import { Instances, lump } from '../kit';
import { geo } from '../../three/geometries';
import { Part, RiceDish, onSurface, riceProfile, scatter, wedge } from '../parts';

/** Tabuk — Sayadiyah: cumin-browned rice cooked in fish stock, crowned with fried fish, caramelised onion and lemon. */
const R = 0.82, prof = riceProfile(0.28);
export default function Sayadiyah() {
  const fish = useMemo(() => scatter(4, 4, (r, i) => {
    const a = (i / 4) * Math.PI * 2 + 0.4, rr = 0.3;
    return { p: onSurface(prof, R, rr, a, 0.05), s: [0.5, 0.12, 0.2], r: [0, -a + r.range(-0.2, 0.2), r.range(-0.15, 0.15)], t: r.range(0.9, 1.05) };
  }), []);
  const onions = useMemo(() => scatter(8, 160, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85, s = r.range(0.012, 0.02);
    return { p: onSurface(prof, R, rr, a, 0.014), s: [s, s * 2.2, s], r: [r() * 3, r() * 6, r() * 3], t: r.range(0.7, 1.15) };
  }), []);
  const nuts = useMemo(() => scatter(12, 40, (r) => {
    const a = r() * 6.28, rr = r.range(0.1, 0.7), s = r.range(0.018, 0.024);
    return { p: onSurface(prof, R, rr, a, 0.02), s: [s, s * 1.1, s], r: [r() * 3, r() * 6, r() * 3], t: r.range(0.9, 1.1) };
  }), []);
  return (
    <group>
      <RiceDish rice="riceBrown" plate="ceramic" seed={7} />
      <Instances g={lump(21, 0.12)} m="fishSkin" items={fish} />
      <Instances g={geo.grain()} m="onionFried" items={onions} />
      <Instances g={geo.grain()} m="nuts" items={nuts} />
      {[0.9, 2.6, 4.4, 5.6].map((a, i) => (
        <Part key={i} g={wedge()} m="lemon" p={[Math.cos(a) * 1.0, 0.11, Math.sin(a) * 1.0]} r={[0, -a, 0]} s={[0.22, 0.12, 0.14]} />
      ))}
    </group>
  );
}
