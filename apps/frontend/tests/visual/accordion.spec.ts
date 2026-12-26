import { test, expect } from "@playwright/test";

// mk-accordion keeps native details: Enter on a summary toggles it, and a shared name keeps
// only one open.

test("mk-accordion opens from the keyboard and keeps one open with a shared name", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(
    "/catalog?component=accordion&open=first&exclusive=on&isolate=1",
  );
  await page.waitForFunction(
    () => customElements.get("mk-accordion") !== undefined,
  );
  // The catalog's side panel has its own accordion; look only at the preview's.
  const details = page.locator("#canvas mk-accordion > details");
  await expect(details.nth(0)).toHaveAttribute("open", "");
  await details.nth(1).locator("summary").focus();
  await page.keyboard.press("Enter");
  await expect(details.nth(1)).toHaveAttribute("open", "");
  await expect(details.nth(0)).not.toHaveAttribute("open");
});
