import { test, expect } from "@playwright/test";

// mk-toast-region reads its toasts out politely; mk-toast's close button fires mk-close and
// leaves removing the toast to the consumer.

test("mk-toast close button fires mk-close and the toast stays until removed", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=toast&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-toast") !== undefined,
  );
  await expect(page.locator("mk-toast-region .region")).toHaveAttribute(
    "aria-live",
    "polite",
  );
  const fired = await page.evaluate(async () => {
    const toast = document.querySelectorAll("mk-toast")[1];
    let count = 0;
    toast.addEventListener("mk-close", (e) => {
      count++;
      e.stopPropagation(); // keep the catalog from removing it
    });
    toast.shadowRoot!.querySelector<HTMLButtonElement>(".close")!.click();
    return { count, connected: toast.isConnected };
  });
  expect(fired).toEqual({ count: 1, connected: true });
});
