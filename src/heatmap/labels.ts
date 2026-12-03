import { formatDay } from '../dates.ts';
import type { CombinedDay } from '../types.ts';

const COUNT_FORMAT = new Intl.NumberFormat('en-US');

/** Says how many contributions there are, like `1 contribution` or `No contributions`. */
export function formatCountLabel(count: number): string {
  if (count === 0) {
    return 'No contributions';
  }
  const noun = count === 1 ? 'contribution' : 'contributions';
  return `${COUNT_FORMAT.format(count)} ${noun}`;
}

/** Labels a square, like `Tue, 14 Apr 2026: 12 contributions`. */
export function formatDayLabel(day: CombinedDay): string {
  return `${formatDay(day.date)}: ${formatCountLabel(day.count)}`;
}

/** Titles the heatmap; `undefined` stands for the rolling last year. */
export function formatHeadingLabel(total: number, year: number | undefined): string {
  const period = year === undefined ? 'the last year' : String(year);
  return `${formatCountLabel(total)} in ${period}`;
}
