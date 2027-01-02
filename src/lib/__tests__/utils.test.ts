import { describe, expect, it } from 'vitest';
import { cn } from '../utils';

describe('Class name utility', () => {
  it('should combine multiple class names', () => {
    expect(cn('rounded-lg', 'bg-violet-600')).toBe('rounded-lg bg-violet-600');
  });

  it('should support conditional class names', () => {
    expect(
      cn('rounded-lg', {
        'bg-violet-600': true,
        'opacity-50': false,
      }),
    ).toBe('rounded-lg bg-violet-600');
  });

  it('should resolve conflicting Tailwind classes', () => {
    expect(cn('px-4 py-2', 'px-8')).toBe('py-2 px-8');
  });

  it('should ignore falsy values', () => {
    expect(cn('rounded-lg', false, null, undefined, '')).toBe('rounded-lg');
  });

  it('should support arrays of class names', () => {
    expect(cn(['rounded-lg', 'px-4'], ['py-2'])).toBe('rounded-lg px-4 py-2');
  });

  it('should return an empty string when no classes are provided', () => {
    expect(cn()).toBe('');
  });
});
