import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// Under prefers-reduced-motion: reduce, the transitions of mk-button, mk-link-card and
// mk-meter are switched off (screenshots cannot show this, so the computed style is checked).

const parts = [
  ["button", "mk-button", "button"],
  ["linkcard", "mk-link-card", "a"],
  ["meter", "mk-meter", ".fill"],
] as const;

function duration(page: Page, tag: string, inner: string) {
  return page.evaluate(
    ([tag, inner]) =>
      getComputedStyle(
        document
          .querySelector(`#canvas ${tag}`)!
          .shadowRoot!.querySelector(inner)!,
      ).transitionDuration,
    [tag, inner],
  );
}

for (const [component, tag, inner] of parts) {
  for (const motion of ["no-preference", "reduce"] as const) {
    test(`${tag} transition with prefers-reduced-motion: ${motion}`, async ({
      page,
    }) => {
      await page.emulateMedia({ reducedMotion: motion });
      await page.route(
        /^https:\/\/fonts\.(googleapis|gstatic)\.com\//,
        (route) => route.abort(),
      );
      await page.goto(`/catalog?component=${component}&isolate=1`);
      await page.waitForFunction(
        (tag) => customElements.get(tag) !== undefined,
        tag,
      );
      const d = await duration(page, tag, inner);
      if (motion === "reduce") {
        expect(d.split(", ").every((v) => v === "0s")).toBe(true);
      } else {
        expect(d.split(", ").some((v) => v !== "0s")).toBe(true);
      }
    });
  }
}

test("mk-button spinner stops with prefers-reduced-motion: reduce", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=button&loading=on&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-button") !== undefined,
  );
  const name = await page.evaluate(
    () =>
      getComputedStyle(
        document
          .querySelector("#canvas mk-button")!
          .shadowRoot!.querySelector(".spin")!,
      ).animationName,
  );
  expect(name).toBe("none");
});
