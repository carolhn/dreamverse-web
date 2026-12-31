import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AppLayout } from '../app-layout';

describe('AppLayout', () => {
  function renderLayout(path = '/') {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<AppLayout />}>
            <Route index element={<h1>Home page</h1>} />

            <Route path="dream-box" element={<h1>Dream Box page</h1>} />

            <Route path="settings" element={<h1>Settings page</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  describe('Layout structure', () => {
    it('should render the application header', () => {
      renderLayout();

      expect(screen.getByRole('banner')).toBeInTheDocument();
    });

    it('should render the DreamVerse brand link', () => {
      renderLayout();

      const brand = screen.getByRole('link', {
        name: 'DreamVerse',
      });

      expect(brand).toBeInTheDocument();
      expect(brand).toHaveAttribute('href', '/');
    });

    it('should render the main navigation', () => {
      renderLayout();

      expect(
        screen.getByRole('navigation', {
          name: 'Main navigation',
        }),
      ).toBeInTheDocument();
    });

    it('should render the main content container', () => {
      renderLayout();

      expect(screen.getByRole('main')).toBeInTheDocument();
    });
  });

  describe('Navigation links', () => {
    it.each([
      { name: 'Home', path: '/' },
      { name: 'Dream Box', path: '/dream-box' },
      { name: 'Settings', path: '/settings' },
    ])('should render the $name navigation link', ({ name, path }) => {
      renderLayout();

      const navigation = screen.getByRole('navigation', {
        name: 'Main navigation',
      });

      const link = within(navigation).getByRole('link', {
        name,
      });

      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', path);
    });
  });

  describe('Active navigation links', () => {
    it.each([
      { name: 'Home', path: '/' },
      { name: 'Dream Box', path: '/dream-box' },
      { name: 'Settings', path: '/settings' },
    ])('should mark $name as the active navigation link', ({ name, path }) => {
      renderLayout(path);

      expect(screen.getByRole('link', { name })).toHaveAttribute('aria-current', 'page');
    });

    it('should not mark Home as active on another page', () => {
      renderLayout('/dream-box');

      expect(screen.getByRole('link', { name: 'Home' })).not.toHaveAttribute('aria-current');
    });
  });

  describe('Child route rendering', () => {
    it.each([
      { path: '/', heading: 'Home page' },
      { path: '/dream-box', heading: 'Dream Box page' },
      { path: '/settings', heading: 'Settings page' },
    ])('should render the child route at $path', ({ path, heading }) => {
      renderLayout(path);

      const main = screen.getByRole('main');

      expect(within(main).getByRole('heading', { name: heading })).toBeInTheDocument();
    });
  });

  describe('User navigation', () => {
    it('should navigate to Dream Box', async () => {
      const user = userEvent.setup();

      renderLayout();

      await user.click(screen.getByRole('link', { name: 'Dream Box' }));

      expect(screen.getByRole('heading', { name: 'Dream Box page' })).toBeInTheDocument();

      expect(screen.getByRole('link', { name: 'Dream Box' })).toHaveAttribute(
        'aria-current',
        'page',
      );
    });

    it('should navigate to Settings', async () => {
      const user = userEvent.setup();

      renderLayout();

      await user.click(screen.getByRole('link', { name: 'Settings' }));

      expect(screen.getByRole('heading', { name: 'Settings page' })).toBeInTheDocument();
    });

    it('should navigate back to Home using the brand link', async () => {
      const user = userEvent.setup();

      renderLayout('/settings');

      await user.click(screen.getByRole('link', { name: 'DreamVerse' }));

      expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
    });
  });
});
