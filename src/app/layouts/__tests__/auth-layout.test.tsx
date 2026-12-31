import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { AuthLayout } from '../auth-layout';

describe('AuthLayout', () => {
  function renderLayout(path = '/login') {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<h1>Home page</h1>} />

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<h1>Sign in</h1>} />

            <Route path="/register" element={<h1>Create your account</h1>} />

            <Route path="/forgot-password" element={<h1>Forgot your password?</h1>} />

            <Route path="/reset-password" element={<h1>Reset your password</h1>} />
          </Route>
        </Routes>
      </MemoryRouter>,
    );
  }

  describe('Layout structure', () => {
    it('should render the authentication header', () => {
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

    it('should render the main content container', () => {
      renderLayout();

      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('should not render the application navigation', () => {
      renderLayout();

      expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
    });
  });

  describe('Child route rendering', () => {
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
    ])('should render the child route at $path', ({ path, heading }) => {
      renderLayout(path);

      const main = screen.getByRole('main');

      expect(within(main).getByRole('heading', { name: heading })).toBeInTheDocument();
    });
  });

  describe('User navigation', () => {
    it('should navigate to Home using the brand link', async () => {
      const user = userEvent.setup();

      renderLayout();

      await user.click(screen.getByRole('link', { name: 'DreamVerse' }));

      expect(screen.getByRole('heading', { name: 'Home page' })).toBeInTheDocument();
    });
  });
});
