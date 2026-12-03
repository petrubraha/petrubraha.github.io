import { describe, expect, it } from 'vitest';

import { parseTheme, resolveTheme } from '../../src/theme/theme.ts';

describe('parseTheme', () => {
  it.each(['light', 'dark', 'system'])('keeps the valid value %s', (stored) => {
    expect(parseTheme(stored)).toBe(stored);
  });

  it.each(['Dark', 'blue', ''])('turns the unknown value %j into system', (stored) => {
    expect(parseTheme(stored)).toBe('system');
  });

  it.each([null, undefined])('turns a missing value (%s) into system', (stored) => {
    expect(parseTheme(stored)).toBe('system');
  });
});

describe('resolveTheme', () => {
  it.each([
    ['light', 'light', 'light'],
    ['light', 'dark', 'light'],
    ['dark', 'light', 'dark'],
    ['dark', 'dark', 'dark'],
    ['system', 'light', 'light'],
    ['system', 'dark', 'dark'],
  ] as const)('%s with a %s system gives %s', (preference, systemTheme, expected) => {
    expect(resolveTheme(preference, systemTheme)).toBe(expected);
  });
});
