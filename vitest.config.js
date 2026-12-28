import { defineConfig } from 'vitest/config';

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  test: {
    environment: 'node',
    include: ['src/__tests__/**/*.test.js', 'server/__tests__/**/*.test.js'],
    coverage: {
      provider: 'v8',
      include: [
        'src/utils.js',
        'src/storageKeys.js',
        'src/hooks/useProgress.js',
        'src/hooks/useStudyStats.js',
        'server/rateLimit.js',
      ],
      reporter: ['text', 'json-summary'],
      thresholds: {
        lines: 80,
        functions: 80,
        statements: 80,
        branches: 75,
      },
    },
  },
});
