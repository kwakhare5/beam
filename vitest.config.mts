import { resolve } from 'node:path';
import { defineConfig } from 'vitest/config';

const root = import.meta.dirname;

export default defineConfig({
  resolve: {
    alias: {
      '@core': resolve(root, 'src/core'),
      '@shared': resolve(root, 'src/shared'),
      '@ui': resolve(root, 'src/ui'),
    },
  },
  test: {
    environment: 'node',
    include: ['src/main/**/__tests__/**/*.test.ts', 'src/shared/**/__tests__/**/*.test.ts', 'site/src/**/__tests__/**/*.test.ts', 'ui-tests/**/*.test.ts'],
  },
});
