import { describe, expect, it } from 'vitest';
import { ValidationError } from 'yup';
import { env, parseEnv } from '../env';

describe('Environment Configuration', () => {
  describe('Valid configuration', () => {
    it.each(['http://localhost:3333', 'http://127.0.0.1:3333', 'https://api.example.com'])(
      'should accept a valid API base URL: %s',
      (url) => {
        const result = parseEnv({
          VITE_API_BASE_URL: url,
        });

        expect(result).toEqual({
          VITE_API_BASE_URL: url,
        });
      },
    );

    it('should trim whitespace from the API base URL', () => {
      const result = parseEnv({
        VITE_API_BASE_URL: '  http://localhost:3333  ',
      });

      expect(result.VITE_API_BASE_URL).toBe('http://localhost:3333');
    });

    it('should remove unknown environment variables', () => {
      const result = parseEnv({
        VITE_API_BASE_URL: 'http://localhost:3333',
        UNKNOWN_VARIABLE: 'unexpected-value',
      });

      expect(result).toEqual({
        VITE_API_BASE_URL: 'http://localhost:3333',
      });

      expect(result).not.toHaveProperty('UNKNOWN_VARIABLE');
    });
  });

  describe('Invalid configuration', () => {
    it('should reject a missing API base URL', () => {
      expect(() => parseEnv({})).toThrow(ValidationError);
    });

    it.each([undefined, null, '', '   '])('should reject an empty API base URL: %s', (value) => {
      expect(() =>
        parseEnv({
          VITE_API_BASE_URL: value,
        }),
      ).toThrow(ValidationError);
    });

    it.each([
      'invalid-url',
      'localhost:3333',
      'api.example.com',
      'http://',
      'ftp://example.com',
      'file:///example.txt',
    ])('should reject an invalid API base URL: %s', (url) => {
      expect(() =>
        parseEnv({
          VITE_API_BASE_URL: url,
        }),
      ).toThrow('API base URL must be a valid HTTP or HTTPS URL.');
    });
  });

  describe('Runtime environment', () => {
    it('should expose the validated environment configuration', () => {
      expect(env).toEqual({
        VITE_API_BASE_URL: 'http://localhost:3333',
      });
    });
  });
});
