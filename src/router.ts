import { useSyncExternalStore } from 'react';

/**
 * Minimal history router that works under a sub-path (the site lives at /waleed-3d/).
 * App code always uses root-relative paths ('/', '/region/asir'); the base is added and
 * stripped here, so routes stay the same wherever the site is hosted.
 */
const BASE = import.meta.env.BASE_URL.replace(/\/$/, ''); // '' or '/waleed-3d'

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());
window.addEventListener('popstate', notify);

/** Current path inside the app, without the base: '/' or '/region/asir/'. */
function appPath() {
  const p = location.pathname;
  if (BASE && (p === BASE || p.startsWith(BASE + '/'))) return p.slice(BASE.length) || '/';
  return p;
}

/** Full URL path for an app path, including the base. */
export function href(path: string) {
  return BASE + path;
}

export function navigate(path: string) {
  if (path === appPath()) return;
  history.pushState(null, '', href(path));
  window.scrollTo({ top: 0 });
  notify();
}

export function usePath() {
  return useSyncExternalStore(
    (cb) => { listeners.add(cb); return () => listeners.delete(cb); },
    appPath,
  );
}
