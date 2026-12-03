import { describe, expect, it } from 'vitest';

import { parseCode } from '../../src/adapters/code.ts';
import { parseGithub, type CalendarFile } from '../../src/adapters/github.ts';
import codeFile from '../../src/data/code.heatmap.json';
import githubFile from '../../src/data/github.heatmap.json';
import type { DailyCount } from '../../src/types.ts';

const YEAR_LENGTH = 4;

function sumCountsByYear(days: readonly DailyCount[]): Record<string, number> {
  const totals: Record<string, number> = {};
  for (const day of days) {
    const year = day.date.slice(0, YEAR_LENGTH);
    totals[year] = (totals[year] ?? 0) + day.count;
  }
  return totals;
}

describe('parseGithub', () => {
  it('maps unsorted entries to their own counts and drops the level', () => {
    const file: CalendarFile = {
      total: { '2025': 3, '2026': 5 },
      contributions: [
        { date: '2026-01-02', count: 5, level: 4 },
        { date: '2025-12-31', count: 3, level: 2 },
      ],
    };

    expect(parseGithub(file)).toEqual([
      { date: '2026-01-02', count: 5 },
      { date: '2025-12-31', count: 3 },
    ]);
  });

  it('reads the real file, which lists years newest first', () => {
    const days = parseGithub(githubFile);
    expect(days[0].date > days[days.length - 1].date).toBe(true);
  });

  it('keeps every yearly total of the GitHub file', () => {
    const totals = sumCountsByYear(parseGithub(githubFile));
    expect(totals).toEqual(githubFile.total);
    expect(totals['2025']).toBe(1053);
  });
});

describe('parseCode', () => {
  it('keeps every yearly total of the Code file', () => {
    const totals = sumCountsByYear(parseCode(codeFile));
    expect(totals).toEqual(codeFile.total);
    expect(totals['2025']).toBe(773);
  });
});
