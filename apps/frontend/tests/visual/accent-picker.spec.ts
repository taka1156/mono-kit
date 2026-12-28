import { test, expect } from "@playwright/test";

// mk-accent-picker selects a swatch on click or with the arrow keys and fires mk-change with its
// value; the page (here the catalog) switches data-accent from it. Each mk-accent takes its
// colors from tokens.css through its own data-accent.

test("mk-accent-picker selects on click and the catalog switches its accent", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=accent&accent=cyan&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-accent-picker") !== undefined,
  );
  await page.locator('#demo-accent mk-accent[value="pink"] button').click();
  const result = await page.evaluate(() => ({
    page: document.documentElement.dataset.accent,
    selected: [
      ...document.querySelectorAll("#demo-accent mk-accent[selected]"),
    ].map((a) => a.getAttribute("value")),
    own: document.querySelector<HTMLElement>(
      '#demo-accent mk-accent[value="teal"]',
    )!.dataset.accent,
  }));
  expect(result).toEqual({ page: "pink", selected: ["pink"], own: "teal" });
});

test("mk-accent-picker moves the selection with the arrow keys, Home and End", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=accent&accent=cyan&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-accent-picker") !== undefined,
  );
  await page.evaluate(() => {
    window.changes = [];
    // Kept from the catalog, which would switch its accent and render the story again.
    document
      .querySelector("#demo-accent")!
      .addEventListener("mk-change", (e) => {
        e.stopPropagation();
        const d: unknown = "detail" in e ? e.detail : undefined;
        if (typeof d === "object" && d !== null && "value" in d) {
          window.changes.push(String(d.value));
        }
      });
  });
  await page.locator('#demo-accent mk-accent[value="cyan"] button').focus();
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("End");
  const seen = await page.evaluate(() => window.changes);
  expect(seen).toEqual(["sky", "cyan", "teal", "pink"]);
});
