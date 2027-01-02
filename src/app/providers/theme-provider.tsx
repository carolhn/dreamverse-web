import { useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { ThemeContext } from './theme-context';
import type { ResolvedTheme, Theme } from './theme-context';
import type { ReactNode } from 'react';

const STORAGE_KEY = 'dreamverse-theme';

const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)';

interface ThemeProviderProps {
  children: ReactNode;
}

function getStoredTheme(): Theme {
  try {
    const storedTheme = localStorage.getItem(STORAGE_KEY);

    if (storedTheme === 'light' || storedTheme === 'dark' || storedTheme === 'system') {
      return storedTheme;
    }
  } catch {
    // Storage may be unavailable.
  }

  return 'system';
}

function getSystemTheme(): ResolvedTheme {
  return window.matchMedia?.(SYSTEM_THEME_QUERY).matches ? 'dark' : 'light';
}

function subscribeToSystemTheme(onChange: () => void): () => void {
  if (typeof window.matchMedia !== 'function') {
    return () => undefined;
  }

  const mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY);

  mediaQuery.addEventListener('change', onChange);

  return () => {
    mediaQuery.removeEventListener('change', onChange);
  };
}

export function ThemeProvider({ children }: ThemeProviderProps) {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);

  const systemTheme = useSyncExternalStore(subscribeToSystemTheme, getSystemTheme);

  const resolvedTheme = theme === 'system' ? systemTheme : theme;

  useEffect(() => {
    document.documentElement.classList.toggle('dark', resolvedTheme === 'dark');
  }, [resolvedTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      // Theme changes remain available without persistence.
    }
  }, [theme]);

  const value = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
    }),
    [theme, resolvedTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
