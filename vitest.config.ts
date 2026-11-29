import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    environment: 'node',
    // e2e/*.spec.ts are Playwright specs. Vitest must not collect them: they
    // import @playwright/test and failed as 12 broken "unit test" files before.
    exclude: ['**/node_modules/**', '**/dist/**', 'e2e/**'],
  },
})
