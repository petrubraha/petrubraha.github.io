import { describe, expect, it } from 'vitest';

import { mixHue } from '../../src/color/hue.ts';
import { GITHUB, GITLAB } from '../../src/platforms/catalog.ts';
import type { PlatformCount, PlatformSlug } from '../../src/types.ts';

const PRECISION_DIGITS = 6;

describe('mixHue', () => {
  it('keeps the hue of a single platform', () => {
    expect(mixHue([{ platform: 'github', count: 3, weight: 1.4 }])).toBeCloseTo(
      GITHUB.hue,
      PRECISION_DIGITS,
    );
  });

  it('gives 225° for equal GitHub and GitLab weights', () => {
    const contributions: PlatformCount[] = [
      { platform: 'github', count: 40, weight: 1 },
      { platform: 'gitlab', count: 2, weight: 1 },
    ];
    expect(mixHue(contributions)).toBeCloseTo(225, PRECISION_DIGITS);
  });

  it('leans toward the heavier platform', () => {
    const contributions: PlatformCount[] = [
      { platform: 'github', count: 1, weight: 3 },
      { platform: 'gitlab', count: 1, weight: 1 },
    ];
    const hue = mixHue(contributions);
    expect(hue).toBeGreaterThan(GITHUB.hue);
    expect(hue).toBeLessThan(225);
    expect(hue).toBeLessThan(GITLAB.hue);
  });

  it('gives 0 for no contributions', () => {
    expect(mixHue([])).toBe(0);
  });

  it('rejects an unknown platform', () => {
    const contributions = [{ platform: 'svn' as PlatformSlug, count: 1, weight: 1 }];
    expect(() => mixHue(contributions)).toThrow(RangeError);
  });
});
