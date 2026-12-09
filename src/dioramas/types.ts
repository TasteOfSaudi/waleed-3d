import type { ComponentType } from 'react';
import type { Builder } from '../three/builder';
import type { ColorFn, HeightFn } from '../three/Terrain';

export interface DioramaDef {
  seed: number;
  size: number;
  height: HeightFn;
  color: ColorFn;
  strata?: string[];
  /** Procedural instanced content (architecture, vegetation, rocks). */
  build: (b: Builder, ground: HeightFn) => void;
  /** Non-instanced custom meshes (sandstone pillars, holy-site architecture…). */
  Extra?: ComponentType<{ ground: HeightFn }>;
  water?: { level: number; x?: number; z?: number; w?: number; d?: number; color?: string };
  mist?: boolean;
  sun: { pos: [number, number, number]; color: string; intensity: number };
  sky: string;
  groundLight: string;
  camera: { pos: [number, number, number]; target: [number, number, number] };
  /** 3D anchors for the region's hotspots, same order as region.hotspots. */
  hotspots: [number, number, number][];
}

/** Colour helpers for terrain colour functions. */
export const hex = (h: string): [number, number, number] => {
  const n = parseInt(h.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};
export const mix = (a: [number, number, number], b: [number, number, number], t: number): [number, number, number] => {
  const k = Math.min(1, Math.max(0, t));
  return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
};
