import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Button } from '../button';

describe('Button', () => {
  describe('Rendering', () => {
    it('should render the button with its children', () => {
      render(<Button>Interpret dream</Button>);

      expect(screen.getByRole('button', { name: 'Interpret dream' })).toBeInTheDocument();
    });

    it('should support custom class names', () => {
      render(<Button className="w-full">Continue</Button>);

      expect(screen.getByRole('button')).toHaveClass('w-full');
    });

    it('should support an accessible label', () => {
      render(<Button size="icon" aria-label="Toggle theme" />);

      expect(screen.getByRole('button', { name: 'Toggle theme' })).toBeInTheDocument();
    });

    it('should support submit buttons', () => {
      render(<Button type="submit">Sign in</Button>);

      expect(screen.getByRole('button')).toHaveAttribute('type', 'submit');
    });
  });

  describe('Variants', () => {
    it.each(['default', 'secondary', 'outline', 'ghost', 'destructive', 'link'] as const)(
      'should render the %s variant',
      (variant) => {
        render(<Button variant={variant}>Continue</Button>);

        expect(screen.getByRole('button')).toBeInTheDocument();
      },
    );
  });

  describe('Interaction', () => {
    it('should handle click events', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(<Button onClick={onClick}>Continue</Button>);

      await user.click(screen.getByRole('button'));

      expect(onClick).toHaveBeenCalledOnce();
    });

    it('should prevent interaction when disabled', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(
        <Button disabled onClick={onClick}>
          Continue
        </Button>,
      );

      const button = screen.getByRole('button');

      expect(button).toBeDisabled();

      await user.click(button);

      expect(onClick).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should receive keyboard focus', async () => {
      const user = userEvent.setup();

      render(<Button>Continue</Button>);

      await user.tab();

      expect(screen.getByRole('button')).toHaveFocus();
    });

    it('should support keyboard activation', async () => {
      const user = userEvent.setup();
      const onClick = vi.fn();

      render(<Button onClick={onClick}>Continue</Button>);

      await user.tab();
      await user.keyboard('{Enter}');

      expect(onClick).toHaveBeenCalledOnce();
    });

    it('should skip disabled buttons during keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <>
          <Button disabled>Disabled</Button>
          <Button>Continue</Button>
        </>,
      );

      await user.tab();

      expect(screen.getByRole('button', { name: 'Continue' })).toHaveFocus();
    });
  });
});
