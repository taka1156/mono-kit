import { expect, test } from "@playwright/test";

// Not a screenshot: the shape of a <details> written in the Markdown, inside mk-prose.
test.beforeEach(async ({ page }) => {
  await page.goto("/catalog");
  await page.waitForFunction(
    () => customElements.get("mk-prose") !== undefined,
  );
});

test("mk-prose keeps a details title with inline code on one line, starting at the left", async ({
  page,
}) => {
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-prose><details><summary id="s"><code id="c">~/.ssh/config</code> によるマルチホスト管理</summary><p>Body</p></details></mk-prose>`;
  });
  const box = (id: string) =>
    page.evaluate((i) => {
      const { left, right, top, bottom, height } = document
        .getElementById(i)!
        .getBoundingClientRect();
      return { left, right, top, bottom, height };
    }, id);
  const space = (name: string) =>
    page.evaluate(
      (n) =>
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(n),
        ),
      name,
    );
  const summary = await box("s");
  const code = await box("c");
  // The text right after the code, not pushed to the middle as a separate flex item.
  const text = await page.evaluate(() => {
    const range = document.createRange();
    range.selectNodeContents(document.getElementById("s")!.lastChild!);
    const { left, right, top, bottom } = range.getBoundingClientRect();
    return { left, right, top, bottom };
  });
  // The code starts at the title's left padding, and the title stays one row (about 44px).
  expect(code.left - summary.left).toBe(await space("--space-4"));
  expect(text.left - code.right).toBeLessThan(12);
  expect(Math.abs(text.top - code.top)).toBeLessThan(8);
  expect(summary.height).toBeLessThan(46);
});

test("mk-prose keeps list markers and code padding inside an open details", async ({
  page,
}) => {
  await page.evaluate(() => {
    document.body.innerHTML = `<mk-prose><details open id="d"><summary>Title</summary><ul><li id="li">Item</li></ul><pre id="pre"><code>code</code></pre></details><pre id="top"><code>code</code></pre></mk-prose>`;
  });
  const space = (name: string) =>
    page.evaluate(
      (n) =>
        Number.parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(n),
        ),
      name,
    );
  const left = (id: string) =>
    page.evaluate(
      (i) => document.getElementById(i)!.getBoundingClientRect().left,
      id,
    );
  // The marker hangs in the list's own indent, which now starts inside the box's inset.
  expect((await left("li")) - (await left("d"))).toBeGreaterThanOrEqual(
    (await space("--space-4")) + (await space("--space-6")),
  );
  const padding = (id: string) =>
    page.evaluate(
      (i) => getComputedStyle(document.getElementById(i)!).padding,
      id,
    );
  expect(await padding("pre")).toBe(await padding("top"));
});
