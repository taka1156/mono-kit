import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-splash: close() plays the exit and then closes it, fires mk-close once even when called
// twice, does nothing when not open, and closes at once under prefers-reduced-motion.

type Splash = HTMLElement & { open: boolean; close(): void };

async function load(page: Page, open: "on" | "off") {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(`/catalog?component=splash&open=${open}&isolate=1`);
  await page.waitForFunction(
    () => customElements.get("mk-splash") !== undefined,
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
}

const closes = (page: Page) => page.evaluate(() => window.closes);
const callClose = (page: Page, times: number) =>
  page.evaluate((times) => {
    const s = document.querySelector<Splash>("#canvas mk-splash")!;
    for (let i = 0; i < times; i++) {
      s.close();
    }
    return s.open;
  }, times);

test("mk-splash close() plays the exit, then closes and fires mk-close once", async ({
  page,
}) => {
  await load(page, "on");
  const splash = page.locator("#canvas mk-splash");
  await expect(splash).toHaveAttribute("open", "");
  // Still open right after the call: the exit is playing.
  expect(await callClose(page, 2)).toBe(true);
  await expect(splash).not.toHaveAttribute("open");
  await page.waitForTimeout(100);
  expect(await closes(page)).toEqual(["method"]);
});

test("mk-splash close() does nothing when not open", async ({ page }) => {
  await load(page, "off");
  await callClose(page, 1);
  await page.waitForTimeout(500);
  expect(await closes(page)).toEqual([]);
});

test("mk-splash closes at once with prefers-reduced-motion: reduce", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await load(page, "on");
  expect(await callClose(page, 2)).toBe(false);
  expect(await closes(page)).toEqual(["method"]);
});
