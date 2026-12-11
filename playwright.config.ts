import { defineConfig, devices } from '@playwright/test'

// Set BASE_URL to test a deployed site instead of the local preview server.
const remote = process.env.BASE_URL

export default defineConfig({
  testDir: './e2e',
  timeout: 240_000,
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  expect: { timeout: 30_000 },
  use: {
    baseURL: remote ?? 'http://localhost:4173',
    trace: 'off',
    actionTimeout: 45_000,
  },
  webServer: remote
    ? undefined
    : {
        command: 'npm run preview',
        url: 'http://localhost:4173',
        reuseExistingServer: true,
        timeout: 60_000,
      },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } }],
})
