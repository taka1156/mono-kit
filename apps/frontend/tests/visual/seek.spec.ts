import { test, expect } from "@playwright/test";

// mk-seek moves with the keys of its native range input and reports each value with mk-input
// and mk-change; clicking the track jumps there.

test("mk-seek moves with the arrow keys and fires mk-input and mk-change", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=seek&value=3&min=1&max=7&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-seek") !== undefined);
  await page.evaluate(() => {
    const seek = document.querySelector("mk-seek")!;
    window.changes = [];
    for (const name of ["mk-input", "mk-change"]) {
      seek.addEventListener(name, (e) => {
        const d: unknown = "detail" in e ? e.detail : undefined;
        if (typeof d === "object" && d !== null && "value" in d) {
          window.changes.push(`${name}:${String(d.value)}`);
        }
      });
    }
  });
  const input = page.locator("mk-seek input");
  await input.focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("End");
  const result = await page.evaluate(() => ({
    seen: window.changes,
    value: document.querySelector<HTMLElement & { value: number }>("mk-seek")!
      .value,
  }));
  expect(result).toEqual({
    seen: ["mk-input:4", "mk-change:4", "mk-input:7", "mk-change:7"],
    value: 7,
  });
});

test("clicking the mk-seek track jumps to that position", async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=seek&value=1&min=1&max=7&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-seek") !== undefined);
  const box = (await page.locator("mk-seek input").boundingBox())!;
  await page.mouse.click(box.x + box.width - 2, box.y + box.height / 2);
  const value = await page.evaluate(
    () =>
      document.querySelector<HTMLElement & { value: number }>("mk-seek")!.value,
  );
  expect(value).toBe(7);
});
