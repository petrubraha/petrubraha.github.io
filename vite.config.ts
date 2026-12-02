import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

/** A timezone far from UTC, so any local-time date bug fails a test. */
const TEST_TIMEZONE = 'America/Los_Angeles'
const COVERAGE_THRESHOLD_PERCENT = 90

// Test workers inherit the environment, so the timezone applies to the whole suite.
process.env.TZ = TEST_TIMEZONE

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'node',
    passWithNoTests: true,
    coverage: {
      provider: 'v8',
      include: ['src/**/*.{ts,tsx}'],
      exclude: ['src/components/**', 'src/hooks/**', 'src/main.tsx', 'src/**/*.test.ts'],
      thresholds: {
        lines: COVERAGE_THRESHOLD_PERCENT,
        branches: COVERAGE_THRESHOLD_PERCENT,
      },
    },
  },
})
