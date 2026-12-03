import { describe, expect, it } from 'vitest';

import { listYearsWithContributions } from '../../src/heatmap/years.ts';
import { SOURCES, type PlatformSources } from '../../src/platforms/sources.ts';

const TODAY = '2026-12-02';

describe('listYearsWithContributions', () => {
  it('lists the years of the current data, newest first', () => {
    expect(listYearsWithContributions(SOURCES, TODAY)).toEqual([2026, 2025, 2024, 2023]);
  });

  it('skips years with only zero counts or only days after today', () => {
    const sources: PlatformSources = {
      github: [
        { date: '2022-05-01', count: 0 },
        { date: '2024-05-01', count: 2 },
        { date: '2027-01-01', count: 4 },
      ],
      gitlab: [{ date: '2025-03-01', count: 1 }],
      gitea: [],
      code: [],
    };
    expect(listYearsWithContributions(sources, TODAY)).toEqual([2025, 2024]);
  });
});
