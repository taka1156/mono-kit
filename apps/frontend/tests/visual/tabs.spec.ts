import { test, expect } from "@playwright/test";

// mk-tabs: only the selected tab is in the Tab order; arrow keys, Home and End move to and
// select another tab and skip a disabled one.

test("mk-tabs moves with the arrow keys and skips a disabled tab", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=tabs&count=4&disabled=on&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-tabs") !== undefined);
  await page.evaluate(() => {
    window.changes = [];
    document
      .querySelector("#canvas mk-tabs")!
      .addEventListener("mk-change", (e) => {
        const d: unknown = "detail" in e ? e.detail : undefined;
        if (
          typeof d === "object" &&
          d !== null &&
          "index" in d &&
          typeof d.index === "number"
        ) {
          window.changes.push(d.index);
        }
      });
  });
  const tab = (i: number) =>
    page.locator("#canvas mk-tab").nth(i).locator("button");
  await expect(tab(0)).toHaveAttribute("tabindex", "0");
  await expect(tab(1)).toHaveAttribute("tabindex", "-1");
  await tab(0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(tab(1)).toBeFocused();
  await expect(tab(1)).toHaveAttribute("aria-selected", "true");
  await expect(tab(1)).toHaveAttribute("tabindex", "0");
  await expect(tab(0)).toHaveAttribute("tabindex", "-1");
  await page.keyboard.press("End");
  await expect(tab(2)).toBeFocused();
  await page.keyboard.press("ArrowRight");
  await expect(tab(0)).toBeFocused();
  await page.keyboard.press("ArrowLeft");
  await expect(tab(2)).toBeFocused();
  await page.keyboard.press("Home");
  await expect(tab(0)).toBeFocused();
  const changes = await page.evaluate(() => window.changes);
  expect(changes).toEqual([1, 2, 0, 2, 0]);
});
