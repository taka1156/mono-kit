import { test, expect } from "@playwright/test";

// mk-table: the sort arrow is drawn for the eye only; the column header keeps its own text as
// its name and screen readers take the order from aria-sort.

test("mk-table leaves the sort arrow out of the column header name", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=table&sort=ascending&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-table") !== undefined,
  );
  const header = page.getByRole("columnheader", {
    name: "サービス",
    exact: true,
  });
  await expect(header).toHaveAttribute("aria-sort", "ascending");
  const arrow = await header.evaluate(
    (th) => getComputedStyle(th, "::after").content,
  );
  expect(arrow).toContain("↑");
});
