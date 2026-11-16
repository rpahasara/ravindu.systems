/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// One delegated, rAF-throttled pointer listener for every `.glint` surface: writes the
// pointer position (relative to the surface) into --gx/--gy, which the CSS uses to
// place a specular highlight on the border. Mouse/pen only; touch gets press states.
export function installGlint(): () => void {
  if (typeof window === 'undefined' || !window.matchMedia('(hover: hover)').matches) {
    return () => {};
  }
  let frame = 0;
  let last: PointerEvent | null = null;

  const apply = () => {
    frame = 0;
    const e = last;
    if (!e) return;
    const target = e.target as Element | null;
    const el = target && target.closest ? target.closest<HTMLElement>('.glint') : null;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--gx', `${Math.round(e.clientX - r.left)}px`);
    el.style.setProperty('--gy', `${Math.round(e.clientY - r.top)}px`);
  };

  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch') return;
    last = e;
    if (!frame) frame = requestAnimationFrame(apply);
  };

  document.addEventListener('pointermove', onMove, { passive: true });
  return () => {
    document.removeEventListener('pointermove', onMove);
    if (frame) cancelAnimationFrame(frame);
  };
}
