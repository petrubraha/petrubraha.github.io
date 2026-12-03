import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';

import { parseTheme, resolveTheme, type Theme, type ThemePreference } from '../theme/theme.ts';

/** Shared with the inline script in `index.html`, which must use the same key. */
const STORAGE_KEY = 'theme';
const DARK_SCHEME_QUERY = '(prefers-color-scheme: dark)';
const FALLBACK_PREFERENCE: ThemePreference = 'system';

function readStoredPreference(): ThemePreference {
  try {
    return parseTheme(localStorage.getItem(STORAGE_KEY));
  } catch {
    return FALLBACK_PREFERENCE;
  }
}

function storePreference(preference: ThemePreference): void {
  try {
    localStorage.setItem(STORAGE_KEY, preference);
  } catch {
    // Blocked storage only loses the choice on reload; the page still repaints.
  }
}

function subscribeToSystemTheme(onChange: () => void): () => void {
  const query = window.matchMedia(DARK_SCHEME_QUERY);
  query.addEventListener('change', onChange);
  return () => query.removeEventListener('change', onChange);
}

function readSystemTheme(): Theme {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? 'dark' : 'light';
}

export interface ThemeState {
  readonly preference: ThemePreference;
  readonly theme: Theme;
  readonly choosePreference: (preference: ThemePreference) => void;
}

/** Keeps the theme preference in storage and on `<html data-theme>`, following the system on `system`. */
export function useTheme(): ThemeState {
  const [preference, setPreference] = useState(readStoredPreference);
  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, readSystemTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (preference === 'system') {
      delete root.dataset.theme;
    } else {
      root.dataset.theme = preference;
    }
  }, [preference]);

  const choosePreference = useCallback((nextPreference: ThemePreference) => {
    storePreference(nextPreference);
    setPreference(nextPreference);
  }, []);

  return { preference, theme: resolveTheme(preference, systemTheme), choosePreference };
}
