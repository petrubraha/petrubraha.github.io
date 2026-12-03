import { describe, expect, it } from 'vitest';

import {
  createCalendarYear,
  createRollingYear,
  isInRange,
  listDaysInRange,
  ROLLING_YEAR_DAYS,
} from '../../src/heatmap/range.ts';

const TODAY = '2026-12-02';

describe('createRollingYear', () => {
  it('ends today and spans 365 days', () => {
    const range = createRollingYear(TODAY);
    expect(range).toEqual({ start: '2025-12-03', end: TODAY });
    expect(listDaysInRange(range)).toHaveLength(ROLLING_YEAR_DAYS);
  });
});

describe('createCalendarYear', () => {
  it('covers a whole past year', () => {
    const range = createCalendarYear(2024, TODAY);
    expect(range).toEqual({ start: '2024-01-01', end: '2024-12-31' });
    expect(listDaysInRange(range)).toHaveLength(366);
  });

  it('cuts the current year at today', () => {
    expect(createCalendarYear(2026, TODAY)).toEqual({ start: '2026-01-01', end: TODAY });
  });
});

describe('isInRange', () => {
  const range = { start: '2026-01-01', end: '2026-01-31' };

  it.each([
    ['2026-01-01', true],
    ['2026-01-31', true],
    ['2025-12-31', false],
    ['2026-02-01', false],
  ])('%s is inside: %s', (day, expected) => {
    expect(isInRange(day, range)).toBe(expected);
  });
});

describe('listDaysInRange', () => {
  it('lists every day oldest first', () => {
    expect(listDaysInRange({ start: '2025-12-30', end: '2026-01-01' })).toEqual([
      '2025-12-30',
      '2025-12-31',
      '2026-01-01',
    ]);
  });

  it('rejects an empty range', () => {
    expect(() => listDaysInRange({ start: '2026-01-02', end: '2026-01-01' })).toThrow(RangeError);
  });
});
