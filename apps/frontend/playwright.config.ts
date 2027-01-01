import { defineConfig, devices } from "@playwright/test";

// Visual snapshots of the built catalog (dist/, served by `vite preview`). kit-examples.spec.ts
// also needs the distribution (packages/mono-kit/dist/), so the server builds it first. Baselines are
// made in the official Playwright Docker image (same as CI) so fonts and rendering match;
// see README.
export default defineConfig({
  testDir: "tests/visual",
  snapshotPathTemplate: "{testDir}/__screenshots__/{arg}{ext}",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: process.env.CI ? [["list"], ["html", { open: "never" }]] : "list",
  expect: {
    toHaveScreenshot: { animations: "disabled", caret: "hide" },
  },
  use: {
    ...devices["Desktop Chrome"],
    viewport: { width: 800, height: 600 },
    deviceScaleFactor: 1,
    baseURL: "http://localhost:4173",
    // Hinting and LCD (colored) antialiasing follow the font settings of the OS, so text would
    // differ between machines.
    launchOptions: {
      args: ["--font-render-hinting=none", "--disable-lcd-text"],
    },
  },
  webServer: {
    command:
      "vp run --filter mono-kit build && vp build && vp preview --port 4173 --strictPort",
    url: "http://localhost:4173",
    reuseExistingServer: !process.env.CI,
  },
  projects: [{ name: "chromium" }],
});
