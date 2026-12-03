import { describe, expect, it } from 'vitest';

import { addDays, extractUtcDay, formatDay, parseDay } from '../src/dates.ts';

describe('test environment', () => {
  it('runs in a timezone far from UTC', () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe('America/Los_Angeles');
  });
});

describe('parseDay', () => {
  it('gives the UTC midnight of the day', () => {
    expect(parseDay('2026-04-14').toISOString()).toBe('2026-04-14T00:00:00.000Z');
  });

  it.each(['2026-4-14', '2026-02-30', 'not a day', ''])('rejects %j', (day) => {
    expect(() => parseDay(day)).toThrow(RangeError);
  });
});

describe('extractUtcDay', () => {
  it('uses the UTC day, not the local one', () => {
    expect(extractUtcDay(new Date('2026-04-14T23:30:00Z'))).toBe('2026-04-14');
  });
});

describe('addDays', () => {
  it.each([
    ['2026-01-31', 1, '2026-02-01'],
    ['2026-12-31', 1, '2027-01-01'],
    ['2027-01-01', -1, '2026-12-31'],
    ['2024-02-28', 1, '2024-02-29'],
    ['2026-03-07', 364, '2027-03-06'],
  ])('%s plus %i days is %s', (day, days, expected) => {
    expect(addDays(day, days)).toBe(expected);
  });

  it('crosses the US daylight saving change without drift', () => {
    expect(addDays('2026-03-07', 2)).toBe('2026-03-09');
  });
});

describe('formatDay', () => {
  it('labels the UTC weekday under a foreign timezone', () => {
    expect(formatDay('2026-04-14')).toBe('Tue, 14 Apr 2026');
  });

  it('labels the first day of a year', () => {
    expect(formatDay('2026-01-01')).toBe('Thu, 1 Jan 2026');
  });

  it('uses three-letter months', () => {
    expect(formatDay('2026-09-14')).toBe('Mon, 14 Sep 2026');
  });
});
