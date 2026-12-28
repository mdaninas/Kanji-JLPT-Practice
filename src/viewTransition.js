import { flushSync } from 'react-dom';

/** Run a state update as a cross-fade where the browser supports it. */
export function withViewTransition(update) {
  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (!document.startViewTransition || reduceMotion) {
    update();
    return;
  }
  const transition = document.startViewTransition(() => flushSync(update));
  // A newer transition or a hidden tab skips the animation; the update still runs.
  transition.ready.catch(() => {});
}
