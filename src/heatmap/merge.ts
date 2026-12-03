import type { PlatformSources } from '../platforms/sources.ts';
import type { CombinedDay, DailyCount, PlatformCount, PlatformSlug } from '../types.ts';
import { assignLevels } from './levels.ts';
import { isInRange, listDaysInRange, type DayRange } from './range.ts';
import { createSeries, weighDay, type PlatformSeries } from './weights.ts';

/** Sums the non-zero counts that fall inside the range, keyed by day. */
function collectCountsInRange(
  dailyCounts: readonly DailyCount[],
  range: DayRange,
): Map<string, number> {
  const countsByDay = new Map<string, number>();
  for (const { date, count } of dailyCounts) {
    if (count > 0 && isInRange(date, range)) {
      countsByDay.set(date, (countsByDay.get(date) ?? 0) + count);
    }
  }
  return countsByDay;
}

function sumContributions(
  contributions: readonly PlatformCount[],
  field: 'count' | 'weight',
): number {
  return contributions.reduce((total, contribution) => total + contribution[field], 0);
}

/** Zero-fills the range and combines the selected platforms into one entry per day. */
export function mergeDays(
  sources: PlatformSources,
  platforms: readonly PlatformSlug[],
  range: DayRange,
): CombinedDay[] {
  const series: PlatformSeries[] = [];
  for (const platform of platforms) {
    const platformSeries = createSeries(platform, collectCountsInRange(sources[platform], range));
    if (platformSeries !== undefined) {
      series.push(platformSeries);
    }
  }

  const days = listDaysInRange(range);
  const contributionsByDay = days.map((day) => weighDay(day, series));
  const scores = contributionsByDay.map((contributions) =>
    sumContributions(contributions, 'weight'),
  );
  const levels = assignLevels(scores);

  return days.map((date, index) => ({
    date,
    count: sumContributions(contributionsByDay[index], 'count'),
    level: levels[index],
    contributions: contributionsByDay[index],
  }));
}
