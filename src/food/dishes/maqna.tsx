import { useMemo } from 'react';
import { Instances, Lens, Sufrah, Surface, Vessel, lump } from '../kit';
import { scatter } from '../parts';

/** Al-Baha — Khubzat Al-Maqna: a thick round wheat loaf baked buried in embers, with a cracked, scored crust. */
const R = 0.72;
const loaf = (r: number, a: number) => {
  const dome = 0.04 + 0.3 * Math.pow(Math.max(0, 1 - Math.pow(r, 2.4)), 0.45);
  const score = r > 0.15 && r < 0.85 ? 0.025 * Math.pow(Math.max(0, Math.cos(a * 3)), 40) : 0;
  return dome - score;
};
export default function Maqna() {
  const ash = useMemo(() => scatter(3, 70, (r) => {
    const a = r() * 6.28, rr = Math.sqrt(r()) * 0.95, s = r.range(0.01, 0.025);
    return { p: [Math.cos(a) * rr * R, loaf(rr, a) + 0.003, Math.sin(a) * rr * R], s: [s, s * 0.4, s], r: [0, r() * 6, 0], t: r.range(0.6, 1.1) };
  }), []);
  return (
    <group>
      <Sufrah R={1.45} />
      <Vessel kind="tray" R={1.0} H={0.05} m="woodBowl" />
      <group position={[-0.12, 0.04, 0]}>
        <Surface R={R} profile={loaf} m="bread" amp={0.045} freq={6} seed={9} rings={56} seg={128} />
        <Instances g={lump(81, 0.5, 1)} m="woodDark" items={ash} />
      </group>
      {/* the stone baking pot (maqna) and a cup of ghee */}
      <group position={[0.78, 0.04, -0.55]} scale={0.32}>
        <Vessel kind="pot" R={0.9} H={0.8} m="stonePot" handles />
      </group>
      <group position={[0.8, 0.04, 0.6]} scale={0.2}>
        <Vessel kind="cup" R={0.9} H={0.7} m="clay" />
        <Lens R={0.8} y={0.55} m="ghee" h={0.05} />
      </group>
    </group>
  );
}
