import {
  clampChroma,
  formatHex,
  modeLrgb,
  modeOklab,
  modeOklch,
  modeRgb,
  useMode as registerMode,
  type Oklch,
} from 'culori/fn';

import type { Theme } from '../theme/theme.ts';
import type { Level } from '../types.ts';

registerMode(modeRgb);
registerMode(modeLrgb);
registerMode(modeOklab);
registerMode(modeOklch);

/** Lightness of levels 1 to 4; dark theme reverses it so busier days stand out from the page. */
const LIGHTNESS_BY_THEME: Readonly<Record<Theme, readonly number[]>> = {
  light: [0.82, 0.72, 0.62, 0.52],
  dark: [0.52, 0.62, 0.72, 0.82],
};

const EMPTY_DAY_BY_THEME: Readonly<Record<Theme, string>> = {
  light: '#ebedf0',
  dark: '#2d333b',
};

/** A chroma above any sRGB colour, which `clampChroma` lowers to the gamut edge. */
const OUT_OF_GAMUT_CHROMA = 0.4;
const GAMUT_CHROMA_SHARE = 0.9;

/** Gives the hex colour of a day square; level 0 is the theme's neutral grey. */
export function computeShade(hue: number, level: Level, theme: Theme): string {
  if (level === 0) {
    return EMPTY_DAY_BY_THEME[theme];
  }
  const lightness = LIGHTNESS_BY_THEME[theme][level - 1];
  const target: Oklch = { mode: 'oklch', l: lightness, c: OUT_OF_GAMUT_CHROMA, h: hue };
  const gamutEdge = clampChroma(target, 'oklch');
  const color: Oklch = { ...target, c: gamutEdge.c * GAMUT_CHROMA_SHARE };
  return formatHex(color);
}
