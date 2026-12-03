import { describe, expect, it } from 'vitest';

import { countLabel, dayLabel, headingLabel } from '../../src/heatmap/labels.ts';

describe('countLabel', () => {
  it.each([
    [0, 'No contributions'],
    [1, '1 contribution'],
    [12, '12 contributions'],
    [1053, '1,053 contributions'],
  ])('labels %i as %s', (count, expected) => {
    expect(countLabel(count)).toBe(expected);
  });
});

describe('dayLabel', () => {
  it('joins the day and its count', () => {
    const day = { date: '2026-04-14', count: 12, level: 2 as const, contributions: [] };
    expect(dayLabel(day)).toBe('Tue, 14 Apr 2026: 12 contributions');
  });
});

describe('headingLabel', () => {
  it('names the rolling year', () => {
    expect(headingLabel(4987, undefined)).toBe('4,987 contributions in the last year');
  });

  it('names a calendar year', () => {
    expect(headingLabel(1053, 2025)).toBe('1,053 contributions in 2025');
  });
});
