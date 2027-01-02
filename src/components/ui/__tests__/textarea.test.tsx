import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Label } from '../label';
import { Textarea } from '../textarea';

describe('Textarea', () => {
  describe('Rendering', () => {
    it('should render a textarea element', () => {
      render(<Textarea aria-label="Describe your dream" />);

      const textarea = screen.getByRole('textbox', {
        name: 'Describe your dream',
      });

      expect(textarea).toBeInTheDocument();
      expect(textarea.tagName).toBe('TEXTAREA');
    });

    it('should render four rows by default', () => {
      render(<Textarea />);

      expect(screen.getByRole('textbox')).toHaveAttribute('rows', '4');
    });

    it('should support custom rows', () => {
      render(<Textarea rows={6} />);

      expect(screen.getByRole('textbox')).toHaveAttribute('rows', '6');
    });

    it('should display a placeholder', () => {
      render(<Textarea placeholder="Describe your dream..." />);

      expect(screen.getByPlaceholderText('Describe your dream...')).toBeInTheDocument();
    });

    it('should support a default value', () => {
      render(<Textarea defaultValue="I dreamed about a forest." />);

      expect(screen.getByRole('textbox')).toHaveValue('I dreamed about a forest.');
    });

    it('should support custom class names', () => {
      render(<Textarea className="min-h-48 resize-none" />);

      const textarea = screen.getByRole('textbox');

      expect(textarea).toHaveClass('min-h-48', 'resize-none');
      expect(textarea).not.toHaveClass('min-h-32', 'resize-y');
    });

    it('should expose the textarea element through a ref', () => {
      const ref = createRef<HTMLTextAreaElement>();

      render(<Textarea ref={ref} />);

      expect(ref.current).toBe(screen.getByRole('textbox'));
    });
  });

  describe('Interaction', () => {
    it('should allow the user to enter text', async () => {
      const user = userEvent.setup();

      render(<Textarea />);

      const textarea = screen.getByRole('textbox');

      await user.type(textarea, 'I dreamed about a forest.');

      expect(textarea).toHaveValue('I dreamed about a forest.');
    });

    it('should support multiline text', async () => {
      const user = userEvent.setup();

      render(<Textarea />);

      const textarea = screen.getByRole('textbox');

      await user.type(
        textarea,
        'I was walking through a forest.{Enter}The animals were watching me.',
      );

      expect(textarea).toHaveValue(
        'I was walking through a forest.\nThe animals were watching me.',
      );
    });

    it('should call onChange when the value changes', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();

      render(<Textarea onChange={onChange} />);

      await user.type(screen.getByRole('textbox'), 'Dream');

      expect(onChange).toHaveBeenCalledTimes(5);
    });

    it('should support controlled values', async () => {
      const user = userEvent.setup();

      function ControlledTextarea() {
        const [value, setValue] = useState('');

        return <Textarea value={value} onChange={(event) => setValue(event.target.value)} />;
      }

      render(<ControlledTextarea />);

      const textarea = screen.getByRole('textbox');

      await user.type(textarea, 'DreamVerse');

      expect(textarea).toHaveValue('DreamVerse');

      await user.clear(textarea);

      expect(textarea).toHaveValue('');
    });

    it('should prevent interaction when disabled', async () => {
      const user = userEvent.setup();
      const onChange = vi.fn();

      render(<Textarea disabled onChange={onChange} />);

      const textarea = screen.getByRole('textbox');

      expect(textarea).toBeDisabled();

      await user.type(textarea, 'DreamVerse');

      expect(textarea).toHaveValue('');
      expect(onChange).not.toHaveBeenCalled();
    });

    it('should prevent editing when read-only', async () => {
      const user = userEvent.setup();

      render(<Textarea readOnly defaultValue="My saved dream" />);

      const textarea = screen.getByRole('textbox');

      await user.type(textarea, 'Updated');

      expect(textarea).toHaveValue('My saved dream');
    });
  });

  describe('Validation', () => {
    it('should support required fields', () => {
      render(<Textarea required />);

      const textarea = screen.getByRole('textbox');

      expect(textarea).toBeRequired();
      expect(textarea).toBeInvalid();
    });

    it('should respect the maximum character length', async () => {
      const user = userEvent.setup();

      render(<Textarea maxLength={5} />);

      const textarea = screen.getByRole('textbox');

      await user.type(textarea, 'DreamVerse');

      expect(textarea).toHaveValue('Dream');
    });

    it('should support invalid states', () => {
      render(<Textarea aria-invalid={true} />);

      const textarea = screen.getByRole('textbox');

      expect(textarea).toHaveAttribute('aria-invalid', 'true');
      expect(textarea).toBeInvalid();
    });

    it('should support validation error descriptions', () => {
      render(
        <>
          <Textarea
            aria-label="Describe your dream"
            aria-invalid={true}
            aria-describedby="dream-error"
          />

          <p id="dream-error">Please describe your dream.</p>
        </>,
      );

      expect(
        screen.getByRole('textbox', {
          name: 'Describe your dream',
        }),
      ).toHaveAccessibleDescription('Please describe your dream.');
    });
  });

  describe('Accessibility', () => {
    it('should support an associated label', () => {
      render(
        <>
          <Label htmlFor="dream">Describe your dream</Label>

          <Textarea id="dream" />
        </>,
      );

      expect(
        screen.getByRole('textbox', {
          name: 'Describe your dream',
        }),
      ).toBeInTheDocument();
    });

    it('should receive keyboard focus', async () => {
      const user = userEvent.setup();

      render(<Textarea />);

      await user.tab();

      expect(screen.getByRole('textbox')).toHaveFocus();
    });

    it('should skip disabled textareas during keyboard navigation', async () => {
      const user = userEvent.setup();

      render(
        <>
          <Textarea disabled aria-label="Disabled textarea" />

          <Textarea aria-label="Describe your dream" />
        </>,
      );

      await user.tab();

      expect(
        screen.getByRole('textbox', {
          name: 'Describe your dream',
        }),
      ).toHaveFocus();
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

            onSubmit(formData.get('content'));
          }}
        >
          <Textarea name="content" aria-label="Describe your dream" />

          <button type="submit">Interpret dream</button>
        </form>,
      );

      await user.type(
        screen.getByRole('textbox', {
          name: 'Describe your dream',
        }),
        'I dreamed about a forest.',
      );

      await user.click(
        screen.getByRole('button', {
          name: 'Interpret dream',
        }),
      );

      expect(onSubmit).toHaveBeenCalledExactlyOnceWith('I dreamed about a forest.');
    });
  });
});
