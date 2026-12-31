import { object, string } from 'yup';
import type { InferType } from 'yup';

const envSchema = object({
  VITE_API_BASE_URL: string()
    .trim()
    .required('API base URL is required.')
    .test('valid-url', 'API base URL must be a valid HTTP or HTTPS URL.', (value) => {
      if (!value) {
        return false;
      }

      try {
        const url = new URL(value);

        return url.protocol === 'http:' || url.protocol === 'https:';
      } catch {
        return false;
      }
    }),
}).required();

export type Env = InferType<typeof envSchema>;

export function parseEnv(environment: Record<string, unknown>): Env {
  return envSchema.validateSync(environment, {
    abortEarly: false,
    stripUnknown: true,
  });
}

export const env = parseEnv({
  VITE_API_BASE_URL: import.meta.env.VITE_API_BASE_URL,
});
