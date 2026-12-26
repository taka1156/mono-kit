import { test, expect } from "@playwright/test";
import { cases } from "./cases";

for (const theme of ["light", "dark"] as const) {
  for (const c of cases) {
    test(`${c.name} (${theme})`, async ({ page }) => {
      // Web fonts are blocked so rendering does not depend on Google Fonts timing.
      await page.route(
        /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
        (route) => route.abort(),
      );
      const q = new URLSearchParams({
        component: c.component,
        ...c.params,
        theme,
        accent: "cyan",
        isolate: "1",
      });
      await page.goto(`/catalog?${q}`);
      await page.evaluate(() => document.fonts.ready);
      // The Markdown story and Shiki's code block are filled in after marked and Shiki load.
      await page.locator("#canvas:not([aria-busy])").waitFor();
      const name = `${c.name}-${theme}.png`;
      if (c.shot === "page") {
        await expect(page).toHaveScreenshot(name);
      } else {
        await expect(page.locator("#canvas")).toHaveScreenshot(name);
      }
    });
  }
}
