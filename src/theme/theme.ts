export const THEME_PREFERENCES = ['light', 'dark', 'system'] as const;

export type ThemePreference = (typeof THEME_PREFERENCES)[number];

/** The theme the page is painted in once `system` is resolved. */
export type Theme = Exclude<ThemePreference, 'system'>;

const DEFAULT_PREFERENCE: ThemePreference = 'system';

function isThemePreference(value: string): value is ThemePreference {
  return (THEME_PREFERENCES as readonly string[]).includes(value);
}

/** Reads a stored preference; anything unknown or missing means `system`. */
export function parseTheme(stored: string | null | undefined): ThemePreference {
  if (stored === null || stored === undefined || !isThemePreference(stored)) {
    return DEFAULT_PREFERENCE;
  }
  return stored;
}

export function resolveTheme(preference: ThemePreference, systemTheme: Theme): Theme {
  return preference === 'system' ? systemTheme : preference;
}
