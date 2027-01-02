import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AuroraBackground } from '../aurora-background';
import type { HTMLMotionProps } from 'motion/react';

const mocks = vi.hoisted(() => ({
  useReducedMotion: vi.fn(),
  motionDiv: vi.fn(),
}));

vi.mock('motion/react', () => ({
  useReducedMotion: mocks.useReducedMotion,

  motion: {
    div: (props: HTMLMotionProps<'div'>) => {
      mocks.motionDiv(props);

      return <div className={props.className} />;
    },
  },
}));

describe('AuroraBackground', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useReducedMotion.mockReturnValue(false);
  });

  describe('Rendering', () => {
    it('should render the aurora background', () => {
      const { container } = render(<AuroraBackground />);

      expect(container.querySelector('.aurora-glow')).toBeInTheDocument();
    });

    it('should support custom class names', () => {
      const { container } = render(<AuroraBackground className="opacity-50" />);

      expect(container.firstElementChild).toHaveClass('opacity-50');
    });

    it('should preserve the default positioning classes', () => {
      const { container } = render(<AuroraBackground />);

      expect(container.firstElementChild).toHaveClass('absolute', 'inset-0', 'overflow-hidden');
    });
  });

  describe('Accessibility', () => {
    it('should hide decorative content from assistive technologies', () => {
      const { container } = render(<AuroraBackground />);

      expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    });

    it('should not interfere with pointer interactions', () => {
      const { container } = render(<AuroraBackground />);

      expect(container.firstElementChild).toHaveClass('pointer-events-none');
    });
  });

  describe('Animation', () => {
    it('should enable subtle animations by default', () => {
      render(<AuroraBackground />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          initial: {
            x: 0,
            y: 0,
            scale: 1,
          },
          animate: {
            x: [0, 12, 0],
            y: [0, -10, 0],
            scale: [1, 1.025, 1],
          },
          transition: {
            duration: 4.5,
            ease: 'easeInOut',
          },
        }),
      );
    });

    it('should disable animations when reduced motion is preferred', () => {
      mocks.useReducedMotion.mockReturnValue(true);

      render(<AuroraBackground />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          animate: {
            x: 0,
            y: 0,
            scale: 1,
          },
          transition: {
            duration: 0,
            ease: 'easeInOut',
          },
        }),
      );
    });

    it('should disable animations when motion preference is unavailable', () => {
      mocks.useReducedMotion.mockReturnValue(null);

      render(<AuroraBackground />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          animate: {
            x: 0,
            y: 0,
            scale: 1,
          },
          transition: {
            duration: 0,
            ease: 'easeInOut',
          },
        }),
      );
    });

    it('should disable animations when the preference changes', () => {
      const { rerender } = render(<AuroraBackground />);

      mocks.useReducedMotion.mockReturnValue(true);

      rerender(<AuroraBackground />);

      expect(mocks.motionDiv).toHaveBeenLastCalledWith(
        expect.objectContaining({
          animate: {
            x: 0,
            y: 0,
            scale: 1,
          },
          transition: {
            duration: 0,
            ease: 'easeInOut',
          },
        }),
      );
    });
  });
});
