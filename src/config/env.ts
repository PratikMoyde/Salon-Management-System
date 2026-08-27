/**
 * Public runtime configuration.
 * Only Vite-exposed VITE_* variables are available in the browser.
 */

const PRODUCTION_API_URL = 'https://salon-mnagement-backend.vercel.app';

function readApiUrl(): string {
  const value = import.meta.env.VITE_API_URL?.trim();
  if (value) {
    return value.replace(/\/+$/, '');
  }
  if (import.meta.env.PROD) {
    return PRODUCTION_API_URL;
  }
  throw new Error(
    'Missing VITE_API_URL. Copy .env.example to .env and set the backend base URL (for example http://localhost:4000).',
  );
}

export const env = {
  apiUrl: readApiUrl(),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const;
