import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-popover: the trigger opens and closes it, Esc and a click outside close it, focus goes
// back to the trigger when it was inside, and aria-expanded follows.

async function load(page: Page) {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=popover&open=off&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-popover") !== undefined,
  );
}

const trigger = (page: Page) => page.locator("mk-popover mk-button button");
const pop = (page: Page) => page.locator("mk-popover .pop");

test("mk-popover opens and closes from its trigger", async ({ page }) => {
  await load(page);
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
  await trigger(page).click();
  await expect(pop(page)).toBeVisible();
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "true");
  await trigger(page).click();
  await expect(pop(page)).toBeHidden();
  await expect(trigger(page)).toHaveAttribute("aria-expanded", "false");
});

test("mk-popover opens from the keyboard", async ({ page }) => {
  await load(page);
  await trigger(page).focus();
  await page.keyboard.press("Enter");
  await expect(pop(page)).toBeVisible();
});

test("mk-popover closes on a click outside", async ({ page }) => {
  await load(page);
  await trigger(page).click();
  await expect(pop(page)).toBeVisible();
  await page.mouse.click(5, 5);
  await expect(pop(page)).toBeHidden();
  await expect(page.locator("mk-popover")).not.toHaveAttribute("open");
});

test("mk-popover closes on Esc and returns focus to the trigger", async ({
  page,
}) => {
  await load(page);
  await trigger(page).click();
  await page.evaluate(() => {
    const b = document.createElement("button");
    b.id = "inner";
    b.textContent = "inner";
    document.querySelector("mk-popover")!.append(b);
    b.focus();
  });
  await page.keyboard.press("Escape");
  await expect(pop(page)).toBeHidden();
  await expect(trigger(page)).toBeFocused();
});
