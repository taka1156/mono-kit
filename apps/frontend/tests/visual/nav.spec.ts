import { test, expect } from "@playwright/test";

// mk-nav: the links stay in the light DOM, so the focus ring comes from ::slotted(a:focus-visible).

for (const theme of ["light", "dark"] as const) {
  test(`mk-nav draws a focus ring on a keyboard-focused link (${theme})`, async ({
    page,
  }) => {
    await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
      route.abort(),
    );
    await page.goto(
      `/catalog?component=nav&theme=${theme}&accent=cyan&isolate=1`,
    );
    await page.waitForFunction(
      () => customElements.get("mk-nav") !== undefined,
    );
    await page.evaluate(() => document.fonts.ready);
    const link = page.locator("#canvas mk-nav a").nth(1);
    await link.focus();
    await expect(link).toHaveCSS("outline-style", "solid");
    await expect(page.locator("#canvas")).toHaveScreenshot(
      `nav-focus-${theme}.png`,
    );
  });
}
