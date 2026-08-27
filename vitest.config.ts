import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: false,
    environment: 'node',
    include: ['src/**/*.test.ts', 'tests/**/*.test.ts'],
    fileParallelism: false,
    sequence: { concurrent: false },
    env: {
      NODE_ENV: 'test',
      MONGODB_URI: 'mongodb://127.0.0.1:27017/salon_crm_test',
      JWT_SECRET: 'test-jwt-secret-16c',
      JWT_EXPIRY: '1h',
      BCRYPT_SALT_ROUNDS: '4',
    },
  },
});
