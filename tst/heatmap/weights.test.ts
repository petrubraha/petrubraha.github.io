import { describe, expect, it } from 'vitest';

import { computeMedian, createSeries, weighDay } from '../../src/heatmap/weights.ts';

describe('computeMedian', () => {
  it.each([
    [[5], 5],
    [[9, 1, 4], 4],
    [[4, 1, 3, 10], 3.5],
  ])('of %j is %d', (values, expected) => {
    expect(computeMedian(values)).toBe(expected);
  });

  it('rejects an empty list', () => {
    expect(() => computeMedian([])).toThrow(RangeError);
  });
});

describe('createSeries', () => {
  it('stores the median of the counts', () => {
    const countsByDay = new Map([
      ['2026-01-01', 2],
      ['2026-01-02', 8],
      ['2026-01-03', 4],
    ]);
    expect(createSeries('github', countsByDay)?.median).toBe(4);
  });

  it('gives no series for a platform without contributions', () => {
    expect(createSeries('github', new Map())).toBeUndefined();
  });
});

describe('weighDay', () => {
  const github = {
    platform: 'github' as const,
    countsByDay: new Map([['2026-01-01', 40]]),
    median: 20,
  };
  const gitlab = {
    platform: 'gitlab' as const,
    countsByDay: new Map([['2026-01-01', 1]]),
    median: 2,
  };

  it('divides each count by its platform median', () => {
    expect(weighDay('2026-01-01', [github, gitlab])).toEqual([
      { platform: 'github', count: 40, weight: 2 },
      { platform: 'gitlab', count: 1, weight: 0.5 },
    ]);
  });

  it('leaves out platforms without a count that day', () => {
    expect(weighDay('2026-01-02', [github, gitlab])).toEqual([]);
  });
});
