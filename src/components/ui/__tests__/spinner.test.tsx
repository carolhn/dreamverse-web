import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

describe('Spinner', () => {
  describe('Rendering', () => {
    it('should render the spinner element', () => {
      render(<Spinner />);

      expect(screen.getByRole('status')).toBeInTheDocument();
    });

    it('should expose the spinner data attribute', () => {
      render(<Spinner />);

      expect(screen.getByRole('status')).toHaveAttribute('data-slot', 'spinner');
    });

    it('should apply the default styling', () => {
      render(<Spinner />);

      expect(screen.getByRole('status')).toHaveClass(
        'inline-flex',
        'size-5',
        'shrink-0',
        'items-center',
        'justify-center',
      );
    });

    it('should support custom styling', () => {
      render(<Spinner className="size-8 text-primary" />);

      const spinner = screen.getByRole('status');

      expect(spinner).toHaveClass('size-8', 'text-primary');

      expect(spinner).not.toHaveClass('size-5');
    });

    it('should support native HTML attributes', () => {
      render(<Spinner id="dream-loading" />);

      expect(screen.getByRole('status')).toHaveAttribute('id', 'dream-loading');
    });

    it('should expose the element through a ref', () => {
      const ref = createRef<HTMLSpanElement>();

      render(<Spinner ref={ref} />);

      expect(ref.current).toBe(screen.getByRole('status'));
    });
  });

  describe('Accessibility', () => {
    it('should provide a default loading message', () => {
      render(<Spinner />);

      const spinner = screen.getByRole('status');

      expect(within(spinner).getByText('Loading...')).toBeInTheDocument();
    });

    it('should support a custom loading message', () => {
      render(<Spinner label="Interpreting your dream..." />);

      expect(screen.getByText('Interpreting your dream...')).toBeInTheDocument();

      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    it('should visually hide the loading message', () => {
      render(<Spinner />);

      expect(screen.getByText('Loading...')).toHaveClass('sr-only');
    });

    it('should hide the decorative icon from assistive technologies', () => {
      render(<Spinner />);

      const icon = screen.getByRole('status').querySelector('svg');

      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('should hide decorative spinners from assistive technologies', () => {
      render(<Spinner decorative data-testid="spinner" />);

      expect(screen.getByTestId('spinner')).toHaveAttribute('aria-hidden', 'true');

      expect(screen.queryByRole('status')).not.toBeInTheDocument();

      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    it('should preserve the accessible name of a button', () => {
      render(
        <Button disabled>
          <Spinner decorative />
          Interpreting dream...
        </Button>,
      );

      const button = screen.getByRole('button', {
        name: 'Interpreting dream...',
      });

      expect(button).toBeDisabled();

      expect(button).toHaveAccessibleName('Interpreting dream...');
    });

    it('should use animation only when motion is allowed', () => {
      render(<Spinner />);

      const icon = screen.getByRole('status').querySelector('svg');

      expect(icon).toHaveClass('motion-safe:animate-spin');

      expect(icon).not.toHaveClass('animate-spin');
    });
  });
});
