import { describe, expect, it } from 'vitest';
import { easeInOut, easeOutBack, easeOutSoft, easedProgress } from '../lib/motionEase.js';
import { reorderLookupQueue } from '../lib/chordLookup.js';

describe('bezier easing curves', () => {
  it('maps the unit interval through each practice curve', () => {
    for (const ease of [easeOutSoft, easeOutBack, easeInOut]) {
      expect(ease(0)).toBeCloseTo(0, 5);
      expect(ease(1)).toBeCloseTo(1, 5);
      expect(easedProgress(ease, -1)).toBe(0);
      expect(easedProgress(ease, 2)).toBe(1);
    }
    expect(easeOutSoft(0.5)).toBeGreaterThan(0.5);
  });
});

describe('lookup queue reorder', () => {
  it('moves a queued chord and ignores invalid indexes', () => {
    const queue = [{ id: 1 }, { id: 2 }, { id: 3 }];
    expect(reorderLookupQueue(queue, 0, 2).map((item) => item.id)).toEqual([2, 3, 1]);
    expect(reorderLookupQueue(queue, 2, 0).map((item) => item.id)).toEqual([3, 1, 2]);
    expect(reorderLookupQueue(queue, 1, 1)).toBe(queue);
    expect(reorderLookupQueue(queue, -1, 0)).toBe(queue);
    expect(reorderLookupQueue(null, 0, 1)).toEqual([]);
  });
});
