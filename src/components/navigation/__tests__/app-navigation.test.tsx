import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { describe, expect, it } from 'vitest';
import { ThemeProvider } from '@/app/providers/theme-provider';
import { AppNavigation } from '@/components/navigation/app-navigation';

function CurrentLocation() {
  const { pathname } = useLocation();

  return <div data-testid="current-location">{pathname}</div>;
}

function renderNavigation(initialPath = '/') {
  const user = userEvent.setup();

  render(
    <MemoryRouter initialEntries={[initialPath]}>
      <ThemeProvider>
        <AppNavigation />
        <CurrentLocation />
      </ThemeProvider>
    </MemoryRouter>,
  );

  return user;
}

describe('AppNavigation', () => {
  describe('Rendering', () => {
    it('should render the application header and logo', () => {
      renderNavigation();

      expect(screen.getByRole('banner')).toBeInTheDocument();

      expect(screen.getByRole('link', { name: 'DreamVerse' })).toHaveAttribute('href', '/');
    });

    it('should render the navigation links', async () => {
      const user = renderNavigation();

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      const navigation = screen.getByRole('navigation', {
        name: 'Main navigation',
      });

      expect(within(navigation).getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/');

      expect(within(navigation).getByRole('link', { name: 'Dream Box' })).toHaveAttribute(
        'href',
        '/dream-box',
      );

      expect(within(navigation).getByRole('link', { name: 'Settings' })).toHaveAttribute(
        'href',
        '/settings',
      );
    });

    it('should render the theme toggle', () => {
      renderNavigation();

      expect(screen.getByRole('button', { name: 'Change theme' })).toBeInTheDocument();
    });
  });

  describe('Active navigation', () => {
    it.each([
      { path: '/', label: 'Home' },
      { path: '/dream-box', label: 'Dream Box' },
      { path: '/settings', label: 'Settings' },
    ])('should highlight $label as the active page', async ({ path, label }) => {
      const user = renderNavigation(path);

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      const navigation = screen.getByRole('navigation', {
        name: 'Main navigation',
      });

      const activeLink = within(navigation).getByRole('link', {
        name: label,
        current: 'page',
      });

      expect(activeLink).toHaveAttribute('aria-current', 'page');

      expect(activeLink).toHaveClass('bg-primary/10', 'text-primary');

      const activeLinks = within(navigation).getAllByRole('link', {
        current: 'page',
      });

      expect(activeLinks).toHaveLength(1);
    });
  });

  describe('Responsive menu', () => {
    it('should initialize the mobile menu as collapsed', () => {
      renderNavigation();

      const menuButton = screen.getByRole('button', {
        name: 'Open menu',
      });

      const navigation = screen.getByRole('navigation', {
        hidden: true,
      });

      expect(menuButton).toHaveAttribute('aria-expanded', 'false');

      expect(menuButton).toHaveAttribute('aria-controls', navigation.id);

      expect(navigation).toHaveClass('hidden', 'md:flex');
    });

    it('should open and close the mobile menu', async () => {
      const user = renderNavigation();

      const navigation = screen.getByRole('navigation', {
        hidden: true,
      });

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );

      expect(navigation).toHaveClass('flex');

      expect(navigation).not.toHaveClass('hidden');

      await user.click(screen.getByRole('button', { name: 'Close menu' }));

      expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );

      expect(navigation).toHaveClass('hidden');
    });

    it('should navigate and close the menu when a link is selected', async () => {
      const user = renderNavigation();

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      await user.click(screen.getByRole('link', { name: 'Dream Box' }));

      expect(screen.getByTestId('current-location')).toHaveTextContent('/dream-box');

      expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
    });

    it('should navigate to the home page and close the menu when the logo is selected', async () => {
      const user = renderNavigation('/settings');

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      await user.click(screen.getByRole('link', { name: 'DreamVerse' }));

      expect(screen.getByTestId('current-location').textContent).toBe('/');

      expect(screen.getByRole('button', { name: 'Open menu' })).toHaveAttribute(
        'aria-expanded',
        'false',
      );
    });
  });

  describe('Keyboard accessibility', () => {
    it('should close the menu on Escape and restore focus', async () => {
      const user = renderNavigation();

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      screen.getByRole('link', { name: 'Settings' }).focus();

      await user.keyboard('{Escape}');

      const menuButton = screen.getByRole('button', {
        name: 'Open menu',
      });

      expect(menuButton).toHaveAttribute('aria-expanded', 'false');

      expect(menuButton).toHaveFocus();
    });

    it('should keep the menu open when another key is pressed', async () => {
      const user = renderNavigation();

      await user.click(screen.getByRole('button', { name: 'Open menu' }));

      await user.keyboard('a');

      expect(screen.getByRole('button', { name: 'Close menu' })).toHaveAttribute(
        'aria-expanded',
        'true',
      );
    });

    it('should keep the menu closed when Escape is pressed while collapsed', async () => {
      const user = renderNavigation();

      const menuButton = screen.getByRole('button', {
        name: 'Open menu',
      });

      menuButton.focus();

      await user.keyboard('{Escape}');

      expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });

    it('should focus the first navigation link when the menu opens using the keyboard', async () => {
      const user = renderNavigation();

      screen.getByRole('button', { name: 'Open menu' }).focus();

      await user.keyboard('{Enter}');

      expect(screen.getByRole('link', { name: 'Home' })).toHaveFocus();

      await user.tab();

      expect(screen.getByRole('link', { name: 'Dream Box' })).toHaveFocus();
    });
  });
});
