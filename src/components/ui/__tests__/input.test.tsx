import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Input } from '../input';

describe('Input', () => {
  describe('Rendering', () => {
    it('should render a text input by default', () => {
      render(<Input aria-label="First name" />);

      const input = screen.getByRole('textbox', {
        name: 'First name',
      });

      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute('type', 'text');
    });

    it('should support email inputs', () => {
      render(<Input type="email" aria-label="Email" />);

      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAttribute('type', 'email');
    });

    it('should support password inputs', () => {
      render(<Input type="password" aria-label="Password" />);

      expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
    });

    it('should display a placeholder', () => {
      render(<Input placeholder="Enter your email" />);

      expect(screen.getByPlaceholderText('Enter your email')).toBeInTheDocument();
    });

    it('should support a default value', () => {
      render(<Input defaultValue="Caroline" />);

      expect(screen.getByRole('textbox')).toHaveValue('Caroline');
    });

    it('should support custom class names', () => {
      render(<Input className="h-12" />);

      const input = screen.getByRole('textbox');

      expect(input).toHaveClass('h-12');
      expect(input).not.toHaveClass('h-11');
    });

    it('should expose the input element through a ref', () => {
      const ref = createRef<HTMLInputElement>();

      render(<Input ref={ref} />);

      expect(ref.current).toBe(screen.getByRole('textbox'));
    });
  });

  describe('Interaction', () => {
    it('should allow the user to enter text', async () => {
      const user = userEvent.setup();

      render(<Input aria-label="First name" />);

      const input = screen.getByRole('textbox', {
        name: 'First name',
      });

      await user.type(input, 'Caroline');

      expect(input).toHaveValue('Caroline');
    });

    it('should call onChange when the value changes', async () => {
      const user = userEvent.setup();

      const onChange = vi.fn();

      render(<Input onChange={onChange} />);

      await user.type(screen.getByRole('textbox'), 'Dream');

      expect(onChange).toHaveBeenCalledTimes(5);
    });

    it('should support controlled inputs', async () => {
      const user = userEvent.setup();

      function ControlledInput() {
        const [value, setValue] = useState('');

        return <Input value={value} onChange={(event) => setValue(event.target.value)} />;
      }

      render(<ControlledInput />);

      const input = screen.getByRole('textbox');

      await user.type(input, 'DreamVerse');

      expect(input).toHaveValue('DreamVerse');

      await user.clear(input);

      expect(input).toHaveValue('');
    });

    it('should prevent interaction when disabled', async () => {
      const user = userEvent.setup();

      const onChange = vi.fn();

      render(<Input disabled onChange={onChange} />);

      const input = screen.getByRole('textbox');

      expect(input).toBeDisabled();

      await user.type(input, 'DreamVerse');

      expect(input).toHaveValue('');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should prevent editing when read-only', async () => {
      const user = userEvent.setup();

      render(<Input readOnly defaultValue="DreamVerse" />);

      const input = screen.getByRole('textbox');

      await user.type(input, 'Updated');

      expect(input).toHaveValue('DreamVerse');
    });
  });

  describe('Validation', () => {
    it('should support required fields', () => {
      render(<Input required />);

      const input = screen.getByRole('textbox');

      expect(input).toBeRequired();
      expect(input).toBeInvalid();
    });

    it('should support native email validation', async () => {
      const user = userEvent.setup();

      render(<Input type="email" required />);

      const input = screen.getByRole('textbox');

      await user.type(input, 'invalid-email');

      expect(input).toBeInvalid();

      await user.clear(input);
      await user.type(input, 'user@example.com');

      expect(input).toBeValid();
    });

    it('should support invalid states', () => {
      render(<Input aria-invalid={true} />);

      const input = screen.getByRole('textbox');

      expect(input).toHaveAttribute('aria-invalid', 'true');
      expect(input).toBeInvalid();
    });

    it('should support validation error descriptions', () => {
      render(
        <>
          <Input aria-label="Email" aria-invalid={true} aria-describedby="email-error" />

          <p id="email-error">Enter a valid email address.</p>
        </>,
      );

      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveAccessibleDescription(
        'Enter a valid email address.',
      );
    });
  });

  describe('Accessibility', () => {
    it('should support an associated label', () => {
      render(
        <>
          <label htmlFor="email">Email address</label>

          <Input id="email" type="email" />
        </>,
      );

      expect(
        screen.getByRole('textbox', {
          name: 'Email address',
        }),
      ).toBeInTheDocument();
    });

    it('should receive keyboard focus', async () => {
      const user = userEvent.setup();

      render(<Input />);

      await user.tab();

      expect(screen.getByRole('textbox')).toHaveFocus();
    });

    it('should skip disabled inputs during keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <>
          <Input disabled aria-label="Disabled input" />

          <Input aria-label="Email" />
        </>,
      );

      await user.tab();

      expect(screen.getByRole('textbox', { name: 'Email' })).toHaveFocus();
    });
  });

  describe('Form integration', () => {
    it('should provide its value during form submission', async () => {
      const user = userEvent.setup();

      const onSubmit = vi.fn();

      render(
        <form
          onSubmit={(event) => {
            event.preventDefault();

            const formData = new FormData(event.currentTarget);

            onSubmit(formData.get('email'));
          }}
        >
          <Input name="email" type="email" aria-label="Email" />

          <button type="submit">Continue</button>
        </form>,
      );

      await user.type(screen.getByRole('textbox', { name: 'Email' }), 'user@example.com');

      await user.click(screen.getByRole('button', { name: 'Continue' }));

      expect(onSubmit).toHaveBeenCalledExactlyOnceWith('user@example.com');
    });
  });
});
