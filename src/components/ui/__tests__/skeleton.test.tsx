import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Skeleton } from '../skeleton';

describe('Skeleton', () => {
  describe('Rendering', () => {
    it('should render the skeleton element', () => {
      render(<Skeleton data-testid="skeleton" />);

      expect(screen.getByTestId('skeleton')).toBeInTheDocument();
    });

    it('should apply the default styling', () => {
      render(<Skeleton data-testid="skeleton" />);

      expect(screen.getByTestId('skeleton')).toHaveClass(
        'rounded-md',
        'bg-muted',
        'motion-safe:animate-pulse',
      );
    });

    it('should support custom dimensions', () => {
      render(<Skeleton data-testid="skeleton" className="h-32 w-full" />);

      expect(screen.getByTestId('skeleton')).toHaveClass('h-32', 'w-full');
    });

    it('should support custom border radius', () => {
      render(<Skeleton data-testid="skeleton" className="rounded-full" />);

      const skeleton = screen.getByTestId('skeleton');

      expect(skeleton).toHaveClass('rounded-full');
      expect(skeleton).not.toHaveClass('rounded-md');
    });

    it('should expose the element through a ref', () => {
      const ref = createRef<HTMLDivElement>();

      render(<Skeleton ref={ref} data-testid="skeleton" />);

      expect(ref.current).toBe(screen.getByTestId('skeleton'));
    });
  });

  describe('Accessibility', () => {
    it('should hide decorative content from assistive technologies', () => {
      render(<Skeleton data-testid="skeleton" />);

      expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
    });

    it('should remain hidden when aria-hidden is overridden', () => {
      render(<Skeleton data-testid="skeleton" aria-hidden={false} />);

      expect(screen.getByTestId('skeleton')).toHaveAttribute('aria-hidden', 'true');
    });

    it('should use animation only when motion is allowed', () => {
      render(<Skeleton data-testid="skeleton" />);

      const skeleton = screen.getByTestId('skeleton');

      expect(skeleton).toHaveClass('motion-safe:animate-pulse');

      expect(skeleton).not.toHaveClass('animate-pulse');
    });
  });
});
