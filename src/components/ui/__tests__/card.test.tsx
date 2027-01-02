import { render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { describe, expect, it } from 'vitest';
import { Button } from '../button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../card';

describe('Card', () => {
  describe('Composition', () => {
    it('should render its children', () => {
      render(<Card>DreamVerse</Card>);

      expect(screen.getByText('DreamVerse')).toBeInTheDocument();
    });

    it('should render a complete card', () => {
      render(
        <Card role="region" aria-labelledby="dream-title">
          <CardHeader>
            <CardTitle id="dream-title">From Fall to Forest</CardTitle>

            <CardDescription>A dream about new beginnings.</CardDescription>
          </CardHeader>

          <CardContent>I dreamed about falling from a tall building.</CardContent>

          <CardFooter>
            <Button>Explore dream</Button>
          </CardFooter>
        </Card>,
      );

      const card = screen.getByRole('region', {
        name: 'From Fall to Forest',
      });

      expect(
        within(card).getByRole('heading', {
          name: 'From Fall to Forest',
        }),
      ).toBeInTheDocument();

      expect(within(card).getByText('A dream about new beginnings.')).toBeInTheDocument();

      expect(
        within(card).getByText('I dreamed about falling from a tall building.'),
      ).toBeInTheDocument();

      expect(
        within(card).getByRole('button', {
          name: 'Explore dream',
        }),
      ).toBeInTheDocument();
    });

    it('should expose the card element through a ref', () => {
      const ref = createRef<HTMLDivElement>();

      render(<Card ref={ref}>DreamVerse</Card>);

      expect(ref.current).toBe(screen.getByText('DreamVerse'));
    });
  });

  describe('Customization', () => {
    it('should support custom card classes', () => {
      render(<Card className="rounded-none">DreamVerse</Card>);

      const card = screen.getByText('DreamVerse');

      expect(card).toHaveClass('rounded-none');
      expect(card).not.toHaveClass('rounded-2xl');
    });

    it('should support custom header classes', () => {
      render(<CardHeader className="gap-3">Header</CardHeader>);

      const header = screen.getByText('Header');

      expect(header).toHaveClass('gap-3');
      expect(header).not.toHaveClass('gap-1.5');
    });

    it('should support custom title classes', () => {
      render(<CardTitle className="text-2xl">DreamVerse</CardTitle>);

      const title = screen.getByRole('heading');

      expect(title).toHaveClass('text-2xl');
      expect(title).not.toHaveClass('text-lg');
    });

    it('should support custom description classes', () => {
      render(<CardDescription className="text-base">Explore your dreams.</CardDescription>);

      const description = screen.getByText('Explore your dreams.');

      expect(description).toHaveClass('text-base');
      expect(description).not.toHaveClass('text-sm');
    });

    it('should support custom content classes', () => {
      render(<CardContent className="px-2">Dream content</CardContent>);

      const content = screen.getByText('Dream content');

      expect(content).toHaveClass('px-2');
      expect(content).not.toHaveClass('px-4');
    });

    it('should support custom footer classes', () => {
      render(<CardFooter className="gap-1">Footer</CardFooter>);

      const footer = screen.getByText('Footer');

      expect(footer).toHaveClass('gap-1');
      expect(footer).not.toHaveClass('gap-3');
    });
  });

  describe('Accessibility', () => {
    it('should render a level two heading by default', () => {
      render(<CardTitle>My Dream Box</CardTitle>);

      expect(
        screen.getByRole('heading', {
          name: 'My Dream Box',
          level: 2,
        }),
      ).toBeInTheDocument();
    });

    it.each([
      { as: 'h1', level: 1 },
      { as: 'h2', level: 2 },
      { as: 'h3', level: 3 },
      { as: 'h4', level: 4 },
      { as: 'h5', level: 5 },
      { as: 'h6', level: 6 },
    ] as const)('should support the $as heading level', ({ as, level }) => {
      render(<CardTitle as={as}>DreamVerse</CardTitle>);

      expect(
        screen.getByRole('heading', {
          name: 'DreamVerse',
          level,
        }),
      ).toBeInTheDocument();
    });

    it('should render the description as a paragraph', () => {
      render(<CardDescription>Every dream has a story.</CardDescription>);

      expect(screen.getByText('Every dream has a story.').tagName).toBe('P');
    });
  });
});
