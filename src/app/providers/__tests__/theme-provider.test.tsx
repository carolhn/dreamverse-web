import { act, cleanup, render, renderHook, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useTheme } from '@/hooks/use-theme';
import { ThemeProvider } from '../theme-provider';

const STORAGE_KEY = 'dreamverse-theme';

const SYSTEM_THEME_QUERY = '(prefers-color-scheme: dark)';

describe('ThemeProvider', () => {
  let prefersDark = false;

  const listeners = new Set<() => void>();

  const mediaQuery = {
    get matches() {
      return prefersDark;
    },

    addEventListener: vi.fn((_event: string, listener: () => void) => {
      listeners.add(listener);
    }),

    removeEventListener: vi.fn((_event: string, listener: () => void) => {
      listeners.delete(listener);
    }),
  };

  beforeEach(() => {
    prefersDark = false;

    listeners.clear();

    localStorage.clear();

    document.documentElement.classList.remove('dark');

    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => mediaQuery),
    );
  });

  afterEach(() => {
    cleanup();

    vi.restoreAllMocks();

    vi.unstubAllGlobals();

    localStorage.clear();

    document.documentElement.classList.remove('dark');

    listeners.clear();
  });

  function renderTheme() {
    return renderHook(() => useTheme(), {
      wrapper: ThemeProvider,
    });
  }

  function changeSystemTheme(dark: boolean): void {
    act(() => {
      prefersDark = dark;

      listeners.forEach((listener) => listener());
    });
  }

  describe('Initialization', () => {
    it('should render its children', () => {
      render(
        <ThemeProvider>
          <h1>DreamVerse</h1>
        </ThemeProvider>,
      );

      expect(screen.getByRole('heading', { name: 'DreamVerse' })).toBeInTheDocument();
    });

    it('should use the system theme by default', () => {
      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('light');

      expect(window.matchMedia).toHaveBeenCalledWith(SYSTEM_THEME_QUERY);

      expect(document.documentElement).not.toHaveClass('dark');
    });

    it('should resolve the system theme to dark', () => {
      prefersDark = true;

      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');
    });

    it.each(['light', 'dark'] as const)('should restore the saved %s theme', (theme) => {
      localStorage.setItem(STORAGE_KEY, theme);

      const { result } = renderTheme();

      expect(result.current.theme).toBe(theme);
      expect(result.current.resolvedTheme).toBe(theme);
    });

    it('should restore the saved system preference', () => {
      localStorage.setItem(STORAGE_KEY, 'system');

      prefersDark = true;

      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('dark');
    });

    it('should ignore invalid stored preferences', () => {
      localStorage.setItem(STORAGE_KEY, 'invalid-theme');

      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('system');
    });

    it('should use light mode when matchMedia is unavailable', () => {
      vi.stubGlobal('matchMedia', undefined);

      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('light');
    });
  });

  describe('Theme changes', () => {
    it('should switch to dark mode', () => {
      const { result } = renderTheme();

      act(() => {
        result.current.setTheme('dark');
      });

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    });

    it('should switch from dark to light mode', () => {
      localStorage.setItem(STORAGE_KEY, 'dark');

      const { result } = renderTheme();

      act(() => {
        result.current.setTheme('light');
      });

      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');

      expect(document.documentElement).not.toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
    });

    it('should switch to the system theme', () => {
      prefersDark = true;

      localStorage.setItem(STORAGE_KEY, 'light');

      const { result } = renderTheme();

      act(() => {
        result.current.setTheme('system');
      });

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('system');
    });

    it('should preserve the selected theme after remounting', () => {
      const { result, unmount } = renderTheme();

      act(() => {
        result.current.setTheme('dark');
      });

      unmount();

      const restored = renderTheme();

      expect(restored.result.current.theme).toBe('dark');
      expect(restored.result.current.resolvedTheme).toBe('dark');
    });
  });

  describe('System theme changes', () => {
    it('should react to system preference changes', () => {
      const { result } = renderTheme();

      changeSystemTheme(true);

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');

      changeSystemTheme(false);

      expect(result.current.resolvedTheme).toBe('light');

      expect(document.documentElement).not.toHaveClass('dark');
    });

    it('should preserve the explicit light preference', () => {
      localStorage.setItem(STORAGE_KEY, 'light');

      const { result } = renderTheme();

      changeSystemTheme(true);

      expect(result.current.theme).toBe('light');
      expect(result.current.resolvedTheme).toBe('light');

      expect(document.documentElement).not.toHaveClass('dark');
    });

    it('should preserve the explicit dark preference', () => {
      prefersDark = true;

      localStorage.setItem(STORAGE_KEY, 'dark');

      const { result } = renderTheme();

      changeSystemTheme(false);

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');
    });

    it('should remove the system theme listener on unmount', () => {
      const { unmount } = renderTheme();

      expect(listeners.size).toBeGreaterThan(0);

      unmount();

      expect(listeners.size).toBe(0);

      expect(mediaQuery.removeEventListener).toHaveBeenCalled();
    });
  });

  describe('Storage failures', () => {
    it('should use the system theme when reading storage fails', () => {
      vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      const { result } = renderTheme();

      expect(result.current.theme).toBe('system');
      expect(result.current.resolvedTheme).toBe('light');
    });

    it('should allow theme changes when writing storage fails', () => {
      vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
        throw new Error('Storage unavailable');
      });

      const { result } = renderTheme();

      act(() => {
        result.current.setTheme('dark');
      });

      expect(result.current.theme).toBe('dark');
      expect(result.current.resolvedTheme).toBe('dark');

      expect(document.documentElement).toHaveClass('dark');
    });
  });
});
