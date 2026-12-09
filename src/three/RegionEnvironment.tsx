import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import type { Region } from '../data/regions';
import type { DioramaDef } from '../dioramas/types';
import { dioramaLoaders } from '../dioramas';
import { hasWebGL } from '../scenes/mapGeometry';
import HeritageEnvironment from '../components/HeritageEnvironment';

const DioramaView = lazy(() => import('./DioramaView'));

export default function RegionEnvironment({ region }: { region: Region }) {
  const reduced = !!useReducedMotion();
  const webgl = useMemo(hasWebGL, []);
  const [def, setDef] = useState<DioramaDef | null>(null);
  const loader = dioramaLoaders[region.id];
  useEffect(() => {
    let live = true;
    setDef(null);
    loader?.().then((d) => live && setDef(d));
    return () => { live = false; };
  }, [loader]);

  if (!webgl || !loader) return <HeritageEnvironment region={region} />;
  return (
    <Suspense fallback={<div className="absolute inset-0 grid place-items-center bg-sand text-sm text-brown/60">جارٍ تحميل المجسم…</div>}>
      {def ? <DioramaView region={region} def={def} reduced={reduced} /> : <div className="absolute inset-0 grid place-items-center bg-sand text-sm text-brown/60">جارٍ تحميل المجسم…</div>}
    </Suspense>
  );
}
