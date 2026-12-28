import { readStoredLanguage } from './storageKeys.js';
import { formatText } from './utils.js';

function offerReload() {
  if (window.confirm(formatText(readStoredLanguage(), 'appUpdate'))) window.location.reload();
}

/** Hand every file this page loads to the service worker, which was not yet running on a first visit. */
function cacheLoadedFiles() {
  const urls = new Set();
  const send = () => navigator.serviceWorker.controller?.postMessage({ type: 'CACHE_FILES', urls: [...urls] });

  new PerformanceObserver((list) => {
    list.getEntries().forEach(({ name }) => {
      const url = new URL(name);
      if (url.origin === window.location.origin && !url.pathname.startsWith('/api/')) urls.add(url.href);
    });
    send();
  }).observe({ type: 'resource', buffered: true });
  navigator.serviceWorker.addEventListener('controllerchange', send);
}

/** A tab left open during a deploy asks for files that no longer exist. */
function watchForMissingFiles() {
  let isChecking = false;
  window.addEventListener('vite:preloadError', async () => {
    if (isChecking) return;
    isChecking = true;
    try {
      const response = await fetch('/', { cache: 'no-store' });
      const page = await response.text();
      const currentScript = new URL(import.meta.url).pathname;
      if (response.ok && !page.includes(currentScript)) offerReload();
    } catch {
      // Offline: the page already shows its own loading error
    }
    isChecking = false;
  });
}

export function startAppUpdates() {
  watchForMissingFiles();
  if (!('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
  navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data?.type === 'APP_UPDATE_AVAILABLE') offerReload();
  });
  cacheLoadedFiles();
}
