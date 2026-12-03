import type { PlatformCount, PlatformSlug } from '../types.ts';

const HALF = 2;

/** One platform's non-zero counts in the visible range, with the median of those counts. */
export interface PlatformSeries {
  readonly platform: PlatformSlug;
  readonly countsByDay: ReadonlyMap<string, number>;
  readonly median: number;
}

export function computeMedian(values: readonly number[]): number {
  if (values.length === 0) {
    throw new RangeError('Cannot take the median of no values');
  }
  const sorted = [...values].sort((first, second) => first - second);
  const middle = Math.floor(sorted.length / HALF);
  const isEvenLength = sorted.length % HALF === 0;
  return isEvenLength ? (sorted[middle - 1] + sorted[middle]) / HALF : sorted[middle];
}

/** Builds a series from non-zero counts; a platform with no non-zero day has none. */
export function createSeries(
  platform: PlatformSlug,
  countsByDay: ReadonlyMap<string, number>,
): PlatformSeries | undefined {
  if (countsByDay.size === 0) {
    return undefined;
  }
  return { platform, countsByDay, median: computeMedian([...countsByDay.values()]) };
}

/** Lists the day's non-zero contributions, each weighted by its platform's median day. */
export function weighDay(day: string, series: readonly PlatformSeries[]): PlatformCount[] {
  const contributions: PlatformCount[] = [];
  for (const platformSeries of series) {
    const count = platformSeries.countsByDay.get(day);
    if (count !== undefined) {
      const weight = count / platformSeries.median;
      contributions.push({ platform: platformSeries.platform, count, weight });
    }
  }
  return contributions;
}
