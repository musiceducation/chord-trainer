import BezierEasing from 'bezier-easing';

/** Soft settle used by progress dots, stats bars, and panel motion. */
export const easeOutSoft = BezierEasing(0.22, 1, 0.36, 1);

/** Slight overshoot matching the existing chord-name entrance curve. */
export const easeOutBack = BezierEasing(0.34, 1.56, 0.64, 1);

/** Standard ease-in-out for fades that should not bounce. */
export const easeInOut = BezierEasing(0.42, 0, 0.58, 1);

export function easedProgress(ease, t) {
  if (typeof ease !== 'function') return t;
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return ease(t);
}
