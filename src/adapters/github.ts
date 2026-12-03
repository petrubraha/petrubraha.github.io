import type { DailyCount } from '../types.ts';

interface CalendarEntry {
  readonly date: string;
  readonly count: number;
  readonly level: number;
}

/** The GitHub contribution calendar export: yearly totals plus one entry per day. */
export interface CalendarFile {
  readonly total: Readonly<Record<string, number>>;
  readonly contributions: readonly CalendarEntry[];
}

/** Maps a calendar export to daily counts; the file's `level` and `total` are dropped. */
export function parseGithub(file: CalendarFile): DailyCount[] {
  return file.contributions.map((entry) => ({ date: entry.date, count: entry.count }));
}
