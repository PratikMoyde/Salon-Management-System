import path from 'node:path';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

const PRODUCTION_API_URL = 'https://salon-mnagement-backend.vercel.app';

export default defineConfig(({ mode }) => {
  // Vercel does not upload committed .env* files, so production builds
  // would otherwise ship without VITE_API_URL.
  if (mode === 'production' && !process.env.VITE_API_URL) {
    process.env.VITE_API_URL = PRODUCTION_API_URL;
  }

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, './src'),
      },
    },
    server: {
      port: 5173,
      open: false,
    },
    test: {
      globals: true,
      environment: 'jsdom',
      setupFiles: ['./src/test/setup.ts'],
      css: true,
      env: {
        VITE_API_URL: 'http://localhost:4000',
      },
    },
  };
});
