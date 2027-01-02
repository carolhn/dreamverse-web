import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/app/providers/theme-provider';
import { useTheme } from '../use-theme';

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();

    document.documentElement.classList.remove('dark');
  });

  afterEach(() => {
    cleanup();

    localStorage.clear();

    document.documentElement.classList.remove('dark');
  });

  it('should provide access to the theme context', () => {
    localStorage.setItem('dreamverse-theme', 'light');

    const { result } = renderHook(() => useTheme(), {
      wrapper: ThemeProvider,
    });

    expect(result.current.theme).toBe('light');
    expect(result.current.resolvedTheme).toBe('light');
    expect(result.current.setTheme).toBeTypeOf('function');
  });

  it('should allow consumers to update the theme', () => {
    const { result } = renderHook(() => useTheme(), {
      wrapper: ThemeProvider,
    });

    act(() => {
      result.current.setTheme('dark');
    });

    expect(result.current.theme).toBe('dark');
    expect(result.current.resolvedTheme).toBe('dark');
  });

  it('should reject usage outside the ThemeProvider', () => {
    expect(() => {
      renderHook(() => useTheme());
    }).toThrow('useTheme must be used within a ThemeProvider.');
  });
});
