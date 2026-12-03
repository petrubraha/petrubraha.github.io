import { addDays } from '../dates.ts';

/** The days shown by default: today and the 364 days before it. */
export const ROLLING_YEAR_DAYS = 365;

/** An inclusive range of UTC days, both as `YYYY-MM-DD`. */
export interface DayRange {
  readonly start: string;
  readonly end: string;
}

export function createRollingYear(today: string): DayRange {
  return { start: addDays(today, 1 - ROLLING_YEAR_DAYS), end: today };
}

/** Jan 1 to Dec 31 of the year, cut at today. */
export function createCalendarYear(year: number, today: string): DayRange {
  const start = `${year}-01-01`;
  const yearEnd = `${year}-12-31`;
  const end = yearEnd < today ? yearEnd : today;
  return { start, end };
}

export function isInRange(day: string, range: DayRange): boolean {
  return range.start <= day && day <= range.end;
}

/** Lists every day of a non-empty range, oldest first. */
export function listDaysInRange(range: DayRange): string[] {
  if (range.start > range.end) {
    throw new RangeError(`Empty range from ${range.start} to ${range.end}`);
  }
  const days: string[] = [];
  for (let day = range.start; day <= range.end; day = addDays(day, 1)) {
    days.push(day);
  }
  return days;
}
