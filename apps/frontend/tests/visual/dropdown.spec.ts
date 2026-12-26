import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-dropdown: keyboard movement skips disabled items, a pick fires mk-select and closes the
// menu, and Esc, Tab and a click outside close it with focus back on the trigger.

async function load(page: Page) {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=dropdown&open=off&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-dropdown") !== undefined,
  );
  await page.evaluate(() => {
    window.picks = [];
    document.addEventListener("mk-select", (e) => {
      const d: unknown = "detail" in e ? e.detail : undefined;
      if (
        typeof d === "object" &&
        d !== null &&
        "value" in d &&
        typeof d.value === "string"
      ) {
        window.picks.push(d.value);
      }
    });
  });
}

// Only the preview's dropdown: the catalog's header has its own (display mode and accent).
const trigger = (page: Page) =>
  page.locator("#canvas mk-dropdown mk-button button");
const pop = (page: Page) => page.locator("#canvas mk-dropdown .pop");
const item = (page: Page, value: string) =>
  page.locator(`#canvas mk-menu-item[value=${value}] button`);
const picks = (page: Page) => page.evaluate(() => window.picks);

test("mk-dropdown opens with ArrowDown on the first item and moves past disabled items", async ({
  page,
}) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await expect(pop(page)).toBeVisible();
  await expect(trigger(page)).toHaveAttribute("aria-haspopup", "menu");
  await expect(item(page, "edit")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "copy")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "delete")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(item(page, "edit")).toBeFocused();
  await page.keyboard.press("End");
  await expect(item(page, "delete")).toBeFocused();
  await page.keyboard.press("Home");
  await expect(item(page, "edit")).toBeFocused();
});

test("mk-dropdown opens with ArrowUp on the last item", async ({ page }) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("ArrowUp");
  await expect(item(page, "delete")).toBeFocused();
});

test("mk-dropdown picks with Enter, fires mk-select and returns focus", async ({
  page,
}) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("Enter");
  await expect(item(page, "edit")).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await expect(pop(page)).toBeHidden();
  expect(await picks(page)).toEqual(["copy"]);
  await expect(trigger(page)).toBeFocused();
});

test("mk-dropdown picks with a click and ignores a disabled item", async ({
  page,
}) => {
  await load(page);
  await trigger(page).click();
  await item(page, "archive").click({ force: true });
  await expect(pop(page)).toBeVisible();
  await item(page, "delete").click();
  await expect(pop(page)).toBeHidden();
  expect(await picks(page)).toEqual(["delete"]);
});

test("mk-dropdown closes on Esc and returns focus", async ({ page }) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Escape");
  await expect(pop(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
});

test("mk-dropdown closes on Tab", async ({ page }) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Tab");
  await expect(pop(page)).toBeHidden();
});

test("mk-dropdown closes on a click outside", async ({ page }) => {
  await load(page);
  await trigger(page).click();
  await expect(pop(page)).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(pop(page)).toBeHidden();
  expect(await picks(page)).toEqual([]);
});
