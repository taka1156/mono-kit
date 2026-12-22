import { test, expect } from '@playwright/test';
import { pathToFileURL } from 'node:url';
import { cases } from './cases';

const catalog = pathToFileURL(new URL('../../src/index.html', import.meta.url).pathname).href;

for (const theme of ['light', 'dark'] as const) {
  for (const c of cases) {
    test(`${c.name} (${theme})`, async ({ page }) => {
      const q = new URLSearchParams({ component: c.component, ...c.params, theme, accent: 'cyan', isolate: '1' });
      await page.goto(`${catalog}?${q}`, { waitUntil: 'networkidle' });
      await page.evaluate(() => document.fonts.ready);
      await expect(page.locator('#canvas')).toHaveScreenshot(`${c.name}-${theme}.png`);
    });
  }
}
