import { describe, expect, it } from 'vitest';

import { formatCountLabel, formatDayLabel, formatHeadingLabel } from '../../src/heatmap/labels.ts';

describe('formatCountLabel', () => {
  it.each([
    [0, 'No contributions'],
    [1, '1 contribution'],
    [12, '12 contributions'],
    [1053, '1,053 contributions'],
  ])('labels %i as %s', (count, expected) => {
    expect(formatCountLabel(count)).toBe(expected);
  });
});

describe('formatDayLabel', () => {
  it('joins the day and its count', () => {
    const day = { date: '2026-04-14', count: 12, level: 2 as const, contributions: [] };
    expect(formatDayLabel(day)).toBe('Tue, 14 Apr 2026: 12 contributions');
  });
});

describe('formatHeadingLabel', () => {
  it('names the rolling year', () => {
    expect(formatHeadingLabel(4987, undefined)).toBe('4,987 contributions in the last year');
  });

  it('names a calendar year', () => {
    expect(formatHeadingLabel(1053, 2025)).toBe('1,053 contributions in 2025');
  });
});
