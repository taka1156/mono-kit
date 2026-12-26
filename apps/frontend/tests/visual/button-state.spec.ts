import { test, expect } from "@playwright/test";

// mk-button: an icon-only button is named by label, and a loading button sets aria-busy and
// lets no click through.

test.beforeEach(async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
});

test("mk-button with only an icon takes its accessible name from label", async ({
  page,
}) => {
  await page.goto("/catalog?component=button&icon=only&label=Add&isolate=1");
  await expect(page.getByRole("button", { name: "Add" })).toBeVisible();
});

test("mk-button lets no click through while loading", async ({ page }) => {
  await page.goto("/catalog?component=button&loading=on&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-button") !== undefined,
  );
  const button = page.locator("#canvas mk-button button");
  await expect(button).toHaveAttribute("aria-busy", "true");
  const clicks = await page.evaluate(async () => {
    const el = document.querySelector("#canvas mk-button")!;
    let n = 0;
    el.addEventListener("click", () => n++);
    el.shadowRoot!.querySelector("button")!.click();
    el.removeAttribute("loading");
    await new Promise((r) => {
      requestAnimationFrame(r);
    });
    el.shadowRoot!.querySelector("button")!.click();
    return n;
  });
  expect(clicks).toBe(1);
});
