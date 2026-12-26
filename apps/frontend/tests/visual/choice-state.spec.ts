import { test, expect } from "@playwright/test";
import type { Page } from "@playwright/test";

// mk-checkbox / mk-radio / mk-switch draw their box from the slotted native input. Setting
// `checked` from script fires no event; the box must still follow it.

async function open(page: Page, component: string) {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto(`/catalog?component=${component}&isolate=1`);
  await page.waitForFunction(
    () => customElements.get("mk-checkbox") !== undefined,
  );
}

// Whether each component's drawn box (part box or track) is shown as checked.
function drawn(page: Page, tag: string) {
  return page.evaluate(async (tag) => {
    await new Promise((r) => {
      requestAnimationFrame(() => r(null));
    });
    return [...document.querySelectorAll(tag)].map(
      (el) =>
        !!el.shadowRoot
          ?.querySelector("[part=box],[part=track]")
          ?.classList.contains("on"),
    );
  }, tag);
}

for (const [component, tag] of [
  ["checkbox", "mk-checkbox"],
  ["switch", "mk-switch"],
] as const) {
  test(`${tag} follows checked set from script`, async ({ page }) => {
    await open(page, component);
    expect(await drawn(page, tag)).toEqual([false]);
    await page.evaluate((tag) => {
      document.querySelector<HTMLInputElement>(`${tag} > input`)!.checked =
        true;
    }, tag);
    expect(await drawn(page, tag)).toEqual([true]);
    await page.evaluate((tag) => {
      document.querySelector<HTMLInputElement>(`${tag} > input`)!.checked =
        false;
    }, tag);
    expect(await drawn(page, tag)).toEqual([false]);
  });
}

test("mk-radio follows checked set from script, other radios in the group too", async ({
  page,
}) => {
  await open(page, "radio");
  expect(await drawn(page, "mk-radio")).toEqual([true, false, false]);
  await page.evaluate(() => {
    document.querySelectorAll<HTMLInputElement>("mk-radio > input")[2].checked =
      true;
  });
  expect(await drawn(page, "mk-radio")).toEqual([false, false, true]);
});

test("mk-checkbox follows indeterminate set from script and clears it on click", async ({
  page,
}) => {
  await open(page, "checkbox");
  const mixed = () =>
    page.evaluate(async () => {
      await new Promise((r) => {
        requestAnimationFrame(() => r(null));
      });
      return !!document
        .querySelector("mk-checkbox")!
        .shadowRoot!.querySelector("[part=box]")!
        .classList.contains("mixed");
    });
  expect(await mixed()).toBe(false);
  await page.evaluate(() => {
    document.querySelector<HTMLInputElement>(
      "mk-checkbox > input",
    )!.indeterminate = true;
  });
  expect(await mixed()).toBe(true);
  await page.locator("mk-checkbox label").click();
  expect(await mixed()).toBe(false);
  expect(await drawn(page, "mk-checkbox")).toEqual([true]);
});

test("the native checked property is restored when the input is taken out", async ({
  page,
}) => {
  await open(page, "checkbox");
  const result = await page.evaluate(async () => {
    const input = document.querySelector<HTMLInputElement>(
      "mk-checkbox > input",
    )!;
    const watched = Object.hasOwn(input, "checked");
    input.remove();
    // slotchange fires after the current task's microtasks.
    await new Promise((r) => {
      setTimeout(r);
    });
    const restored =
      !Object.hasOwn(input, "checked") &&
      !Object.hasOwn(input, "indeterminate");
    input.checked = true;
    return { watched, restored, checked: input.checked };
  });
  expect(result).toEqual({ watched: true, restored: true, checked: true });
});
