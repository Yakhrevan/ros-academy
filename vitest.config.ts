import { defineConfig } from 'vitest/config';

// Keep Playwright's browser spec files out of the Vitest unit/component suite.
export default defineConfig({
  test: {
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['src/test/setup.ts'],
  },
});
