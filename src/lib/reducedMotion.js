export function prefersReducedMotion(win = typeof window !== 'undefined' ? window : null) {
  if (!win?.matchMedia) return false;
  return win.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
