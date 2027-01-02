import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Alert, AlertDescription, AlertTitle } from '../alert';

describe('Alert', () => {
  describe('Rendering', () => {
    it('should render an alert with its title and description', () => {
      render(
        <Alert>
          <AlertTitle>Email confirmation</AlertTitle>

          <AlertDescription>Check your inbox to confirm your account.</AlertDescription>
        </Alert>,
      );

      const alert = screen.getByRole('status');

      expect(within(alert).getByText('Email confirmation')).toBeInTheDocument();

      expect(
        within(alert).getByText('Check your inbox to confirm your account.'),
      ).toBeInTheDocument();
    });

    it('should use the info variant by default', () => {
      render(<Alert>DreamVerse notification</Alert>);

      expect(screen.getByRole('status')).toHaveClass('border-info/30', 'bg-info/10', 'text-info');
    });

    it('should expose the alert element through a ref', () => {
      const ref = createRef<HTMLDivElement>();

      render(<Alert ref={ref}>DreamVerse notification</Alert>);

      expect(ref.current).toBe(screen.getByRole('status'));
    });
  });

  describe('Variants', () => {
    it.each([
      {
        variant: 'info',
        role: 'status',
        color: 'info',
      },
      {
        variant: 'success',
        role: 'status',
        color: 'success',
      },
      {
        variant: 'warning',
        role: 'status',
        color: 'warning',
      },
      {
        variant: 'destructive',
        role: 'alert',
        color: 'destructive',
      },
    ] as const)('should render the $variant variant', ({ variant, role, color }) => {
      render(<Alert variant={variant}>DreamVerse notification</Alert>);

      const alert = screen.getByRole(role);

      expect(alert).toBeInTheDocument();

      expect(alert).toHaveClass(`border-${color}/30`, `bg-${color}/10`, `text-${color}`);
    });

    it('should update the variant when props change', () => {
      const { rerender } = render(<Alert variant="info">DreamVerse notification</Alert>);

      expect(screen.getByRole('status')).toBeInTheDocument();

      rerender(<Alert variant="destructive">Unable to process your request.</Alert>);

      const alert = screen.getByRole('alert');

      expect(alert).toHaveClass('text-destructive');
      expect(alert).not.toHaveClass('text-info');

      expect(alert).toHaveTextContent('Unable to process your request.');
    });
  });

  describe('Customization', () => {
    it('should support custom alert classes', () => {
      render(<Alert className="rounded-none">DreamVerse notification</Alert>);

      const alert = screen.getByRole('status');

      expect(alert).toHaveClass('rounded-none');
      expect(alert).not.toHaveClass('rounded-xl');
    });

    it('should support custom title classes', () => {
      render(<AlertTitle className="text-lg">Dream saved</AlertTitle>);

      const title = screen.getByText('Dream saved');

      expect(title).toHaveClass('text-lg');
      expect(title).not.toHaveClass('text-sm');
    });

    it('should support custom description classes', () => {
      render(<AlertDescription className="text-base">Your dream was saved.</AlertDescription>);

      const description = screen.getByText('Your dream was saved.');

      expect(description).toHaveClass('text-base');
      expect(description).not.toHaveClass('text-sm');
    });
  });

  describe('Accessibility', () => {
    it('should hide the decorative icon from assistive technologies', () => {
      render(<Alert variant="success">Dream saved</Alert>);

      const alert = screen.getByRole('status');

      const icon = alert.querySelector('svg');

      expect(icon).toBeInTheDocument();

      expect(icon).toHaveAttribute('aria-hidden', 'true');
    });

    it('should support a custom accessibility role', () => {
      render(
        <Alert variant="warning" role="alert">
          Your session has expired.
        </Alert>,
      );

      expect(screen.getByRole('alert')).toHaveTextContent('Your session has expired.');
    });

    it('should support accessible labels', () => {
      render(<Alert aria-label="Account notification">Check your inbox.</Alert>);

      expect(
        screen.getByRole('status', {
          name: 'Account notification',
        }),
      ).toBeInTheDocument();
    });

    it('should render the alert title as a paragraph', () => {
      render(<AlertTitle>Dream saved</AlertTitle>);

      expect(screen.getByText('Dream saved').tagName).toBe('P');
    });
  });
});
