import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-dialog: Esc and the close button close it, a backdrop click does not, focus goes back
// to the element that opened it, and mk-close tells why it closed.

async function open(page: Page) {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=dialog&open=off&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-dialog") !== undefined,
  );
  await page.evaluate(() => {
    window.closes = [];
    document.addEventListener("mk-close", (e) => {
      const d: unknown = "detail" in e ? e.detail : undefined;
      if (
        typeof d === "object" &&
        d !== null &&
        "reason" in d &&
        typeof d.reason === "string"
      ) {
        window.closes.push(d.reason);
      }
    });
  });
  // Open it from the keyboard so focus starts on the trigger.
  await page.locator("#demo-open button").focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#canvas mk-dialog")).toHaveAttribute("open", "");
}

const closes = (page: Page) => page.evaluate(() => window.closes);
const focusedIsTrigger = (page: Page) =>
  page.evaluate(() => {
    let el = document.activeElement;
    while (el?.shadowRoot?.activeElement) {
      el = el.shadowRoot.activeElement;
    }
    return (
      !!el?.closest("#demo-open") ||
      el?.getRootNode() === document.querySelector("#demo-open")?.shadowRoot
    );
  });

test("mk-dialog moves focus inside when it opens", async ({ page }) => {
  await open(page);
  const inside = await page.evaluate(
    () => document.activeElement?.closest("mk-dialog") !== null,
  );
  expect(inside).toBe(true);
});

test("mk-dialog closes on Esc and returns focus", async ({ page }) => {
  await open(page);
  await page.keyboard.press("Escape");
  await expect(page.locator("#canvas mk-dialog")).not.toHaveAttribute("open");
  await expect.poll(() => closes(page)).toEqual(["escape"]);
  expect(await focusedIsTrigger(page)).toBe(true);
});

test("mk-dialog closes from its close button and returns focus", async ({
  page,
}) => {
  await open(page);
  await page.locator("#canvas mk-dialog").locator("button.close").click();
  await expect(page.locator("#canvas mk-dialog")).not.toHaveAttribute("open");
  await expect.poll(() => closes(page)).toEqual(["button"]);
  expect(await focusedIsTrigger(page)).toBe(true);
});

test("mk-dialog stays open on a backdrop click", async ({ page }) => {
  await open(page);
  await page.mouse.click(5, 5);
  await page.waitForTimeout(100);
  await expect(page.locator("#canvas mk-dialog")).toHaveAttribute("open", "");
  expect(await closes(page)).toEqual([]);
});

test("mk-dialog close() closes it with reason method", async ({ page }) => {
  await open(page);
  await page.locator("mk-dialog mk-button[data-close] button").first().click();
  await expect(page.locator("#canvas mk-dialog")).not.toHaveAttribute("open");
  await expect.poll(() => closes(page)).toEqual(["method"]);
});
