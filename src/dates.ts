const DAY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const DAY_STRING_LENGTH = 10;

const DAY_LABEL_FORMAT = new Intl.DateTimeFormat('en-US', {
  weekday: 'short',
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Parses a `YYYY-MM-DD` UTC calendar day into the Date at its UTC midnight. */
export function parseDay(day: string): Date {
  const date = new Date(`${day}T00:00:00Z`);
  const isValid = DAY_PATTERN.test(day) && extractUtcDay(date) === day;
  if (!isValid) {
    throw new RangeError(`Invalid day "${day}", expected YYYY-MM-DD`);
  }
  return date;
}

/** Gives the UTC calendar day of a Date as `YYYY-MM-DD`. */
export function extractUtcDay(date: Date): string {
  return date.toISOString().slice(0, DAY_STRING_LENGTH);
}

export function addDays(day: string, days: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + days);
  return extractUtcDay(date);
}

/** Labels a day like `Tue, 14 Apr 2026`. */
export function formatDay(day: string): string {
  const parts = DAY_LABEL_FORMAT.formatToParts(parseDay(day));
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  return `${values.weekday}, ${values.day} ${values.month} ${values.year}`;
}
