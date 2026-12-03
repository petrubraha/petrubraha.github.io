import { describe, expect, it } from 'vitest';

import { findNextDay } from '../../src/heatmap/navigation.ts';

const RANGE = { start: '2026-01-01', end: '2026-01-31' };

describe('findNextDay', () => {
  it.each([
    ['ArrowUp', '2026-01-14'],
    ['ArrowDown', '2026-01-16'],
    ['ArrowLeft', '2026-01-08'],
    ['ArrowRight', '2026-01-22'],
  ])('%s from 15 Jan goes to %s', (key, expected) => {
    expect(findNextDay('2026-01-15', key, RANGE)).toBe(expected);
  });

  it.each([
    ['2026-01-01', 'ArrowUp'],
    ['2026-01-03', 'ArrowLeft'],
    ['2026-01-31', 'ArrowDown'],
    ['2026-01-28', 'ArrowRight'],
  ])('stays on %s when %s leaves the range', (day, key) => {
    expect(findNextDay(day, key, RANGE)).toBe(day);
  });

  it('ignores keys other than arrows', () => {
    expect(findNextDay('2026-01-15', 'Enter', RANGE)).toBeUndefined();
  });
});
