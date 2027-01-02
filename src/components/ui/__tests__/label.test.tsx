import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Input } from '../input';
import { Label } from '../label';

describe('Label', () => {
  describe('Rendering', () => {
    it('should render the label text', () => {
      render(<Label>Email address</Label>);

      expect(screen.getByText('Email address')).toBeInTheDocument();
    });

    it('should render a native label element', () => {
      render(<Label>Email address</Label>);

      expect(screen.getByText('Email address').tagName).toBe('LABEL');
    });

    it('should support custom class names', () => {
      render(<Label className="font-semibold">Email address</Label>);

      const label = screen.getByText('Email address');

      expect(label).toHaveClass('font-semibold');
      expect(label).not.toHaveClass('font-medium');
    });

    it('should expose the label element through a ref', () => {
      const ref = createRef<HTMLLabelElement>();

      render(<Label ref={ref}>Email address</Label>);

      expect(ref.current).toBe(screen.getByText('Email address'));
    });
  });

  describe('Accessibility', () => {
    it('should associate the label with an input', () => {
      render(
        <>
          <Label htmlFor="email">Email address</Label>

          <Input id="email" type="email" />
        </>,
      );

      expect(
        screen.getByRole('textbox', {
          name: 'Email address',
        }),
      ).toBeInTheDocument();

      expect(screen.getByText('Email address')).toHaveAttribute('for', 'email');
    });

    it('should focus the associated input when clicked', async () => {
      const user = userEvent.setup();

      render(
        <>
          <Label htmlFor="email">Email address</Label>

          <Input id="email" type="email" />
        </>,
      );

      await user.click(screen.getByText('Email address'));

      expect(
        screen.getByRole('textbox', {
          name: 'Email address',
        }),
      ).toHaveFocus();
    });

    it('should support implicit input association', () => {
      render(
        <Label>
          First name
          <Input name="firstName" />
        </Label>,
      );

      expect(
        screen.getByRole('textbox', {
          name: 'First name',
        }),
      ).toBeInTheDocument();
    });

    it('should support required field indicators', () => {
      render(
        <>
          <Label htmlFor="password">
            Password <span aria-hidden="true">*</span>
          </Label>

          <Input id="password" type="password" required />
        </>,
      );

      const input = screen.getByLabelText(/password/i);

      expect(input).toBeRequired();
      expect(input).toHaveAccessibleName('Password');

      expect(screen.getByText('*')).toHaveAttribute('aria-hidden', 'true');
    });
  });
});
