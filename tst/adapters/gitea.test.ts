import { describe, expect, it } from 'vitest';

import { parseGitea } from '../../src/adapters/gitea.ts';
import giteaFile from '../../src/data/gitea.heatmap.json';

const MIDNIGHT_2026_03_18 = 1773792000;
const FIFTEEN_MINUTES_IN_SECONDS = 900;
const LAST_SECOND_OF_DAY = 86399;

describe('parseGitea', () => {
  it('maps a timestamp to its UTC day', () => {
    expect(parseGitea([{ timestamp: MIDNIGHT_2026_03_18, contributions: 6 }])).toEqual([
      { date: '2026-03-18', count: 6 },
    ]);
  });

  it('sums buckets that fall on the same UTC day', () => {
    const file = [
      { timestamp: MIDNIGHT_2026_03_18, contributions: 2 },
      { timestamp: MIDNIGHT_2026_03_18 + FIFTEEN_MINUTES_IN_SECONDS, contributions: 3 },
      { timestamp: MIDNIGHT_2026_03_18 + LAST_SECOND_OF_DAY, contributions: 4 },
      { timestamp: MIDNIGHT_2026_03_18 + LAST_SECOND_OF_DAY + 1, contributions: 1 },
    ];

    expect(parseGitea(file)).toEqual([
      { date: '2026-03-18', count: 9 },
      { date: '2026-03-19', count: 1 },
    ]);
  });

  it('keeps one day per entry of the real file', () => {
    const days = parseGitea(giteaFile);
    expect(days).toHaveLength(giteaFile.length);
    expect(days[0]).toEqual({ date: '2026-03-18', count: 6 });
  });
});
