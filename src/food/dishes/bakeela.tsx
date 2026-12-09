import { useMemo } from 'react';
import { Instances, Lens, Sufrah, Surface, Vessel, lump } from '../kit';
import { scatter } from '../parts';

/** Al-Jouf — Bakeela: pitted Hulwat Al-Jouf dates kneaded with toasted samh flour and ghee, pressed by hand. */
const R = 0.72;
const mound = (r: number, a: number) => {
  const body = 0.1 + 0.36 * Math.pow(Math.max(0, 1 - r * r), 0.7);
  const grooves = r > 0.25 && r < 0.92 ? 0.022 * Math.pow(Math.max(0, Math.cos(a * 5)), 6) : 0;
  return body - grooves - 0.07 * Math.exp(-Math.pow(r / 0.22, 2));
};
export default function Bakeela() {
  const balls = useMemo(() => scatter(2, 6, (r, i) => {
    const a = (i / 6) * Math.PI * 2 + 0.25;
    return { p: [Math.cos(a) * 1.18, 0.065, Math.sin(a) * 1.18], s: [0.13, 0.11, 0.13], r: [r() * 3, r() * 3, r() * 3], t: r.range(0.9, 1.1) };
  }), []);
  const flour = useMemo(() => scatter(5, 60, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.85, s = r.range(0.01, 0.018);
    return { p: [Math.cos(a) * rr * R, mound(rr, a) + 0.004, Math.sin(a) * rr * R], s: [s, s * 0.5, s], r: [0, r() * 6, 0] };
  }), []);
  return (
    <group>
      <Sufrah R={1.45} />
      <Vessel kind="bowl" R={0.92} H={0.2} m="woodBowl" />
      <Surface R={R} profile={mound} m="datePaste" amp={0.03} freq={7} seed={4} rings={56} seg={120} />
      <Lens R={0.14} y={mound(0, 0) - 0.005} m="ghee" h={0.04} />
      <Instances g={lump(71, 0.3)} m="datePaste" items={balls} />
      <Instances g={lump(72, 0.5, 1)} m="doughPale" items={flour} />
    </group>
  );
}
