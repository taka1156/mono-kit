import { defineConfig, devices } from '@playwright/test';

// Visual snapshots of the built catalog (dist/, served by `vite preview`). Baselines are
// made in the official Playwright Docker image (same as CI) so fonts and rendering match;
// see README.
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
    baseURL: 'http://localhost:4173',
  },
  webServer: {
    command: 'npm run build && npm run build:kit && npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: 'chromium' }],
});
