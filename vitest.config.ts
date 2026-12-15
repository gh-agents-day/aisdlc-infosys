import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    coverage: {
      provider: 'v8',
      include: ['src/server/**/*.ts', 'client/src/**/*.ts'],
      // Canvas/DOM-only modules are exercised by UI tests, not unit tests.
      exclude: [
        'src/server/index.ts',
        'client/src/main.ts',
        'client/src/api.ts',
        'client/src/game/renderer.ts',
        'client/src/game/input.ts',
        'client/src/game/particles.ts',
        'client/src/**/*.d.ts',
      ],
      reporter: ['text', 'text-summary', 'json-summary', 'lcov'],
      // Quality gate: CI fails if coverage drops below these numbers.
      // Workshop: raise these as the agents add tests (see exercise 08).
      thresholds: {
        lines: 50,
        functions: 50,
        branches: 45,
        statements: 50,
      },
    },
  },
});
