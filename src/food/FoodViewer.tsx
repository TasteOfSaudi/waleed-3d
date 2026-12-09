import { lazy, Suspense, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Region } from '../data/regions';
import { Stage, type StageApi, type ViewPreset } from '../three/Stage';
import { ViewControls } from '../three/ViewControls';
import { dishLoaders } from './index';

const HOME: ViewPreset = { pos: [2.1, 1.9, 2.6], target: [0, 0.15, 0] };
const TOP: ViewPreset = { pos: [0.001, 3.9, 0.01], target: [0, 0, 0] };
const SIDE: ViewPreset = { pos: [3.4, 0.45, 0], target: [0, 0.18, 0] };

/** Genuine 3D dish: real geometry from every angle, 360° orbit, zoom, top/side views, reset. */
export default function FoodViewer({ region }: { region: Region }) {
  const reduced = !!useReducedMotion();
  const apiRef = useRef<StageApi | null>(null);
  const Dish = useMemo(() => lazy(dishLoaders[region.id]), [region.id]);
  const touch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  const [active, setActive] = useState(!touch);
  return (
    <div className="mx-auto w-full max-w-xl">
      <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-[radial-gradient(circle_at_50%_35%,#fffaf1,#efe3cf_60%,#e2d1b5)] ring-1 ring-gold/40">
        <Stage
          className="absolute inset-0"
          view={HOME}
          minDistance={1.6}
          maxDistance={6}
          maxPolar={1.52}
          sun={{ pos: [3, 5, 2.5], color: '#fff1dc', intensity: 2.2 }}
          shadowSize={2}
          contact={{ y: -0.02, scale: 5 }}
          apiRef={apiRef}
          autoRotate={!reduced}
          label={`نموذج ثلاثي الأبعاد لطبق ${region.dish.name}`}
        >
          <Suspense fallback={null}>
            <Dish />
          </Suspense>
        </Stage>
        {touch && !active && (
          <button className="absolute inset-0 z-10 grid place-items-end pb-5" onClick={() => setActive(true)} aria-label="تفعيل التفاعل مع النموذج">
            <span className="rounded-full bg-ivory/90 px-4 py-2 text-sm font-medium text-brown shadow">اضغط للتدوير والتكبير</span>
          </button>
        )}
        <div className="absolute top-3 left-3 z-20">
          <ViewControls apiRef={apiRef} presets={[{ label: 'إعادة الضبط', view: HOME }, { label: 'من الأعلى', view: TOP }, { label: 'من الجانب', view: SIDE }]} />
        </div>
      </div>
      <p className="mt-3 text-center text-xs text-brown/60">نموذج ثلاثي الأبعاد حقيقي — اسحب للتدوير 360°، و{touch ? 'إصبعين' : 'Ctrl + العجلة'} للتكبير</p>
    </div>
  );
}
