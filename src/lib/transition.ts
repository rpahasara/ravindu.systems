/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Route transitions built on the native View Transitions API (no dependency).
//
// runViewTransition(update, morphFrom) cross-fades the page while `update` swaps the
// route synchronously. If `morphFrom` is given (the title inside the clicked card) and
// the destination page marks its heading with [data-vt-title], the title travels from
// the card to the heading instead of fading. Reduced motion and unsupported browsers
// run `update` directly, so navigation never depends on the animation.

type StartViewTransition = (cb: () => void) => {
  finished: Promise<void>;
  ready?: Promise<void>;
  updateCallbackDone?: Promise<void>;
};

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  !!window.matchMedia &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function runViewTransition(update: () => void, morphFrom?: HTMLElement | null): void {
  const start = (document as unknown as { startViewTransition?: StartViewTransition })
    .startViewTransition;
  // No animation when it would not be seen or wanted: unsupported browsers, reduced
  // motion, and non-visible documents (where frames, and so transitions, are paused).
  if (!start || prefersReducedMotion() || document.visibilityState !== 'visible') {
    update();
    return;
  }

  const source = morphFrom && morphFrom.isConnected ? morphFrom : null;
  if (source) source.style.setProperty('view-transition-name', 'vt-title');

  let dest: HTMLElement | null = null;
  let updated = false;
  // Runs exactly once, from whichever comes first: the transition, or the watchdog.
  const apply = () => {
    if (updated) return;
    updated = true;
    update();
    if (source) {
      source.style.removeProperty('view-transition-name');
      dest = document.querySelector<HTMLElement>('[data-vt-title]');
      if (dest) dest.style.setProperty('view-transition-name', 'vt-title');
    }
  };
  // The browser calls the transition's callback on a rendered frame. If no frame is
  // being produced (an occluded or throttled window that still reports "visible"), the
  // route must not wait for one: the watchdog applies it directly, without animation.
  const watchdog = window.setTimeout(apply, 450);
  try {
    const transition = start.call(document, apply);
    // A newer navigation skips this transition (the route still updates); its `ready`
    // promise then rejects with AbortError. That is expected, not an error.
    transition.ready?.catch(() => {});
    transition.updateCallbackDone?.catch(() => {});
    transition.finished
      .catch(() => {})
      .finally(() => {
        window.clearTimeout(watchdog);
        if (source) source.style.removeProperty('view-transition-name');
        if (dest) dest.style.removeProperty('view-transition-name');
      });
  } catch {
    window.clearTimeout(watchdog);
    if (source) source.style.removeProperty('view-transition-name');
    apply();
  }
}

// The title element inside the link/button that was just activated, if it opted in
// with [data-morph]. Captured on click (capture phase) and consumed by the router.
let lastMorphSource: HTMLElement | null = null;

export function installMorphCapture(): () => void {
  const onClick = (e: MouseEvent) => {
    const target = e.target as Element | null;
    const trigger = target && target.closest ? target.closest('a, button') : null;
    lastMorphSource = trigger ? trigger.querySelector<HTMLElement>('[data-morph]') : null;
    // Only valid for the navigation this click causes.
    window.setTimeout(() => {
      lastMorphSource = null;
    }, 0);
  };
  document.addEventListener('click', onClick, true);
  return () => document.removeEventListener('click', onClick, true);
}

export function takeMorphSource(): HTMLElement | null {
  const el = lastMorphSource;
  lastMorphSource = null;
  return el;
}
