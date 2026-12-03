import type { PlatformSources } from '../platforms/sources.ts';

const YEAR_LENGTH = 4;

/**
 * Lists the years with a non-zero count on any platform up to today, newest first.
 * It ignores the platform filter, so the year buttons stay put while chips change.
 */
export function listYearsWithContributions(sources: PlatformSources, today: string): number[] {
  const years = new Set<number>();
  for (const dailyCounts of Object.values(sources)) {
    for (const { date, count } of dailyCounts) {
      if (count > 0 && date <= today) {
        years.add(Number(date.slice(0, YEAR_LENGTH)));
      }
    }
  }
  return [...years].sort((first, second) => second - first);
}
