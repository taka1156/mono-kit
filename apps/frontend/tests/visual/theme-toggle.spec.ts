import { test, expect } from "@playwright/test";

// mk-theme-toggle flips its own theme on click and fires mk-change with the new value; the
// page (here the catalog) switches data-theme from it.

test("mk-theme-toggle flips its theme and fires mk-change with it", async ({
  page,
}) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=toggle&theme=light&isolate=1");
  await page.waitForFunction(
    () => customElements.get("mk-theme-toggle") !== undefined,
  );
  const result = await page.evaluate(async () => {
    const toggle = document.querySelector<HTMLElement & { theme: string }>(
      "mk-theme-toggle",
    )!;
    const seen: Array<string> = [];
    toggle.addEventListener("mk-change", (e) => {
      const d: unknown = "detail" in e ? e.detail : undefined;
      if (
        typeof d === "object" &&
        d !== null &&
        "theme" in d &&
        typeof d.theme === "string"
      ) {
        seen.push(d.theme);
      }
    });
    toggle.shadowRoot!.querySelector("button")!.click();
    await new Promise((r) => {
      setTimeout(r, 50);
    });
    return {
      seen,
      theme: toggle.getAttribute("theme"),
      page: document.documentElement.dataset.theme,
    };
  });
  expect(result).toEqual({ seen: ["dark"], theme: "dark", page: "dark" });
});

// Look attributes are reflecting properties: the default shows as an attribute, and setting
// the property from script changes the attribute that the CSS reads.
test("look attributes can be set from script", async ({ page }) => {
  await page.route(/^https:\/\/fonts\.(googleapis|gstatic)\.com\//, (route) =>
    route.abort(),
  );
  await page.goto("/catalog?component=pill&isolate=1");
  await page.waitForFunction(() => customElements.get("mk-pill") !== undefined);
  const result = await page.evaluate(async () => {
    document.body.append(document.createElement("mk-pill"));
    const pill = document.querySelector<
      HTMLElement & { level: string; updateComplete: Promise<boolean> }
    >("body > mk-pill:last-child")!;
    await pill.updateComplete;
    const before = pill.getAttribute("level");
    pill.level = "danger";
    await pill.updateComplete;
    return { before, after: pill.getAttribute("level") };
  });
  expect(result).toEqual({ before: "muted", after: "danger" });
});
