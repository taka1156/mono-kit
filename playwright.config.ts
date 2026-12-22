import { defineConfig, devices } from '@playwright/test';

// Visual snapshots of the catalog. Baselines are made in the official Playwright
// Docker image (same as CI) so fonts and rendering match; see README.
export default defineConfig({
  testDir: 'tests/visual',
  snapshotPathTemplate: '{testDir}/__screenshots__/{arg}{ext}',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  expect: {
    toHaveScreenshot: { animations: 'disabled', caret: 'hide' },
  },
  use: {
    ...devices['Desktop Chrome'],
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
  },
  projects: [{ name: 'chromium' }],
});
