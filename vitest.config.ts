import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts'],
      reporter: ['text'],
      thresholds: {
        autoUpdate: true,
        lines: 26,
        statements: 26,
        functions: 56.2,
        branches: 79.67,
      },
    },
  },
});
