import { converter } from 'culori/fn';
import { describe, expect, it } from 'vitest';

import { shade } from '../../src/color/shade.ts';
import { PLATFORMS } from '../../src/platforms/catalog.ts';
import type { Theme } from '../../src/theme/theme.ts';
import type { Level } from '../../src/types.ts';

const toOklch = converter('oklch');

const THEMES: readonly Theme[] = ['light', 'dark'];
const ACTIVE_LEVELS: readonly Level[] = [1, 2, 3, 4];
const MINIMUM_CHROMA = 0.075;
const HEX_PATTERN = /^#[0-9a-f]{6}$/;
const LIGHTNESS_TOLERANCE = 0.01;

const hues = PLATFORMS.map((platform) => platform.hue);
const ARC_START = Math.min(...hues);
const ARC_END = Math.max(...hues);

describe('shade', () => {
  it.each([
    ['light', '#ebedf0'],
    ['dark', '#2d333b'],
  ] as const)('gives level 0 the %s grey', (theme, grey) => {
    expect(shade(145, 0, theme)).toBe(grey);
  });

  it('returns a hex colour', () => {
    expect(shade(145, 3, 'light')).toMatch(HEX_PATTERN);
  });

  it('darkens with the level in light theme and lightens in dark theme', () => {
    const lightnessOf = (level: Level, theme: Theme): number =>
      toOklch(shade(195, level, theme))!.l;
    expect(lightnessOf(1, 'light')).toBeCloseTo(0.82, 2);
    expect(lightnessOf(4, 'light')).toBeLessThan(lightnessOf(1, 'light'));
    expect(lightnessOf(4, 'dark')).toBeGreaterThan(lightnessOf(1, 'dark'));
    expect(Math.abs(lightnessOf(4, 'dark') - 0.82)).toBeLessThan(LIGHTNESS_TOLERANCE);
  });

  it('stays saturated for every hue of the arc at every level and theme', () => {
    for (let hue = ARC_START; hue <= ARC_END; hue++) {
      for (const level of ACTIVE_LEVELS) {
        for (const theme of THEMES) {
          const chroma = toOklch(shade(hue, level, theme))!.c;
          expect(chroma, `hue ${hue}, level ${level}, ${theme}`).toBeGreaterThanOrEqual(
            MINIMUM_CHROMA,
          );
        }
      }
    }
  });
});
