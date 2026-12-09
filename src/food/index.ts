import type { ComponentType } from 'react';

/** One lazy chunk per dish: only the active region's model is downloaded and built. */
export const dishLoaders: Record<string, () => Promise<{ default: ComponentType }>> = {
  riyadh: () => import('./dishes/marqooq'),
  qassim: () => import('./dishes/kleija'),
  hail: () => import('./dishes/kubaybah'),
  jouf: () => import('./dishes/bakeela'),
  northern: () => import('./dishes/mulayhiya'),
  tabuk: () => import('./dishes/sayadiyah'),
  madinah: () => import('./dishes/madini'),
  makkah: () => import('./dishes/saleeg'),
  baha: () => import('./dishes/maqna'),
  asir: () => import('./dishes/areeka'),
  jazan: () => import('./dishes/mughash'),
  najran: () => import('./dishes/ruqsh'),
  eastern: () => import('./dishes/hasawi'),
};
