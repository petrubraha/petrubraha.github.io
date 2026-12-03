import { describe, expect, it } from 'vitest';

import { mergeDays } from '../../src/heatmap/merge.ts';
import {
  createCalendarYear,
  createRollingYear,
  ROLLING_YEAR_DAYS,
} from '../../src/heatmap/range.ts';
import { SOURCES, type PlatformSources } from '../../src/platforms/sources.ts';
import type { CombinedDay } from '../../src/types.ts';

const TODAY = '2026-12-02';
const JANUARY_FIRST_WEEK = { start: '2026-01-01', end: '2026-01-07' };

const SAMPLE_SOURCES: PlatformSources = {
  github: [
    { date: '2026-01-02', count: 10 },
    { date: '2026-01-01', count: 0 },
    { date: '2026-01-03', count: 30 },
    { date: '2025-12-31', count: 99 },
  ],
  gitlab: [
    { date: '2026-01-02', count: 1 },
    { date: '2026-01-04', count: 3 },
  ],
  gitea: [],
  code: [{ date: '2026-01-05', count: 0 }],
};

function sumDayCounts(days: readonly CombinedDay[]): number {
  return days.reduce((total, day) => total + day.count, 0);
}

describe('mergeDays', () => {
  it('zero-fills every day of the range', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['github'], JANUARY_FIRST_WEEK);
    expect(days.map((day) => day.date)).toEqual([
      '2026-01-01',
      '2026-01-02',
      '2026-01-03',
      '2026-01-04',
      '2026-01-05',
      '2026-01-06',
      '2026-01-07',
    ]);
    expect(days[5]).toEqual({ date: '2026-01-06', count: 0, level: 0, contributions: [] });
  });

  it('sums the raw counts of the selected platforms per day', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['github', 'gitlab'], JANUARY_FIRST_WEEK);
    expect(days.map((day) => day.count)).toEqual([0, 11, 30, 3, 0, 0, 0]);
  });

  it('leaves zero counts and unselected platforms out of the contributions', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['github', 'code'], JANUARY_FIRST_WEEK);
    expect(days[0].contributions).toEqual([]);
    expect(days[1].contributions.map((contribution) => contribution.platform)).toEqual(['github']);
    expect(days[4].contributions).toEqual([]);
  });

  it('weighs each count by its platform median in the range', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['github', 'gitlab'], JANUARY_FIRST_WEEK);
    expect(days[1].contributions).toEqual([
      { platform: 'github', count: 10, weight: 0.5 },
      { platform: 'gitlab', count: 1, weight: 0.5 },
    ]);
    expect(days[2].contributions).toEqual([{ platform: 'github', count: 30, weight: 1.5 }]);
    expect(days[3].contributions).toEqual([{ platform: 'gitlab', count: 3, weight: 1.5 }]);
  });

  it('levels days by their weight scores, not their raw counts', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['github', 'gitlab'], JANUARY_FIRST_WEEK);
    expect(days.map((day) => day.level)).toEqual([0, 1, 2, 2, 0, 0, 0]);
  });

  it('gives an all-zero range level 0 everywhere', () => {
    const days = mergeDays(SAMPLE_SOURCES, ['gitea', 'code'], JANUARY_FIRST_WEEK);
    expect(days).toHaveLength(7);
    expect(days.every((day) => day.level === 0 && day.contributions.length === 0)).toBe(true);
  });

  it('cuts the future zero days of the real GitHub file at today', () => {
    const days = mergeDays(SOURCES, ['github'], createRollingYear(TODAY));
    expect(days).toHaveLength(ROLLING_YEAR_DAYS);
    expect(days[days.length - 1].date).toBe(TODAY);
  });

  it('keeps the real yearly totals', () => {
    expect(sumDayCounts(mergeDays(SOURCES, ['github'], createCalendarYear(2025, TODAY)))).toBe(
      1053,
    );
    expect(sumDayCounts(mergeDays(SOURCES, ['code'], createCalendarYear(2025, TODAY)))).toBe(773);
  });
});
