import { render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { DreamSphere } from '../dream-sphere';
import type { HTMLMotionProps } from 'motion/react';
import type { ReactNode } from 'react';

type MockMotionDivProps = Omit<HTMLMotionProps<'div'>, 'children'> & {
  children?: ReactNode;
};

const mocks = vi.hoisted(() => ({
  useReducedMotion: vi.fn(),
  motionDiv: vi.fn(),
}));

vi.mock('motion/react', () => ({
  useReducedMotion: mocks.useReducedMotion,

  motion: {
    div: (props: MockMotionDivProps) => {
      mocks.motionDiv(props);

      return <div className={props.className}>{props.children}</div>;
    },
  },
}));

describe('DreamSphere', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mocks.useReducedMotion.mockReturnValue(false);
  });

  describe('Rendering', () => {
    it('should render the sphere core', () => {
      const { container } = render(<DreamSphere />);

      expect(container.querySelector('.dream-sphere-core')).toBeInTheDocument();
    });

    it('should render the sphere halo', () => {
      const { container } = render(<DreamSphere />);

      expect(container.querySelector('.dream-sphere-halo')).toBeInTheDocument();
    });

    it('should render the orbital ring', () => {
      const { container } = render(<DreamSphere />);

      expect(container.querySelector('.dream-sphere-orbit')).toBeInTheDocument();
    });

    it('should preserve the square aspect ratio', () => {
      const { container } = render(<DreamSphere />);

      expect(container.firstElementChild).toHaveClass('aspect-square');
    });

    it('should apply the default maximum width', () => {
      const { container } = render(<DreamSphere />);

      expect(container.firstElementChild).toHaveClass('max-w-sm');
    });

    it('should support custom class names', () => {
      const { container } = render(<DreamSphere className="opacity-50" />);

      expect(container.firstElementChild).toHaveClass('opacity-50');
    });

    it('should allow custom sizing', () => {
      const { container } = render(<DreamSphere className="max-w-lg" />);

      expect(container.firstElementChild).toHaveClass('max-w-lg');

      expect(container.firstElementChild).not.toHaveClass('max-w-sm');
    });
  });

  describe('Accessibility', () => {
    it('should hide decorative content from assistive technologies', () => {
      const { container } = render(<DreamSphere />);

      expect(container.firstElementChild).toHaveAttribute('aria-hidden', 'true');
    });

    it('should not interfere with pointer interactions', () => {
      const { container } = render(<DreamSphere />);

      expect(container.firstElementChild).toHaveClass('pointer-events-none');
    });
  });

  describe('Animation', () => {
    it('should enable subtle animations by default', () => {
      render(<DreamSphere />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          initial: {
            y: 0,
            scale: 1,
          },
          animate: {
            y: [0, -8, 0],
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

      render(<DreamSphere />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          animate: {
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

      render(<DreamSphere />);

      expect(mocks.motionDiv).toHaveBeenCalledWith(
        expect.objectContaining({
          animate: {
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
      const { rerender } = render(<DreamSphere />);

      mocks.useReducedMotion.mockReturnValue(true);

      rerender(<DreamSphere />);

      expect(mocks.motionDiv).toHaveBeenLastCalledWith(
        expect.objectContaining({
          animate: {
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
