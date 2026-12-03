import { PLATFORMS_BY_SLUG } from '../platforms/catalog.ts';
import type { PlatformCount } from '../types.ts';

const FULL_TURN_DEGREES = 360;
const RADIANS_PER_DEGREE = Math.PI / 180;

/**
 * The weight-weighted circular mean of the platforms' hues, in degrees from 0 to 360.
 * An empty list gives 0; only level 0 days have one, and their shade ignores the hue.
 */
export function mixHue(contributions: readonly PlatformCount[]): number {
  let sine = 0;
  let cosine = 0;
  for (const contribution of contributions) {
    const platform = PLATFORMS_BY_SLUG.get(contribution.platform);
    if (platform === undefined) {
      throw new RangeError(`Unknown platform "${contribution.platform}"`);
    }
    const angle = platform.hue * RADIANS_PER_DEGREE;
    sine += contribution.weight * Math.sin(angle);
    cosine += contribution.weight * Math.cos(angle);
  }
  const degrees = Math.atan2(sine, cosine) / RADIANS_PER_DEGREE;
  return (degrees + FULL_TURN_DEGREES) % FULL_TURN_DEGREES;
}
