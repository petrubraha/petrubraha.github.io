import { addDays } from '../dates.ts';
import { isInRange, type DayRange } from './range.ts';

const DAYS_PER_WEEK = 7;

/** Rows are weekdays and columns are weeks, so up and down move a day and left and right a week. */
const DAY_STEP_BY_KEY: Readonly<Record<string, number>> = {
  ArrowUp: -1,
  ArrowDown: 1,
  ArrowLeft: -DAYS_PER_WEEK,
  ArrowRight: DAYS_PER_WEEK,
};

/**
 * Gives the day an arrow key moves to, staying put at the range edges.
 * Returns `undefined` for any other key.
 */
export function findNextDay(day: string, key: string, range: DayRange): string | undefined {
  const step = DAY_STEP_BY_KEY[key];
  if (step === undefined) {
    return undefined;
  }
  const nextDay = addDays(day, step);
  return isInRange(nextDay, range) ? nextDay : day;
}
