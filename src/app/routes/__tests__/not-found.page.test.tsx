import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import { NotFoundPage } from '../not-found.page';

describe('NotFoundPage', () => {
  function renderPage(path = '/invalid-page') {
    return render(
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/" element={<h1>Home page</h1>} />

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </MemoryRouter>,
    );
  }

  describe('Page structure', () => {
    it('should render the main content container', () => {
      renderPage();

      expect(screen.getByRole('main')).toBeInTheDocument();
    });

    it('should render the HTTP 404 heading', () => {
      renderPage();

      expect(
        screen.getByRole('heading', {
          name: '404',
          level: 1,
        }),
      ).toBeInTheDocument();
    });

    it('should render the page not found heading', () => {
      renderPage();

      expect(
        screen.getByRole('heading', {
          name: 'Page not found',
          level: 2,
        }),
      ).toBeInTheDocument();
    });

    it('should display the error description', () => {
      renderPage();

      expect(screen.getByText('The page you are looking for does not exist.')).toBeInTheDocument();
    });
  });

  describe('Navigation', () => {
    it('should render a link back to Home', () => {
      renderPage();

      const link = screen.getByRole('link', {
        name: 'Back to home',
      });

      expect(link).toBeInTheDocument();
      expect(link).toHaveAttribute('href', '/');
    });

    it('should navigate back to Home', async () => {
      const user = userEvent.setup();

      renderPage();

      await user.click(
        screen.getByRole('link', {
          name: 'Back to home',
        }),
      );

      expect(
        screen.getByRole('heading', {
          name: 'Home page',
        }),
      ).toBeInTheDocument();

      expect(
        screen.queryByRole('heading', {
          name: '404',
        }),
      ).not.toBeInTheDocument();
    });
  });
});
