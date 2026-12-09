import { useMemo, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AnimatePresence, motion } from 'framer-motion';
import * as THREE from 'three';
import type { Hotspot } from '../data/regions';

/** Inside the canvas: projects 3D anchors to screen space each frame and writes DOM transforms. */
export function HotspotProjector({ anchors, els }: { anchors: [number, number, number][]; els: React.RefObject<(HTMLDivElement | null)[]> }) {
  const { camera, size } = useThree();
  const v = useMemo(() => new THREE.Vector3(), []);
  const toCam = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    anchors.forEach((a, i) => {
      const el = els.current?.[i];
      if (!el) return;
      v.set(...a);
      toCam.copy(camera.position).sub(v);
      const facing = toCam.y > -0.2; // hide when the camera looks from underneath
      v.project(camera);
      const on = facing && v.z < 1 && Math.abs(v.x) < 0.95 && Math.abs(v.y) < 0.9;
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`;
      el.style.opacity = on ? '1' : '0';
      el.style.pointerEvents = on ? 'auto' : 'none';
    });
  });
  return null;
}

/** Outside the canvas: the clickable markers with their info cards. */
export function HotspotMarkers({ hotspots, els }: { hotspots: Hotspot[]; els: React.RefObject<(HTMLDivElement | null)[]> }) {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {hotspots.map((hs, i) => (
        <div key={i} ref={(n) => { if (els.current) els.current[i] = n; }} className="absolute top-0 left-0 z-10 transition-opacity duration-300" style={{ opacity: 0 }}>
          <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-label={hs.title} className="focus-ring group relative -translate-x-1/2 -translate-y-1/2">
            <span className="absolute inset-0 animate-ping rounded-full bg-ivory/60 motion-reduce:hidden" />
            <span className="relative grid h-8 w-8 place-items-center rounded-full border-2 border-ivory bg-terra/90 text-base leading-none text-ivory shadow-lg transition group-hover:scale-110">
              {open === i ? '×' : '+'}
            </span>
          </button>
          <AnimatePresence>
            {open === i && (
              <motion.div initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 6 }} role="note"
                className="absolute top-6 -right-28 w-56 rounded-2xl bg-ivory/95 p-4 text-sm leading-6 shadow-xl ring-1 ring-gold/40 sm:w-64">
                <p className="font-bold text-green">{hs.title}</p>
                <p className="mt-1 text-brown/80">{hs.text}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </>
  );
}
