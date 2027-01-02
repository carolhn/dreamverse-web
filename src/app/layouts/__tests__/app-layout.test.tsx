import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '@/app/layouts/app-layout';
import { ThemeProvider } from '@/app/providers/theme-provider';

describe('AppLayout', () => {
  function renderLayout(path = '/') {
    return render(
      <ThemeProvider>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/" element={<AppLayout />}>
              <Route index element={<h1>Home page</h1>} />

              <Route path="dream-box" element={<h1>Dream Box page</h1>} />

              <Route path="settings" element={<h1>Settings page</h1>} />
            </Route>
          </Routes>
        </MemoryRouter>
      </ThemeProvider>,
    );
  }

  describe('Layout structure', () => {
    it('should render the application navigation', () => {
      renderLayout();

      const header = screen.getByRole('banner');

      expect(header).toBeInTheDocument();

      expect(
        within(header).getByRole('link', {
          name: 'DreamVerse',
        }),
      ).toBeInTheDocument();

      expect(
        within(header).getByRole('navigation', {
          hidden: true,
        }),
      ).toHaveAttribute('aria-label', 'Main navigation');

      expect(
        within(header).getByRole('button', {
          name: 'Change theme',
        }),
      ).toBeInTheDocument();
    });

    it('should render the main content container', () => {
      renderLayout();

      const main = screen.getByRole('main');

      expect(main).toBeInTheDocument();

      expect(main).toHaveAttribute('id', 'main-content');

      expect(main).toHaveAttribute('tabindex', '-1');
    });

    it('should render the decorative aurora background', () => {
      const { container } = renderLayout();

      const aurora = container.querySelector('.aurora-glow');

      expect(aurora).toBeInTheDocument();

      expect(aurora?.closest('[aria-hidden="true"]')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should provide a skip link targeting the main content', () => {
      renderLayout();

      const skipLink = screen.getByRole('link', {
        name: 'Skip to main content',
      });

      const main = screen.getByRole('main');

      expect(skipLink).toHaveAttribute('href', `#${main.id}`);
    });

    it('should focus the skip link before the navigation', async () => {
      const user = userEvent.setup();

      renderLayout();

      await user.tab();

      expect(
        screen.getByRole('link', {
          name: 'Skip to main content',
        }),
      ).toHaveFocus();
    });
  });

  describe('Child route rendering', () => {
    it.each([
      {
        path: '/',
        heading: 'Home page',
      },
      {
        path: '/dream-box',
        heading: 'Dream Box page',
      },
      {
        path: '/settings',
        heading: 'Settings page',
      },
    ])('should render the child route at $path', ({ path, heading }) => {
      renderLayout(path);

      const main = screen.getByRole('main');

      expect(
        within(main).getByRole('heading', {
          name: heading,
        }),
      ).toBeInTheDocument();
    });
  });
});
