import { useMemo, useRef, useState } from 'react';
import type { Region } from '../data/regions';
import type { DioramaDef } from '../dioramas/types';
import { Builder, BuiltMeshes } from './builder';
import { HotspotMarkers, HotspotProjector } from './Hotspots3D';
import { Stage, type StageApi } from './Stage';
import { Mist, Terrain, Water } from './Terrain';
import { ViewControls } from './ViewControls';

function DioramaScene({ def, still }: { def: DioramaDef; still: boolean }) {
  const builder = useMemo(() => {
    const b = new Builder(def.seed);
    def.build(b, def.height);
    return b;
  }, [def]);
  const Extra = def.Extra;
  return (
    <group>
      <Terrain size={def.size} height={def.height} color={def.color} strata={def.strata} />
      <BuiltMeshes builder={builder} />
      {Extra && <Extra ground={def.height} />}
      {def.water && <Water size={def.size} level={def.water.level} x={def.water.x} z={def.water.z} w={def.water.w} d={def.water.d} color={def.water.color} still={still} />}
      {def.mist && <Mist area={def.size + 2} y={[1.6, 3]} seed={def.seed} still={still} />}
    </group>
  );
}

/** Full-bleed interactive diorama for a region. Touch devices tap "explore" first so the page still scrolls. */
export default function DioramaView({ region, def, reduced }: { region: Region; def: DioramaDef; reduced: boolean }) {
  const apiRef = useRef<StageApi | null>(null);
  const els = useRef<(HTMLDivElement | null)[]>([]);
  const touch = typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;
  const [interactive, setInteractive] = useState(!touch);
  const [ready, setReady] = useState(false);
  // portrait screens: pull the camera back along its own direction so the whole plinth stays in frame
  const home = useMemo(() => {
    const aspect = typeof window !== 'undefined' ? window.innerWidth / window.innerHeight : 1.6;
    const k = aspect >= 1.2 ? 1 : Math.min(2.1, Math.pow(1.2 / aspect, 0.85));
    const [px, py, pz] = def.camera.pos, [tx, ty, tz] = def.camera.target;
    return { pos: [tx + (px - tx) * k, ty + (py - ty) * k, tz + (pz - tz) * k] as [number, number, number], target: def.camera.target };
  }, [def]);
  const far = Math.hypot(home.pos[0] - home.target[0], home.pos[1] - home.target[1], home.pos[2] - home.target[2]) * 1.25;
  const hotspots = region.sacred ? [] : region.hotspots;
  const anchors = region.sacred ? [] : def.hotspots;

  return (
    <div className="absolute inset-0">
      <div className="absolute inset-0" style={{ background: `radial-gradient(ellipse at 50% 30%, #fffaf0 0%, #f1e7d6 55%, #e3d4bb 100%)` }} />
      <Stage
        className="absolute inset-0"
        view={home}
        minDistance={4}
        maxDistance={Math.max(20, far)}
        maxPolar={1.36}
        sun={def.sun}
        sky={def.sky}
        ground={def.groundLight}
        shadowSize={def.size * 0.75}
        contact={{ y: -1.6, scale: def.size * 2 }}
        apiRef={apiRef}
        autoRotate={!reduced}
        label={`مجسم ثلاثي الأبعاد: ${region.environment}`}
        onReady={() => setReady(true)}
      >
        <DioramaScene def={def} still={reduced} />
        {anchors.length > 0 && <HotspotProjector anchors={anchors} els={els} />}
      </Stage>
      {anchors.length > 0 && interactive && <HotspotMarkers hotspots={hotspots} els={els} />}

      {/* soft scrim so the white hero title keeps its contrast over the light backdrop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[#3a2a1c]/70 via-[#3a2a1c]/25 to-transparent" />
      {!ready && <div className="absolute inset-0 grid place-items-center text-sm text-brown/60">جارٍ بناء المجسم…</div>}

      {/* touch: a transparent layer keeps page scrolling until the visitor chooses to explore */}
      {touch && !interactive && (
        <div className="absolute inset-0 z-10" onClick={() => setInteractive(true)}>
          <button className="focus-ring absolute top-[42%] left-1/2 -translate-x-1/2 rounded-full bg-ivory/90 px-4 py-2 text-sm font-medium text-brown shadow-lg">
            اضغط لاستكشاف المجسم
          </button>
        </div>
      )}

      <div className="absolute top-20 left-4 z-20 flex flex-col items-start gap-2 sm:top-24 sm:left-6">
        <ViewControls apiRef={apiRef} presets={[{ label: 'إعادة الضبط', view: home }, { label: 'من الأعلى', view: { pos: [0.01, 13, 0.6], target: [0, 0, 0] } }]} />
        {touch && interactive && (
          <button className="focus-ring rounded-full bg-green px-3 py-1.5 text-xs text-ivory" onClick={() => setInteractive(false)}>إنهاء الاستكشاف</button>
        )}
        <p className="hidden text-[11px] text-brown/60 sm:block">اسحب للتدوير · Ctrl + العجلة للتكبير</p>
      </div>
    </div>
  );
}
