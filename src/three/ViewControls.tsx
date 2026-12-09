import type { StageApi, ViewPreset } from './Stage';

/** Accessible on-screen camera controls shared by dioramas and dish viewers. */
export function ViewControls({ apiRef, presets, dark = false }: { apiRef: React.RefObject<StageApi | null>; presets: { label: string; view: ViewPreset }[]; dark?: boolean }) {
  const btn = `focus-ring rounded-full px-3 py-1.5 text-xs font-medium backdrop-blur transition ${dark ? 'bg-brown/55 text-ivory hover:bg-brown/75' : 'bg-ivory/85 text-brown ring-1 ring-gold/40 hover:bg-ivory'}`;
  return (
    <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="التحكم بالعرض ثلاثي الأبعاد">
      <button className={btn} onClick={() => apiRef.current?.zoom(0.8)} aria-label="تكبير">＋</button>
      <button className={btn} onClick={() => apiRef.current?.zoom(1.25)} aria-label="تصغير">－</button>
      {presets.map((p) => (
        <button key={p.label} className={btn} onClick={() => apiRef.current?.goTo(p.view)}>{p.label}</button>
      ))}
    </div>
  );
}
