import type { DioramaDef } from './types';

/** One lazy chunk per region: only the active region's diorama is downloaded and built. */
export const dioramaLoaders: Record<string, () => Promise<DioramaDef>> = {
  riyadh: () => import('./riyadh').then((m) => m.riyadh),
  qassim: () => import('./qassim').then((m) => m.qassim),
  hail: () => import('./hail').then((m) => m.hail),
  jouf: () => import('./jouf').then((m) => m.jouf),
  northern: () => import('./northern').then((m) => m.northern),
  tabuk: () => import('./tabuk').then((m) => m.tabuk),
  madinah: () => import('./madinah').then((m) => m.madinah),
  makkah: () => import('./makkah').then((m) => m.makkah),
  baha: () => import('./baha').then((m) => m.baha),
  asir: () => import('./asir').then((m) => m.asir),
  jazan: () => import('./jazan').then((m) => m.jazan),
  najran: () => import('./najran').then((m) => m.najran),
  eastern: () => import('./eastern').then((m) => m.eastern),
};
