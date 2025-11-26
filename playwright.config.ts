import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright E2E Test Configuration for DentaLemon iPad
 *
 * Tests all 89 stories from Epics 1-8 for the dentalemon-ipad app.
 * Uses role-based selectors following Playwright best practices.
 */
export default defineConfig({
  testDir: './e2e/tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html', { outputFolder: 'playwright-report' }],
    ['list'],
  ],

  use: {
    baseURL: 'http://localhost:5174',
    viewport: { width: 1024, height: 768 }, // iPad landscape
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    // iPad-specific test project
    {
      name: 'ipad',
      use: {
        ...devices['iPad Pro 11'],
      },
    },
  ],

  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5174',
    reuseExistingServer: !process.env.CI,
    timeout: 120 * 1000,
  },
});
