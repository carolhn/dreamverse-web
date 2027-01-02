import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { AppProviders } from '@/app/providers/app-providers';
import { router } from '@/app/routes/router';

describe('App', () => {
  async function renderApp(path = '/') {
    await router.navigate(path, {
      replace: true,
    });

    return render(
      <AppProviders>
        <App />
      </AppProviders>,
    );
  }

  describe('Application initialization', () => {
    it('should render the Home page by default', async () => {
      await renderApp();

      expect(
        await screen.findByRole('heading', {
          name: 'DreamVerse',
        }),
      ).toBeInTheDocument();

      expect(screen.getByText('Every dream has a story.')).toBeInTheDocument();
    });
  });

  describe('Application routes', () => {
    it.each([
      {
        path: '/',
        heading: 'DreamVerse',
        navigation: 'Home',
      },
      {
        path: '/dream-box',
        heading: 'Dream Box',
        navigation: 'Dream Box',
      },
      {
        path: '/settings',
        heading: 'Settings',
        navigation: 'Settings',
      },
    ])('should render the application route $path', async ({ path, heading, navigation }) => {
      await renderApp(path);

      const main = screen.getByRole('main');

      expect(
        within(main).getByRole('heading', {
          name: heading,
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole('navigation', {
          name: 'Main navigation',
        }),
      ).toBeInTheDocument();

      expect(
        screen.getByRole('link', {
          name: navigation,
        }),
      ).toHaveAttribute('aria-current', 'page');
    });
  });

  describe('Authentication routes', () => {
    it.each([
      {
        path: '/login',
        heading: 'Sign in',
      },
      {
        path: '/register',
        heading: 'Create your account',
      },
      {
        path: '/forgot-password',
        heading: 'Forgot your password?',
      },
      {
        path: '/reset-password',
        heading: 'Reset your password',
      },
    ])('should render the authentication route $path', async ({ path, heading }) => {
      await renderApp(path);

      expect(
        await screen.findByRole('heading', {
          name: heading,
        }),
      ).toBeInTheDocument();

      expect(
        screen.queryByRole('navigation', {
          name: 'Main navigation',
        }),
      ).not.toBeInTheDocument();

      expect(
        screen.getByRole('link', {
          name: 'DreamVerse',
        }),
      ).toBeInTheDocument();
    });
  });

  describe('Unknown routes', () => {
    it.each(['/invalid-page', '/unknown/nested/path'])(
      'should render NotFoundPage for %s',
      async (path) => {
        await renderApp(path);

        expect(
          await screen.findByRole('heading', {
            name: '404',
          }),
        ).toBeInTheDocument();

        expect(
          screen.getByRole('heading', {
            name: 'Page not found',
          }),
        ).toBeInTheDocument();
      },
    );
  });

  describe('Application navigation', () => {
    it('should navigate between application pages', async () => {
      const user = userEvent.setup();

      await renderApp();

      await user.click(
        screen.getByRole('link', {
          name: 'Dream Box',
        }),
      );

      expect(
        await screen.findByRole('heading', {
          name: 'Dream Box',
        }),
      ).toBeInTheDocument();

      expect(router.state.location.pathname).toBe('/dream-box');

      await user.click(
        screen.getByRole('link', {
          name: 'Settings',
        }),
      );

      expect(
        await screen.findByRole('heading', {
          name: 'Settings',
        }),
      ).toBeInTheDocument();

      expect(router.state.location.pathname).toBe('/settings');

      await user.click(
        screen.getByRole('link', {
          name: 'Home',
        }),
      );

      expect(
        await screen.findByRole('heading', {
          name: 'DreamVerse',
        }),
      ).toBeInTheDocument();

      expect(router.state.location.pathname).toBe('/');
    });

    it('should navigate from an unknown route back to Home', async () => {
      const user = userEvent.setup();

      await renderApp('/invalid-page');

      await user.click(
        screen.getByRole('link', {
          name: 'Back to home',
        }),
      );

      expect(
        await screen.findByRole('heading', {
          name: 'DreamVerse',
        }),
      ).toBeInTheDocument();

      expect(router.state.location.pathname).toBe('/');
    });
  });
});
