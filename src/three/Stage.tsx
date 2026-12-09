import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, OrbitControls, PerformanceMonitor } from '@react-three/drei';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';

export interface ViewPreset { pos: [number, number, number]; target: [number, number, number] }
export interface StageApi { goTo: (v: ViewPreset) => void; zoom: (f: number) => void }

const isTouch = () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches;

/** Smoothly animates camera + target to a preset; hands control back when it arrives. */
function CameraDirector({ controls, apiRef, initial, autoRotate }: { controls: React.RefObject<OrbitControlsImpl | null>; apiRef: React.RefObject<StageApi | null>; initial: ViewPreset; autoRotate: boolean }) {
  const { camera } = useThree();
  const goal = useRef<{ pos: THREE.Vector3; target: THREE.Vector3 } | null>(null);
  const idle = useRef(0);
  useEffect(() => {
    camera.position.set(...initial.pos);
    controls.current?.target.set(...initial.target);
    controls.current?.update();
    apiRef.current = {
      goTo: (v) => { goal.current = { pos: new THREE.Vector3(...v.pos), target: new THREE.Vector3(...v.target) }; idle.current = 0; },
      zoom: (f) => {
        const c = controls.current; if (!c) return;
        const dir = camera.position.clone().sub(c.target);
        const len = THREE.MathUtils.clamp(dir.length() * f, c.minDistance, c.maxDistance);
        goal.current = { pos: c.target.clone().add(dir.setLength(len)), target: c.target.clone() };
      },
    };
  }, [camera, controls, apiRef, initial]);
  useFrame((_, dt) => {
    const c = controls.current;
    if (!c) return;
    if (goal.current) {
      const k = 1 - Math.pow(0.004, dt);
      camera.position.lerp(goal.current.pos, k);
      c.target.lerp(goal.current.target, k);
      if (camera.position.distanceTo(goal.current.pos) < 0.01) goal.current = null;
    }
    // auto-rotation pauses while the visitor interacts and resumes after a quiet moment
    idle.current += dt;
    c.autoRotate = autoRotate && idle.current > 5 && !goal.current;
    c.update();
  });
  useEffect(() => {
    const c = controls.current;
    if (!c) return;
    const stop = () => { idle.current = 0; goal.current = null; };
    c.addEventListener('start', stop);
    c.addEventListener('change', () => { if (!c.autoRotate) idle.current = Math.min(idle.current, 0.5); });
    return () => c.removeEventListener('start', stop);
  }, [controls]);
  return null;
}

/**
 * Shared 3D stage for dioramas and dishes: studio lighting, soft shadows, orbit + pinch,
 * Ctrl/⌘+wheel zoom (plain wheel keeps scrolling the page), adaptive resolution, pause off-screen.
 */
export function Stage({
  children, view, minDistance, maxDistance, maxPolar = 1.38, minPolar = 0.05, sun, sky = '#fff6e6', ground = '#c4a477',
  shadowSize = 7, contact = { y: -1.4, scale: 14 }, apiRef, autoRotate = true, label, className, onReady,
}: {
  children: ReactNode; view: ViewPreset; minDistance: number; maxDistance: number; maxPolar?: number; minPolar?: number;
  sun: { pos: [number, number, number]; color: string; intensity: number }; sky?: string; ground?: string; shadowSize?: number;
  contact?: { y: number; scale: number } | null; apiRef: React.RefObject<StageApi | null>; autoRotate?: boolean; label: string; className?: string; onReady?: () => void;
}) {
  const controls = useRef<OrbitControlsImpl | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const touch = isTouch();
  const [dpr, setDpr] = useState(() => Math.min(touch ? 1.5 : 1.75, window.devicePixelRatio || 1));
  const shadowMap = touch ? 1024 : 2048;

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: '100px' });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const onWheel = useCallback((e: React.WheelEvent) => {
    if (!(e.ctrlKey || e.metaKey)) return;
    e.preventDefault();
    apiRef.current?.zoom(e.deltaY > 0 ? 1.12 : 0.89);
  }, [apiRef]);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const block = (e: WheelEvent) => { if (e.ctrlKey || e.metaKey) e.preventDefault(); };
    el.addEventListener('wheel', block, { passive: false });
    return () => el.removeEventListener('wheel', block);
  }, []);

  return (
    <div ref={wrap} className={className} onWheel={onWheel}>
      <Canvas
        shadows
        dpr={dpr}
        frameloop={visible ? 'always' : 'never'}
        camera={{ position: view.pos, fov: 32, near: 0.05, far: 120 }}
        gl={{ antialias: true, powerPreference: 'high-performance', alpha: true }}
        onCreated={({ gl }) => { gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 1.05; onReady?.(); }}
        aria-label={label}
        style={{ touchAction: 'pan-y' }}
      >
        <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(touch ? 1.5 : 1.75, window.devicePixelRatio || 1))} />
        <hemisphereLight args={[sky, ground, 0.75]} />
        <directionalLight
          position={sun.pos}
          intensity={sun.intensity}
          color={sun.color}
          castShadow
          shadow-mapSize={[shadowMap, shadowMap]}
          shadow-bias={-0.0004}
          shadow-normalBias={0.025}
          shadow-radius={4}
        >
          <orthographicCamera attach="shadow-camera" args={[-shadowSize, shadowSize, shadowSize, -shadowSize, 0.5, 60]} />
        </directionalLight>
        <directionalLight position={[-sun.pos[0], sun.pos[1] * 0.6, -sun.pos[2]]} intensity={0.35} color="#dfe8ff" />
        <Environment resolution={128} frames={1}>
          <Lightformer intensity={1.6} position={[0, 6, 4]} scale={[10, 4, 1]} color="#fff3df" />
          <Lightformer intensity={0.8} position={[-6, 2, -2]} scale={[4, 4, 1]} color="#e9d7b8" />
          <Lightformer intensity={0.6} position={[6, 2, 3]} scale={[4, 4, 1]} color="#ffffff" />
          <Lightformer intensity={0.5} rotation-x={Math.PI / 2} position={[0, -4, 0]} scale={[10, 10, 1]} color="#c4a477" />
        </Environment>
        {children}
        {contact && <ContactShadows position={[0, contact.y, 0]} scale={contact.scale} blur={2.8} opacity={0.4} far={3} frames={1} color="#392e26" />}
        <OrbitControls
          ref={controls}
          makeDefault
          enablePan={false}
          enableZoom={touch}
          enableDamping
          dampingFactor={0.08}
          rotateSpeed={0.6}
          autoRotateSpeed={0.45}
          minDistance={minDistance}
          maxDistance={maxDistance}
          minPolarAngle={minPolar}
          maxPolarAngle={maxPolar}
        />
        <CameraDirector controls={controls} apiRef={apiRef} initial={view} autoRotate={autoRotate} />
      </Canvas>
    </div>
  );
}
