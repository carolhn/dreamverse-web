import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ThemeProvider } from '@/app/providers/theme-provider';
import { ThemeToggle } from '../theme-toggle';
import type { Theme } from '@/app/providers/theme-context';

const STORAGE_KEY = 'dreamverse-theme';

describe('ThemeToggle', () => {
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

  function renderToggle(theme: Theme = 'light') {
    localStorage.setItem(STORAGE_KEY, theme);

    return render(
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>,
    );
  }

  async function openMenu(user: ReturnType<typeof userEvent.setup>) {
    await user.click(
      screen.getByRole('button', {
        name: 'Change theme',
      }),
    );

    return screen.findByRole('menu');
  }

  describe('Rendering', () => {
    it('should render the theme toggle button', () => {
      renderToggle();

      expect(
        screen.getByRole('button', {
          name: 'Change theme',
        }),
      ).toBeInTheDocument();
    });

    it('should not display theme options initially', () => {
      renderToggle();

      expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    });

    it('should display all available themes', async () => {
      const user = userEvent.setup();

      renderToggle();

      await openMenu(user);

      expect(screen.getByText('Appearance')).toBeInTheDocument();

      expect(screen.getByRole('menuitemradio', { name: 'Light' })).toBeInTheDocument();

      expect(screen.getByRole('menuitemradio', { name: 'Dark' })).toBeInTheDocument();

      expect(screen.getByRole('menuitemradio', { name: 'System' })).toBeInTheDocument();
    });

    it.each([
      { theme: 'light', label: 'Light' },
      { theme: 'dark', label: 'Dark' },
      { theme: 'system', label: 'System' },
    ] as const)('should indicate the selected $theme theme', async ({ theme, label }) => {
      const user = userEvent.setup();

      renderToggle(theme);

      await openMenu(user);

      expect(screen.getByRole('menuitemradio', { name: label })).toHaveAttribute(
        'aria-checked',
        'true',
      );
    });
  });

  describe('Theme selection', () => {
    it('should switch to dark mode', async () => {
      const user = userEvent.setup();

      renderToggle('light');

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'Dark' }));

      expect(document.documentElement).toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('dark');
    });

    it('should switch to light mode', async () => {
      const user = userEvent.setup();

      renderToggle('dark');

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'Light' }));

      expect(document.documentElement).not.toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('light');
    });

    it('should follow the dark system preference', async () => {
      const user = userEvent.setup();

      prefersDark = true;

      renderToggle('light');

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'System' }));

      expect(document.documentElement).toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('system');
    });

    it('should follow the light system preference', async () => {
      const user = userEvent.setup();

      renderToggle('dark');

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'System' }));

      expect(document.documentElement).not.toHaveClass('dark');

      expect(localStorage.getItem(STORAGE_KEY)).toBe('system');
    });

    it('should close the menu after selecting a theme', async () => {
      const user = userEvent.setup();

      renderToggle();

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'Dark' }));

      await waitFor(() => {
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      });
    });

    it('should indicate the updated selection when reopened', async () => {
      const user = userEvent.setup();

      renderToggle();

      await openMenu(user);

      await user.click(screen.getByRole('menuitemradio', { name: 'Dark' }));

      await waitFor(() => {
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      });

      await openMenu(user);

      expect(screen.getByRole('menuitemradio', { name: 'Dark' })).toHaveAttribute(
        'aria-checked',
        'true',
      );

      expect(screen.getByRole('menuitemradio', { name: 'Light' })).toHaveAttribute(
        'aria-checked',
        'false',
      );
    });
  });

  describe('Accessibility', () => {
    it('should receive keyboard focus', async () => {
      const user = userEvent.setup();

      renderToggle();

      await user.tab();

      expect(screen.getByRole('button', { name: 'Change theme' })).toHaveFocus();
    });

    it('should open the menu using the keyboard', async () => {
      const user = userEvent.setup();

      renderToggle();

      await user.tab();

      await user.keyboard('{Enter}');

      expect(await screen.findByRole('menu')).toBeInTheDocument();
    });

    it('should close the menu when Escape is pressed', async () => {
      const user = userEvent.setup();

      renderToggle();

      await openMenu(user);

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('menu')).not.toBeInTheDocument();
      });
    });

    it('should restore focus to the trigger after closing', async () => {
      const user = userEvent.setup();

      renderToggle();

      await user.tab();

      await user.keyboard('{Enter}');

      await screen.findByRole('menu');

      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.getByRole('button', { name: 'Change theme' })).toHaveFocus();
      });
    });
  });
});
