import { test, expect } from "@playwright/test";

// mk-feed shows its empty slot only while no mk-feed-item is in it.

test("mk-feed shows the empty slot only while it has no items", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=feed&count=0&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-feed") !== undefined);
  const empty = page.locator("#canvas mk-feed mk-empty");
  await expect(empty).toBeVisible();
  await page.evaluate(() => {
    const item = document.createElement("mk-feed-item");
    item.textContent = "New item";
    document.querySelector("#canvas mk-feed")!.prepend(item);
  });
  await expect(empty).toBeHidden();
  await page.evaluate(() =>
    document.querySelector("#canvas mk-feed-item")!.remove(),
  );
  await expect(empty).toBeVisible();
});

test("mk-feed hides the empty slot when it starts with items", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=feed&count=3&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-feed") !== undefined);
  await expect(page.locator("#canvas mk-feed mk-empty")).toBeHidden();
});
