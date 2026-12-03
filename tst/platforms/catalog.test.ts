import { describe, expect, it } from 'vitest';

import { PLATFORMS, PLATFORMS_BY_SLUG } from '../../src/platforms/catalog.ts';

/** The hue mean is only defined while every hue sits inside one arc shorter than this. */
const MAXIMUM_HUE_ARC_DEGREES = 180;

describe('platform catalog', () => {
  it('has unique slugs', () => {
    expect(PLATFORMS_BY_SLUG.size).toBe(PLATFORMS.length);
  });

  it('keeps every hue inside one arc shorter than 180°', () => {
    const hues = PLATFORMS.map((platform) => platform.hue);
    const arcDegrees = Math.max(...hues) - Math.min(...hues);
    expect(arcDegrees).toBeLessThan(MAXIMUM_HUE_ARC_DEGREES);
  });
});
