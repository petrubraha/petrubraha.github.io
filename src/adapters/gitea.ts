import { extractUtcDay } from '../dates.ts';
import type { DailyCount } from '../types.ts';

const MILLISECONDS_PER_SECOND = 1000;

interface GiteaBucket {
  /** Unix seconds at the start of the bucket. */
  readonly timestamp: number;
  readonly contributions: number;
}

/** The Gitea heatmap API response: one bucket per day or per 15 minutes. */
export type GiteaFile = readonly GiteaBucket[];

/** Maps buckets to UTC days, summing every bucket that falls on the same day. */
export function parseGitea(file: GiteaFile): DailyCount[] {
  const countsByDay = new Map<string, number>();
  for (const bucket of file) {
    const day = extractUtcDay(new Date(bucket.timestamp * MILLISECONDS_PER_SECOND));
    const previousCount = countsByDay.get(day) ?? 0;
    countsByDay.set(day, previousCount + bucket.contributions);
  }
  return Array.from(countsByDay, ([date, count]) => ({ date, count }));
}
