import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/theme-provider';
import logoDark from '@/assets/brand/dreamverse-logo-dark.svg';
import logoLight from '@/assets/brand/dreamverse-logo-light.svg';
import logoSymbol from '@/assets/brand/dreamverse-symbol.svg';
import { useTheme } from '@/hooks/use-theme';
import { Logo } from '../logo';
import type { ComponentProps } from 'react';

const STORAGE_KEY = 'dreamverse-theme';

describe('Logo', () => {
  let prefersDark = false;

  beforeEach(() => {
    prefersDark = false;

    localStorage.clear();

    document.documentElement.classList.remove('dark');

    vi.stubGlobal(
      'matchMedia',
      vi.fn((query: string) => ({
        matches: query === '(prefers-color-scheme: dark)' && prefersDark,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
  });

  afterEach(() => {
    cleanup();

    vi.unstubAllGlobals();

    localStorage.clear();

    document.documentElement.classList.remove('dark');
  });

  function renderLogo(props: ComponentProps<typeof Logo> = {}) {
    return render(
      <ThemeProvider>
        <Logo {...props} />
      </ThemeProvider>,
    );
  }

  function getLogo() {
    return screen.getByRole('img', {
      name: 'DreamVerse',
    });
  }

  describe('Rendering', () => {
    it('should render an accessible logo', () => {
      renderLogo();

      expect(getLogo()).toBeInTheDocument();
    });

    it('should render the full logo by default', () => {
      localStorage.setItem(STORAGE_KEY, 'light');

      renderLogo();

      expect(getLogo()).toHaveAttribute('src', logoLight);
    });

    it('should support custom class names', () => {
      renderLogo({
        className: 'h-12',
      });

      expect(getLogo()).toHaveClass('h-12');

      expect(getLogo()).not.toHaveClass('h-8');
    });

    it('should preserve full logo dimensions', () => {
      renderLogo();

      expect(getLogo()).toHaveAttribute('width', '322');
      expect(getLogo()).toHaveAttribute('height', '70');
    });
  });

  describe('Theme support', () => {
    it('should render the light logo in light mode', () => {
      localStorage.setItem(STORAGE_KEY, 'light');

      renderLogo();

      expect(getLogo()).toHaveAttribute('src', logoLight);
    });

    it('should render the dark logo in dark mode', () => {
      localStorage.setItem(STORAGE_KEY, 'dark');

      renderLogo();

      expect(getLogo()).toHaveAttribute('src', logoDark);
    });

    it('should render the light logo when the system prefers light mode', () => {
      localStorage.setItem(STORAGE_KEY, 'system');

      renderLogo();

      expect(getLogo()).toHaveAttribute('src', logoLight);
    });

    it('should render the dark logo when the system prefers dark mode', () => {
      prefersDark = true;

      localStorage.setItem(STORAGE_KEY, 'system');

      renderLogo();

      expect(getLogo()).toHaveAttribute('src', logoDark);
    });

    it('should update the logo when the theme changes', async () => {
      const user = userEvent.setup();

      localStorage.setItem(STORAGE_KEY, 'light');

      function ThemeControls() {
        const { setTheme } = useTheme();

        return (
          <>
            <Logo />

            <button onClick={() => setTheme('dark')}>Dark</button>

            <button onClick={() => setTheme('light')}>Light</button>
          </>
        );
      }

      render(
        <ThemeProvider>
          <ThemeControls />
        </ThemeProvider>,
      );

      expect(getLogo()).toHaveAttribute('src', logoLight);

      await user.click(screen.getByRole('button', { name: 'Dark' }));

      expect(getLogo()).toHaveAttribute('src', logoDark);

      await user.click(screen.getByRole('button', { name: 'Light' }));

      expect(getLogo()).toHaveAttribute('src', logoLight);
    });
  });

  describe('Symbol variant', () => {
    it.each(['light', 'dark', 'system'] as const)(
      'should render the symbol in %s mode',
      (theme) => {
        localStorage.setItem(STORAGE_KEY, theme);

        renderLogo({
          variant: 'symbol',
        });

        expect(getLogo()).toHaveAttribute('src', logoSymbol);
      },
    );

    it('should preserve symbol dimensions', () => {
      renderLogo({
        variant: 'symbol',
      });

      expect(getLogo()).toHaveAttribute('width', '110');
      expect(getLogo()).toHaveAttribute('height', '110');
    });
  });
});
