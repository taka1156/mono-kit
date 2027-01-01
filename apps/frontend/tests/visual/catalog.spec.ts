import { test, expect } from "@playwright/test";
import { cases } from "./cases";
import { pinFonts } from "./fonts";

for (const theme of ["light", "dark"] as const) {
  for (const c of cases) {
    test(`${c.name} (${theme})`, async ({ page }) => {
      await pinFonts(page);
      const q = new URLSearchParams({
        component: c.component,
        ...c.params,
        theme,
        accent: "cyan",
        isolate: "1",
      });
      await page.goto(`/catalog?${q}`);
      // The Markdown story and Shiki's code block are filled in after marked and Shiki load.
      await page.locator("#canvas:not([aria-busy])").waitFor();
      await page.evaluate(() => document.fonts.ready);
      const name = `${c.name}-${theme}.png`;
      if (c.shot === "page") {
        await expect(page).toHaveScreenshot(name);
      } else {
        await expect(page.locator("#canvas")).toHaveScreenshot(name);
      }
    });
  }
}
